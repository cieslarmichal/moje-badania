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
import { Download, Calendar, Eye, Stethoscope } from 'lucide-react';
import { Tooltip, TooltipContent, TooltipTrigger } from './ui/Tooltip';
import { formatFileSize, generateFriendlyFilename, getFileIcon } from '../common/file';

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
      return 'bg-blue-100 text-blue-800 border-blue-200';
    } else if (slug.includes('wizyta') || name.includes('wizyta') || slug.includes('konsultacja')) {
      return 'bg-green-100 text-green-800 border-green-200';
    } else if (slug.includes('obrazo') || name.includes('obrazo') || slug.includes('rtg') || slug.includes('usg')) {
      return 'bg-purple-100 text-purple-800 border-purple-200';
    } else if (slug.includes('kardiolog') || name.includes('kardiolog') || slug.includes('ekg')) {
      return 'bg-red-100 text-red-800 border-red-200';
    } else {
      return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  };
  return (
    <>
      <div className="relative">
        <Card
          className="h-full bg-white border border-gray-200 shadow-sm hover:shadow-lg hover:border-gray-300 transition-all duration-300 group flex flex-col justify-between rounded-xl"
          style={{ boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)' }}
        >
          <CardHeader className="relative z-10 px-6 py-3 hover:bg-gray-50/50 transition-colors duration-200">
            <div className="min-w-0">
              <CardTitle className="text-2xl font-semibold text-gray-900 group-hover:text-gray-700 transition-colors leading-tight truncate mb-4">
                {record.name}
              </CardTitle>

              {/* Date and category on same line */}
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-gray-500 flex-shrink-0" />
                  <span className="text-base font-medium text-gray-900">
                    {format(new Date(record.examinedAt), 'dd.MM.yyyy', { locale: pl })}
                  </span>
                </div>

                {record.category && (
                  <span
                    className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border flex-shrink-0 ${getCategoryColor(record.category)}`}
                  >
                    {record.category.name}
                  </span>
                )}
              </div>
            </div>

            <div className="w-full h-px bg-gradient-to-r from-gray-100 via-gray-200 to-gray-100 mt-4"></div>
          </CardHeader>

          <CardContent className="space-y-5 relative z-10 flex-1 flex flex-col justify-between px-6 py-4">
            {/* File section */}
            {record.file && (
              <div className="flex items-center gap-4">
                <div className="flex items-start gap-3 flex-1 min-w-0">
                  <div className="mt-1">{getFileIcon(record.file.name)}</div>
                  <div className="flex-1 min-w-0">
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <span className="text-sm font-normal text-gray-700 block truncate max-w-[85%]">
                          {generateFriendlyFilename(record.name, record.examinedAt, record.file.name)}
                        </span>
                      </TooltipTrigger>
                      <TooltipContent side="bottom">
                        <p>{generateFriendlyFilename(record.name, record.examinedAt, record.file.name)}</p>
                      </TooltipContent>
                    </Tooltip>
                    <span className="text-xs text-gray-400 block mt-1">{formatFileSize(record.file.size)}</span>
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
                      className="text-gray-400 hover:text-teal-600 hover:bg-teal-50 rounded-lg h-8 w-8 flex items-center justify-center transition-all duration-200 pointer-events-auto flex-shrink-0"
                    >
                      <Download className="h-4 w-4" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent side="bottom">
                    <p>Pobierz plik</p>
                  </TooltipContent>
                </Tooltip>
              </div>
            )}

            {/* Examiner information - inline style */}
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <Stethoscope className="h-4 w-4 flex-shrink-0" />
                <span className="font-medium">Wykonał:</span>
              </div>
              <span className="text-sm text-gray-900 font-medium">
                {record.examinedBy ? record.examinedBy : <span className="text-gray-400 italic">nie podano</span>}
              </span>
            </div>

            {/* Action button */}
            <div className="pt-3">
              <Link
                to={`/documents/${record.id}`}
                className="block group/button"
              >
                <Button
                  variant="default"
                  size="sm"
                  className="w-full relative z-10 bg-teal-600 hover:bg-teal-700 active:bg-teal-800 text-white font-medium h-9 px-4 shadow-md hover:shadow-lg active:shadow-sm transition-all duration-300 delay-75 group-hover:delay-0 pointer-events-auto flex items-center justify-center gap-2 focus:ring-2 focus:ring-teal-500 focus:ring-offset-2"
                  onClick={(e) => e.stopPropagation()}
                >
                  <Eye className="h-4 w-4 transition-transform duration-200 group-hover/button:scale-110" />
                  <span>Zobacz szczegóły</span>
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
