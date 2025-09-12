import { apiRequest } from '../apiRequest';

type UpdateUserPasswordRequest = {
  currentPassword: string;
  newPassword: string;
};

export const updateUserPassword = async (userId: string, input: UpdateUserPasswordRequest): Promise<void> => {
  return apiRequest<void>(`/users/${userId}/change-password`, {
    method: 'POST',
    body: {
      currentPassword: input.currentPassword,
      newPassword: input.newPassword,
    },
  });
};
