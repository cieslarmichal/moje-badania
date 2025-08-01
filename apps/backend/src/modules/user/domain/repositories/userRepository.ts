import type { Gender, User } from '../types/user.ts';

export interface CreateUserData {
  readonly email: string;
  readonly password: string;
  readonly firstName: string;
  readonly lastName: string;
  readonly birthDate: Date;
  readonly gender: Gender;
}

export interface UpdateUserData {
  readonly firstName?: string;
  readonly lastName?: string;
  readonly birthDate?: Date;
  readonly gender?: Gender;
  readonly isVerified?: boolean;
  readonly password?: string;
}

export interface UserRepository {
  create(userData: CreateUserData): Promise<User>;
  findById(id: string): Promise<User | null>;
  findByEmail(email: string): Promise<User | null>;
  update(id: string, userData: UpdateUserData): Promise<User>;
  markAsDeleted(id: string): Promise<void>;
}
