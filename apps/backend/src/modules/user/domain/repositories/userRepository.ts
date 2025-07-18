import type { CreateUserData, UpdateUserData, User } from '../types/user.ts';

export interface UserRepository {
  create(userData: CreateUserData): Promise<User>;
  findById(id: string): Promise<User | null>;
  findByEmail(email: string): Promise<User | null>;
  update(id: string, userData: UpdateUserData): Promise<User | null>;
  delete(id: string): Promise<void>;
  markAsDeleted(id: string): Promise<void>;
}
