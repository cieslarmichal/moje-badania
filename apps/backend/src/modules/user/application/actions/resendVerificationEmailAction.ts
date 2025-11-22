import type { TokenService } from '../../../../common/auth/tokenService.ts';
import type { EmailTemplate } from '../../../../common/emailService/emailTemplate.ts';
import type { LoggerService } from '../../../../common/logger/loggerService.ts';
import type { Config } from '../../../../core/config.ts';
import type { EmailRepository } from '../../domain/repositories/emailRepository.ts';
import type { UserRepository } from '../../domain/repositories/userRepository.ts';

export interface ResendVerificationEmailActionPayload {
  readonly email: string;
}

export class ResendVerificationEmailAction {
  private readonly userRepository: UserRepository;
  private readonly emailRepository: EmailRepository;
  private readonly loggerService: LoggerService;
  private readonly tokenService: TokenService;
  private readonly config: Config;

  public constructor(
    userRepository: UserRepository,
    emailRepository: EmailRepository,
    loggerService: LoggerService,
    tokenService: TokenService,
    config: Config,
  ) {
    this.userRepository = userRepository;
    this.emailRepository = emailRepository;
    this.loggerService = loggerService;
    this.tokenService = tokenService;
    this.config = config;
  }

  public async execute(payload: ResendVerificationEmailActionPayload): Promise<void> {
    const normalizedEmail = payload.email.toLowerCase().trim();

    this.loggerService.debug({
      message: 'Resending verification email...',
      email: normalizedEmail,
    });

    const existingUser = await this.userRepository.findByEmail(normalizedEmail);

    if (!existingUser) {
      this.loggerService.warn({
        message: 'User not found for email verification.',
        email: normalizedEmail,
      });

      return;
    }

    const verificationToken = this.tokenService.generateVerificationToken({
      userId: existingUser.id,
      email: existingUser.email,
    });

    const verificationLink = `${this.config.frontendUrl}/verify-account?token=${verificationToken}`;

    const emailTemplate: EmailTemplate = {
      name: 'verifyAccount',
      data: { verificationLink },
    };

    await this.emailRepository.create({
      recipient: existingUser.email,
      templateName: emailTemplate.name,
      payload: JSON.stringify(emailTemplate.data),
    });

    this.loggerService.info({
      message: 'Resent verification email successfully.',
      userId: existingUser.id,
      email: existingUser.email,
    });
  }
}
