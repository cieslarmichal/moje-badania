import { apiRequest } from '../apiRequest';
import { MedicalRecord } from '../types/medicalRecord';

interface GetMedicalRecordRequest {
  readonly accessToken: string;
  readonly id: string;
}

export const getMedicalRecord = async (request: GetMedicalRecordRequest): Promise<MedicalRecord> => {
  const { accessToken, id } = request;

  return apiRequest<MedicalRecord>(`/medical-records/${id}`, {
    method: 'GET',
    accessToken,
  });
};
