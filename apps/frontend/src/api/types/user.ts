export interface User {
  readonly id: string;
  readonly email: string;
  readonly phoneNumber: string;
  readonly birthDate?: string;
  readonly gender?: 'male' | 'female';
  readonly isEmailVerified: boolean;
  readonly isDeleted: boolean;
  readonly createdAt: string;
}
