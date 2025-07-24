import { eq } from 'drizzle-orm';

import type { EmailTemplateName } from '../../../../common/emailService/emailTemplate.ts';
import { UuidService } from '../../../../common/uuid/uuidService.ts';
import type { Database } from '../../../../infrastructure/database/database.ts';
import { emails } from '../../../../infrastructure/database/schema.ts';
import type { CreateEmailData, EmailRepository } from '../../domain/repositories/emailRepository.ts';
import type { Email, EmailStatus } from '../../domain/types/email.ts';

export class EmailRepositoryImpl implements EmailRepository {
  private readonly database: Database;

  public constructor(database: Database) {
    this.database = database;
  }

  public async create(emailData: CreateEmailData): Promise<Email> {
    const [email] = await this.database.db
      .insert(emails)
      .values({
        id: UuidService.generateUuid(),
        recipient: emailData.recipient,
        payload: emailData.payload,
        templateName: emailData.templateName,
        status: 'pending',
      })
      .returning();

    if (!email) {
      throw new Error('Failed to create email');
    }

    return this.mapToEmail(email);
  }

  public async updateStatus(id: string, status: EmailStatus): Promise<Email> {
    const [email] = await this.database.db.update(emails).set({ status }).where(eq(emails.id, id)).returning();

    if (!email) {
      throw new Error('Failed to update email');
    }

    return this.mapToEmail(email);
  }

  public async findAllPending(): Promise<Email[]> {
    const result = await this.database.db.select().from(emails).where(eq(emails.status, 'pending'));

    return result.map((email) => this.mapToEmail(email));
  }

  public async findById(id: string): Promise<Email | null> {
    const [email] = await this.database.db.select().from(emails).where(eq(emails.id, id));

    if (!email) {
      return null;
    }

    return this.mapToEmail(email);
  }

  private mapToEmail(dbEmail: typeof emails.$inferSelect): Email {
    return {
      id: dbEmail.id,
      payload: dbEmail.payload,
      recipient: dbEmail.recipient,
      templateName: dbEmail.templateName as EmailTemplateName,
      status: dbEmail.status as EmailStatus,
      createdAt: dbEmail.createdAt,
    };
  }
}
