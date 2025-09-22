export interface User {
  readonly id: string;
  readonly email: string;
  readonly phoneNumber: string;
  readonly birthYear: number;
  readonly sex: string;
  readonly isEmailVerified: boolean;
  readonly isDeleted: boolean;
  readonly createdAt: string;
}
