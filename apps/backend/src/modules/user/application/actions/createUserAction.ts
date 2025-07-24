import bcrypt from 'bcrypt';

import { OperationNotValidError } from '../../../../common/errors/operationNotValidError.ts';
import { ResourceAlreadyExistsError } from '../../../../common/errors/resourceAlreadyExistsError.ts';
import type { LoggerService } from '../../../../common/logger/loggerService.ts';
import type { CreateUserData, UserRepository } from '../../domain/repositories/userRepository.ts';
import type { User } from '../../domain/types/user.ts';

export class CreateUserAction {
  private readonly saltRounds = 12;
  private readonly userRepository: UserRepository;
  private readonly loggerService: LoggerService;

  public constructor(userRepository: UserRepository, loggerService: LoggerService) {
    this.userRepository = userRepository;
    this.loggerService = loggerService;
  }

  public async execute(userData: CreateUserData): Promise<User> {
    this.loggerService.debug({
      message: 'Starting user creation',
      email: userData.email,
      firstName: userData.firstName,
      lastName: userData.lastName,
    });

    const existingUser = await this.userRepository.findByEmail(userData.email);
    if (existingUser) {
      throw new ResourceAlreadyExistsError({
        resource: 'User',
        reason: 'User with this email already exists',
        email: userData.email,
      });
    }

    this.validatePassword(userData.password);

    const hashedPassword = await bcrypt.hash(userData.password, this.saltRounds);

    const user = await this.userRepository.create({
      ...userData,
      password: hashedPassword,
    });

    this.loggerService.info({
      message: 'User created successfully',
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
