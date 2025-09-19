import { apiRequest } from '../apiRequest';
import { LabParametersResponse } from '../types/medicalRecord';

type GetLabParametersRequest = {
  page?: number;
  pageSize?: number;
  name?: string;
  userId?: string;
};

export const getLabParameters = async (input: GetLabParametersRequest): Promise<LabParametersResponse> => {
  const { page = 1, pageSize = 100, name, userId } = input;

  const params = new URLSearchParams({
    page: page.toString(),
    pageSize: pageSize.toString(),
  });

  if (name) {
    params.append('name', name);
  }

  if (userId) {
    params.append('userId', userId);
  }

  return apiRequest<LabParametersResponse>('/lab-parameters', {
    method: 'GET',
    params,
  });
};
