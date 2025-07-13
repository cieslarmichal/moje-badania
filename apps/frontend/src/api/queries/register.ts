import { config } from '../../config';
import { User } from '../types/user';

type RegisterStudentRequest = {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  birthDate: string;
  phone: string;
};

export const registerStudent = async (input: RegisterStudentRequest): Promise<User> => {
  const response = await fetch(`${config.backendUrl}/students/register`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      email: input.email,
      password: input.password,
      phone: input.phone,
      firstName: input.firstName,
      lastName: input.lastName,
      birthDate: input.birthDate,
    }),
  });

  if (response.status === 409) {
    throw new Error('Użytkownik o podanym adresie e-mail już istnieje');
  }

  if (!response.ok) {
    throw new Error('Błąd podczas rejestracji');
  }

  const data = await response.json();

  return data as User;
};

type RegisterCompanyRequest = {
  email: string;
  password: string;
  phone: string;
  name: string;
  taxId: string;
  logoUrl: string;
};

export const registerCompany = async (input: RegisterCompanyRequest): Promise<User> => {
  const response = await fetch(`${config.backendUrl}/companies/register`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      email: input.email,
      password: input.password,
      phone: input.phone,
      name: input.name,
      taxId: input.taxId,
      logoUrl: input.logoUrl,
    }),
  });

  if (response.status === 409) {
    throw new Error('Użytkownik o podanym adresie e-mail już istnieje');
  }

  if (!response.ok) {
    throw new Error('Błąd podczas rejestracji');
  }

  const data = await response.json();

  return data as User;
};
