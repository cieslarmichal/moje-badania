import { OperationNotValidError } from '../../../common/errors/operationNotValidError.ts';
import type { UserRepository } from '../../user/domain/repositories/userRepository.ts';
import type { MedicalRecordRepository } from '../domain/repositories/medicalRecordRepository.ts';
import type { MedicalRecord } from '../domain/types/medicalRecord.ts';

export interface FindMedicalRecordsActionPayload {
  readonly userId: string;
  readonly categoryId?: string | undefined;
  readonly fileName?: string | undefined;
  readonly page: number;
  readonly pageSize: number;
}

export interface FindMedicalRecordsActionResult {
  readonly data: MedicalRecord[];
  readonly total: number;
}

export class FindMedicalRecordsAction {
  private readonly userRepository: UserRepository;
  private readonly medicalRecordRepository: MedicalRecordRepository;

  public constructor(userRepository: UserRepository, medicalRecordRepository: MedicalRecordRepository) {
    this.userRepository = userRepository;
    this.medicalRecordRepository = medicalRecordRepository;
  }

  public async execute(payload: FindMedicalRecordsActionPayload): Promise<FindMedicalRecordsActionResult> {
    const { userId, categoryId, fileName, page, pageSize } = payload;

    const existingUser = await this.userRepository.findById(userId);

    if (!existingUser) {
      throw new OperationNotValidError({
        reason: 'User does not exist.',
        userId,
      });
    }

    const [data, total] = await Promise.all([
      this.medicalRecordRepository.findMany({
        userId,
        categoryId,
        fileName,
        page,
        pageSize,
      }),
      this.medicalRecordRepository.count({
        userId,
        categoryId,
        fileName,
      }),
    ]);

    return { data, total };
  }
}
