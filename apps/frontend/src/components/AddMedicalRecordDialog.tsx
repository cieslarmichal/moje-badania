import React, { useState, useEffect, useMemo } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from './ui/Button';
import { Input } from './ui/Input';
import { Textarea } from './ui/Textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/Select';
import { Popover, PopoverContent, PopoverTrigger } from './ui/Popover';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from './ui/Dialog';
import { Form, FormField, FormItem, FormLabel, FormControl, FormMessage } from './ui/Form';
import { Calendar } from './ui/Calendar';
import { MedicalRecordCategory, LabParameter } from '../api/types/medicalRecord';
import { uploadMedicalFile } from '../api/queries/uploadMedicalFile';
import { createMedicalRecord } from '../api/queries/createMedicalRecord';
import { getLabParameters } from '../api/queries/getLabParameters';
import { toast } from 'sonner';
import { Plus, X, Search, Check, ChevronDown, Calendar as CalendarIcon, Upload, File as FileIcon } from 'lucide-react';
import { cn } from '../lib/utils';
import { format } from 'date-fns';
import { pl } from 'date-fns/locale';

const createMedicalRecordSchema = z.object({
  file: z.instanceof(File, { message: 'Plik jest wymagany' }),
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
  labResults: z
    .array(
      z.object({
        parameterId: z.string().min(1, 'Parametr jest wymagany'),
        value: z
          .string()
          .min(1, 'Wartość jest wymagana')
          .transform((val) => {
            // Convert comma decimal separator to dot for database compatibility
            return val.replace(',', '.');
          }),
        normalMin: z
          .union([z.string(), z.number()])
          .optional()
          .transform((val) => {
            if (val === undefined || val === '') return undefined;
            // Handle comma decimal separator
            const stringVal = typeof val === 'string' ? val.replace(',', '.') : val.toString();
            const num = typeof val === 'string' ? parseFloat(stringVal) : val;
            return isNaN(num) ? undefined : num;
          }),
        normalMax: z
          .union([z.string(), z.number()])
          .optional()
          .transform((val) => {
            if (val === undefined || val === '') return undefined;
            // Handle comma decimal separator
            const stringVal = typeof val === 'string' ? val.replace(',', '.') : val.toString();
            const num = typeof val === 'string' ? parseFloat(stringVal) : val;
            return isNaN(num) ? undefined : num;
          }),
      }),
    )
    .optional(),
});

type CreateMedicalRecordForm = z.infer<typeof createMedicalRecordSchema>;

interface AddMedicalRecordDialogProps {
  categories: MedicalRecordCategory[];
  onRecordAdded: () => void;
}

export const AddMedicalRecordDialog: React.FC<AddMedicalRecordDialogProps> = ({ categories, onRecordAdded }) => {
  const [open, setOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [labParameters, setLabParameters] = useState<LabParameter[]>([]);
  const [isLabCategory, setIsLabCategory] = useState(false);
  const [datePickerOpen, setDatePickerOpen] = useState(false);
  const [isDragOver, setIsDragOver] = useState(false);

  // Default form values
  const defaultFormValues = {
    name: '',
    categoryId: '',
    notes: '',
    examinedBy: '',
    examinedAt: undefined as Date | undefined,
    labResults: [],
  };

  // Form reset helper
  const resetForm = () => {
    form.reset(defaultFormValues);
  };

  // Range validation helper
  const validateRange = (index: number, minValue?: number, maxValue?: number) => {
    if (minValue !== undefined && maxValue !== undefined && minValue >= maxValue) {
      form.setError(`labResults.${index}.normalMin`, {
        type: 'manual',
        message: 'Wartość MIN musi być mniejsza niż MAX',
      });
    } else {
      form.clearErrors(`labResults.${index}.normalMin`);
    }
  };

  // Custom searchable select component for lab parameters
  const SearchableParameterSelect: React.FC<{
    value: string;
    onValueChange: (value: string) => void;
    placeholder?: string;
  }> = ({ value, onValueChange, placeholder = 'Wybierz parametr' }) => {
    const [open, setOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');

    const filteredParameters = useMemo(() => {
      if (!searchTerm) return labParameters;
      return labParameters.filter(
        (param) =>
          param.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          param.unit.toLowerCase().includes(searchTerm.toLowerCase()),
      );
    }, [searchTerm]);

    const selectedParameter = labParameters.find((p) => p.id === value);

    return (
      <Popover
        modal={false}
        open={open}
        onOpenChange={(newOpen) => {
          setOpen(newOpen);
          if (!newOpen) {
            setSearchTerm('');
          }
        }}
      >
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            role="combobox"
            aria-expanded={open}
            className="w-full justify-between h-9 font-normal"
          >
            {selectedParameter ? `${selectedParameter.name} (${selectedParameter.unit})` : placeholder}
            <ChevronDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
          </Button>
        </PopoverTrigger>
        <PopoverContent
          className="w-[400px] p-0"
          onOpenAutoFocus={(e) => e.preventDefault()}
        >
          <div className="p-2">
            <div className="relative">
              <Search className="absolute left-2 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Szukaj parametru..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onKeyDown={(e) => e.stopPropagation()}
                onMouseDown={(e) => e.stopPropagation()}
                className="pl-8"
                autoFocus
              />
            </div>
          </div>
          <div
            className="max-h-[300px] overflow-y-auto"
            onMouseDown={(e) => e.stopPropagation()}
            onScroll={(e) => e.stopPropagation()}
          >
            {filteredParameters.length === 0 ? (
              <div className="py-6 text-center text-sm text-muted-foreground">Nie znaleziono parametrów</div>
            ) : (
              filteredParameters.map((param) => (
                <div
                  key={param.id}
                  className={cn(
                    'flex items-center px-2 py-2 text-sm cursor-pointer hover:bg-accent hover:text-accent-foreground',
                    value === param.id && 'bg-accent',
                  )}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    onValueChange(param.id);
                    setSearchTerm('');
                    setOpen(false);
                  }}
                >
                  <Check className={cn('mr-2 h-4 w-4', value === param.id ? 'opacity-100' : 'opacity-0')} />
                  {param.name} ({param.unit})
                </div>
              ))
            )}
          </div>
        </PopoverContent>
      </Popover>
    );
  };

  const form = useForm<CreateMedicalRecordForm>({
    mode: 'onTouched',
    resolver: zodResolver(createMedicalRecordSchema),
    defaultValues: defaultFormValues,
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: 'labResults',
  });

  useEffect(() => {
    if (open) {
      fetchLabParameters();
    }
  }, [open]);

  const selectedCategoryId = form.watch('categoryId');
  useEffect(() => {
    const selectedCategory = categories.find((cat) => cat.id === selectedCategoryId);
    setIsLabCategory(selectedCategory?.name === 'Badania laboratoryjne');

    if (selectedCategory?.name !== 'Badania laboratoryjne') {
      form.setValue('labResults', []);
    }
  }, [selectedCategoryId, categories, form]);

  const fetchLabParameters = async () => {
    try {
      const response = await getLabParameters({ pageSize: 100 });
      setLabParameters(response.data);
    } catch (error) {
      console.error('Error fetching lab parameters:', error);
      toast.error('Błąd podczas pobierania parametrów laboratoryjnych');
    }
  };

  // Drag and drop handlers
  const handleDragEnter = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);

    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      const file = files[0];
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
        form.setValue('file', file);
        form.clearErrors('file');
        toast.success(`Plik ${file.name} został dodany`);
      } else {
        form.setError('file', {
          type: 'manual',
          message: 'Niepoprawny typ pliku. Dozwolone: PDF, JPG, PNG, DOC, DOCX',
        });
        toast.error('Niepoprawny typ pliku');
      }
    }
  };

  const addLabResult = () => {
    append({
      parameterId: '',
      value: '',
      normalMin: undefined,
      normalMax: undefined,
    });
  };

  const onSubmit = async (data: CreateMedicalRecordForm) => {
    setIsLoading(true);
    try {
      const uploadResponse = await uploadMedicalFile({ file: data.file });

      // Filter and prepare lab results
      const labResults = data.labResults
        ?.filter((lr) => lr.parameterId && lr.value)
        .map((lr) => ({
          parameterId: lr.parameterId,
          value: lr.value,
          normalMin: lr.normalMin,
          normalMax: lr.normalMax,
        }));

      await createMedicalRecord({
        fileId: uploadResponse.fileId,
        name: data.name,
        categoryId: data.categoryId,
        notes: data.notes || undefined,
        examinedBy: data.examinedBy,
        examinedAt: data.examinedAt.toISOString(),
        labResults: labResults?.length ? labResults : undefined,
      });

      toast.success('Dokument medyczny został dodany pomyślnie');
      resetForm();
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
      onOpenChange={(newOpen) => {
        setOpen(newOpen);
        if (!newOpen) {
          resetForm();
        }
      }}
    >
      <DialogTrigger asChild>
        <Button>Dodaj nowy dokument</Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-6xl max-h-[95vh] flex flex-col">
        <DialogHeader className="flex-shrink-0 mb-6">
          <DialogTitle>Dodaj nowy dokument medyczny</DialogTitle>
        </DialogHeader>
        <div className="flex-1 overflow-y-auto pr-2">
          <Form {...form}>
            <form
              onSubmit={form.handleSubmit(onSubmit)}
              className="space-y-8"
            >
              <div className="space-y-6">
                {/* Drag and Drop File Upload Area */}
                <FormField
                  control={form.control}
                  name="file"
                  render={({ field: { onChange, ...field } }) => (
                    <FormItem>
                      <FormLabel>Plik dokumentu medycznego</FormLabel>
                      <FormControl>
                        <div>
                          <div
                            className={cn(
                              'relative border-2 border-dashed rounded-lg p-8 text-center transition-all duration-200',
                              isDragOver ? 'border-teal-500 bg-teal-50' : 'border-gray-300 hover:border-gray-400',
                              'cursor-pointer',
                            )}
                            onDragEnter={handleDragEnter}
                            onDragLeave={handleDragLeave}
                            onDragOver={handleDragOver}
                            onDrop={handleDrop}
                            onClick={() => document.getElementById('medical-file')?.click()}
                          >
                            <input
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
                                    toast.success(`Plik ${file.name} został dodany`);
                                  } else {
                                    form.setError('file', {
                                      type: 'manual',
                                      message: 'Niepoprawny typ pliku. Dozwolone: PDF, JPG, PNG, DOC, DOCX',
                                    });
                                    toast.error('Niepoprawny typ pliku');
                                  }
                                }
                              }}
                              name={field.name}
                              ref={field.ref}
                              onBlur={field.onBlur}
                              disabled={field.disabled}
                            />

                            <div className="flex flex-col items-center space-y-4">
                              {form.watch('file') ? (
                                <>
                                  <div className={cn('p-3 rounded-full', isDragOver ? 'bg-teal-100' : 'bg-green-100')}>
                                    <FileIcon
                                      className={cn('h-8 w-8', isDragOver ? 'text-teal-600' : 'text-green-600')}
                                    />
                                  </div>
                                  <div className="space-y-2">
                                    <p className="text-sm font-medium text-gray-900">{form.watch('file')?.name}</p>
                                    <p className="text-xs text-gray-500">
                                      Kliknij lub przeciągnij nowy plik, aby zastąpić
                                    </p>
                                  </div>
                                </>
                              ) : (
                                <>
                                  <div className={cn('p-3 rounded-full', isDragOver ? 'bg-teal-100' : 'bg-gray-100')}>
                                    <Upload className={cn('h-8 w-8', isDragOver ? 'text-teal-600' : 'text-gray-600')} />
                                  </div>
                                  <div className="space-y-2">
                                    <p className="text-base font-medium text-gray-900">
                                      {isDragOver ? 'Upuść plik tutaj' : 'Przeciągnij i upuść plik'}
                                    </p>
                                    <p className="text-sm text-gray-500">lub kliknij, aby wybrać plik</p>
                                    <p className="text-xs text-gray-400">
                                      Obsługiwane formaty: PDF, JPG, PNG, DOC, DOCX
                                    </p>
                                  </div>
                                </>
                              )}
                            </div>
                          </div>
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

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
                          defaultValue={field.value}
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

              {isLabCategory && (
                <div className="space-y-6">
                  <div className="flex items-center justify-between">
                    <FormLabel className="text-lg font-medium">Wyniki laboratoryjne</FormLabel>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={addLabResult}
                      className="flex items-center gap-2"
                    >
                      <Plus className="h-4 w-4" />
                      Dodaj parametr
                    </Button>
                  </div>

                  {fields.map((field, index) => (
                    <div
                      key={field.id}
                      className="grid grid-cols-12 gap-4 p-6 border rounded-lg bg-gray-50"
                    >
                      <div className="col-span-5">
                        <FormField
                          control={form.control}
                          name={`labResults.${index}.parameterId`}
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="text-sm font-medium">Parametr</FormLabel>
                              <FormControl>
                                <SearchableParameterSelect
                                  value={field.value}
                                  onValueChange={field.onChange}
                                  placeholder="Wybierz lub wyszukaj parametr"
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>

                      <div className="col-span-2">
                        <FormField
                          control={form.control}
                          name={`labResults.${index}.value`}
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="text-sm font-medium">Wartość</FormLabel>
                              <FormControl>
                                <Input
                                  placeholder="np. 15.2 lub 15,2"
                                  className="h-10"
                                  {...field}
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>

                      <div className="col-span-2">
                        <FormField
                          control={form.control}
                          name={`labResults.${index}.normalMin`}
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="text-sm font-medium">Zakres referencyjny MIN</FormLabel>
                              <FormControl>
                                <Input
                                  type="text"
                                  placeholder="np. 1.33 lub 1,33"
                                  className="h-10"
                                  value={field.value !== undefined ? field.value.toString() : ''}
                                  onChange={(e) => {
                                    field.onChange(e.target.value);
                                  }}
                                  onBlur={(e) => {
                                    field.onBlur();
                                    const inputValue = e.target.value.replace(',', '.');
                                    if (inputValue === '') {
                                      field.onChange(undefined);
                                    } else {
                                      const parsedValue = parseFloat(inputValue);
                                      const value = isNaN(parsedValue) ? undefined : parsedValue;
                                      field.onChange(value);
                                      const maxValue = form.getValues(`labResults.${index}.normalMax`);
                                      validateRange(index, value, maxValue);
                                    }
                                  }}
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>

                      <div className="col-span-2">
                        <FormField
                          control={form.control}
                          name={`labResults.${index}.normalMax`}
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="text-sm font-medium">Zakres referencyjny MAX</FormLabel>
                              <FormControl>
                                <Input
                                  type="text"
                                  placeholder="np. 6.48 lub 6,48"
                                  className="h-10"
                                  value={field.value !== undefined ? field.value.toString() : ''}
                                  onChange={(e) => {
                                    field.onChange(e.target.value);
                                  }}
                                  onBlur={(e) => {
                                    field.onBlur();
                                    const inputValue = e.target.value.replace(',', '.');
                                    if (inputValue === '') {
                                      field.onChange(undefined);
                                    } else {
                                      const parsedValue = parseFloat(inputValue);
                                      const value = isNaN(parsedValue) ? undefined : parsedValue;
                                      field.onChange(value);
                                      const minValue = form.getValues(`labResults.${index}.normalMin`);
                                      validateRange(index, minValue, value);
                                    }
                                  }}
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>

                      <div className="col-span-1 flex items-end justify-center">
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => remove(index)}
                          className="h-10 w-10 p-0 text-red-500 hover:text-red-700 hover:bg-red-50"
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))}

                  {fields.length === 0 && (
                    <div className="text-center py-8 text-gray-500 bg-gray-50 rounded-lg border-2 border-dashed border-gray-200">
                      <div className="text-base">Brak parametrów laboratoryjnych</div>
                      <div className="text-sm mt-1">Kliknij "Dodaj parametr" aby dodać wyniki badań</div>
                    </div>
                  )}
                </div>
              )}

              <div className="flex justify-end space-x-4 pt-6">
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
        </div>
      </DialogContent>
    </Dialog>
  );
};
