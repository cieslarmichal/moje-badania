import { config } from '../../config';
import { MedicalRecord, CreateMedicalRecordRequest } from '../types/medicalRecord';

type CreateMedicalRecordRequestWithToken = CreateMedicalRecordRequest & {
  accessToken: string;
};

export const createMedicalRecord = async (input: CreateMedicalRecordRequestWithToken): Promise<MedicalRecord> => {
  const { accessToken, ...requestData } = input;

  const response = await fetch(`${config.backendUrl}/medical-records`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${accessToken}`,
    },
    body: JSON.stringify(requestData),
  });

  if (!response.ok) {
    throw new Error('Failed to create medical record');
  }

  const data = await response.json();

  return data as MedicalRecord;
};
