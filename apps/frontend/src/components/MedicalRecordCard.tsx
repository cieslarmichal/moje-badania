import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { format } from 'date-fns';
import { pl } from 'date-fns/locale';
import { Card, CardContent, CardHeader, CardTitle } from './ui/Card';
import { Button } from './ui/Button';
import { MedicalRecord, MedicalRecordCategory } from '../api/types/medicalRecord';
import { downloadMedicalFile } from '../api/queries/downloadMedicalFile';
import { EditMedicalRecordDialog } from './EditMedicalRecordDialog';
import { DeleteMedicalRecordDialog } from './DeleteMedicalRecordDialog';
import { toast } from 'sonner';
import { Download, Calendar, ArrowRight, Stethoscope } from 'lucide-react';
import { Tooltip, TooltipContent, TooltipTrigger } from './ui/Tooltip';
import { formatFileSize, getFileIcon } from '../common/file';

interface MedicalRecordCardProps {
  record: MedicalRecord;
  categories: MedicalRecordCategory[];
  onRecordUpdated: () => void;
}

export const MedicalRecordCard: React.FC<MedicalRecordCardProps> = ({ record, categories, onRecordUpdated }) => {
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);

  const handleDownload = async () => {
    try {
      const response = await downloadMedicalFile({ fileId: record.fileId });

      window.open(response.downloadUrl, '_blank');
    } catch (error) {
      console.error('Error downloading file:', error);
      toast.error('Błąd podczas pobierania pliku');
    }
  };

  // Helper function to get category color based on category name/slug
  const getCategoryColor = (category: MedicalRecordCategory) => {
    const slug = category.slug.toLowerCase();
    const name = category.name.toLowerCase();

    if (slug.includes('laborator') || name.includes('laborator')) {
      return 'bg-sky-50/70 text-sky-600 border-sky-100/50';
    } else if (slug.includes('wizyta') || name.includes('wizyta') || slug.includes('konsultacja')) {
      return 'bg-emerald-50/70 text-emerald-600 border-emerald-100/50';
    } else if (slug.includes('obrazo') || name.includes('obrazo') || slug.includes('rtg') || slug.includes('usg')) {
      return 'bg-violet-50/70 text-violet-600 border-violet-100/50';
    } else if (slug.includes('kardiolog') || name.includes('kardiolog') || slug.includes('ekg')) {
      return 'bg-rose-50/70 text-rose-600 border-rose-100/50';
    } else {
      return 'bg-slate-50/70 text-slate-500 border-slate-100/50';
    }
  };
  return (
    <>
      <div className="relative">
        <Card
          className="h-full bg-white border border-gray-200 shadow hover:shadow-lg hover:border-gray-300 transition-all duration-200 group flex flex-col justify-between rounded-xl"
          style={{ boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)' }}
        >
          <CardHeader className="relative z-10 px-6 py-3">
            <div className="min-w-0">
              <CardTitle className="text-2xl font-bold text-gray-900 group-hover:text-gray-700 transition-colors leading-tight truncate mb-4">
                {record.name}
              </CardTitle>

              {/* Date and category on same line */}
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-2 min-w-0">
                  <Calendar className="h-4 w-4 text-teal-600 flex-shrink-0" />
                  <span className="text-base font-bold text-gray-900 truncate">
                    {format(new Date(record.examinedAt), 'dd.MM.yyyy', { locale: pl })}
                  </span>
                </div>

                {record.category && (
                  <span
                    className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium shadow-sm border flex-shrink-0 ${getCategoryColor(record.category)}`}
                  >
                    {record.category.name}
                  </span>
                )}
              </div>
            </div>

            <div className="w-full h-px bg-gradient-to-r from-gray-100 via-gray-200 to-gray-100 mt-4"></div>
          </CardHeader>

          <CardContent className="space-y-4 relative z-10 flex-1 flex flex-col justify-between px-6 py-4">
            {/* File section - optimized for mobile */}
            {record.file && (
              <div className="flex items-center gap-4 sm:gap-3">
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  <div className="flex-shrink-0">{getFileIcon(record.file.name, 'h-4 w-4 sm:h-5 sm:w-5')}</div>
                  <div className="flex-1 min-w-0">
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <span className="text-sm font-medium text-gray-900 block truncate break-all sm:text-base">
                          {record.file.name}
                        </span>
                      </TooltipTrigger>
                      <TooltipContent side="bottom">
                        <div className="text-center">
                          <p className="font-medium">{record.file.name}</p>
                          <p className="text-xs text-gray-400 mt-1">Rozmiar: {formatFileSize(record.file.size)}</p>
                        </div>
                      </TooltipContent>
                    </Tooltip>
                  </div>
                </div>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        handleDownload();
                      }}
                      className="text-gray-400 hover:text-teal-600 hover:bg-teal-50/80 rounded-lg h-7 w-7 sm:h-8 sm:w-8 flex items-center justify-center transition-all duration-200 pointer-events-auto flex-shrink-0"
                    >
                      <Download className="h-3 w-3 sm:h-4 sm:w-4" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent side="bottom">
                    <p>Pobierz plik</p>
                  </TooltipContent>
                </Tooltip>
              </div>
            )}

            {/* Examiner information - with more professional styling */}
            <div className="flex items-center gap-3 pt-4 mt-3">
              <div className="flex items-center gap-2 text-sm text-gray-500">
                <Stethoscope className="h-3 w-3 flex-shrink-0" />
                <span className="font-medium">Wykonał:</span>
              </div>
              <span className="text-sm text-gray-900 font-semibold">
                {record.examinedBy ? (
                  record.examinedBy
                ) : (
                  <span className="text-gray-400 italic font-normal">nie podano</span>
                )}
              </span>
            </div>

            {/* Action button */}
            <div className="pt-4 pb-1">
              <Link
                to={`/documents/${record.id}`}
                className="block group/button"
              >
                <Button
                  variant="default"
                  size="sm"
                  className="w-full relative z-10 bg-teal-600 hover:bg-teal-700 active:bg-teal-800 text-white font-medium h-9 px-4 shadow-md hover:shadow-lg active:shadow-sm pointer-events-auto flex items-center justify-center gap-2 focus:ring-2 focus:ring-teal-400 focus:ring-offset-2 hover:scale-[1.02] active:scale-[0.98] transition-[background-color,box-shadow,transform] duration-200 ease-in-out rounded-xl"
                  onClick={(e) => e.stopPropagation()}
                >
                  <span>Zobacz szczegóły</span>
                  <ArrowRight className="h-3 w-3 ml-1 transition-transform duration-200 group-hover/button:translate-x-0.5" />
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* dialogs */}
      <EditMedicalRecordDialog
        record={record}
        categories={categories}
        open={editDialogOpen}
        onOpenChange={setEditDialogOpen}
        onRecordUpdated={onRecordUpdated}
      />
      <DeleteMedicalRecordDialog
        record={record}
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        onRecordDeleted={onRecordUpdated}
      />
    </>
  );
};
