import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from './ui/Button';
import { Input } from './ui/Input';
import { Textarea } from './ui/Textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/Select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from './ui/Dialog';
import { Form, FormField, FormItem, FormLabel, FormControl, FormMessage } from './ui/Form';
import { MedicalRecordCategory } from '../api/types/medicalRecord';
import { uploadMedicalFile } from '../api/queries/uploadMedicalFile';
import { createMedicalRecord } from '../api/queries/createMedicalRecord';
import { toast } from 'sonner';

const createMedicalRecordSchema = z.object({
  file: z.instanceof(File, { message: 'Plik jest wymagany' }),
  name: z.string().min(1, 'Nazwa jest wymagana'),
  categoryId: z.string().min(1, 'Kategoria jest wymagana'),
  notes: z.string().optional(),
  examinedBy: z.string().optional(),
  examinedAt: z.string().min(1, 'Data badania jest wymagana'),
});

type CreateMedicalRecordForm = z.infer<typeof createMedicalRecordSchema>;

interface AddMedicalRecordDialogProps {
  categories: MedicalRecordCategory[];
  onRecordAdded: () => void;
}

export const AddMedicalRecordDialog: React.FC<AddMedicalRecordDialogProps> = ({ categories, onRecordAdded }) => {
  const [open, setOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const form = useForm<CreateMedicalRecordForm>({
    resolver: zodResolver(createMedicalRecordSchema),
    defaultValues: {
      name: '',
      categoryId: '',
      notes: '',
      examinedBy: '',
      examinedAt: '',
    },
  });

  const onSubmit = async (data: CreateMedicalRecordForm) => {
    setIsLoading(true);
    try {
      const uploadResponse = await uploadMedicalFile({
        file: data.file,
      });

      await createMedicalRecord({
        fileId: uploadResponse.fileId,
        name: data.name,
        categoryId: data.categoryId,
        notes: data.notes || undefined,
        examinedBy: data.examinedBy || undefined,
        examinedAt: new Date(data.examinedAt).toISOString(),
      });

      toast.success('Dokument medyczny został dodany pomyślnie');
      form.reset();
      setOpen(false);
      onRecordAdded();
    } catch (error) {
      console.error('Error creating medical record:', error);
      toast.error('Błąd podczas dodawania dokumentu medycznego');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={setOpen}
    >
      <DialogTrigger asChild>
        <Button>Dodaj nowy dokument</Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader className="mb-4">
          <DialogTitle>Dodaj nowy dokument medyczny</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className="space-y-5"
          >
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nazwa dokumentu</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="np. Badanie krwi, RTG klatki piersiowej"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="file"
              render={({ field: { onChange, ...field } }) => (
                <FormItem>
                  <FormLabel>Plik</FormLabel>
                  <FormControl>
                    <div>
                      <div className="flex items-center gap-4">
                        <label
                          htmlFor="medical-file"
                          className="px-7 py-2.5 bg-teal-600 text-white text-sm font-medium rounded-lg cursor-pointer hover:bg-teal-700 transition-colors duration-200 shadow-sm"
                        >
                          Wybierz plik
                        </label>
                        <span className="text-sm text-gray-600 flex-1">
                          {form.watch('file')?.name || 'Nie wybrano pliku'}
                        </span>
                      </div>
                      <Input
                        id="medical-file"
                        type="file"
                        accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            const allowedTypes = [
                              'application/pdf',
                              'image/jpeg',
                              'image/jpg',
                              'image/gif',
                              'image/webp',
                              'image/svg+xml',
                              'image/bmp',
                              'image/tiff',
                              'image/x-icon',
                              'image/vnd.microsoft.icon',
                              'image/x-tga',
                              'image/x-pcx',
                              'image/x-png',
                              'image/x-portable-pixmap',
                              'image/x-portable-bitmap',
                              'image/x-portable-graymap',
                              'image/x-xbitmap',
                              'image/x-xpixmap',
                              'image/heic',
                              'image/heif',
                              'image/avif',
                              'image/png',
                              'application/msword',
                              'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                            ];
                            if (allowedTypes.includes(file.type)) {
                              onChange(file);
                              form.clearErrors('file');
                            } else {
                              form.setError('file', {
                                type: 'manual',
                                message: 'Niepoprawny typ pliku. Dozwolone: PDF, JPG, PNG, DOC, DOCX',
                              });
                            }
                          }
                        }}
                        name={field.name}
                        ref={field.ref}
                        onBlur={field.onBlur}
                        disabled={field.disabled}
                      />
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="categoryId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Kategoria</FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    defaultValue={field.value}
                  >
                    <FormControl>
                      <SelectTrigger className="w-full h-12">
                        <SelectValue placeholder="Wybierz kategorię" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {categories.map((category) => (
                        <SelectItem
                          key={category.id}
                          value={category.id}
                          className="cursor-pointer hover:bg-gray-100 focus:bg-gray-100"
                        >
                          {category.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="examinedAt"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Data badania</FormLabel>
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
                          if (year > currentYear) value = value.slice(0, 4) + currentYear.toString();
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

            <FormField
              control={form.control}
              name="examinedBy"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    Wykonujący badanie<span className="text-muted-foreground font-normal">(opcjonalnie)</span>
                  </FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Diagnostyka"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="notes"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    Notatki<span className="text-muted-foreground font-normal">(opcjonalnie)</span>
                  </FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Dodatkowe uwagi..."
                      className="resize-none"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex justify-end space-x-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setOpen(false)}
              >
                Anuluj
              </Button>
              <Button
                type="submit"
                disabled={isLoading}
              >
                {isLoading ? 'Dodawanie...' : 'Dodaj dokument'}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};
