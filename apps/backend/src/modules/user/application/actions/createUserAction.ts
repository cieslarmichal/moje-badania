import type { TokenService } from '../../../../common/auth/tokenService.ts';
import type { EmailTemplate } from '../../../../common/emailService/emailTemplate.ts';
import { ResourceAlreadyExistsError } from '../../../../common/errors/resourceAlreadyExistsError.ts';
import type { LoggerService } from '../../../../common/logger/loggerService.ts';
import type { Config } from '../../../../core/config.ts';
import type { EmailRepository } from '../../domain/repositories/emailRepository.ts';
import type { UserRepository } from '../../domain/repositories/userRepository.ts';
import type { Sex, User } from '../../domain/types/user.ts';
import type { PasswordService } from '../services/passwordService.ts';

export interface CreateUserActionPayload {
  readonly email: string;
  readonly password: string;
  readonly birthYear: number;
  readonly sex: Sex;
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
    const { email: emailInput, password, birthYear, sex } = payload;

    const email = emailInput.toLowerCase().trim();

    this.loggerService.debug({
      message: 'Creating user...',
      email,
    });

    const existingUser = await this.userRepository.findByEmail(email);

    if (existingUser) {
      throw new ResourceAlreadyExistsError({
        resource: 'User',
        reason: 'User with this email already exists',
        email,
      });
    }

    this.passwordService.validatePassword(password);

    const hashedPassword = await this.passwordService.hashPassword(password);

    const user = await this.userRepository.create({
      email,
      password: hashedPassword,
      birthYear,
      sex,
    });

    const verificationToken = this.tokenService.generateVerificationToken({
      userId: user.id,
      email: user.email,
    });

    const verificationLink = `${this.config.frontendUrl}/verify-account?token=${verificationToken}`;

    const emailTemplate: EmailTemplate = {
      name: 'verifyAccount',
      data: { verificationLink },
    };

    await this.emailRepository.create({
      recipient: user.email,
      templateName: emailTemplate.name,
      payload: JSON.stringify(emailTemplate.data),
    });

    this.loggerService.info({
      message: 'User created successfully.',
      userId: user.id,
      email: user.email,
    });

    return user;
  }
}
