import { config } from '../../config';
import { MedicalRecordsResponse } from '../types/medicalRecord';

type GetMedicalRecordsRequest = {
  accessToken: string;
  page?: number;
  pageSize?: number;
  fileName?: string;
  categoryId?: string;
};

export const getMedicalRecords = async (input: GetMedicalRecordsRequest): Promise<MedicalRecordsResponse> => {
  const { accessToken, page = 1, pageSize = 10, fileName, categoryId } = input;

  const params = new URLSearchParams({
    page: page.toString(),
    pageSize: pageSize.toString(),
  });

  if (fileName) {
    params.append('fileName', fileName);
  }

  if (categoryId && categoryId !== 'all') {
    params.append('categoryId', categoryId);
  }

  const response = await fetch(`${config.backendUrl}/medical-records?${params}`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${accessToken}`,
    },
  });

  if (!response.ok) {
    throw new Error('Failed to get medical records');
  }

  const data = await response.json();

  return data as MedicalRecordsResponse;
};
