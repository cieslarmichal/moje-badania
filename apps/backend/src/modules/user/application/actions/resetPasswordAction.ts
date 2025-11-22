import type { TokenService } from '../../../../common/auth/tokenService.ts';
import type { EmailTemplate } from '../../../../common/emailService/emailTemplate.ts';
import type { LoggerService } from '../../../../common/logger/loggerService.ts';
import type { Config } from '../../../../core/config.ts';
import type { EmailRepository } from '../../domain/repositories/emailRepository.ts';
import type { UserRepository } from '../../domain/repositories/userRepository.ts';

interface ResetPasswordData {
  readonly email: string;
}

export class ResetPasswordAction {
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

  public async execute(resetPasswordData: ResetPasswordData): Promise<void> {
    const normalizedEmail = resetPasswordData.email.toLowerCase().trim();

    this.loggerService.debug({
      message: 'Starting password reset...',
      email: normalizedEmail,
    });

    const user = await this.userRepository.findByEmail(normalizedEmail);

    if (!user) {
      this.loggerService.warn({
        message: 'User not found for password reset.',
        email: normalizedEmail,
      });

      return;
    }

    if (user.isDeleted) {
      this.loggerService.warn({
        message: 'Cannot reset password for deleted user.',
        email: normalizedEmail,
      });

      return;
    }

    const resetPasswordToken = this.tokenService.generateResetPasswordToken({
      userId: user.id,
      email: user.email,
    });

    const resetLink = `${this.config.frontendUrl}/reset-password?token=${resetPasswordToken}`;

    const emailTemplate: EmailTemplate = {
      name: 'resetPassword',
      data: { resetLink },
    };

    await this.emailRepository.create({
      recipient: user.email,
      templateName: emailTemplate.name,
      payload: JSON.stringify(emailTemplate.data),
    });

    this.loggerService.info({
      message: 'Password reset email requested.',
      userId: user.id,
      email: user.email,
    });
  }
}
