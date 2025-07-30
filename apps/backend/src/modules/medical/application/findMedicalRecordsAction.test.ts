import { beforeEach, afterEach, describe, expect, it } from 'vitest';

import { Generator } from '../../../../tests/generator.ts';
import { OperationNotValidError } from '../../../common/errors/operationNotValidError.ts';
import { createConfig } from '../../../core/config.ts';
import { Database } from '../../../infrastructure/database/database.ts';
import { users, medicalRecords } from '../../../infrastructure/database/schema.ts';
import type { CreateUserData } from '../../user/domain/repositories/userRepository.ts';
import { UserRepositoryImpl } from '../../user/infrastructure/repositories/userRepositoryImpl.ts';
import type { CreateMedicalRecordData } from '../domain/repositories/medicalRecordRepository.ts';
import { MedicalRecordRepositoryImpl } from '../infrastructure/repositories/medicalRecordRepositoryImpl.ts';

import { FindMedicalRecordsAction, type FindMedicalRecordsActionPayload } from './findMedicalRecordsAction.ts';

describe('FindMedicalRecordsAction', () => {
  let database: Database;
  let userRepository: UserRepositoryImpl;
  let medicalRecordRepository: MedicalRecordRepositoryImpl;
  let action: FindMedicalRecordsAction;

  const config = createConfig();

  beforeEach(async () => {
    database = new Database({ url: config.database.url });
    userRepository = new UserRepositoryImpl(database);
    medicalRecordRepository = new MedicalRecordRepositoryImpl(database);

    action = new FindMedicalRecordsAction(userRepository, medicalRecordRepository);

    await database.db.delete(medicalRecords);
    await database.db.delete(users);
  });

  afterEach(async () => {
    await database.db.delete(medicalRecords);
    await database.db.delete(users);
    await database.close();
  });

  describe('execute', () => {
    it('returns medical records for existing user', async () => {
      const userData: CreateUserData = {
        email: Generator.email(),
        password: Generator.password(),
        firstName: Generator.firstName(),
        lastName: Generator.lastName(),
        birthDate: Generator.birthDate(),
      };

      const user = await userRepository.create(userData);

      const fileId1 = Generator.uuid();
      const fileId2 = Generator.uuid();
      const fileId3 = Generator.uuid();

      const medicalRecordData1: CreateMedicalRecordData = {
        userId: user.id,
        fileId: fileId1,
        fileName: 'test-file-1.pdf',
        type: 'blood_test',
        notes: Generator.sentences(2),
        examinedAt: Generator.pastDate(),
      };

      const medicalRecordData2: CreateMedicalRecordData = {
        userId: user.id,
        fileId: fileId2,
        fileName: 'test-file-2.pdf',
        type: 'x_ray',
        notes: Generator.sentences(2),
        examinedAt: Generator.pastDate(),
      };

      const medicalRecordData3: CreateMedicalRecordData = {
        userId: user.id,
        fileId: fileId3,
        fileName: 'test-file-3.pdf',
        type: 'mri',
        notes: Generator.sentences(2),
        examinedAt: Generator.pastDate(),
      };

      await medicalRecordRepository.create(medicalRecordData1);
      await medicalRecordRepository.create(medicalRecordData2);
      await medicalRecordRepository.create(medicalRecordData3);

      const payload: FindMedicalRecordsActionPayload = {
        userId: user.id,
        page: 1,
        pageSize: 10,
      };

      const result = await action.execute(payload);

      expect(result).toBeDefined();
      expect(Array.isArray(result)).toBe(true);
      expect(result).toHaveLength(3);
      expect(result.every((record) => record.userId === user.id)).toBe(true);
      expect(result.map((record) => record.fileId)).toContain(fileId1);
      expect(result.map((record) => record.fileId)).toContain(fileId2);
      expect(result.map((record) => record.fileId)).toContain(fileId3);
    });

    it('returns empty array when user has no medical records', async () => {
      const userData: CreateUserData = {
        email: Generator.email(),
        password: Generator.password(),
        firstName: Generator.firstName(),
        lastName: Generator.lastName(),
        birthDate: Generator.birthDate(),
      };

      const user = await userRepository.create(userData);

      const payload: FindMedicalRecordsActionPayload = {
        userId: user.id,
        page: 1,
        pageSize: 10,
      };

      const result = await action.execute(payload);

      expect(result).toBeDefined();
      expect(Array.isArray(result)).toBe(true);
      expect(result).toHaveLength(0);
    });

    it('throws OperationNotValidError when user does not exist', async () => {
      const nonExistentUserId = Generator.uuid();

      const payload: FindMedicalRecordsActionPayload = {
        userId: nonExistentUserId,
        page: 1,
        pageSize: 10,
      };

      await expect(action.execute(payload)).rejects.toThrow(OperationNotValidError);
    });

    it('respects pagination parameters', async () => {
      const userData: CreateUserData = {
        email: Generator.email(),
        password: Generator.password(),
        firstName: Generator.firstName(),
        lastName: Generator.lastName(),
        birthDate: Generator.birthDate(),
      };

      const user = await userRepository.create(userData);

      const fileIds = [];
      for (let i = 0; i < 5; i++) {
        const fileId = Generator.uuid();
        fileIds.push(fileId);

        const medicalRecordData: CreateMedicalRecordData = {
          userId: user.id,
          fileId,
          fileName: `test-file-${(i + 1).toString()}.pdf`,
          type: 'blood_test',
          notes: Generator.sentences(2),
          examinedAt: Generator.pastDate(),
        };

        await medicalRecordRepository.create(medicalRecordData);
      }

      const payload1: FindMedicalRecordsActionPayload = {
        userId: user.id,
        page: 1,
        pageSize: 2,
      };

      const result1 = await action.execute(payload1);

      expect(result1).toBeDefined();
      expect(Array.isArray(result1)).toBe(true);
      expect(result1.length).toBeLessThanOrEqual(2);

      const payload2: FindMedicalRecordsActionPayload = {
        userId: user.id,
        page: 2,
        pageSize: 2,
      };

      const result2 = await action.execute(payload2);

      expect(result2).toBeDefined();
      expect(Array.isArray(result2)).toBe(true);
      expect(result2.length).toBeLessThanOrEqual(2);

      const ids1 = result1.map((record) => record.id);
      const ids2 = result2.map((record) => record.id);
      const overlap = ids1.filter((id) => ids2.includes(id));
      expect(overlap).toHaveLength(0);
    });

    it('isolates records between different users', async () => {
      const userData1: CreateUserData = {
        email: Generator.email(),
        password: Generator.password(),
        firstName: Generator.firstName(),
        lastName: Generator.lastName(),
        birthDate: Generator.birthDate(),
      };

      const userData2: CreateUserData = {
        email: Generator.email(),
        password: Generator.password(),
        firstName: Generator.firstName(),
        lastName: Generator.lastName(),
        birthDate: Generator.birthDate(),
      };

      const user1 = await userRepository.create(userData1);
      const user2 = await userRepository.create(userData2);

      const fileId1 = Generator.uuid();
      const fileId2 = Generator.uuid();

      const medicalRecordData1: CreateMedicalRecordData = {
        userId: user1.id,
        fileId: fileId1,
        fileName: 'user1-file.pdf',
        type: 'blood_test',
        notes: Generator.sentences(2),
        examinedAt: Generator.pastDate(),
      };

      const medicalRecordData2: CreateMedicalRecordData = {
        userId: user2.id,
        fileId: fileId2,
        fileName: 'user2-file.pdf',
        type: 'x_ray',
        notes: Generator.sentences(2),
        examinedAt: Generator.pastDate(),
      };

      await medicalRecordRepository.create(medicalRecordData1);
      await medicalRecordRepository.create(medicalRecordData2);

      const payload1: FindMedicalRecordsActionPayload = {
        userId: user1.id,
        page: 1,
        pageSize: 10,
      };

      const result1 = await action.execute(payload1);

      expect(result1).toBeDefined();
      expect(result1).toHaveLength(1);
      expect(result1[0]?.userId).toBe(user1.id);
      expect(result1[0]?.fileId).toBe(fileId1);

      const payload2: FindMedicalRecordsActionPayload = {
        userId: user2.id,
        page: 1,
        pageSize: 10,
      };

      const result2 = await action.execute(payload2);

      expect(result2).toBeDefined();
      expect(result2).toHaveLength(1);
      expect(result2[0]?.userId).toBe(user2.id);
      expect(result2[0]?.fileId).toBe(fileId2);
    });
  });
});
