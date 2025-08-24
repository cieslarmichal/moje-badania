import { apiRequest } from '../apiRequest';
import { User } from '../types/user';

type GetMyUserRequest = {
  accessToken: string;
};

export const getMyUser = async (input: GetMyUserRequest): Promise<User> => {
  return apiRequest<User>('/users/me', {
    method: 'GET',
    accessToken: input.accessToken,
  });
};
