import type { EmailService, EmailTemplate } from '../../../../common/emailService/emailService.ts';
import type { LoggerService } from '../../../../common/logger/loggerService.ts';
import type { EmailRepository } from '../../domain/repositories/emailRepository.ts';
import type { Email } from '../../domain/types/email.ts';

export class EmailProcessingService {
  private readonly emailRepository: EmailRepository;
  private readonly emailService: EmailService;
  private readonly loggerService: LoggerService;
  private intervalId: NodeJS.Timeout | null = null;
  private readonly intervalMs: number;
  private readonly maxRetries: number;
  private readonly retryAttempts = new Map<string, number>();

  public constructor(
    emailRepository: EmailRepository,
    emailService: EmailService,
    loggerService: LoggerService,
    intervalMs = 10000, // 10 seconds
    maxRetries = 2,
  ) {
    this.emailRepository = emailRepository;
    this.emailService = emailService;
    this.loggerService = loggerService;
    this.intervalMs = intervalMs;
    this.maxRetries = maxRetries;
  }

  public start(): void {
    if (this.intervalId) {
      this.loggerService.warn({ message: 'Email processing service is already running' });
      return;
    }

    this.loggerService.info({
      message: 'Starting email processing service',
      intervalMs: this.intervalMs,
      maxRetries: this.maxRetries,
    });

    this.intervalId = setInterval(() => {
      this.processEmails().catch((error: unknown) => {
        this.loggerService.error({
          message: 'Error processing emails',
          error: error instanceof Error ? error.message : String(error),
        });
      });
    }, this.intervalMs);
  }

  public stop(): void {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
      this.retryAttempts.clear();
      this.loggerService.info({ message: 'Email processing service stopped' });
    }
  }

  private async processEmails(): Promise<void> {
    try {
      const pendingEmails = await this.emailRepository.findAllPending();

      if (pendingEmails.length === 0) {
        return;
      }

      this.loggerService.debug({
        message: 'Processing pending emails',
        count: pendingEmails.length,
      });

      for (const email of pendingEmails) {
        await this.processEmail(email);
      }
    } catch (error) {
      this.loggerService.error({
        message: 'Failed to fetch pending emails',
        error: error instanceof Error ? error.message : String(error),
      });
    }
  }

  private async processEmail(email: Email): Promise<void> {
    const currentAttempts = this.retryAttempts.get(email.id) || 0;

    if (currentAttempts >= this.maxRetries) {
      this.loggerService.warn({
        message: 'Max retries reached for email, marking as failed',
        emailId: email.id,
        attempts: currentAttempts,
      });

      await this.emailRepository.updateStatus(email.id, 'failed');
      this.retryAttempts.delete(email.id);
      return;
    }

    try {
      const emailData = JSON.parse(email.payload) as { toEmail: string; template: EmailTemplate };

      this.loggerService.debug({
        message: 'Sending email',
        emailId: email.id,
        type: email.type,
        attempt: currentAttempts + 1,
      });

      await this.emailService.sendEmail({
        toEmail: emailData.toEmail,
        template: emailData.template,
      });

      await this.emailRepository.updateStatus(email.id, 'sent');
      this.retryAttempts.delete(email.id);

      this.loggerService.info({
        message: 'Email sent successfully',
        emailId: email.id,
        type: email.type,
        toEmail: emailData.toEmail,
      });
    } catch (error: unknown) {
      const nextAttempts = currentAttempts + 1;
      this.retryAttempts.set(email.id, nextAttempts);

      this.loggerService.error({
        message: 'Failed to send email',
        emailId: email.id,
        type: email.type,
        attempt: nextAttempts,
        error: error instanceof Error ? error.message : String(error),
      });

      if (nextAttempts >= this.maxRetries) {
        await this.emailRepository.updateStatus(email.id, 'failed');
        this.retryAttempts.delete(email.id);
      }
    }
  }
}
