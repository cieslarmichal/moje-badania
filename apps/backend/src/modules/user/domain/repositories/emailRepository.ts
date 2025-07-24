import type { EmailTemplateName } from '../../../../common/emailService/emailTemplate.ts';
import type { Email, EmailStatus } from '../types/email.ts';

export interface CreateEmailData {
  readonly recipient: string;
  readonly templateName: EmailTemplateName;
  readonly payload: string;
}

export interface EmailRepository {
  create(emailData: CreateEmailData): Promise<Email>;
  updateStatus(id: string, status: EmailStatus): Promise<Email | null>;
  findAllPending(): Promise<Email[]>;
  findById(id: string): Promise<Email | null>;
}
