import { userRoles } from './userRole';

export interface UserBase {
  readonly id: string;
  readonly email: string;
  readonly isEmailVerified: boolean;
  readonly isDeleted: boolean;
  readonly createdAt: string;
}

export interface Admin extends UserBase {
  readonly role: typeof userRoles.admin;
}

export interface Student extends UserBase {
  readonly role: typeof userRoles.student;
  readonly firstName: string;
  readonly lastName: string;
  readonly phoneNumber: string;
  readonly birthDate: string;
}

export interface Company extends UserBase {
  readonly role: typeof userRoles.company;
  readonly name: string;
  readonly taxId: string;
  readonly phone: string;
  readonly isVerified: boolean;
  readonly logoUrl: string;
}

export type User = Student | Company | Admin;
