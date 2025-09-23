import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from './ui/Button';
import { Input } from './ui/Input';
import { Textarea } from './ui/Textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/Select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from './ui/Dialog';
import { Form, FormField, FormItem, FormLabel, FormControl, FormMessage } from './ui/Form';
import { Popover, PopoverContent, PopoverTrigger } from './ui/Popover';
import { Calendar } from './ui/Calendar';
import { MedicalRecord, MedicalRecordCategory } from '../api/types/medicalRecord';
import { updateMedicalRecord } from '../api/queries/updateMedicalRecord';
import { toast } from 'sonner';
import { Calendar as CalendarIcon } from 'lucide-react';
import { cn } from '../lib/utils';
import { format } from 'date-fns';
import { pl } from 'date-fns/locale';

const updateMedicalRecordSchema = z.object({
  name: z
    .string()
    .min(1, 'Nazwa jest wymagana')
    .max(64, 'Maksymalnie 64 znaki')
    .regex(/^[^<>"'&]*$/, 'Nazwa zawiera niedozwolone znaki'),
  categoryId: z.string().min(1, 'Kategoria jest wymagana'),
  notes: z
    .string()
    .max(255, 'Maksymalnie 255 znaków')
    .regex(/^[^<>"'&]*$/, 'Notatki zawierają niedozwolone znaki')
    .optional(),
  examinedBy: z
    .string()
    .min(1, 'Osoba wykonująca badanie jest wymagana')
    .max(64, 'Maksymalnie 64 znaki')
    .regex(/^[a-zA-ZąćęłńóśźżĄĆĘŁŃÓŚŹŻ\s]*$/, 'Pole może zawierać tylko litery i spacje'),
  examinedAt: z.date({ required_error: 'Data badania jest wymagana' }),
});

type UpdateMedicalRecordForm = z.infer<typeof updateMedicalRecordSchema>;

interface EditMedicalRecordDialogProps {
  record: MedicalRecord;
  categories: MedicalRecordCategory[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onRecordUpdated: () => void;
}

export const EditMedicalRecordDialog: React.FC<EditMedicalRecordDialogProps> = ({
  record,
  categories,
  open,
  onOpenChange,
  onRecordUpdated,
}) => {
  const [isLoading, setIsLoading] = useState(false);
  const [datePickerOpen, setDatePickerOpen] = useState(false);

  const form = useForm<UpdateMedicalRecordForm>({
    mode: 'onTouched',
    resolver: zodResolver(updateMedicalRecordSchema),
    defaultValues: {
      name: '',
      categoryId: '',
      notes: '',
      examinedBy: '',
      examinedAt: undefined,
    },
  });

  // Update form values when record changes
  useEffect(() => {
    if (record && open) {
      form.reset({
        name: record.name,
        categoryId: record.categoryId,
        notes: record.notes || '',
        examinedBy: record.examinedBy || '',
        examinedAt: new Date(record.examinedAt),
      });
    }
  }, [record, open, form]);

  const onSubmit = async (data: UpdateMedicalRecordForm) => {
    setIsLoading(true);
    try {
      await updateMedicalRecord({
        recordId: record.id,
        name: data.name,
        categoryId: data.categoryId,
        notes: data.notes || undefined,
        examinedBy: data.examinedBy,
        examinedAt: new Date(data.examinedAt).toISOString(),
      });

      toast.success('Dokument medyczny został zaktualizowany pomyślnie');
      onOpenChange(false);
      onRecordUpdated();
    } catch (error) {
      console.error('Error updating medical record:', error);
      toast.error('Błąd podczas aktualizacji dokumentu medycznego');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
    >
      <DialogContent className="sm:max-w-6xl max-h-[95vh]">
        <DialogHeader className="mb-6">
          <DialogTitle>Edytuj dokument medyczny</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className="space-y-8"
          >
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem className="space-y-2">
                      <FormLabel>Nazwa dokumentu</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="np. Badanie krwi, RTG klatki piersiowej"
                          className="h-10"
                          {...field}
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
                    <FormItem className="space-y-2">
                      <FormLabel>Kategoria</FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        value={field.value}
                      >
                        <FormControl>
                          <SelectTrigger className="w-full h-10">
                            <SelectValue placeholder="Wybierz kategorię" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {categories.map((category) => (
                            <SelectItem
                              key={category.id}
                              value={category.id}
                              className="cursor-pointer hover:bg-accent hover:text-accent-foreground"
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
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
                <FormField
                  control={form.control}
                  name="examinedAt"
                  render={({ field }) => (
                    <FormItem className="space-y-2">
                      <FormLabel>Data badania</FormLabel>
                      <Popover
                        open={datePickerOpen}
                        onOpenChange={setDatePickerOpen}
                      >
                        <PopoverTrigger>
                          <FormControl>
                            <Button
                              type="button"
                              variant="outline"
                              className={cn(
                                // Match Input component styling without hover effects
                                'border-input flex h-10 w-full min-w-0 rounded-md border bg-transparent px-3 py-1 text-base md:text-sm shadow-xs transition-[color,box-shadow] outline-none',
                                'focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px]',
                                'text-left justify-between font-normal',
                                'hover:bg-transparent hover:border-input', // Remove hover effects
                                !field.value && 'text-muted-foreground/70',
                              )}
                            >
                              {field.value ? (
                                <span className="text-foreground">
                                  {format(field.value, 'dd/MM/yyyy', { locale: pl })}
                                </span>
                              ) : (
                                <span className="text-muted-foreground/70">Wybierz datę</span>
                              )}
                              <CalendarIcon className="h-4 w-4 text-muted-foreground/70" />
                            </Button>
                          </FormControl>
                        </PopoverTrigger>
                        <PopoverContent
                          className="w-auto p-0 border-gray-200 shadow-lg"
                          align="start"
                          side="bottom"
                          sideOffset={4}
                          avoidCollisions={true}
                          collisionPadding={16}
                        >
                          <Calendar
                            mode="single"
                            selected={field.value}
                            onSelect={(date) => {
                              field.onChange(date);
                              setDatePickerOpen(false); // Close the popover after selection
                            }}
                            disabled={(date) => date > new Date() || date < new Date('1900-01-01')}
                            initialFocus
                            className="border-0"
                          />
                        </PopoverContent>
                      </Popover>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="examinedBy"
                  render={({ field }) => (
                    <FormItem className="space-y-2">
                      <FormLabel>Wykonujący badanie</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="Diagnostyka"
                          className="h-10"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="notes"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      Notatki<span className="text-muted-foreground font-normal ml-1">(opcjonalnie)</span>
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
            </div>

            <div className="flex justify-end space-x-4 pt-6">
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
              >
                Anuluj
              </Button>
              <Button
                type="submit"
                disabled={isLoading}
              >
                {isLoading ? 'Aktualizowanie...' : 'Zaktualizuj dokument'}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};
