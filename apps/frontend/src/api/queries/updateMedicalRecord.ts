import { apiRequest } from '../apiRequest';
import { MedicalRecord, UpdateMedicalRecordRequest } from '../types/medicalRecord';

type UpdateMedicalRecordRequestWithToken = UpdateMedicalRecordRequest & {
  accessToken: string;
  recordId: string;
};

export const updateMedicalRecord = async (input: UpdateMedicalRecordRequestWithToken): Promise<MedicalRecord> => {
  const { accessToken, recordId, ...requestData } = input;

  return apiRequest<MedicalRecord>(`/medical-records/${recordId}`, {
    method: 'PUT',
    accessToken,
    body: JSON.stringify(requestData),
  });
};
