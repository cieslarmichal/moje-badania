import { OperationNotValidError } from '../../../common/errors/operationNotValidError.ts';
import type { UserRepository } from '../../user/domain/repositories/userRepository.ts';
import type { MedicalRecordRepository } from '../domain/repositories/medicalRecordRepository.ts';
import type { MedicalRecord } from '../domain/types/medicalRecord.ts';

export interface FindMedicalRecordsActionPayload {
  readonly userId: string;
  readonly page: number;
  readonly pageSize: number;
}

export class FindMedicalRecordsAction {
  private readonly userRepository: UserRepository;
  private readonly medicalRecordRepository: MedicalRecordRepository;

  public constructor(userRepository: UserRepository, medicalRecordRepository: MedicalRecordRepository) {
    this.userRepository = userRepository;
    this.medicalRecordRepository = medicalRecordRepository;
  }

  public async execute(payload: FindMedicalRecordsActionPayload): Promise<MedicalRecord[]> {
    const { userId, page, pageSize } = payload;

    const existingUser = await this.userRepository.findById(userId);

    if (!existingUser) {
      throw new OperationNotValidError({
        reason: 'User does not exist.',
        userId,
      });
    }

    const records = await this.medicalRecordRepository.findMany({
      userId,
      page,
      pageSize,
    });

    return records;
  }
}
