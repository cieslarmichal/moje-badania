import React, { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { MedicalRecord, MedicalRecordCategory } from '../api/types/medicalRecord';
import { getMedicalRecord } from '../api/queries/getMedicalRecord';
import { getMedicalRecordCategories } from '../api/queries/getMedicalRecordCategories';
import { downloadMedicalFile } from '../api/queries/downloadMedicalFile';
import { previewMedicalFile } from '../api/queries/previewMedicalFile';
import { EditMedicalRecordDialog } from '../components/EditMedicalRecordDialog';
import { DeleteMedicalRecordDialog } from '../components/DeleteMedicalRecordDialog';
import { Button } from '../components/ui/Button';
import { toast } from 'sonner';
import { FileText, Download, Edit, Trash2, ArrowLeft, File, Eye, Loader2, FileIcon } from 'lucide-react';
import { format } from 'date-fns';
import { pl } from 'date-fns/locale';

const MedicalRecordDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { userData } = useContext(AuthContext);

  const [record, setRecord] = useState<MedicalRecord | null>(null);
  const [categories, setCategories] = useState<MedicalRecordCategory[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [previewLoading, setPreviewLoading] = useState(false);

  useEffect(() => {
    if (!id) return;
    const fetchData = async () => {
      try {
        setIsLoading(true);

        const medicalRecord = await getMedicalRecord({ id });
        setRecord(medicalRecord);

        const medicalCategories = await getMedicalRecordCategories({ pageSize: 100 });
        setCategories(medicalCategories.data);

        if (medicalRecord.fileId) {
          setPreviewLoading(true);
          try {
            const previewResponse = await previewMedicalFile({ fileId: medicalRecord.fileId });
            setPreviewUrl(previewResponse.previewUrl);
          } catch (error) {
            console.error('Error fetching preview URL:', error);
          } finally {
            setPreviewLoading(false);
          }
        }
      } catch (error) {
        console.error('Error fetching data:', error);
        toast.error('Błąd podczas pobierania dokumentu');
        navigate('/documents');
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, [id, navigate]);

  const handleDownload = async () => {
    if (!record) return;
    try {
      const response = await downloadMedicalFile({ fileId: record.fileId });
      window.open(response.downloadUrl, '_blank');
    } catch (error) {
      console.error('Error downloading file:', error);
      toast.error('Błąd podczas pobierania pliku');
    }
  };

  const handleRecordUpdated = () => {
    if (!id) return;
    getMedicalRecord({ id })
      .then(setRecord)
      .catch(() => toast.error('Błąd podczas odświeżania danych'));
  };

  const handleRecordDeleted = () => {
    navigate('/documents');
  };

  const getFileType = (fileName: string): 'pdf' | 'image' | 'other' => {
    const ext = fileName.split('.').pop()?.toLowerCase();
    if (!ext) return 'other';
    if (['pdf'].includes(ext)) return 'pdf';
    if (['jpg', 'jpeg', 'png', 'gif', 'webp', 'bmp'].includes(ext)) return 'image';
    return 'other';
  };

  const renderFilePreview = () => {
    if (!record?.file || !previewUrl) return null;
    const fileType = getFileType(record.file.name);

    if (fileType === 'image') {
      return (
        <div className="flex items-center justify-center h-[600px] bg-gray-50 p-4">
          <img
            src={previewUrl}
            alt={`Badanie: ${record.name} - ${record.file.name}`}
            className="max-w-full max-h-full object-contain rounded-lg shadow-sm cursor-zoom-in"
          />
        </div>
      );
    }

    if (fileType === 'pdf') {
      return (
        <object
          data={`${previewUrl}#toolbar=0&navpanes=0&scrollbar=1&view=FitH`}
          type="application/pdf"
          className="w-full h-[600px] rounded-lg"
          title={record.file.name}
        />
      );
    }

    return (
      <div className="flex flex-col items-center justify-center h-[600px] bg-gray-50">
        <File className="h-8 w-8 text-blue-600 mb-3" />
        <p className="text-gray-700 mb-2">Podgląd niedostępny</p>
        <Button onClick={handleDownload}>
          <Download className="h-4 w-4 mr-2 cursor-pointer" /> Pobierz plik
        </Button>
      </div>
    );
  };

  if (!userData) {
    return (
      <div className="container mx-auto px-4 py-8 text-center">
        <p>Musisz być zalogowany, aby przeglądać dokumenty medyczne.</p>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <Loader2 className="h-8 w-8 animate-spin text-teal-600" />
      </div>
    );
  }

  if (!record) {
    return (
      <div className="container mx-auto px-4 py-12 text-center">
        <FileText className="h-16 w-16 mx-auto text-gray-400 mb-4" />
        <h2 className="text-2xl font-semibold text-gray-900 mb-2">Dokument nie został znaleziony</h2>
        <Link to="/documents">
          <Button>
            <ArrowLeft className="h-4 w-4 mr-2" /> Powrót
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8 max-w-7xl">
        {/* Breadcrumb */}
        {/* Header - Compact with breadcrumbs inside */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 mb-8">
          <div className="px-8 py-4 border-l-4 border-teal-500">
            {/* Breadcrumbs */}
            <div className="flex items-center gap-2 text-sm text-gray-600 mb-3">
              <Link
                to="/documents"
                className="hover:text-teal-600 flex items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500/40 rounded"
              >
                <ArrowLeft className="h-4 w-4" /> Dokumenty medyczne
              </Link>
              <span>/</span>
              <span className="text-gray-900 font-medium truncate">{record.name}</span>
            </div>

            {/* Title with icon and actions */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="p-2.5 bg-teal-50 rounded-xl">
                  {React.createElement(FileIcon, { className: 'h-6 w-6 text-teal-700' })}
                </div>
                <div className="flex items-center gap-3">
                  <h1 className="text-3xl font-bold text-gray-900">{record.name}</h1>
                  {record.category?.name && record.category.name !== record.name && (
                    <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-teal-100 text-teal-800">
                      {record.category.name}
                    </span>
                  )}
                </div>
              </div>

              {/* Actions in header */}
              <div className="flex gap-2">
                <button
                  onClick={handleDownload}
                  title="Pobierz plik"
                  className="p-3 text-teal-700 hover:bg-teal-50 rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500/40 cursor-pointer"
                >
                  <Download className="h-6 w-6" />
                </button>
                <button
                  onClick={() => setEditDialogOpen(true)}
                  title="Edytuj badanie"
                  className="p-3 text-gray-700 hover:bg-gray-50 rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500/40 cursor-pointer"
                >
                  <Edit className="h-6 w-6" />
                </button>
                <button
                  onClick={() => setDeleteDialogOpen(true)}
                  title="Usuń badanie"
                  className="p-3 text-red-600 hover:bg-red-50 rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500/40 cursor-pointer"
                >
                  <Trash2 className="h-6 w-6" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
          {/* File Preview */}
          <div className="xl:col-span-2 bg-white rounded-xl shadow border">
            <div className="px-6 py-4 border-b border-gray-100">
              <h2 className="text-xl font-semibold text-gray-900 flex items-center gap-3">
                <div className="p-2 bg-gray-50 rounded-lg">
                  <Eye className="h-5 w-5 text-gray-700" />
                </div>
                Podgląd badania
              </h2>
            </div>
            {previewLoading ? (
              <div className="flex items-center justify-center h-[600px]">
                <Loader2 className="h-8 w-8 animate-spin text-teal-600" />
              </div>
            ) : (
              renderFilePreview()
            )}
          </div>

          {/* Sidebar - Szczegóły na górze, akcje poniżej */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200">
            {/* Details Section */}
            <div className="p-6 border-b border-gray-100">
              <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center gap-2">
                <div className="p-1.5 bg-teal-50 rounded-lg">
                  <File className="h-4 w-4 text-teal-700" />
                </div>
                Szczegóły badania
              </h3>

              <div className="space-y-4">
                {/* Data badania */}
                <div>
                  <div className="text-[11px] text-slate-500 uppercase tracking-wide font-medium mb-1">
                    Data badania
                  </div>
                  <div className="text-sm font-semibold text-gray-900">
                    {format(new Date(record.examinedAt), 'dd MMMM yyyy', { locale: pl })}
                  </div>
                </div>

                {/* Lekarz wykonujący */}
                {record.examinedBy && (
                  <div>
                    <div className="text-[11px] text-slate-500 uppercase tracking-wide font-medium mb-1">
                      Wykonujący badanie
                    </div>
                    <div className="text-sm font-semibold text-gray-900">{record.examinedBy}</div>
                  </div>
                )}

                {/* Separator */}
                <div className="border-t border-gray-100"></div>

                {/* Typ badania */}
                <div>
                  <div className="text-[11px] text-slate-500 uppercase tracking-wide font-medium mb-1">Typ badania</div>
                  <div className="text-sm font-semibold text-gray-900">{record.category?.name || 'Nie określono'}</div>
                </div>
              </div>
            </div>

            {/* Notes Section - przeniesione z dołu */}
            {record.notes && (
              <div className="p-6">
                <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center gap-2">
                  <div className="p-1.5 bg-stone-50 rounded-lg">
                    <Edit className="h-4 w-4 text-stone-700" />
                  </div>
                  Notatki
                </h3>
                <div className="prose prose-gray prose-sm max-w-none">
                  <div className="border-l-4 border-stone-200 bg-stone-50/40 rounded-r-lg p-4">
                    <p className="text-gray-800 leading-relaxed text-sm whitespace-pre-wrap m-0">{record.notes}</p>
                  </div>
                </div>
              </div>
            )}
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
  );
};

export default MedicalRecordDetailPage;
