'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useContext, useState, useEffect } from 'react';
import { Button } from '@/components/ui/Button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/Form';
import { Input } from '@/components/ui/Input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/Select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/Tooltip';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/Dialog';
import { z } from '../common/zod';
import { AuthContext } from '../context/AuthContext';
import { updateUserProfile } from '../api/queries/updateUserProfile';
import { updateUserPassword } from '../api/queries/updateUserPassword';
import { deleteUser } from '../api/queries/deleteUser';
import { EyeIcon, EyeOffIcon, HelpCircle, User, Lock, InfoIcon } from 'lucide-react';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';

const profileSchema = z.object({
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
});

const passwordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Aktualne hasło jest wymagane'),
    newPassword: z
      .string()
      .min(8, 'Hasło musi mieć co najmniej 8 znaków')
      .max(64)
      .regex(/[a-z]/, 'Hasło musi zawierać co najmniej jedną małą literę')
      .regex(/[A-Z]/, 'Hasło musi zawierać co najmniej jedną wielką literę')
      .regex(/\d/, 'Hasło musi zawierać co najmniej jedną cyfrę')
      .regex(/[!@#$%^&*(),.?":{}|<>]/, 'Hasło musi zawierać co najmniej jeden znak specjalny.'),
    confirmPassword: z.string(),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: 'Hasła muszą być takie same',
    path: ['confirmPassword'],
  })
  .refine((data) => data.newPassword !== data.currentPassword, {
    message: 'Nowe hasło musi być różne od aktualnego hasła',
    path: ['newPassword'],
  });

type ProfileFormValues = z.infer<typeof profileSchema>;
type PasswordFormValues = z.infer<typeof passwordSchema>;

export default function MyProfilePage() {
  const { userData, refreshUserData, clearUserData } = useContext(AuthContext);
  const navigate = useNavigate();
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const profileForm = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    mode: 'onTouched',
    defaultValues: {
      birthDate: userData?.birthDate ? formatDateForInput(userData.birthDate) : '',
      sex: userData?.sex as 'male' | 'female' | undefined,
    },
  });

  const passwordForm = useForm<PasswordFormValues>({
    resolver: zodResolver(passwordSchema),
    mode: 'onTouched',
    defaultValues: {
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    },
  });

  useEffect(() => {
    if (userData) {
      profileForm.reset({
        birthDate: userData.birthDate ? formatDateForInput(userData.birthDate) : '',
        sex: userData.sex as 'male' | 'female' | undefined,
      });
    }
  }, [userData, profileForm]);

  function formatDateForInput(isoDate: string): string {
    const date = new Date(isoDate);
    const day = date.getDate().toString().padStart(2, '0');
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const year = date.getFullYear();
    return `${day}-${month}-${year}`;
  }

  function formatDateForApi(dateString: string): string {
    const [day, month, year] = dateString.split('-').map(Number);
    return new Date(year, month - 1, day).toISOString();
  }

  const handleDateChange = (value: string, onChange: (value: string) => void) => {
    // Handle the case where user deletes a dash - we should delete the digit before it
    const currentValue = profileForm.getValues('birthDate') || '';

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

  async function onProfileSubmit(values: ProfileFormValues) {
    if (!userData) return;

    try {
      const updateData: { birthDate?: string; sex?: 'male' | 'female' } = {};
      if (values.birthDate) {
        updateData.birthDate = formatDateForApi(values.birthDate);
      }
      if (values.sex) {
        updateData.sex = values.sex;
      }

      await updateUserProfile(userData.id, updateData);

      // Refresh user data
      await refreshUserData();

      profileForm.reset(values);

      toast.success('Profil został zaktualizowany pomyślnie');
    } catch {
      profileForm.setError('root', {
        message: 'Wystąpił błąd podczas aktualizacji profilu',
      });
    }
  }

  async function onDeleteAccount() {
    if (!userData) return;

    try {
      setIsDeleting(true);
      await deleteUser(userData.id);
      await clearUserData();

      toast.success('Konto zostało usunięte pomyślnie');

      navigate('/');
    } catch (error) {
      console.error('Error deleting account:', error);
      toast.error('Wystąpił błąd podczas usuwania konta');
    } finally {
      setIsDeleting(false);
      setShowDeleteDialog(false);
    }
  }

  async function onPasswordSubmit(values: PasswordFormValues) {
    if (!userData) return;

    try {
      await updateUserPassword(userData.id, {
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
      });

      passwordForm.reset();

      toast.success('Hasło zostało zmienione pomyślnie');
    } catch {
      passwordForm.setError('root', {
        message: 'Wystąpił błąd podczas zmiany hasła. Sprawdź czy aktualne hasło jest poprawne.',
      });
    }
  }

  if (!userData) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-slate-500">Ładowanie danych użytkownika...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-72px)] bg-slate-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900 mb-2">Mój profil</h1>
          <p className="text-slate-600">Zarządzaj swoimi danymi osobowymi i ustawieniami konta</p>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Profile Information Card */}
          <Card className="bg-white border-slate-200 flex flex-col">
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="p-2 bg-teal-100 rounded-lg">
                  <User className="w-5 h-5 text-teal-600" />
                </div>
                <div>
                  <CardTitle className="text-slate-900">Dane osobowe</CardTitle>
                  <CardDescription className="text-slate-600">Aktualizuj swoje podstawowe informacje</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="flex-1 flex flex-col">
              <Form {...profileForm}>
                <form
                  onSubmit={profileForm.handleSubmit(onProfileSubmit)}
                  className="space-y-4 flex-1 flex flex-col"
                >
                  <div className="space-y-4 flex-1">
                    {/* Email (read-only) */}
                    <div>
                      <label className="text-sm font-medium text-gray-700 mb-2 block">Adres e-mail</label>
                      <Input
                        value={userData.email}
                        disabled
                        className="h-11 border-gray-200 bg-gray-50 text-gray-500"
                      />
                      <p className="text-xs text-gray-500 mt-1">Adres e-mail nie może być zmieniony</p>
                    </div>

                    <FormField
                      control={profileForm.control}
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
                      control={profileForm.control}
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
                                  Informacja o płci jest niezbędna do ustalania norm referencyjnych w badaniach
                                  laboratoryjnych oraz do sugerowania odpowiednich badań profilaktycznych.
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

                    {profileForm.formState.errors.root && (
                      <div className="text-sm text-red-600 bg-red-50 p-3 rounded-md border border-red-200">
                        {profileForm.formState.errors.root.message}
                      </div>
                    )}
                  </div>

                  <Button
                    type="submit"
                    className="w-full h-11 bg-teal-600 hover:bg-teal-700 text-white font-medium"
                    disabled={profileForm.formState.isSubmitting}
                  >
                    {profileForm.formState.isSubmitting ? 'Zapisywanie...' : 'Zapisz zmiany'}
                  </Button>
                </form>
              </Form>
            </CardContent>
          </Card>

          {/* Password Change Card */}
          <Card className="bg-white border-slate-200 flex flex-col">
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="p-2 bg-teal-100 rounded-lg">
                  <Lock className="w-5 h-5 text-teal-600" />
                </div>
                <div>
                  <CardTitle className="text-slate-900">Zmiana hasła</CardTitle>
                  <CardDescription className="text-slate-600">Aktualizuj hasło do swojego konta</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="flex-1 flex flex-col">
              <Form {...passwordForm}>
                <form
                  onSubmit={passwordForm.handleSubmit(onPasswordSubmit)}
                  className="space-y-4 flex-1 flex flex-col"
                >
                  <div className="space-y-7 flex-1">
                    <FormField
                      control={passwordForm.control}
                      name="currentPassword"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-sm font-medium text-gray-700">Aktualne hasło</FormLabel>
                          <FormControl>
                            <div className="relative">
                              <Input
                                placeholder="Wprowadź aktualne hasło"
                                type={showCurrentPassword ? 'text' : 'password'}
                                className="h-11 border-gray-200 focus:border-teal-500 focus:ring-teal-500/20 placeholder:text-gray-400 pr-10"
                                {...field}
                              />
                              <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                                onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                                tabIndex={-1}
                              >
                                {showCurrentPassword ? (
                                  <EyeOffIcon className="h-4 w-4 text-gray-400" />
                                ) : (
                                  <EyeIcon className="h-4 w-4 text-gray-400" />
                                )}
                              </Button>
                            </div>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={passwordForm.control}
                      name="newPassword"
                      render={({ field }) => (
                        <FormItem>
                          <div className="flex items-center gap-2">
                            <FormLabel className="text-sm font-medium text-gray-700">Nowe hasło</FormLabel>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <InfoIcon className="w-4 h-4 text-gray-400 hover:text-gray-600 cursor-help" />
                              </TooltipTrigger>
                              <TooltipContent
                                side="top"
                                className="max-w-xs"
                              >
                                <p>
                                  Hasło musi zawierać co najmniej 8 znaków, jedną małą literę, jedną wielką literę,
                                  jedną cyfrę i jeden znak specjalny.
                                </p>
                              </TooltipContent>
                            </Tooltip>
                          </div>
                          <FormControl>
                            <div className="relative">
                              <Input
                                placeholder="Minimum 8 znaków"
                                type={showNewPassword ? 'text' : 'password'}
                                className="h-11 border-gray-200 focus:border-teal-500 focus:ring-teal-500/20 placeholder:text-gray-400 pr-10"
                                {...field}
                              />
                              <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                                onClick={() => setShowNewPassword(!showNewPassword)}
                                tabIndex={-1}
                              >
                                {showNewPassword ? (
                                  <EyeOffIcon className="h-4 w-4 text-gray-400" />
                                ) : (
                                  <EyeIcon className="h-4 w-4 text-gray-400" />
                                )}
                              </Button>
                            </div>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={passwordForm.control}
                      name="confirmPassword"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-sm font-medium text-gray-700">Potwierdź nowe hasło</FormLabel>
                          <FormControl>
                            <div className="relative">
                              <Input
                                placeholder="Powtórz nowe hasło"
                                type={showConfirmPassword ? 'text' : 'password'}
                                className="h-11 border-gray-200 focus:border-teal-500 focus:ring-teal-500/20 placeholder:text-gray-400 pr-10"
                                {...field}
                              />
                              <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                tabIndex={-1}
                              >
                                {showConfirmPassword ? (
                                  <EyeOffIcon className="h-4 w-4 text-gray-400" />
                                ) : (
                                  <EyeIcon className="h-4 w-4 text-gray-400" />
                                )}
                              </Button>
                            </div>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    {passwordForm.formState.errors.root && (
                      <div className="text-sm text-red-600 bg-red-50 p-3 rounded-md border border-red-200">
                        {passwordForm.formState.errors.root.message}
                      </div>
                    )}
                  </div>

                  <Button
                    type="submit"
                    className="w-full h-11 bg-teal-600 hover:bg-teal-700 text-white font-medium"
                    disabled={passwordForm.formState.isSubmitting}
                  >
                    {passwordForm.formState.isSubmitting ? 'Zmienianie hasła...' : 'Zmień hasło'}
                  </Button>
                </form>
              </Form>
            </CardContent>
          </Card>
        </div>

        {/* Discreet delete account option at the bottom */}
        <div className="mt-12 pt-8 border-t border-gray-200">
          <div className="flex justify-center">
            <Dialog
              open={showDeleteDialog}
              onOpenChange={setShowDeleteDialog}
            >
              <DialogTrigger asChild>
                <button className="text-sm text-gray-500 hover:text-gray-700 underline transition-colors px-4 py-2 rounded-md hover:bg-gray-50 cursor-pointer">
                  Usuń konto
                </button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-lg p-6">
                <DialogHeader className="space-y-3">
                  <DialogTitle className="text-gray-900 text-lg">Potwierdź usunięcie konta</DialogTitle>
                  <DialogDescription className="text-gray-600 text-sm leading-relaxed">
                    Czy na pewno chcesz usunąć swoje konto? Ta operacja jest nieodwracalna i spowoduje trwałe usunięcie
                    wszystkich Twoich danych.
                  </DialogDescription>
                </DialogHeader>
                <div className="bg-red-50 p-4 rounded-lg border border-red-200 my-6">
                  <p className="text-sm text-red-800 mb-3 font-medium">Usunięcie konta spowoduje:</p>
                  <ul className="text-sm text-red-700 list-disc list-inside space-y-2">
                    <li>Trwałe usunięcie wszystkich danych medycznych</li>
                    <li>Usunięcie wszystkich przesłanych plików</li>
                    <li>Brak możliwości odzyskania konta</li>
                  </ul>
                </div>
                <div className="flex gap-3 pt-2">
                  <Button
                    variant="outline"
                    onClick={() => setShowDeleteDialog(false)}
                    className="flex-1"
                    disabled={isDeleting}
                  >
                    Anuluj
                  </Button>
                  <Button
                    variant="destructive"
                    onClick={onDeleteAccount}
                    className="flex-1"
                    disabled={isDeleting}
                  >
                    {isDeleting ? 'Usuwanie...' : 'Usuń konto'}
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </div>
    </div>
  );
}
