export interface TokenPayload {
  readonly userId: string;
  readonly email: string;
}

export type TokenType = 'access' | 'refresh' | 'accountVerification' | 'resetPassword';
