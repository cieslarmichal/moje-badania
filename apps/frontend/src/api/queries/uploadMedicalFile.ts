import { config } from '../../config';
import { UploadMedicalFileResponse } from '../types/medicalRecord';

type UploadMedicalFileRequest = {
  accessToken: string;
  file: File;
};

export const uploadMedicalFile = async (input: UploadMedicalFileRequest): Promise<UploadMedicalFileResponse> => {
  const { accessToken, file } = input;

  const formData = new FormData();
  formData.append('file', file);

  const response = await fetch(`${config.backendUrl}/medical-files`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
    body: formData,
  });

  if (!response.ok) {
    throw new Error('Failed to upload medical file');
  }

  const data = await response.json();

  return data as UploadMedicalFileResponse;
};
