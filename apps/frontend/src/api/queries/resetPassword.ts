import { apiRequest } from '../apiRequest';

type ResetPasswordRequest = {
  email: string;
};

export const resetPassword = async (input: ResetPasswordRequest): Promise<void> => {
  await apiRequest<void>('/users/reset-password', {
    method: 'POST',
    requiresAuth: false,
    body: {
      email: input.email,
    },
  });
};
