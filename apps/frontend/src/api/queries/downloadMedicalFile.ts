import { config } from '../../config';
import { DownloadMedicalFileResponse } from '../types/medicalRecord';

type DownloadMedicalFileRequest = {
  accessToken: string;
  fileId: string;
};

export const downloadMedicalFile = async (input: DownloadMedicalFileRequest): Promise<DownloadMedicalFileResponse> => {
  const { accessToken, fileId } = input;

  const response = await fetch(`${config.backendUrl}/medical-files/${fileId}/download`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${accessToken}`,
    },
  });

  if (!response.ok) {
    throw new Error('Failed to get download URL');
  }

  const data = await response.json();

  return data as DownloadMedicalFileResponse;
};
