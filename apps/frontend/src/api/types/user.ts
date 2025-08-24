export interface User {
  readonly id: string;
  readonly email: string;
  readonly phoneNumber: string;
  readonly birthDate?: string;
  readonly gender?: string;
  readonly isEmailVerified: boolean;
  readonly isDeleted: boolean;
  readonly createdAt: string;
}
