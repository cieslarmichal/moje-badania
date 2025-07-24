import bcrypt from 'bcrypt';

import { emailTemplateName } from '../../../../common/emailService/emailService.ts';
import { OperationNotValidError } from '../../../../common/errors/operationNotValidError.ts';
import { ResourceAlreadyExistsError } from '../../../../common/errors/resourceAlreadyExistsError.ts';
import type { LoggerService } from '../../../../common/logger/loggerService.ts';
import type { Config } from '../../../../core/config.ts';
import type { EmailRepository } from '../../domain/repositories/emailRepository.ts';
import type { CreateUserData, UserRepository } from '../../domain/repositories/userRepository.ts';
import type { User } from '../../domain/types/user.ts';

export class CreateUserAction {
  private readonly userRepository: UserRepository;
  private readonly emailRepository: EmailRepository;
  private readonly loggerService: LoggerService;
  private readonly config: Config;

  public constructor(
    userRepository: UserRepository,
    emailRepository: EmailRepository,
    config: Config,
    loggerService: LoggerService,
  ) {
    this.userRepository = userRepository;
    this.emailRepository = emailRepository;
    this.config = config;
    this.loggerService = loggerService;
  }

  public async execute(userData: CreateUserData): Promise<User> {
    const normalizedEmail = userData.email.toLowerCase();

    this.loggerService.debug({
      message: 'Starting user creation',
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

    this.validatePassword(userData.password);

    const hashedPassword = await bcrypt.hash(userData.password, this.config.hashSaltRounds);

    const user = await this.userRepository.create({
      ...userData,
      email: normalizedEmail,
      password: hashedPassword,
    });

    const verificationLink = `${this.config.frontendUrl}/verify-email?token=example-token-${user.id}`;

    const emailPayload = {
      toEmail: user.email,
      template: {
        name: emailTemplateName.verifyEmail,
        data: {
          name: `${user.firstName} ${user.lastName}`,
          emailVerificationLink: verificationLink,
        },
      },
    };

    await this.emailRepository.create({
      payload: JSON.stringify(emailPayload),
      type: 'verification',
    });

    this.loggerService.info({
      message: 'User created successfully with verification email queued',
      userId: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
    });

    return user;
  }

  private validatePassword(password: string): void {
    if (password.length < 8) {
      throw new OperationNotValidError({
        reason: 'Password must be at least 8 characters long.',
      });
    }

    if (password.length > 64) {
      throw new OperationNotValidError({
        reason: 'Password must be at most 64 characters long.',
      });
    }

    if (!/[a-z]/.test(password)) {
      throw new OperationNotValidError({
        reason: 'Password must contain at least one lowercase letter.',
      });
    }

    if (!/[A-Z]/.test(password)) {
      throw new OperationNotValidError({
        reason: 'Password must contain at least one uppercase letter.',
      });
    }

    if (!/[0-9]/.test(password)) {
      throw new OperationNotValidError({
        reason: 'Password must contain at least one number.',
      });
    }
  }
}
