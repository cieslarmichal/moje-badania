import React, { useState, useContext } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from './ui/Button';
import { Input } from './ui/Input';
import { Textarea } from './ui/Textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/Select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from './ui/Dialog';
import { Form, FormField, FormItem, FormLabel, FormControl, FormMessage } from './ui/Form';
import { AuthContext } from '../context/AuthContext';
import { MedicalRecordCategory } from '../api/types/medicalRecord';
import { uploadMedicalFile } from '../api/queries/uploadMedicalFile';
import { createMedicalRecord } from '../api/queries/createMedicalRecord';
import { toast } from 'sonner';
import { format } from 'date-fns';

const createMedicalRecordSchema = z.object({
  file: z.instanceof(File, { message: 'Plik jest wymagany' }),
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
  const { accessToken } = useContext(AuthContext);
  const [open, setOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const form = useForm<CreateMedicalRecordForm>({
    resolver: zodResolver(createMedicalRecordSchema),
    defaultValues: {
      categoryId: '',
      notes: '',
      examinedBy: '',
      examinedAt: format(new Date(), 'yyyy-MM-dd'),
    },
  });

  const onSubmit = async (data: CreateMedicalRecordForm) => {
    if (!accessToken) {
      toast.error('Brak tokena autoryzacji');
      return;
    }

    setIsLoading(true);
    try {
      // Najpierw wgrywamy plik
      const uploadResponse = await uploadMedicalFile({
        accessToken,
        file: data.file,
      });

      // Następnie tworzymy rekord medyczny
      await createMedicalRecord({
        accessToken,
        fileId: uploadResponse.fileId,
        fileName: data.file.name,
        categoryId: data.categoryId,
        notes: data.notes || undefined,
        examinedBy: data.examinedBy || undefined,
        examinedAt: new Date(data.examinedAt).toISOString(),
      });

      toast.success('Rekord medyczny został dodany pomyślnie');
      form.reset();
      setOpen(false);
      onRecordAdded();
    } catch (error) {
      console.error('Error creating medical record:', error);
      toast.error('Błąd podczas dodawania rekordu medycznego');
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
        <Button>Dodaj nowy rekord</Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Dodaj nowy rekord medyczny</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className="space-y-4"
          >
            <FormField
              control={form.control}
              name="file"
              render={({ field: { onChange, ...field } }) => (
                <FormItem>
                  <FormLabel>Plik</FormLabel>
                  <FormControl>
                    <Input
                      type="file"
                      accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          onChange(file);
                        }
                      }}
                      name={field.name}
                      ref={field.ref}
                      onBlur={field.onBlur}
                      disabled={field.disabled}
                    />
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
                      <SelectTrigger>
                        <SelectValue placeholder="Wybierz kategorię" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {categories.map((category) => (
                        <SelectItem
                          key={category.id}
                          value={category.id}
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
                      type="date"
                      {...field}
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
                  <FormLabel>Badający (opcjonalnie)</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Dr Jan Kowalski"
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
                  <FormLabel>Notatki (opcjonalnie)</FormLabel>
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
                {isLoading ? 'Dodawanie...' : 'Dodaj rekord'}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};
