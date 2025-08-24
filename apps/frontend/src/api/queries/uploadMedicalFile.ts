import { apiRequest } from '../apiRequest';
import { UploadMedicalFileResponse } from '../types/medicalRecord';

type UploadMedicalFileRequest = {
  accessToken: string;
  file: File;
};

export const uploadMedicalFile = async (input: UploadMedicalFileRequest): Promise<UploadMedicalFileResponse> => {
  const { accessToken, file } = input;

  const formData = new FormData();
  formData.append('file', file);

  return apiRequest<UploadMedicalFileResponse>('/medical-files', {
    method: 'POST',
    accessToken,
    body: formData,
  });
};
