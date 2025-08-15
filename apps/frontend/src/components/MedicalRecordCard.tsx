import React, { useContext } from 'react';
import { format } from 'date-fns';
import { pl } from 'date-fns/locale';
import { Card, CardContent, CardHeader, CardTitle } from './ui/Card';
import { Button } from './ui/Button';
import { Badge } from './ui/Badge';
import { MedicalRecord } from '../api/types/medicalRecord';
import { AuthContext } from '../context/AuthContext';
import { downloadMedicalFile } from '../api/queries/downloadMedicalFile';
import { toast } from 'sonner';
import { Download, FileText, Calendar, User } from 'lucide-react';

interface MedicalRecordCardProps {
  record: MedicalRecord;
}

export const MedicalRecordCard: React.FC<MedicalRecordCardProps> = ({ record }) => {
  const { accessToken } = useContext(AuthContext);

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

      // Otwórz URL pobierania w nowej karcie
      window.open(response.downloadUrl, '_blank');
    } catch (error) {
      console.error('Error downloading file:', error);
      toast.error('Błąd podczas pobierania pliku');
    }
  };

  return (
    <Card className="h-full">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <CardTitle className="text-lg flex items-center gap-2">
            <FileText className="h-5 w-5" />
            {record.fileName}
          </CardTitle>
          <Button
            variant="outline"
            size="sm"
            onClick={handleDownload}
            className="flex items-center gap-1"
          >
            <Download className="h-4 w-4" />
            Pobierz
          </Button>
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
            <span>Badający: {record.examinedBy}</span>
          </div>
        )}

        {record.notes && (
          <div className="text-sm">
            <p className="text-muted-foreground mb-1">Notatki:</p>
            <p className="text-foreground">{record.notes}</p>
          </div>
        )}

        <div className="text-xs text-muted-foreground pt-2 border-t">
          Dodano: {format(new Date(record.createdAt), 'dd.MM.yyyy HH:mm', { locale: pl })}
        </div>
      </CardContent>
    </Card>
  );
};
