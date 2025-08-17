import { config } from '../../config';
import { MedicalRecord, UpdateMedicalRecordRequest } from '../types/medicalRecord';

type UpdateMedicalRecordRequestWithToken = UpdateMedicalRecordRequest & {
  accessToken: string;
  recordId: string;
};

export const updateMedicalRecord = async (input: UpdateMedicalRecordRequestWithToken): Promise<MedicalRecord> => {
  const { accessToken, recordId, ...requestData } = input;

  const response = await fetch(`${config.backendUrl}/medical-records/${recordId}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${accessToken}`,
    },
    body: JSON.stringify(requestData),
  });

  if (!response.ok) {
    throw new Error('Failed to update medical record');
  }

  const data = await response.json();

  return data as MedicalRecord;
};
