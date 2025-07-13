'use client';

import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/Tooltip';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Button } from '@/components/ui/Button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/Form';
import { Input } from '@/components/ui/Input';
import { registerCompany, registerStudent } from '../api/queries/register';
import { useState } from 'react';
import { z } from '../common/zod';
import { Checkbox } from '@/components/ui/Checkbox';
import { uploadImage } from '../api/queries/uploadImage';
import { EyeIcon, EyeOffIcon, InfoIcon } from 'lucide-react';
import { allowedImageTypes, maxImageSizeInBytes } from '../common/image';

const formSchema = z.union([
  z
    .object({
      isCompany: z.literal(false),
      firstName: z
        .string()
        .min(3)
        .max(64)
        .regex(/^[a-ząćęłńóśźż]+(-[a-ząćęłńóśźż]+)?$/i, 'Niepoprawne imię'),
      lastName: z
        .string()
        .min(3)
        .max(64)
        .regex(/^[a-ząćęłńóśźż]+(-[a-ząćęłńóśźż]+)?$/i, 'Niepoprawne nazwisko'),
      birthDate: z.string(),
      email: z.string().email().max(64),
      phone: z
        .string()
        .min(9)
        .max(15)
        .regex(/^\+?[0-9]{9,15}$/, 'Numer telefonu musi być poprawny'),
      password: z
        .string()
        .min(8)
        .max(64)
        .regex(/[a-z]/, 'Hasło musi zawierać co najmniej jedną małą literę')
        .regex(/[A-Z]/, 'Hasło musi zawierać co najmniej jedną wielką literę')
        .regex(/\d/, 'Hasło musi zawierać co najmniej jedną cyfrę'),
      passwordConfirmation: z.string(),
    })
    .refine((data) => data.password === data.passwordConfirmation, {
      message: 'Hasła muszą być takie same',
      path: ['passwordConfirmation'],
    }),
  z
    .object({
      isCompany: z.literal(true),
      name: z.string().min(3).max(100),
      logo: z.any().refine((file) => {
        if (!file) {
          return false;
        }

        if (file?.size > maxImageSizeInBytes) {
          return false;
        }

        return true;
      }, 'Logo musi być obrazkiem o rozmiarze do 10MB'),
      taxId: z
        .string()
        .length(10, 'NIP musi zawierać dokładnie 10 cyfr')
        .regex(/^\d+$/, 'NIP może zawierać tylko cyfry')
        .refine((value) => {
          const weights = [6, 5, 7, 2, 3, 4, 5, 6, 7];
          const digits = value.split('').map(Number);

          if (digits.length !== 10) {
            return false;
          }

          const checksum = digits.slice(0, 9).reduce((sum, digit, index) => sum + digit * weights[index], 0);

          const controlDigit = checksum % 11;

          return controlDigit === digits[9];
        }, 'NIP jest nieprawidłowy'),
      email: z.string().email().max(64),
      phone: z
        .string()
        .min(9)
        .max(15)
        .regex(/^\+?[0-9 ]{9,20}$/, 'Numer telefonu musi być poprawny'),
      password: z
        .string()
        .min(8)
        .max(64)
        .regex(/[a-z]/, 'Hasło musi zawierać co najmniej jedną małą literę')
        .regex(/[A-Z]/, 'Hasło musi zawierać co najmniej jedną wielką literę')
        .regex(/\d/, 'Hasło musi zawierać co najmniej jedną cyfrę'),
      passwordConfirmation: z.string(),
    })
    .superRefine(({ passwordConfirmation, password }, context) => {
      if (passwordConfirmation !== password) {
        context.addIssue({
          code: 'custom',
          message: 'Hasła muszą być takie same',
          path: ['passwordConfirmation'],
        });
      }
    }),
]);

type FormValues = z.infer<typeof formSchema>;

interface Props {
  onSuccess: () => void;
}

function parseDate(dateString: string): string {
  const [day, month, year] = dateString.split('/').map(Number);

  if (!day || !month || !year || day > 31 || month > 12 || year < 1900) {
    throw new Error('Invalid date format');
  }

  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

export default function RegisterForm({ onSuccess }: Props) {
  const [showPassword, setShowPassword] = useState(false);
  const [showPasswordConfirmation, setShowPasswordConfirmation] = useState(false);
  const [isCompany, setIsCompany] = useState(false);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    mode: 'onTouched',
    defaultValues: isCompany
      ? {
          isCompany: true,
          name: '',
          taxId: '',
          logo: null,
          email: '',
          phone: '',
          password: '',
          passwordConfirmation: '',
        }
      : {
          isCompany: false,
          firstName: '',
          lastName: '',
          birthDate: '',
          email: '',
          phone: '',
          password: '',
          passwordConfirmation: '',
        },
  });

  async function onSubmit(values: FormValues) {
    try {
      const payload = values.isCompany
        ? {
            email: values.email,
            password: values.password,
            name: values.name,
            logo: values.logo,
            taxId: values.taxId,
            phone: values.phone,
          }
        : {
            email: values.email,
            password: values.password,
            firstName: values.firstName,
            lastName: values.lastName,
            birthDate: parseDate(values.birthDate),
            phone: values.phone,
          };

      if (values.isCompany) {
        const logoUrl = await uploadImage(payload.logo as File);

        await registerCompany({
          email: payload.email,
          password: payload.password,
          name: payload.name as string,
          logoUrl: logoUrl,
          taxId: payload.taxId as string,
          phone: payload.phone,
        });
      } else {
        await registerStudent({
          email: payload.email,
          password: payload.password,
          firstName: payload.firstName as string,
          lastName: payload.lastName as string,
          birthDate: payload.birthDate as string,
          phone: payload.phone,
        });
      }

      onSuccess();
    } catch (error) {
      form.setError('root', {
        message: error instanceof Error ? error.message : 'Błąd podczas rejestracji',
      });
    }
  }

  return (
    <div>
      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(onSubmit)}
          className="space-y-5"
        >
          <FormField
            control={form.control}
            name="isCompany"
            render={({ field }) => (
              <FormItem className="flex flex-row items-center">
                <FormControl>
                  <Checkbox
                    id="isCompany"
                    className="border-2"
                    checked={field.value}
                    onCheckedChange={(checked) => {
                      setIsCompany(!!checked);
                      field.onChange(!!checked);
                    }}
                  />
                </FormControl>
                <div className="space-y-1 leading-none">
                  <FormLabel>Rejestruję się jako firma</FormLabel>
                </div>
              </FormItem>
            )}
          />

          {!isCompany && (
            <>
              <FormField
                control={form.control}
                name="firstName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Imię</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Imię"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="lastName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nazwisko</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Nazwisko"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="birthDate"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Data urodzenia</FormLabel>
                    <FormControl>
                      <Input
                        type="text"
                        placeholder="DD/MM/YYYY"
                        maxLength={10}
                        value={field.value || ''}
                        onChange={(e) => {
                          let value = e.target.value.replace(/\D/g, '');
                          if (value.length >= 2) {
                            const day = parseInt(value.slice(0, 2), 10);
                            if (day > 31) value = '31' + value.slice(2);
                          }

                          if (value.length >= 4) {
                            const month = parseInt(value.slice(2, 4), 10);
                            if (month > 12) value = value.slice(0, 2) + '12' + value.slice(4);
                          }

                          if (value.length >= 8) {
                            const year = parseInt(value.slice(4, 8), 10);
                            const currentYear = new Date().getFullYear();
                            if (year < 1900) value = value.slice(0, 4) + '1900';
                            if (year > currentYear) value = value.slice(0, 4) + currentYear.toString(); // Clamp year to current year
                          }

                          if (value.length > 2) value = value.slice(0, 2) + '/' + value.slice(2);
                          if (value.length > 5) value = value.slice(0, 5) + '/' + value.slice(5);

                          field.onChange(value);
                        }}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </>
          )}

          {isCompany && (
            <>
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nazwa firmy</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Nazwa firmy"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="taxId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>NIP</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="NIP"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="logo"
                render={() => (
                  <FormItem>
                    <FormLabel>Logo</FormLabel>
                    <FormControl>
                      <div>
                        <div className="flex items-center gap-4">
                          <label
                            htmlFor="logo"
                            className="px-4 py-2 bg-orange-700 text-white text-sm font-medium rounded-lg cursor-pointer hover:bg-orange-800"
                          >
                            Wybierz plik
                          </label>
                          <span className="text-sm text-gray-600">
                            {form.watch('logo')?.name || 'Nie wybrano pliku'}
                          </span>
                        </div>
                        <Input
                          id="logo"
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file && allowedImageTypes.includes(file.type)) {
                              form.setValue('logo', file, { shouldValidate: true });
                              form.clearErrors('logo');
                            } else {
                              form.setError('logo', {
                                type: 'manual',
                                message: 'Niepoprawny typ pliku.',
                              });
                            }
                          }}
                        />
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </>
          )}

          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Email</FormLabel>
                <FormControl>
                  <Input
                    placeholder="name@domain.com"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="phone"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Numer telefonu</FormLabel>
                <FormControl>
                  <Input
                    placeholder="+48 795 232 544"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="password"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="flex items-center gap-2">
                  Hasło
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <span className="text-gray-500 cursor-pointer">
                          <InfoIcon className="w-4 h-4" />
                        </span>
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>
                          Hasło musi zawierać co najmniej 8 znaków, jedną małą literę, jedną wielką literę i jedną
                          cyfrę.
                        </p>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                </FormLabel>
                <FormControl>
                  <div className="relative">
                    <Input
                      placeholder="Minimum 8 znaków"
                      type={showPassword ? 'text' : 'password'}
                      {...field}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute inset-y-0 right-3 flex items-center text-gray-500 cursor-pointer"
                      tabIndex={-1}
                    >
                      {showPassword ? <EyeOffIcon className="w-5 h-5" /> : <EyeIcon className="w-5 h-5" />}
                    </button>
                  </div>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="passwordConfirmation"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Powtórz hasło</FormLabel>
                <FormControl>
                  <div className="relative">
                    <Input
                      placeholder="Powtórz hasło"
                      type={showPasswordConfirmation ? 'text' : 'password'}
                      {...field}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPasswordConfirmation(!showPasswordConfirmation)}
                      className="absolute inset-y-0 right-3 flex items-center text-gray-500 cursor-pointer"
                      tabIndex={-1}
                    >
                      {showPasswordConfirmation ? <EyeOffIcon className="w-5 h-5" /> : <EyeIcon className="w-5 h-5" />}
                    </button>
                  </div>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <div className="flex justify-center w-full mt-8">
            <Button
              type="submit"
              className={'w-full px-6 py-6 sm:px-10 rounded-2xl font-medium bg-orange-700'}
            >
              Zarejestruj się
            </Button>
          </div>
        </form>
      </Form>
      {form.formState.errors.root && (
        <div className="text-red-600 text-sm mt-2">{form.formState.errors.root.message}</div>
      )}
    </div>
  );
}
