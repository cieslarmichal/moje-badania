import React, { useState, useContext } from 'react';
import { Button } from './ui/Button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from './ui/Dialog';
import { AuthContext } from '../context/AuthContext';
import { MedicalRecord } from '../api/types/medicalRecord';
import { deleteMedicalRecord } from '../api/queries/deleteMedicalRecord';
import { toast } from 'sonner';
import { AlertTriangle } from 'lucide-react';

interface DeleteMedicalRecordDialogProps {
  record: MedicalRecord;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onRecordDeleted: () => void;
}

export const DeleteMedicalRecordDialog: React.FC<DeleteMedicalRecordDialogProps> = ({
  record,
  open,
  onOpenChange,
  onRecordDeleted,
}) => {
  const { accessToken } = useContext(AuthContext);
  const [isLoading, setIsLoading] = useState(false);

  const handleDelete = async () => {
    if (!accessToken) {
      toast.error('Brak tokena autoryzacji');
      return;
    }

    setIsLoading(true);
    try {
      await deleteMedicalRecord({
        accessToken,
        recordId: record.id,
      });

      toast.success('Dokument medyczny został usunięty pomyślnie');
      onOpenChange(false);
      onRecordDeleted();
    } catch (error) {
      console.error('Error deleting medical record:', error);
      toast.error('Błąd podczas usuwania dokumentu medycznego');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
    >
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-red-500" />
            Usuń dokument medyczny
          </DialogTitle>
        </DialogHeader>
        <div className="py-4">
          <p className="text-sm text-muted-foreground mb-2">Czy na pewno chcesz usunąć ten dokument medyczny?</p>
          <div className="bg-gray-50 p-3 rounded-lg">
            <p className="font-medium">{record.name}</p>
            {record.category && <p className="text-sm text-muted-foreground">{record.category.name}</p>}
          </div>
          <p className="text-sm text-red-600 mt-3">
            <strong>Uwaga:</strong> Ta akcja jest nieodwracalna. Plik oraz wszystkie dane związane z tym dokumentem
            zostaną permanentnie usunięte.
          </p>
        </div>
        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isLoading}
          >
            Anuluj
          </Button>
          <Button
            type="button"
            variant="destructive"
            onClick={handleDelete}
            disabled={isLoading}
          >
            {isLoading ? 'Usuwanie...' : 'Usuń dokument'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
