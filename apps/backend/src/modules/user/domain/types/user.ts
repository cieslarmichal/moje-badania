export const sexes = {
  male: 'male',
  female: 'female',
} as const;

export type Sex = (typeof sexes)[keyof typeof sexes];

export interface User {
  readonly id: string;
  readonly email: string;
  readonly password: string;
  readonly birthYear: number;
  readonly sex: Sex;
  readonly isVerified: boolean;
  readonly isDeleted: boolean;
  readonly createdAt: Date;
}
