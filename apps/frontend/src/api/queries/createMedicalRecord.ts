import { apiRequest } from '../apiRequest';
import { MedicalRecord, CreateMedicalRecordRequest } from '../types/medicalRecord';

export const createMedicalRecord = async (input: CreateMedicalRecordRequest): Promise<MedicalRecord> => {
  return apiRequest<MedicalRecord>('/medical-records', {
    method: 'POST',
    body: input,
  });
};
