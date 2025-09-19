import { apiRequest } from '../apiRequest';
import { LabResult } from '../types/medicalRecord';

type GetLabResultsRequest = {
  userId: string;
  parameterId: string;
  examinedAfter?: string;
  examinedBefore?: string;
};

type GetLabResultsResponse = {
  data: LabResult[];
  total: number;
};

export const getLabResults = async (input: GetLabResultsRequest): Promise<GetLabResultsResponse> => {
  const { userId, parameterId, examinedAfter, examinedBefore } = input;

  const params = new URLSearchParams({
    userId,
    parameterId,
  });

  if (examinedAfter) {
    params.append('examinedAfter', examinedAfter);
  }

  if (examinedBefore) {
    params.append('examinedBefore', examinedBefore);
  }

  return apiRequest<GetLabResultsResponse>('/lab-results', {
    method: 'GET',
    params,
  });
};
