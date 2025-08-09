import type { TokenService } from '../../../../common/auth/tokenService.ts';
import type { VerifyAccountEmailTemplateData } from '../../../../common/emailService/emailTemplate.ts';
import { ResourceAlreadyExistsError } from '../../../../common/errors/resourceAlreadyExistsError.ts';
import type { LoggerService } from '../../../../common/logger/loggerService.ts';
import type { Config } from '../../../../core/config.ts';
import type { EmailRepository } from '../../domain/repositories/emailRepository.ts';
import type { UserRepository } from '../../domain/repositories/userRepository.ts';
import type { User } from '../../domain/types/user.ts';
import type { PasswordService } from '../services/passwordService.ts';

export interface CreateUserActionPayload {
  readonly email: string;
  readonly password: string;
}

export class CreateUserAction {
  private readonly userRepository: UserRepository;
  private readonly emailRepository: EmailRepository;
  private readonly loggerService: LoggerService;
  private readonly tokenService: TokenService;
  private readonly passwordService: PasswordService;
  private readonly config: Config;

  public constructor(
    userRepository: UserRepository,
    emailRepository: EmailRepository,
    loggerService: LoggerService,
    tokenService: TokenService,
    passwordService: PasswordService,
    config: Config,
  ) {
    this.userRepository = userRepository;
    this.emailRepository = emailRepository;
    this.loggerService = loggerService;
    this.tokenService = tokenService;
    this.passwordService = passwordService;
    this.config = config;
  }

  public async execute(payload: CreateUserActionPayload): Promise<User> {
    const normalizedEmail = payload.email.toLowerCase();

    this.loggerService.debug({
      message: 'Creating user...',
      email: normalizedEmail,
    });

    const existingUser = await this.userRepository.findByEmail(normalizedEmail);

    if (existingUser) {
      throw new ResourceAlreadyExistsError({
        resource: 'User',
        reason: 'User with this email already exists',
        email: normalizedEmail,
      });
    }

    this.passwordService.validatePassword(payload.password);

    const hashedPassword = await this.passwordService.hashPassword(payload.password);

    const user = await this.userRepository.create({
      email: normalizedEmail,
      password: hashedPassword,
    });

    const verificationToken = this.tokenService.generateVerificationToken({
      userId: user.id,
      email: user.email,
    });

    const verificationLink = `${this.config.frontendUrl}/verify-account?token=${verificationToken}`;

    const emailPayload: VerifyAccountEmailTemplateData = { verificationLink };

    await this.emailRepository.create({
      recipient: user.email,
      templateName: 'verifyAccount',
      payload: JSON.stringify(emailPayload),
    });

    this.loggerService.info({
      message: 'User created successfully.',
      userId: user.id,
      email: user.email,
    });

    return user;
  }
}
