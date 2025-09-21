import { apiRequest } from '../apiRequest';
import { MedicalRecord, UpdateMedicalRecordRequest } from '../types/medicalRecord';

type UpdateMedicalRecordRequestWithId = UpdateMedicalRecordRequest & {
  recordId: string;
};

export const updateMedicalRecord = async (input: UpdateMedicalRecordRequestWithId): Promise<MedicalRecord> => {
  const { recordId, ...requestData } = input;

  return apiRequest<MedicalRecord>(`/medical-records/${recordId}`, {
    method: 'PATCH',
    body: requestData,
  });
};
