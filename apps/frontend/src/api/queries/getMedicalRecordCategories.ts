import { config } from '../../config';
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

  const response = await fetch(`${config.backendUrl}/medical-record-categories?${params}`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${accessToken}`,
    },
  });

  if (!response.ok) {
    throw new Error('Failed to get medical record categories');
  }

  const data = await response.json();

  return data as MedicalRecordCategoriesResponse;
};
