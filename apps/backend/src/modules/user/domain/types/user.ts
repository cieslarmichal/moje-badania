export interface User {
  readonly id: string;
  readonly email: string;
  readonly password: string;
  readonly firstName: string;
  readonly lastName: string;
  readonly birthDate: Date;
  readonly isVerified: boolean;
  readonly isDeleted: boolean;
  readonly createdAt: Date;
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
  readonly isVerified?: boolean;
}
