import { apiRequest } from '../apiRequest';

type SendVerificationEmailRequest = {
  email: string;
};

export const resendVerificationEmail = async (input: SendVerificationEmailRequest): Promise<void> => {
  await apiRequest<void>('/users/resend-verification-email', {
    method: 'POST',
    body: {
      email: input.email,
    },
  });
};
