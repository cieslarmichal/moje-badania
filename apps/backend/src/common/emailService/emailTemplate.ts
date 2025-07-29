import type { Config } from '../../core/config.ts';

export type EmailTemplateName = keyof Config['resend']['emails'];

export interface VerifyAccountEmailTemplateData {
  readonly verificationLink: string;
}

export interface ResetPasswordEmailTemplateData {
  readonly resetLink: string;
}

export type EmailTemplateData = VerifyAccountEmailTemplateData | ResetPasswordEmailTemplateData;

export interface EmailTemplate {
  readonly name: EmailTemplateName;
  readonly data: EmailTemplateData;
}
