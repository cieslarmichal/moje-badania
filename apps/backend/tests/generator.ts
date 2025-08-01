import { fakerPL as faker } from '@faker-js/faker';
import { v7 as uuidv7 } from 'uuid';

import type { CreateBloodParameterData } from '../src/modules/medical/domain/repositories/bloodParameterRepository.ts';
import type { CreateBloodResultData } from '../src/modules/medical/domain/repositories/bloodResultRepository.ts';
import type { CreateMedicalRecordData } from '../src/modules/medical/domain/repositories/medicalRecordRepository.ts';
import type { MedicalRecordType } from '../src/modules/medical/domain/types/medicalRecord.ts';
import type { CreateUserData } from '../src/modules/user/domain/repositories/userRepository.ts';
import type { Gender } from '../src/modules/user/domain/types/user.ts';

export class Generator {
  public static email(): string {
    return faker.internet.email().toLowerCase();
  }

  public static number(min = 0, max = 100, precision = 1): number {
    return faker.number.float({
      min,
      max,
      multipleOf: precision,
    });
  }

  public static string(length: number): string {
    return faker.string.sample(length);
  }

  public static alphaString(length: number, casing: 'lower' | 'upper' = 'lower'): string {
    return faker.string.alpha({
      casing,
      length,
    });
  }

  public static numericString(length: number): string {
    return faker.string.numeric({
      length,
    });
  }

  public static uuid(): string {
    return uuidv7();
  }

  public static arrayElement<T>(array: T[]): T {
    return faker.helpers.arrayElement(array);
  }

  public static firstName(): string {
    return faker.person.firstName();
  }

  public static lastName(): string {
    return faker.person.lastName();
  }

  public static centPrice(): number {
    return Generator.number(10000, 100000);
  }

  public static phone(): string {
    return faker.phone.number({ style: 'international' });
  }

  public static word(): string {
    return faker.lorem.word();
  }

  public static boolean(): boolean {
    return faker.datatype.boolean();
  }

  public static password(): string {
    let password = faker.internet.password({
      length: 13,
    });

    password += Generator.alphaString(1, 'upper');

    password += Generator.alphaString(1, 'lower');

    password += Generator.numericString(1);

    return password;
  }

  public static sentences(count = 3): string {
    return faker.lorem.sentences(count);
  }

  public static words(count = 3): string {
    return faker.lorem.words(count);
  }

  public static futureDate(): Date {
    return faker.date.future();
  }

  public static soonDate(refDate: Date): Date {
    return faker.date.soon({
      days: 3,
      refDate,
    });
  }

  public static pastDate(): Date {
    return faker.date.past();
  }

  public static birthDate(): Date {
    return faker.date.between({
      from: '1970-01-01',
      to: '2006-01-01',
    });
  }

  public static gender(): Gender {
    return faker.helpers.arrayElement(['male', 'female']);
  }

  public static imageUrl(width = 200, height = 120): string {
    return faker.image.url({
      width,
      height,
    });
  }

  public static medicalRecordType(): MedicalRecordType {
    return faker.helpers.arrayElement(['blood_test', 'x_ray', 'mri', 'ct_scan', 'ultrasound', 'other']);
  }

  public static fileName(extension = 'pdf'): string {
    return faker.system.commonFileName(extension);
  }

  public static userData(input?: Partial<CreateUserData>): CreateUserData {
    return {
      email: Generator.email(),
      password: Generator.password(),
      firstName: Generator.firstName(),
      lastName: Generator.lastName(),
      birthDate: Generator.birthDate(),
      gender: Generator.gender(),
      ...input,
    };
  }

  public static medicalRecordData(
    input: Partial<CreateMedicalRecordData> & { userId: string; fileId: string },
  ): CreateMedicalRecordData {
    return {
      fileName: Generator.fileName(),
      type: Generator.medicalRecordType(),
      notes: Generator.sentences(2),
      examinedAt: Generator.pastDate(),
      examinedBy: Generator.firstName() + ' ' + Generator.lastName(),
      ...input,
    };
  }

  public static bloodParameterName(): string {
    const parameters = [
      'Hemoglobina',
      'Hematokryt',
      'Krwinki białe',
      'Krwinki czerwone',
      'Płytki krwi',
      'Glukoza',
      'Cholesterol całkowity',
      'Cholesterol HDL',
      'Cholesterol LDL',
      'Triglicerydy',
      'Kreatynina',
      'Mocznik',
      'Aminotransferaza alaninowa',
      'Aminotransferaza asparaginianowa',
      'Bilirubina całkowita',
      'Fosfataza alkaliczna',
      'Sód',
      'Potas',
      'Chlorki',
      'Dwutlenek węgla',
      'Białko całkowite',
      'Albuminy',
      'Żelazo',
      'Ferrytyna',
      'Witamina B12',
      'Kwas foliowy',
      'TSH',
      'Witamina D',
    ];
    return faker.helpers.arrayElement(parameters);
  }

  public static bloodParameterUnit(): string {
    const units = ['g/dL', 'mg/dL', 'mmol/L', 'U/L', 'mEq/L', '%', 'K/μL', 'M/μL', 'ng/mL', 'μg/dL'];
    return faker.helpers.arrayElement(units);
  }

  public static bloodParameterData(input?: Partial<CreateBloodParameterData>): CreateBloodParameterData {
    return {
      name: Generator.bloodParameterName(),
      unit: Generator.bloodParameterUnit(),
      ...input,
    };
  }

  public static bloodTestValue(): string {
    return Generator.number(1, 500, 0.1).toString();
  }

  public static bloodTestFlag(): string {
    const flags = ['Norma', 'Podwyższony', 'Obniżony'];
    return faker.helpers.arrayElement(flags);
  }

  public static bloodResultData(
    input: Partial<CreateBloodResultData> & { medicalRecordId: string; parameterId: string },
  ): CreateBloodResultData {
    const value = Generator.bloodTestValue();
    const normalMin = Generator.number(1, 100, 0.1).toString();
    const normalMax = Generator.number(150, 300, 0.1).toString();

    const flag = value < normalMin ? 'Obniżony' : value > normalMax ? 'Podwyższony' : 'Norma';

    return {
      value,
      normalMin,
      normalMax,
      flag,
      ...input,
    };
  }
}
