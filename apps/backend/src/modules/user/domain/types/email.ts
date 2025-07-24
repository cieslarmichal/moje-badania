export interface Email {
  readonly id: string;
  readonly payload: string;
  readonly type: string;
  readonly status: string;
  readonly createdAt: Date;
}

export type EmailStatus = 'pending' | 'sent' | 'failed';
export type EmailType = 'verification' | 'welcome' | 'password-reset';
