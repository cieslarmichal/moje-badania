import { apiRequest } from '../apiRequest';

type ChangePasswordRequest = {
  token: string;
  newPassword: string;
};

export const changePassword = async (input: ChangePasswordRequest): Promise<void> => {
  await apiRequest<void>('/users/change-password', {
    method: 'POST',
    requiresAuth: false,
    body: {
      token: input.token,
      newPassword: input.newPassword,
    },
  });
};
