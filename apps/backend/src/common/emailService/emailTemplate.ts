import type { Config } from '../../core/config.ts';

export type EmailTemplateName = keyof Config['resend']['emails'];

export interface VerifyAccountEmailTemplateData {
  readonly verificationLink: string;
  readonly name: string;
}

export interface ResetPasswordEmailTemplateData {
  readonly resetPasswordLink: string;
  readonly name: string;
}

export type EmailTemplateData = VerifyAccountEmailTemplateData | ResetPasswordEmailTemplateData;

export interface EmailTemplate {
  readonly data: EmailTemplateData;
  readonly name: EmailTemplateName;
}
