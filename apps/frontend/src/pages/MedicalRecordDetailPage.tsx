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
import { FileText, Download, Edit, Trash2, ArrowLeft, Calendar, User, Clock, Tag, File } from 'lucide-react';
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

        // Fetch preview URL for immediate display
        if (medicalRecord.fileId) {
          setPreviewLoading(true);
          try {
            const previewResponse = await previewMedicalFile({ fileId: medicalRecord.fileId });
            setPreviewUrl(previewResponse.previewUrl);
          } catch (error) {
            console.error('Error fetching preview URL:', error);
            // Don't show error toast for preview, just fail silently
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
      .catch(() => {
        toast.error('Błąd podczas odświeżania danych');
      });
  };

  const handleRecordDeleted = () => {
    navigate('/documents');
  };

  const formatFileSize = (bytes: string | number) => {
    const numBytes = typeof bytes === 'string' ? parseInt(bytes, 10) : bytes;
    if (numBytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(numBytes) / Math.log(k));
    return parseFloat((numBytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  };

  const getFileIcon = () => {
    if (!record?.file?.name) return File;
    const extension = record.file.name.split('.').pop()?.toLowerCase();
    if (extension === 'pdf') return FileText;
    if (['jpg', 'jpeg', 'png', 'gif', 'webp', 'bmp', 'svg'].includes(extension || '')) return File;
    return File;
  };

  const getFileType = (fileName: string): 'pdf' | 'image' | 'other' => {
    const extension = fileName.split('.').pop()?.toLowerCase();

    // Only allow specific safe file types
    const safeImageExtensions = ['jpg', 'jpeg', 'png', 'gif', 'webp', 'bmp'];
    const safePdfExtensions = ['pdf'];

    if (safePdfExtensions.includes(extension || '')) return 'pdf';
    if (safeImageExtensions.includes(extension || '')) return 'image';

    // Explicitly block potentially dangerous file types that could be disguised
    const dangerousExtensions = ['svg', 'html', 'htm', 'js', 'exe', 'bat', 'scr', 'com', 'pif'];
    if (dangerousExtensions.includes(extension || '')) {
      console.warn(`Potentially dangerous file type detected: ${extension}`);
      return 'other';
    }

    return 'other';
  };

  const isValidUrl = (url: string): boolean => {
    try {
      const urlObj = new URL(url);
      // Only allow http and https protocols
      return urlObj.protocol === 'http:' || urlObj.protocol === 'https:';
    } catch {
      return false;
    }
  };

  const sanitizeUrl = (url: string): string => {
    if (!isValidUrl(url)) {
      throw new Error('Invalid URL');
    }
    // Additional sanitization can be added here if needed
    return url;
  };

  const renderFilePreview = () => {
    if (!record?.file || !previewUrl) return null;

    try {
      const sanitizedUrl = sanitizeUrl(previewUrl);
      const fileType = getFileType(record.file.name);

      switch (fileType) {
        case 'pdf':
          return (
            <div className="w-full h-[700px] rounded-xl border-0 bg-gray-50">
              <object
                data={`${sanitizedUrl}#toolbar=0&navpanes=0&scrollbar=1&view=FitH`}
                type="application/pdf"
                className="w-full h-full rounded-xl"
                title={record.file.name}
              >
                <iframe
                  src={`${sanitizedUrl}#toolbar=0&navpanes=0&scrollbar=1&view=FitH`}
                  className="w-full h-full rounded-xl border-0"
                  title={record.file.name}
                  sandbox=""
                  loading="lazy"
                  onError={() => {
                    console.error('PDF iframe fallback failed');
                  }}
                >
                  <div className="flex flex-col items-center justify-center h-[700px] bg-gray-50">
                    <div className="text-center">
                      <div className="mx-auto w-16 h-16 bg-teal-100 rounded-full flex items-center justify-center mb-4">
                        <FileText className="h-8 w-8 text-teal-600" />
                      </div>
                      <h3 className="text-lg font-medium text-gray-900 mb-2">Nie można wyświetlić podglądu</h3>
                      <p className="text-gray-500 mb-4">Twoja przeglądarka nie obsługuje podglądu PDF.</p>
                      <p className="text-sm text-gray-400">Użyj przycisku "Pobierz plik" w panelu akcji.</p>
                    </div>
                  </div>
                </iframe>
              </object>
            </div>
          );

        case 'image':
          return (
            <div className="flex items-center justify-center h-[700px] bg-gray-50 p-4">
              <img
                src={sanitizedUrl}
                alt={record.file.name}
                className="max-w-full max-h-full object-contain rounded-lg shadow-sm"
                loading="lazy"
                referrerPolicy="no-referrer"
                crossOrigin="anonymous"
                onError={(e) => {
                  console.error('Image loading failed');
                  const target = e.target as HTMLImageElement;
                  target.style.display = 'none';
                }}
              />
            </div>
          );

        default:
          return (
            <div className="flex flex-col items-center justify-center h-[700px] bg-gray-50">
              <div className="text-center">
                <div className="mx-auto w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mb-4">
                  <File className="h-8 w-8 text-blue-600" />
                </div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">Podgląd niedostępny</h3>
                <p className="text-gray-500 mb-4">Ten typ pliku nie obsługuje podglądu w przeglądarce.</p>
                <p className="text-sm text-gray-400 mb-4">
                  Typ pliku: {record.file.name.split('.').pop()?.toUpperCase()}
                </p>
                <Button
                  onClick={handleDownload}
                  className="bg-teal-600 hover:bg-teal-700 text-white"
                >
                  <Download className="h-4 w-4 mr-2" />
                  Pobierz plik
                </Button>
              </div>
            </div>
          );
      }
    } catch (error) {
      console.error('Invalid preview URL:', error);
      return (
        <div className="flex flex-col items-center justify-center h-[700px] bg-gray-50">
          <div className="text-center">
            <div className="mx-auto w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mb-4">
              <FileText className="h-8 w-8 text-red-600" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">Błąd bezpieczeństwa</h3>
            <p className="text-gray-500 mb-4">Nieprawidłowy adres URL podglądu.</p>
            <p className="text-sm text-gray-400">Użyj przycisku "Pobierz plik" w panelu akcji.</p>
          </div>
        </div>
      );
    }
  };

  const FileIcon = getFileIcon();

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
                  <div className="h-64 bg-gray-200 rounded-lg animate-pulse"></div>
                </div>
                <div className="space-y-4">
                  <div className="h-32 bg-gray-200 rounded-lg animate-pulse"></div>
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
      <div className="container mx-auto px-4 py-6 max-w-7xl">
        {/* Breadcrumb Navigation */}
        <div className="flex items-center gap-2 text-sm text-gray-600 mb-6">
          <Link
            to="/documents"
            className="hover:text-teal-600 transition-colors font-medium"
          >
            Dokumenty medyczne
          </Link>
          <span className="text-gray-400">/</span>
          <span className="text-gray-900 font-medium truncate">{record.name}</span>
        </div>

        {/* Modern Header Card */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden mb-6">
          <div className="bg-gradient-to-r from-teal-600 to-teal-700 px-8 py-6">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-white/20 backdrop-blur-sm rounded-xl">
                  <FileIcon className="h-8 w-8 text-white" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-white mb-2">{record.name}</h1>
                  <div className="flex flex-wrap items-center gap-4 text-teal-100">
                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4" />
                      <span>{format(new Date(record.examinedAt), 'dd MMMM yyyy', { locale: pl })}</span>
                    </div>
                    {record.examinedBy && (
                      <div className="flex items-center gap-2">
                        <User className="h-4 w-4" />
                        <span>{record.examinedBy}</span>
                      </div>
                    )}
                    {record.category && (
                      <div className="flex items-center gap-2">
                        <Tag className="h-4 w-4" />
                        <span className="px-2 py-1 bg-white/20 rounded-full text-xs font-medium">
                          {record.category.name}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 xl:grid-cols-4 gap-6">
          {/* File Preview Section */}
          <div className="xl:col-span-3">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden h-fit">
              <div className="relative">
                {record.file ? (
                  <div className="relative">
                    {previewLoading ? (
                      <div className="flex flex-col items-center justify-center h-[700px] bg-gray-50">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-teal-600 mb-4"></div>
                        <p className="text-gray-500">Ładowanie podglądu...</p>
                      </div>
                    ) : previewUrl ? (
                      renderFilePreview()
                    ) : (
                      <div className="flex flex-col items-center justify-center h-[700px] bg-gray-50">
                        <div className="text-center">
                          <div className="mx-auto w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mb-4">
                            <FileText className="h-8 w-8 text-red-600" />
                          </div>
                          <h3 className="text-lg font-medium text-gray-900 mb-2">Błąd ładowania podglądu</h3>
                          <p className="text-gray-500 mb-4">Nie udało się załadować podglądu dokumentu.</p>
                          <p className="text-sm text-gray-400">Użyj przycisku "Pobierz plik" w panelu akcji.</p>
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center h-[700px] bg-gray-50">
                    <div className="text-center">
                      <div className="mx-auto w-16 h-16 bg-teal-100 rounded-full flex items-center justify-center mb-4">
                        <FileText className="h-8 w-8 text-teal-600" />
                      </div>
                      <h3 className="text-lg font-medium text-gray-900 mb-2">Brak pliku</h3>
                      <p className="text-gray-500">Do tego dokumentu nie załączono pliku.</p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Notes Section */}
            {record.notes && (
              <div className="mt-6 bg-white rounded-xl shadow-sm border border-gray-200">
                <div className="px-6 py-4 border-b border-gray-200">
                  <h3 className="text-lg font-semibold text-gray-900">Notatki</h3>
                </div>
                <div className="p-6">
                  <div className="prose prose-sm max-w-none">
                    <p className="text-gray-700 leading-relaxed">{record.notes}</p>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Actions Sidebar */}
          <div className="space-y-6">
            {/* Quick Actions */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200">
              <div className="px-6 py-4 border-b border-gray-200">
                <h3 className="text-lg font-semibold text-gray-900">Akcje</h3>
              </div>
              <div className="p-6 space-y-3">
                <Button
                  onClick={handleDownload}
                  className="w-full bg-teal-600 hover:bg-teal-700 text-white justify-start"
                  size="lg"
                >
                  <Download className="h-5 w-5 mr-3" />
                  Pobierz plik
                </Button>
                <Button
                  onClick={() => setEditDialogOpen(true)}
                  variant="outline"
                  className="w-full justify-start"
                  size="lg"
                >
                  <Edit className="h-5 w-5 mr-3" />
                  Edytuj wpis
                </Button>
                <Button
                  onClick={() => setDeleteDialogOpen(true)}
                  variant="outline"
                  className="w-full text-red-600 border-red-200 hover:bg-red-50 justify-start"
                  size="lg"
                >
                  <Trash2 className="h-5 w-5 mr-3" />
                  Usuń wpis
                </Button>
              </div>
            </div>

            {/* Notes Section */}
            {record.notes && (
              <div className="bg-white rounded-xl shadow-sm border border-gray-200">
                <div className="px-6 py-4 border-b border-gray-200">
                  <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                    <FileText className="h-4 w-4 text-teal-600" />
                    Notatki
                  </h3>
                </div>
                <div className="p-6">
                  <div className="text-sm text-gray-700 leading-relaxed max-h-32 overflow-y-auto">{record.notes}</div>
                </div>
              </div>
            )}

            {/* File Info */}
            {record.file && (
              <div className="bg-white rounded-xl shadow-sm border border-gray-200">
                <div className="px-6 py-4 border-b border-gray-200">
                  <h3 className="text-lg font-semibold text-gray-900">Informacje o pliku</h3>
                </div>
                <div className="p-6 space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                      <File className="h-4 w-4 text-blue-600" />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-900 truncate">{record.file.name}</p>
                      <p className="text-sm text-gray-600">{formatFileSize(record.file.size)}</p>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-gray-100">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-gray-100 rounded-lg flex items-center justify-center">
                        <Clock className="h-4 w-4 text-gray-600" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-900">Dodano</p>
                        <p className="text-sm text-gray-600">
                          {format(new Date(record.file.createdAt), 'dd MMMM yyyy, HH:mm', { locale: pl })}
                        </p>
                      </div>
                    </div>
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
