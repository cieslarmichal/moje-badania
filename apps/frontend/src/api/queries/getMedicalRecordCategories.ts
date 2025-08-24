import { apiRequest } from '../apiRequest';
import { MedicalRecordCategoriesResponse } from '../types/medicalRecord';

type GetMedicalRecordCategoriesRequest = {
  accessToken: string;
  page?: number;
  pageSize?: number;
  name?: string;
};

export const getMedicalRecordCategories = async (
  input: GetMedicalRecordCategoriesRequest,
): Promise<MedicalRecordCategoriesResponse> => {
  const { accessToken, page = 1, pageSize = 100, name } = input;

  const params = new URLSearchParams({
    page: page.toString(),
    pageSize: pageSize.toString(),
  });

  if (name) {
    params.append('name', name);
  }

  return apiRequest<MedicalRecordCategoriesResponse>('/medical-record-categories', {
    method: 'GET',
    accessToken,
    params,
  });
};
