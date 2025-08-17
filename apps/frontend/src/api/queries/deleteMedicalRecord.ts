import { config } from '../../config';

interface DeleteMedicalRecordRequest {
  accessToken: string;
  recordId: string;
}

export const deleteMedicalRecord = async (input: DeleteMedicalRecordRequest): Promise<void> => {
  const { accessToken, recordId } = input;

  const response = await fetch(`${config.backendUrl}/medical-records/${recordId}`, {
    method: 'DELETE',
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  if (!response.ok) {
    throw new Error('Failed to delete medical record');
  }
};
