import type { TokenService } from '../../../../common/auth/tokenService.ts';
import type { VerifyAccountEmailTemplateData } from '../../../../common/emailService/emailTemplate.ts';
import { ResourceAlreadyExistsError } from '../../../../common/errors/resourceAlreadyExistsError.ts';
import type { LoggerService } from '../../../../common/logger/loggerService.ts';
import type { Config } from '../../../../core/config.ts';
import type { EmailRepository } from '../../domain/repositories/emailRepository.ts';
import type { CreateUserData, UserRepository } from '../../domain/repositories/userRepository.ts';
import type { User } from '../../domain/types/user.ts';
import type { PasswordService } from '../services/passwordService.ts';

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

  public async execute(userData: CreateUserData): Promise<User> {
    const normalizedEmail = userData.email.toLowerCase();

    this.loggerService.debug({
      message: 'Creating user...',
      email: normalizedEmail,
      firstName: userData.firstName,
      lastName: userData.lastName,
    });

    const existingUser = await this.userRepository.findByEmail(normalizedEmail);

    if (existingUser) {
      throw new ResourceAlreadyExistsError({
        resource: 'User',
        reason: 'User with this email already exists',
        email: normalizedEmail,
      });
    }

    this.passwordService.validatePassword(userData.password);

    const hashedPassword = await this.passwordService.hashPassword(userData.password);

    const user = await this.userRepository.create({
      ...userData,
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
      firstName: user.firstName,
      lastName: user.lastName,
    });

    return user;
  }
}
