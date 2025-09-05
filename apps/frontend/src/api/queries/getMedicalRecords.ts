import { apiRequest } from '../apiRequest';
import { MedicalRecordsResponse } from '../types/medicalRecord';

type GetMedicalRecordsRequest = {
  page?: number;
  pageSize?: number;
  name?: string;
  categoryId?: string;
  sortField?: 'examinedAt';
  sortOrder?: 'asc' | 'desc';
};

export const getMedicalRecords = async (input: GetMedicalRecordsRequest): Promise<MedicalRecordsResponse> => {
  const { page = 1, pageSize = 10, name, categoryId, sortField, sortOrder } = input;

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

  if (sortField) {
    params.append('sortField', sortField);
  }

  if (sortOrder) {
    params.append('sortOrder', sortOrder);
  }

  return apiRequest<MedicalRecordsResponse>('/medical-records', {
    method: 'GET',
    params,
  });
};
