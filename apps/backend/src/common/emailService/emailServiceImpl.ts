import { readFileSync } from 'node:fs';
import path from 'node:path';
import { Resend } from 'resend';

import type { Config } from '../../core/config.ts';

import type { EmailService, SendEmailPayload } from './emailService.ts';

export class EmailServiceImpl implements EmailService {
  private readonly config: Config;
  private readonly resendClient: Resend;

  public constructor(config: Config) {
    this.config = config;
    this.resendClient = new Resend(this.config.resend.apiKey);
  }

  public async sendEmail(payload: SendEmailPayload): Promise<void> {
    const { toEmail, template } = payload;

    const emailTemplate = this.config.resend.emails[template.name];

    const htmlTemplateFilePath = path.join(__dirname, '../../..', emailTemplate.templateFile);

    const htmlTemplate = readFileSync(htmlTemplateFilePath, 'utf-8');

    const htmlContent = htmlTemplate.replace(/{{\s*(\w+)\s*}}/g, (_, key: string) => {
      if (key in template.data) {
        return String(template.data[key as keyof typeof template.data]);
      }
      return '';
    });

    await this.resendClient.emails.send({
      from: this.config.resend.fromEmail,
      to: [toEmail],
      subject: emailTemplate.subject,
      html: htmlContent,
    });
  }
}
