'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

import { Button } from '@/components/ui/Button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/Form';
import { Input } from '@/components/ui/Input';
import { useNavigate } from 'react-router-dom';
import { resetPassword } from '../api/queries/resetPassword';

const formSchema = z.object({
  email: z.string().email().max(64),
});

type FormValues = z.infer<typeof formSchema>;

export interface Props {
  onSuccess: () => void;
}

export default function ResetPasswordForm({ onSuccess }: Props) {
  const navigate = useNavigate();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    mode: 'onTouched',
    defaultValues: {
      email: '',
    },
  });

  async function onSubmit(values: FormValues) {
    await resetPassword({ email: values.email });

    onSuccess();
  }

  return (
    <div className="px-6">
      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(onSubmit)}
          className="space-y-6"
        >
          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Adres e-mail</FormLabel>
                <FormControl>
                  <Input
                    placeholder="nazwa@domena.pl"
                    className="placeholder:text-gray-400"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <div className="flex justify-center w-full mt-8">
            <Button
              type="submit"
              className="w-full h-11 bg-teal-600 hover:bg-teal-700 disabled:bg-gray-300 disabled:text-gray-500 font-medium transition-all duration-200 shadow-sm hover:shadow-md mt-6"
              disabled={!form.formState.isValid}
            >
              Zresetuj hasło
            </Button>
          </div>
        </form>
        <div className="mt-3 text-center">
          <button
            onClick={() => navigate('/login')}
            className="text-sm text-teal-600 hover:text-teal-700 font-medium hover:underline transition-all duration-200 cursor-pointer"
          >
            Wróć do logowania
          </button>
        </div>
      </Form>
    </div>
  );
}
