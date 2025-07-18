import bcrypt from 'bcrypt';

import { ResourceAlreadyExistsError } from '../../../../common/errors/resourceAlreadyExistsError.ts';
import { ResourceNotFoundError } from '../../../../common/errors/resourceNotFoundError.ts';
import type { UserRepository } from '../../domain/repositories/userRepository.ts';
import type { CreateUserData, UpdateUserData, User } from '../../domain/types/user.ts';

export interface UserService {
  createUser(userData: CreateUserData): Promise<User>;
  getUserById(id: string): Promise<User>;
  getUserByEmail(email: string): Promise<User>;
  updateUser(id: string, userData: UpdateUserData): Promise<User>;
  deleteUser(id: string): Promise<void>;
}

export class UserServiceImpl implements UserService {
  private readonly saltRounds = 12;

  public constructor(private readonly userRepository: UserRepository) {}

  public async createUser(userData: CreateUserData): Promise<User> {
    // Check if user already exists
    const existingUser = await this.userRepository.findByEmail(userData.email);
    if (existingUser) {
      throw new ResourceAlreadyExistsError({
        resource: 'User',
        reason: 'User with this email already exists',
        email: userData.email,
      });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(userData.password, this.saltRounds);

    // Create user
    const user = await this.userRepository.create({
      ...userData,
      password: hashedPassword,
    });

    return user;
  }

  public async getUserById(id: string): Promise<User> {
    const user = await this.userRepository.findById(id);
    if (!user) {
      throw new ResourceNotFoundError({
        resource: 'User',
        reason: 'User not found',
        userId: id,
      });
    }

    if (user.isDeleted) {
      throw new ResourceNotFoundError({
        resource: 'User',
        reason: 'User has been deleted',
        userId: id,
      });
    }

    return user;
  }

  public async getUserByEmail(email: string): Promise<User> {
    const user = await this.userRepository.findByEmail(email);
    if (!user) {
      throw new ResourceNotFoundError({
        resource: 'User',
        reason: 'User not found',
        email,
      });
    }

    if (user.isDeleted) {
      throw new ResourceNotFoundError({
        resource: 'User',
        reason: 'User has been deleted',
        email,
      });
    }

    return user;
  }

  public async updateUser(id: string, userData: UpdateUserData): Promise<User> {
    const user = await this.userRepository.update(id, userData);
    if (!user) {
      throw new ResourceNotFoundError({
        resource: 'User',
        reason: 'User not found',
        userId: id,
      });
    }

    return user;
  }

  public async deleteUser(id: string): Promise<void> {
    const user = await this.userRepository.findById(id);
    if (!user) {
      throw new ResourceNotFoundError({
        resource: 'User',
        reason: 'User not found',
        userId: id,
      });
    }

    await this.userRepository.markAsDeleted(id);
  }
}
