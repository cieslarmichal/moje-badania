import { config } from '../../config';

type RegisterUserRequest = {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  birthDate: string;
  gender: 'male' | 'female';
};

type User = {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  birthDate: string;
  gender: 'male' | 'female';
  isVerified: boolean;
  createdAt: string;
};

export const registerUser = async (input: RegisterUserRequest): Promise<User> => {
  const response = await fetch(`${config.backendUrl}/users`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      email: input.email,
      password: input.password,
      firstName: input.firstName,
      lastName: input.lastName,
      birthDate: new Date(input.birthDate).toISOString(),
      gender: input.gender,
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
