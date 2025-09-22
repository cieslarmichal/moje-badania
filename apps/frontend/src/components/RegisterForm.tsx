'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Button } from '@/components/ui/Button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/Form';
import { Input } from '@/components/ui/Input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/Select';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/Tooltip';
import { registerUser } from '../api/queries/register';
import { useState } from 'react';
import { z } from '../common/zod';
import { EyeIcon, EyeOffIcon, HelpCircle, InfoIcon } from 'lucide-react';

const formSchema = z
  .object({
    email: z.string().email('Niepoprawny adres e-mail').max(64),
    password: z
      .string()
      .min(8, 'Hasło musi mieć co najmniej 8 znaków')
      .max(64)
      .regex(/[a-z]/, 'Hasło musi zawierać co najmniej jedną małą literę')
      .regex(/[A-Z]/, 'Hasło musi zawierać co najmniej jedną wielką literę')
      .regex(/\d/, 'Hasło musi zawierać co najmniej jedną cyfrę')
      .regex(/[!@#$%^&*(),.?":{}|<>]/, 'Hasło musi zawierać co najmniej jeden znak specjalny.'),
    passwordConfirmation: z.string(),
    birthDate: z
      .string()
      .min(1, 'Data urodzenia jest wymagana')
      .regex(/^\d{2}-\d{2}-\d{4}$/, 'Data musi być w formacie DD-MM-YYYY')
      .refine((val) => {
        const [day, month, year] = val.split('-').map(Number);

        // Basic range checks first
        if (day < 1 || day > 31 || month < 1 || month > 12 || year < 1900) {
          return false;
        }

        const date = new Date(year, month - 1, day);

        // Check if date is valid (this catches invalid dates like 31st Feb)
        if (date.getDate() !== day || date.getMonth() !== month - 1 || date.getFullYear() !== year) {
          return false;
        }

        // Check if date is not in the future and not too old (125 years)
        const today = new Date();
        const minDate = new Date(today.getFullYear() - 125, today.getMonth(), today.getDate());

        return date <= today && date >= minDate;
      }, 'Niepoprawna data urodzenia'),
    sex: z.enum(['male', 'female'], {
      errorMap: () => ({ message: 'Płeć jest wymagana' }),
    }),
  })
  .refine((data) => data.password === data.passwordConfirmation, {
    message: 'Hasła muszą być takie same',
    path: ['passwordConfirmation'],
  });

type FormValues = z.infer<typeof formSchema>;

interface Props {
  onSuccess: () => void;
}

export default function RegisterForm({ onSuccess }: Props) {
  const [showPassword, setShowPassword] = useState(false);
  const [showPasswordConfirmation, setShowPasswordConfirmation] = useState(false);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    mode: 'onTouched',
    defaultValues: {
      email: '',
      password: '',
      passwordConfirmation: '',
      birthDate: '',
      sex: undefined as 'male' | 'female' | undefined,
    },
  });

  // Smart date input formatting with proper backspace handling
  const handleDateChange = (value: string, onChange: (value: string) => void) => {
    // Handle the case where user deletes a dash - we should delete the digit before it
    const currentValue = form.getValues('birthDate') || '';

    // If the new value is shorter and ends with a dash, remove the dash and the preceding digit
    if (value.length < currentValue.length && value.endsWith('-')) {
      value = value.slice(0, -1); // Remove the trailing dash
      if (value.length > 0) {
        value = value.slice(0, -1); // Remove the last digit too
      }
    }

    // Remove all non-digits
    const digits = value.replace(/\D/g, '');

    // Apply formatting with dashes
    let formatted = digits;

    if (digits.length >= 2) {
      formatted = digits.slice(0, 2) + '-' + digits.slice(2);
    }

    if (digits.length >= 4) {
      formatted = digits.slice(0, 2) + '-' + digits.slice(2, 4) + '-' + digits.slice(4, 8);
    }

    onChange(formatted);
  };

  async function onSubmit(values: FormValues) {
    try {
      // Convert DD-MM-YYYY to ISO date format
      const [day, month, year] = values.birthDate.split('-').map(Number);
      const birthDateISO = new Date(year, month - 1, day).toISOString();

      await registerUser({
        email: values.email,
        password: values.password,
        birthDate: birthDateISO,
        sex: values.sex,
      });

      onSuccess();
    } catch (error) {
      form.setError('root', {
        message: error instanceof Error ? error.message : 'Błąd podczas rejestracji',
      });
    }
  }

  return (
    <div className="px-6">
      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(onSubmit)}
          className="space-y-4"
        >
          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-sm font-medium text-gray-700">Adres e-mail</FormLabel>
                <FormControl>
                  <Input
                    placeholder="nazwa@domena.pl"
                    className="h-11 border-gray-200 focus:border-teal-500 focus:ring-teal-500/20 placeholder:text-gray-400"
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
                <div className="flex items-center gap-2">
                  <FormLabel className="text-sm font-medium text-gray-700">Data urodzenia</FormLabel>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <HelpCircle className="w-4 h-4 text-gray-400 hover:text-gray-600 cursor-help" />
                    </TooltipTrigger>
                    <TooltipContent
                      side="top"
                      className="max-w-xs"
                    >
                      <p>Data urodzenia jest potrzebna do sugerowania odpowiednich badań profilaktycznych.</p>
                    </TooltipContent>
                  </Tooltip>
                </div>
                <FormControl>
                  <Input
                    placeholder="DD-MM-YYYY"
                    className="h-11 border-gray-200 focus:border-teal-500 focus:ring-teal-500/20 placeholder:text-gray-400"
                    value={field.value || ''}
                    onChange={(e) => handleDateChange(e.target.value, field.onChange)}
                    onBlur={field.onBlur}
                    maxLength={10}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="sex"
            render={({ field }) => (
              <FormItem>
                <div className="flex items-center gap-2">
                  <FormLabel className="text-sm font-medium text-gray-700">Płeć</FormLabel>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <HelpCircle className="w-4 h-4 text-gray-400 hover:text-gray-600 cursor-help" />
                    </TooltipTrigger>
                    <TooltipContent
                      side="top"
                      className="max-w-xs"
                    >
                      <p>
                        Informacja o płci jest niezbędna do ustalania norm referencyjnych w badaniach laboratoryjnych
                        oraz do sugerowania odpowiednich badań profilaktycznych.
                      </p>
                    </TooltipContent>
                  </Tooltip>
                </div>
                <FormControl>
                  <Select
                    value={field.value || ''}
                    onValueChange={field.onChange}
                  >
                    <SelectTrigger className="h-11 border-gray-200 w-full">
                      <SelectValue placeholder="Wybierz płeć" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="female">Kobieta</SelectItem>
                      <SelectItem value="male">Mężczyzna</SelectItem>
                    </SelectContent>
                  </Select>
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
                <div className="flex items-center gap-2">
                  <FormLabel className="text-sm font-medium text-gray-700">Hasło</FormLabel>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <InfoIcon className="w-4 h-4 text-gray-400 hover:text-gray-600 cursor-help" />
                    </TooltipTrigger>
                    <TooltipContent
                      side="top"
                      className="max-w-xs"
                    >
                      <p>
                        Hasło musi zawierać co najmniej 8 znaków, jedną małą literę, jedną wielką literę, jedną cyfrę i
                        jeden znak specjalny.
                      </p>
                    </TooltipContent>
                  </Tooltip>
                </div>
                <FormControl>
                  <div className="relative">
                    <Input
                      placeholder="Minimum 8 znaków"
                      type={showPassword ? 'text' : 'password'}
                      className="h-11 border-gray-200 focus:border-teal-500 focus:ring-teal-500/20 placeholder:text-gray-400"
                      {...field}
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent text-gray-400"
                      onClick={() => setShowPassword(!showPassword)}
                      tabIndex={-1}
                    >
                      {showPassword ? <EyeOffIcon className="h-4 w-4" /> : <EyeIcon className="h-4 w-4" />}
                    </Button>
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
                <FormLabel className="text-sm font-medium text-gray-700">Potwierdź hasło</FormLabel>
                <FormControl>
                  <div className="relative">
                    <Input
                      placeholder="Powtórz hasło"
                      type={showPasswordConfirmation ? 'text' : 'password'}
                      className="h-11 border-gray-200 focus:border-teal-500 focus:ring-teal-500/20 placeholder:text-gray-400"
                      {...field}
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent text-gray-400"
                      onClick={() => setShowPasswordConfirmation(!showPasswordConfirmation)}
                      tabIndex={-1}
                    >
                      {showPasswordConfirmation ? <EyeOffIcon className="h-4 w-4" /> : <EyeIcon className="h-4 w-4" />}
                    </Button>
                  </div>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <Button
            type="submit"
            className="w-full h-11 bg-teal-600 hover:bg-teal-700 disabled:bg-gray-300 disabled:text-gray-500 font-medium transition-all duration-200 shadow-sm hover:shadow-md mt-6"
            disabled={!form.formState.isValid || form.formState.isSubmitting}
          >
            {form.formState.isSubmitting ? 'Rejestracja...' : 'Zarejestruj się'}
          </Button>
        </form>
      </Form>
      {form.formState.errors.root && (
        <div className="text-red-600 text-sm mt-3 text-center bg-red-50 border border-red-200 rounded-lg p-3">
          {form.formState.errors.root.message}
        </div>
      )}
    </div>
  );
}
