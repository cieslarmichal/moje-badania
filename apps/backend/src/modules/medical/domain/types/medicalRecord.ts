export const medicalRecordTypes = {
  labTests: 'labTests', // Badania laboratoryjne (krew, mocz, kał)
  xRay: 'xRay',
  mri: 'mri',
  ctScan: 'ctScan',
  ultrasound: 'ultrasound',
  ecg: 'ecg', // EKG
  echo: 'echo', // Echokardiografia
  pathology: 'pathology', // Badanie histopatologiczne
  cytology: 'cytology', // Badanie cytologiczne
  endoscopy: 'endoscopy', // Endoskopia
  colonoscopy: 'colonoscopy', // Kolonoskopia
  gastroscopy: 'gastroscopy', // Gastroskopia
  mammography: 'mammography', // Mammografia
  dexa: 'dexa', // Densytometria (badanie gęstości kości)
  spirometry: 'spirometry', // Spirometria (badanie płuc)
  holter: 'holter', // Holter EKG
  audiometry: 'audiometry', // Audiometria (badanie słuchu)
  ophthalmology: 'ophthalmology', // Badanie okulistyczne
  dermatology: 'dermatology', // Badanie dermatologiczne
  doctorVisit: 'doctorVisit', // Wizyta u lekarza
  other: 'other',
} as const;

export type MedicalRecordType = (typeof medicalRecordTypes)[keyof typeof medicalRecordTypes];

export interface MedicalRecord {
  readonly id: string;
  readonly userId: string;
  readonly fileId: string;
  readonly fileName: string;
  readonly categoryId: MedicalRecordType;
  readonly notes: string;
  readonly examinedBy: string;
  readonly examinedAt: Date;
  readonly createdAt: Date;
}
