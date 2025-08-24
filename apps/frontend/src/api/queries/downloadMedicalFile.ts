import { apiRequest } from '../apiRequest';
import { DownloadMedicalFileResponse } from '../types/medicalRecord';

type DownloadMedicalFileRequest = {
  accessToken: string;
  fileId: string;
};

export const downloadMedicalFile = async (input: DownloadMedicalFileRequest): Promise<DownloadMedicalFileResponse> => {
  const { accessToken, fileId } = input;

  return apiRequest<DownloadMedicalFileResponse>(`/medical-files/${fileId}/download`, {
    method: 'GET',
    accessToken,
  });
};
