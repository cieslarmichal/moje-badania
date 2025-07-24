import type { Email, EmailStatus, EmailType } from '../types/email.ts';

export interface CreateEmailData {
  readonly payload: string;
  readonly type: EmailType;
  readonly status?: EmailStatus;
}

export interface EmailRepository {
  create(emailData: CreateEmailData): Promise<Email>;
  updateStatus(id: string, status: EmailStatus): Promise<Email | null>;
  findAllPending(): Promise<Email[]>;
  findById(id: string): Promise<Email | null>;
}
