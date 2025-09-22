import type { Sex, User } from '../types/user.ts';

export interface CreateUserData {
  readonly email: string;
  readonly password: string;
  readonly birthYear: number;
  readonly sex: Sex;
}

export interface UpdateUserData {
  readonly birthYear?: number;
  readonly sex?: Sex;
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
