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
import { Download, FileText, Calendar, User, Edit, Trash2, ExternalLink } from 'lucide-react';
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
        <Card className="h-full bg-white border border-gray-200 shadow-sm hover:shadow-lg hover:border-gray-300 transition-all duration-300 group cursor-pointer">
          <Link
            to={`/documents/${record.id}`}
            className="absolute inset-0 z-0"
          />
          <CardHeader className="pb-3 relative z-10">
            <div className="flex items-start justify-between gap-2">
              <CardTitle className="text-lg flex items-center gap-2 min-w-0 flex-1 text-gray-900 group-hover:text-gray-700 transition-colors">
                <div className="p-1.5 bg-gray-100 rounded-lg group-hover:bg-gray-200 transition-colors">
                  <FileText className="h-4 w-4 text-gray-600 flex-shrink-0" />
                </div>
                <span className="truncate font-semibold">{record.name}</span>
              </CardTitle>
              <div className="flex items-center gap-1 flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        handleDownload();
                      }}
                      className="h-8 w-8 p-0 text-gray-500 hover:text-gray-700 hover:bg-gray-100 transition-all duration-200 relative z-10"
                    >
                      <Download className="h-4 w-4" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent side="bottom">
                    <p>Pobierz plik</p>
                  </TooltipContent>
                </Tooltip>

                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        setEditDialogOpen(true);
                      }}
                      className="h-8 w-8 p-0 text-gray-500 hover:text-gray-700 hover:bg-gray-100 transition-all duration-200 relative z-10"
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent side="bottom">
                    <p>Edytuj dokument</p>
                  </TooltipContent>
                </Tooltip>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        setDeleteDialogOpen(true);
                      }}
                      className="h-8 w-8 p-0 text-gray-500 hover:text-red-600 hover:bg-red-50 transition-all duration-200 relative z-10"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent side="bottom">
                    <p>Usuń dokument</p>
                  </TooltipContent>
                </Tooltip>
              </div>
            </div>
            {record.category && (
              <Badge
                variant="secondary"
                className="w-fit bg-gray-100 text-gray-700 border-gray-200 font-medium hover:bg-gray-200 transition-colors"
              >
                {record.category.name}
              </Badge>
            )}
          </CardHeader>
          <CardContent className="space-y-4 pb-4 relative z-10">
            <div className="flex items-center gap-2 text-sm text-gray-600 bg-gray-50 rounded-lg p-3">
              <Calendar className="h-4 w-4 text-gray-500" />
              <div>
                <span className="font-medium text-gray-700">Badanie:</span>
                <span className="ml-1">{format(new Date(record.examinedAt), 'dd MMMM yyyy', { locale: pl })}</span>
              </div>
            </div>

            {record.examinedBy && (
              <div className="flex items-center gap-2 text-sm text-gray-600 bg-gray-50 rounded-lg p-3">
                <User className="h-4 w-4 text-gray-500" />
                <div>
                  <span className="font-medium text-gray-700">Wykonujący:</span>
                  <span className="ml-1">{record.examinedBy}</span>
                </div>
              </div>
            )}

            <div className="pt-2">
              <Link to={`/documents/${record.id}`}>
                <Button
                  variant="outline"
                  size="sm"
                  className="w-full relative z-10 hover:bg-gray-50"
                  onClick={(e) => e.stopPropagation()}
                >
                  <ExternalLink className="h-4 w-4 mr-2" />
                  Zobacz szczegóły
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>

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
