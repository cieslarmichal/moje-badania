export interface MedicalRecordCategory {
  readonly id: string;
  readonly name: string;
  readonly slug: string;
}

export interface MedicalFile {
  readonly id: string;
  readonly userId: string;
  readonly name: string;
  readonly size: string;
  readonly createdAt: string;
}

export interface MedicalRecord {
  readonly id: string;
  readonly userId: string;
  readonly fileId: string;
  readonly file?: MedicalFile;
  readonly name: string;
  readonly categoryId: string;
  readonly category?: MedicalRecordCategory;
  readonly notes?: string;
  readonly examinedBy: string;
  readonly examinedAt: string;
  readonly createdAt: string;
}

export interface MedicalRecordsResponse {
  readonly data: MedicalRecord[];
  readonly total: number;
}

export interface MedicalRecordCategoriesResponse {
  readonly data: MedicalRecordCategory[];
  readonly total: number;
}

export interface LabParameter {
  readonly id: string;
  readonly name: string;
  readonly unit: string;
}

export interface LabParametersResponse {
  readonly data: LabParameter[];
  readonly total: number;
}

export interface LabResult {
  readonly id: string;
  readonly medicalRecordId: string;
  readonly parameterId: string;
  readonly value: number;
  readonly normalMin?: number;
  readonly normalMax?: number;
  readonly examinedAt: string;
}

export interface CreateMedicalRecordRequest {
  readonly fileId: string;
  readonly name: string;
  readonly categoryId: string;
  readonly notes?: string;
  readonly examinedBy: string;
  readonly examinedAt: string;
  readonly labResults?: Array<{
    readonly parameterId: string;
    readonly value: string;
    readonly normalMin?: number;
    readonly normalMax?: number;
  }>;
}

export interface UpdateMedicalRecordRequest {
  readonly name: string;
  readonly categoryId: string;
  readonly notes?: string;
  readonly examinedBy: string;
  readonly examinedAt: string;
}

export interface UploadMedicalFileResponse {
  readonly fileId: string;
}

export interface DownloadMedicalFileResponse {
  readonly downloadUrl: string;
}
