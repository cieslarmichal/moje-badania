import { z } from 'zod';

// Prosta mapa błędów dla języka polskiego
const customErrorMap: z.ZodErrorMap = (issue, ctx) => {
  switch (issue.code) {
    case z.ZodIssueCode.invalid_type:
      if (issue.expected === 'string') {
        return { message: 'To pole jest wymagane' };
      }
      break;
    case z.ZodIssueCode.too_small:
      if (issue.type === 'string') {
        if (issue.minimum === 1) {
          return { message: 'To pole jest wymagane' };
        }
        return { message: `Minimum ${issue.minimum} znaków` };
      }
      break;
    case z.ZodIssueCode.too_big:
      if (issue.type === 'string') {
        return { message: `Maksimum ${issue.maximum} znaków` };
      }
      break;
    case z.ZodIssueCode.invalid_string:
      if (issue.validation === 'email') {
        return { message: 'Niepoprawny adres e-mail' };
      }
      break;
    default:
      break;
  }
  return { message: ctx.defaultError };
};

z.setErrorMap(customErrorMap);

export { z };
