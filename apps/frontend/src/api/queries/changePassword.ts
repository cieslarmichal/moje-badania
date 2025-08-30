import { apiRequest } from '../apiRequest';

type ChangePasswordRequest = {
  token: string;
  password: string;
};

export const changePassword = async (input: ChangePasswordRequest): Promise<void> => {
  await apiRequest<void>('/users/change-password', {
    method: 'POST',
    requiresAuth: false,
    body: {
      token: input.token,
      password: input.password,
    },
  });
};
