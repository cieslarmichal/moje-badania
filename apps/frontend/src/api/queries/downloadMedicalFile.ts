import { apiRequest } from '../apiRequest';
import { DownloadMedicalFileResponse } from '../types/medicalRecord';

type DownloadMedicalFileRequest = {
  fileId: string;
};

export const downloadMedicalFile = async (input: DownloadMedicalFileRequest): Promise<DownloadMedicalFileResponse> => {
  const { fileId } = input;

  return apiRequest<DownloadMedicalFileResponse>(`/medical-files/${fileId}/download`, {
    method: 'GET',
  });
};
