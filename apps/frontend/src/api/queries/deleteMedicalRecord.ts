import { apiRequest } from '../apiRequest';

interface DeleteMedicalRecordRequest {
  recordId: string;
}

export const deleteMedicalRecord = async (input: DeleteMedicalRecordRequest): Promise<void> => {
  const { recordId } = input;

  await apiRequest<void>(`/medical-records/${recordId}`, {
    method: 'DELETE',
  });
};
