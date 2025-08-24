import { apiRequest } from '../apiRequest';
import { MedicalRecord, CreateMedicalRecordRequest } from '../types/medicalRecord';

type CreateMedicalRecordRequestWithToken = CreateMedicalRecordRequest & {
  accessToken: string;
};

export const createMedicalRecord = async (input: CreateMedicalRecordRequestWithToken): Promise<MedicalRecord> => {
  const { accessToken, ...requestData } = input;

  return apiRequest<MedicalRecord>('/medical-records', {
    method: 'POST',
    accessToken,
    body: JSON.stringify(requestData),
  });
};
