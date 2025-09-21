import { apiRequest } from '../apiRequest';

type PreviewMedicalFileRequest = {
  fileId: string;
};

export interface PreviewMedicalFileResponse {
  readonly previewUrl: string;
}

export const previewMedicalFile = async (input: PreviewMedicalFileRequest): Promise<PreviewMedicalFileResponse> => {
  const { fileId } = input;

  return apiRequest<PreviewMedicalFileResponse>(`/medical-files/${fileId}/preview`, {
    method: 'GET',
  });
};
