import { config } from '../../config';
import { User } from '../types/user';

type RegisterUserRequest = {
  email: string;
  password: string;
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
