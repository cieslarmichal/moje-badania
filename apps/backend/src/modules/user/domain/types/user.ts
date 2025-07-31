export const genders = {
  male: 'male',
  female: 'female',
} as const;

export type Gender = (typeof genders)[keyof typeof genders];

export interface User {
  readonly id: string;
  readonly email: string;
  readonly password: string;
  readonly firstName: string;
  readonly lastName: string;
  readonly birthDate: Date;
  readonly gender: Gender;
  readonly isVerified: boolean;
  readonly isDeleted: boolean;
  readonly createdAt: Date;
}
