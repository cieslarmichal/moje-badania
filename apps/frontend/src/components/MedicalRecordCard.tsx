import React, { useContext, useState } from 'react';
import { Link } from 'react-router-dom';
import { format } from 'date-fns';
import { pl } from 'date-fns/locale';
import { Card, CardContent, CardHeader, CardTitle } from './ui/Card';
import { Button } from './ui/Button';
import { Badge } from './ui/Badge';
import { MedicalRecord, MedicalRecordCategory } from '../api/types/medicalRecord';
import { AuthContext } from '../context/AuthContext';
import { downloadMedicalFile } from '../api/queries/downloadMedicalFile';
import { EditMedicalRecordDialog } from './EditMedicalRecordDialog';
import { DeleteMedicalRecordDialog } from './DeleteMedicalRecordDialog';
import { toast } from 'sonner';
import { Download, Calendar, User, Eye } from 'lucide-react';
import { Tooltip, TooltipContent, TooltipTrigger } from './ui/Tooltip';

interface MedicalRecordCardProps {
  record: MedicalRecord;
  categories: MedicalRecordCategory[];
  onRecordUpdated: () => void;
}

export const MedicalRecordCard: React.FC<MedicalRecordCardProps> = ({ record, categories, onRecordUpdated }) => {
  const { accessToken } = useContext(AuthContext);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);

  const handleDownload = async () => {
    if (!accessToken) {
      toast.error('Brak tokena autoryzacji');
      return;
    }

    try {
      const response = await downloadMedicalFile({
        accessToken,
        fileId: record.fileId,
      });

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
          {/* Download button in top right corner */}
          <div className="absolute top-4 right-4 z-20">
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

          <CardHeader className="relative z-10">
            <CardTitle className="text-xl font-bold text-gray-900 group-hover:text-gray-700 transition-colors mb-4 leading-tight">
              {record.name}
            </CardTitle>

            <div className="w-full h-px bg-gradient-to-r from-gray-200 via-gray-300 to-gray-200 mb-4"></div>

            <div className="space-y-4">
              {record.category && (
                <Badge className="bg-transparent text-teal-600 border border-teal-600 font-medium px-3 py-1 rounded-md w-fit">
                  {record.category.name}
                </Badge>
              )}
            </div>
          </CardHeader>

          <CardContent className="space-y-3 relative z-10 flex-1 flex flex-col justify-between">
            <div className="space-y-3">
              <div className="flex items-center gap-3 text-sm text-gray-600 bg-gray-50 rounded-lg px-4 py-3">
                <Calendar className="h-4 w-4 text-gray-500 flex-shrink-0" />
                <span className="font-medium">
                  Data badania: {format(new Date(record.examinedAt), 'dd.MM.yyyy', { locale: pl })}
                </span>
              </div>
              <div className="flex items-center gap-3 text-sm bg-gray-50 rounded-lg p-4">
                <User className="h-4 w-4 text-gray-500 flex-shrink-0" />
                <div>
                  <span className="font-medium text-gray-700">Wykonujący:</span>
                  <span className="ml-2">
                    {record.examinedBy ? record.examinedBy : <span className="text-gray-400">nie podano</span>}
                  </span>
                </div>
              </div>
            </div>

            {/* CTA - simplified button */}
            <div className="pt-3">
              <Link to={`/documents/${record.id}`}>
                <Button
                  variant="default"
                  size="lg"
                  className="w-full relative z-10 bg-teal-600 hover:bg-teal-700 text-white font-semibold py-4 shadow-md hover:shadow-lg transition-all duration-200 pointer-events-auto"
                  onClick={(e) => e.stopPropagation()}
                >
                  <Eye className="h-5 w-5 mr-2" />
                  Zobacz szczegóły badania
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
