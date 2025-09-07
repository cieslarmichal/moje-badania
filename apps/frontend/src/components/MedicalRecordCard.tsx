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

  return (
    <>
      <div className="relative">
        <Card className="h-full bg-white border border-gray-200 shadow-sm hover:shadow-lg hover:border-gray-300 transition-all duration-300 group flex flex-col justify-between">
          <CardHeader className="relative z-10">
            <div className="mb-4 min-w-0">
              <CardTitle className="text-2xl font-bold text-gray-900 group-hover:text-gray-700 transition-colors mb-2 leading-tight truncate">
                {record.name}
              </CardTitle>
              <p className="text-sm text-gray-500 font-medium truncate">{record.category?.name}</p>
            </div>

            <div className="w-full h-px bg-gradient-to-r from-gray-100 via-gray-200 to-gray-100"></div>
          </CardHeader>

          <CardContent className="space-y-6 relative z-10 flex-1 flex flex-col justify-between">
            <div className="space-y-6">
              {/* Examination date */}
              <div className="flex items-center gap-4 min-w-0">
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Calendar className="h-6 w-6 text-gray-600 flex-shrink-0" />
                  </TooltipTrigger>
                  <TooltipContent side="bottom">
                    <p>Data badania</p>
                  </TooltipContent>
                </Tooltip>
                <span className="text-lg font-medium text-gray-900 truncate">
                  {format(new Date(record.examinedAt), 'dd.MM.yyyy', { locale: pl })}
                </span>
              </div>

              {/* Examiner information */}
              <div className="flex items-center gap-4 min-w-0">
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Stethoscope className="h-6 w-6 text-gray-600 flex-shrink-0" />
                  </TooltipTrigger>
                  <TooltipContent side="bottom">
                    <p>Wykonujący badanie</p>
                  </TooltipContent>
                </Tooltip>
                <span className="text-lg font-medium text-gray-900 truncate">
                  {record.examinedBy ? record.examinedBy : <span className="text-gray-400">nie podano</span>}
                </span>
              </div>

              {/* File section */}
              {record.file && (
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-4 flex-1 min-w-0">
                    {getFileIcon(record.file.name)}
                    <div className="flex-1 min-w-0">
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <span className="text-sm font-medium text-gray-900 block truncate">
                            {generateFriendlyFilename(record.name, record.examinedAt, record.file.name)}
                          </span>
                        </TooltipTrigger>
                        <TooltipContent side="bottom">
                          <p>{generateFriendlyFilename(record.name, record.examinedAt, record.file.name)}</p>
                        </TooltipContent>
                      </Tooltip>
                      <span className="text-sm text-gray-500">{formatFileSize(record.file.size)}</span>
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
                        className="bg-white hover:bg-teal-100 text-teal-700 rounded-lg h-10 w-10 flex items-center justify-center border border-teal-300 hover:border-teal-400 transition-all duration-200 hover:shadow-sm pointer-events-auto"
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
            </div>

            {/* Action button */}
            <div className="pt-2 border-t border-gray-100">
              <Link
                to={`/documents/${record.id}`}
                className="block"
              >
                <Button
                  variant="default"
                  size="lg"
                  className="w-full relative z-10 bg-teal-600 hover:bg-teal-700 text-white font-semibold py-4 shadow-md hover:shadow-lg transition-all duration-200 pointer-events-auto flex items-center justify-center gap-3"
                  onClick={(e) => e.stopPropagation()}
                >
                  <Eye className="h-5 w-5" />
                  <span>Zobacz szczegóły badania</span>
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
