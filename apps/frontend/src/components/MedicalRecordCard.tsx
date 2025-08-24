import React, { useContext, useState } from 'react';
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
import { Download, FileText, Calendar, User, Edit, Trash2 } from 'lucide-react';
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
      <Card className="h-full">
        <CardHeader className="pb-3">
          <div className="flex items-start justify-between gap-2">
            <CardTitle className="text-lg flex items-center gap-2 min-w-0 flex-1">
              <FileText className="h-5 w-5 flex-shrink-0" />
              <span className="truncate">{record.name}</span>
            </CardTitle>
            <div className="flex items-center gap-1 flex-shrink-0">
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleDownload}
                    className="h-8 w-8 p-0 text-muted-foreground hover:text-foreground hover:bg-muted"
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
                    onClick={() => setEditDialogOpen(true)}
                    className="h-8 w-8 p-0 text-muted-foreground hover:text-foreground hover:bg-muted"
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
                    onClick={() => setDeleteDialogOpen(true)}
                    className="h-8 w-8 p-0 text-muted-foreground hover:text-muted-foreground hover:bg-muted/50"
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
              className="w-fit"
            >
              {record.category.name}
            </Badge>
          )}
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Calendar className="h-4 w-4" />
            <span>Badanie: {format(new Date(record.examinedAt), 'dd MMMM yyyy', { locale: pl })}</span>
          </div>

          {record.examinedBy && (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <User className="h-4 w-4" />
              <span>Wykonujący badanie: {record.examinedBy}</span>
            </div>
          )}

          {record.notes && (
            <div className="text-sm">
              <p className="text-muted-foreground mb-1">Notatki:</p>
              <p className="text-foreground">{record.notes}</p>
            </div>
          )}
        </CardContent>
      </Card>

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
