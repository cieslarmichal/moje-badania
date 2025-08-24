import { apiRequest } from '../apiRequest';
import { MedicalRecordsResponse } from '../types/medicalRecord';

type GetMedicalRecordsRequest = {
  accessToken: string;
  page?: number;
  pageSize?: number;
  name?: string;
  categoryId?: string;
};

export const getMedicalRecords = async (input: GetMedicalRecordsRequest): Promise<MedicalRecordsResponse> => {
  const { accessToken, page = 1, pageSize = 10, name, categoryId } = input;

  const params = new URLSearchParams({
    page: page.toString(),
    pageSize: pageSize.toString(),
  });

  if (name) {
    params.append('name', name);
  }

  if (categoryId && categoryId !== 'all') {
    params.append('categoryId', categoryId);
  }

  return apiRequest<MedicalRecordsResponse>('/medical-records', {
    method: 'GET',
    accessToken,
    params,
  });
};
