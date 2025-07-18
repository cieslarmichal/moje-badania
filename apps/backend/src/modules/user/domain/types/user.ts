export interface User {
  readonly id: string;
  readonly email: string;
  readonly firstName: string;
  readonly lastName: string;
  readonly birthDate: Date;
  readonly isEmailVerified: boolean;
  readonly isDeleted: boolean;
  readonly createdAt: Date;
  readonly updatedAt: Date;
}

export interface CreateUserData {
  readonly email: string;
  readonly password: string;
  readonly firstName: string;
  readonly lastName: string;
  readonly birthDate: Date;
}

export interface UpdateUserData {
  readonly firstName?: string;
  readonly lastName?: string;
  readonly birthDate?: Date;
  readonly isEmailVerified?: boolean;
}
