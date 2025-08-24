import { apiRequest } from '../apiRequest';

interface DeleteMedicalRecordRequest {
  accessToken: string;
  recordId: string;
}

export const deleteMedicalRecord = async (input: DeleteMedicalRecordRequest): Promise<void> => {
  const { accessToken, recordId } = input;

  await apiRequest<void>(`/medical-records/${recordId}`, {
    method: 'DELETE',
    accessToken,
  });
};
