import { apiRequest } from '../apiRequest';
import { User } from '../types/user';

type UpdateUserProfileRequest = {
  birthYear?: number;
  sex?: 'male' | 'female';
};

export const updateUserProfile = async (userId: string, input: UpdateUserProfileRequest): Promise<User> => {
  return apiRequest<User>(`/users/${userId}`, {
    method: 'PATCH',
    body: input,
  });
};
