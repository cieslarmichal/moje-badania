import React, { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { MedicalRecord, MedicalRecordCategory } from '../api/types/medicalRecord';
import { getMedicalRecord } from '../api/queries/getMedicalRecord';
import { getMedicalRecordCategories } from '../api/queries/getMedicalRecordCategories';
import { downloadMedicalFile } from '../api/queries/downloadMedicalFile';
import { EditMedicalRecordDialog } from '../components/EditMedicalRecordDialog';
import { DeleteMedicalRecordDialog } from '../components/DeleteMedicalRecordDialog';
import { Button } from '../components/ui/Button';
import { toast } from 'sonner';
import { FileText, Download, Edit, Trash2, ArrowLeft, Calendar, TestTube, ExternalLink } from 'lucide-react';
import { format } from 'date-fns';
import { pl } from 'date-fns/locale';
const MedicalRecordDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { accessToken, userData } = useContext(AuthContext);
  const [record, setRecord] = useState<MedicalRecord | null>(null);
  const [categories, setCategories] = useState<MedicalRecordCategory[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  useEffect(() => {
    if (!accessToken || !id) return;
    const fetchData = async () => {
      try {
        setIsLoading(true);

        const medicalRecord = await getMedicalRecord({ accessToken, id });
        setRecord(medicalRecord);

        const medicalCategories = await getMedicalRecordCategories({ accessToken, pageSize: 100 });
        setCategories(medicalCategories.data);
      } catch (error) {
        console.error('Error fetching data:', error);
        toast.error('Błąd podczas pobierania dokumentu');
        navigate('/documents');
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, [accessToken, id, navigate]);
  const handleDownload = async () => {
    if (!accessToken || !record) return;
    try {
      const response = await downloadMedicalFile({ accessToken, fileId: record.fileId });
      window.open(response.downloadUrl, '_blank');
    } catch (error) {
      console.error('Error downloading file:', error);
      toast.error('Błąd podczas pobierania pliku');
    }
  };
  const handleRecordUpdated = () => {
    if (!accessToken || !id) return;
    getMedicalRecord({ accessToken, id })
      .then(setRecord)
      .catch(() => {
        toast.error('Błąd podczas odświeżania danych');
      });
  };
  const handleRecordDeleted = () => {
    navigate('/documents');
  };
  const isLabResults = record?.category?.slug === 'badania-laboratoryjne';
  if (!userData) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center">
          <p>Musisz być zalogowany, aby przeglądać dokumenty medyczne.</p>
        </div>
      </div>
    );
  }
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="container mx-auto px-4 py-6">
          <div className="space-y-6">
            <div className="bg-teal-600 px-8 py-6 h-32 rounded-lg animate-pulse"></div>
            <div className="bg-white rounded-lg p-8">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 space-y-6">
                  <div className="h-64 bg-gray-200 rounded-lg"></div>
                </div>
                <div className="space-y-4">
                  <div className="h-32 bg-gray-200 rounded-lg"></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }
  if (!record) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="container mx-auto px-4 py-6">
          <div className="text-center py-16">
            <FileText className="h-16 w-16 mx-auto text-gray-400 mb-4" />
            <h2 className="text-2xl font-semibold text-gray-900 mb-2">Dokument nie został znaleziony</h2>
            <p className="text-gray-600 mb-6">
              Dokument o podanym identyfikatorze nie istnieje lub nie masz do niego dostępu.
            </p>
            <Link to="/documents">
              <Button>
                <ArrowLeft className="h-4 w-4 mr-2" /> Powrót do dokumentów
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-6">
        <div className="space-y-6">
          {/* Breadcrumb Navigation */}
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <Link
              to="/documents"
              className="hover:text-gray-900 transition-colors"
            >
              Dokumenty medyczne
            </Link>
            <span className="text-gray-400">/</span>
            <span className="text-gray-900 font-medium">{record.name}</span>
          </div>
          {/* Header Section */}
          <div className="bg-teal-600 px-8 py-6 text-white rounded-lg">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-white/10 rounded-lg">
                <FileText className="h-8 w-8 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold mb-1">{record.name}</h1>
                <div className="flex items-center gap-4 text-teal-200">
                  <span className="flex items-center gap-2">
                    <Calendar className="h-4 w-4" />
                    {format(new Date(record.examinedAt), 'dd MMMM yyyy', { locale: pl })}
                  </span>
                  {record.category && <span className="text-teal-200">{record.category.name}</span>}
                </div>
              </div>
            </div>
          </div>{' '}
          <div className="bg-white rounded-lg p-8 mt-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Main Content */}
              <div className="lg:col-span-2">
                {/* Document Info */}
                <div className="space-y-6">
                  <h2 className="text-xl font-semibold text-gray-900">Informacje o dokumencie</h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div>
                      <label className="text-sm font-medium text-gray-600">Data badania</label>
                      <p className="text-gray-900 mt-1">
                        {format(new Date(record.examinedAt), 'dd MMMM yyyy', { locale: pl })}
                      </p>
                    </div>
                    {record.examinedBy && (
                      <div>
                        <label className="text-sm font-medium text-gray-600">Wykonujący badanie</label>
                        <p className="text-gray-900 mt-1">{record.examinedBy}</p>
                      </div>
                    )}
                    <div>
                      <label className="text-sm font-medium text-gray-600">Kategoria</label>
                      <p className="text-gray-900 mt-1">{record.category?.name || 'Brak kategorii'}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-600">Nazwa pliku</label>
                      <p className="text-gray-900 mt-1">dokument_badania.pdf</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-600">Rozmiar</label>
                      <p className="text-gray-900 mt-1">2.4 MB</p>
                    </div>
                  </div>
                  {record.notes && (
                    <div className="mt-6 pt-6 border-t">
                      <label className="text-sm font-medium text-gray-600 block mb-2">Notatki</label>
                      <div className="bg-gray-50 rounded-lg p-4">
                        <p className="text-gray-900">{record.notes}</p>
                      </div>
                    </div>
                  )}
                </div>

                {/* File Preview Section */}
                <div className="mt-8 pt-8 border-t">
                  <h2 className="text-xl font-semibold text-gray-900 mb-4">Podgląd dokumentu</h2>
                  <div className="bg-gray-50 rounded-lg p-6 text-center">
                    <div className="flex flex-col items-center justify-center py-12">
                      <div className="p-4 bg-gray-100 rounded-lg mb-4">
                        <FileText className="h-12 w-12 text-gray-400" />
                      </div>
                      <h3 className="text-lg font-medium text-gray-900 mb-2">dokument_badania.pdf</h3>
                      <p className="text-gray-600 mb-4">Kliknij aby otworzyć podgląd pliku</p>
                      <Button
                        variant="outline"
                        className="border-2 border-teal-400 text-teal-600 hover:bg-teal-50"
                      >
                        <FileText className="h-4 w-4 mr-2" /> Otwórz podgląd
                      </Button>
                    </div>
                  </div>
                </div>

                {/* Lab Results Section */}
                {isLabResults && (
                  <div className="mt-8 pt-8 border-t">
                    <h2 className="text-xl font-semibold text-gray-900 mb-4">Wyniki badań laboratoryjnych</h2>
                    <div className="bg-gray-50 rounded-lg p-6">
                      <div className="flex items-center gap-3 mb-4">
                        <div className="p-3 bg-gray-100 rounded-lg">
                          <TestTube className="h-6 w-6 text-gray-600" />
                        </div>
                        <div>
                          <h3 className="font-semibold text-gray-900 text-lg">Analiza wyników krwi</h3>
                          <p className="text-sm text-gray-600">
                            Przejdź do szczegółowej analizy parametrów laboratoryjnych
                          </p>
                        </div>
                      </div>
                      <Button>
                        <TestTube className="h-4 w-4 mr-2" /> Przejdź do analizy wyników
                        <ExternalLink className="h-4 w-4 ml-2" />
                      </Button>
                    </div>
                  </div>
                )}
              </div>
              {/* Actions Sidebar */}
              <div>
                <div className="bg-gray-50 rounded-lg p-6 sticky top-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Akcje</h3>
                  <div className="space-y-3">
                    <Button
                      onClick={handleDownload}
                      className="w-full bg-teal-600 hover:bg-teal-700 text-white"
                      size="lg"
                    >
                      <Download className="h-5 w-5 mr-2" /> Pobierz plik
                    </Button>
                    <Button
                      onClick={() => setEditDialogOpen(true)}
                      variant="outline"
                      className="w-full"
                      size="lg"
                    >
                      <Edit className="h-5 w-5 mr-2" /> Edytuj wpis
                    </Button>
                    <Button
                      onClick={() => setDeleteDialogOpen(true)}
                      variant="outline"
                      className="w-full text-red-600 border-red-200 hover:bg-red-50"
                      size="lg"
                    >
                      <Trash2 className="h-5 w-5 mr-2" /> Usuń wpis
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        {/* Dialogs */}
        <EditMedicalRecordDialog
          record={record}
          categories={categories}
          open={editDialogOpen}
          onOpenChange={setEditDialogOpen}
          onRecordUpdated={handleRecordUpdated}
        />
        <DeleteMedicalRecordDialog
          record={record}
          open={deleteDialogOpen}
          onOpenChange={setDeleteDialogOpen}
          onRecordDeleted={handleRecordDeleted}
        />
      </div>
    </div>
  );
};
export default MedicalRecordDetailPage;
