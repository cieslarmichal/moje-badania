import { apiRequest } from '../apiRequest';

type SendVerificationEmailRequest = {
  email: string;
};

export const resendVerificationEmail = async (input: SendVerificationEmailRequest): Promise<void> => {
  await apiRequest<void>('/users/resend-verification-email', {
    method: 'POST',
    requiresAuth: false,
    body: {
      email: input.email,
    },
  });
};
