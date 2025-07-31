export const medicalRecordTypes = {
  blood_test: 'blood_test',
  x_ray: 'x_ray',
  mri: 'mri',
  ct_scan: 'ct_scan',
  ultrasound: 'ultrasound',
  other: 'other',
} as const;

export type MedicalRecordType = (typeof medicalRecordTypes)[keyof typeof medicalRecordTypes];

export interface MedicalRecord {
  readonly id: string;
  readonly userId: string;
  readonly fileId: string;
  readonly fileName: string;
  readonly type: MedicalRecordType;
  readonly notes: string;
  readonly examinedBy: string;
  readonly examinedAt: Date;
  readonly createdAt: Date;
}
