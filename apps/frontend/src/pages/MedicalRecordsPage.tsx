import React, { useState, useEffect, useContext, useCallback } from 'react';
import { AuthContext } from '../context/AuthContext';
import { MedicalRecord, MedicalRecordCategory } from '../api/types/medicalRecord';
import { getMedicalRecords } from '../api/queries/getMedicalRecords';
import { getMedicalRecordCategories } from '../api/queries/getMedicalRecordCategories';
import { MedicalRecordCard } from '../components/MedicalRecordCard';
import { AddMedicalRecordDialog } from '../components/AddMedicalRecordDialog';
import { MedicalRecordsFilters } from '../components/MedicalRecordsFilters';
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from '../components/ui/Pagination';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/Select';
import { toast } from 'sonner';
import { FileText } from 'lucide-react';
import { useDebounce } from '../hooks/useDebounce';

const ITEMS_PER_PAGE = 12;

const MedicalRecordsPage: React.FC = () => {
  const { accessToken, userData } = useContext(AuthContext);
  const [records, setRecords] = useState<MedicalRecord[]>([]);
  const [categories, setCategories] = useState<MedicalRecordCategory[]>([]);
  const [total, setTotal] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  const debouncedSearchTerm = useDebounce(searchTerm, 500);

  const fetchCategories = useCallback(async () => {
    if (!accessToken) return;

    try {
      const response = await getMedicalRecordCategories({
        accessToken,
        pageSize: 100,
      });
      setCategories(response.data);
    } catch (error) {
      console.error('Error fetching categories:', error);
      toast.error('Błąd podczas pobierania kategorii');
    }
  }, [accessToken]);

  const fetchRecords = useCallback(
    async (page: number = 1, search: string = '', categoryId: string = '') => {
      if (!accessToken) return;

      setIsLoading(true);
      try {
        const response = await getMedicalRecords({
          accessToken,
          page,
          pageSize: ITEMS_PER_PAGE,
          name: search || undefined,
          categoryId: categoryId && categoryId !== 'all' ? categoryId : undefined,
        });

        setRecords(response.data);
        setTotal(response.total);
      } catch (error) {
        console.error('Error fetching records:', error);
        toast.error('Błąd podczas pobierania rekordów medycznych');
      } finally {
        setIsLoading(false);
      }
    },
    [accessToken],
  );

  useEffect(() => {
    if (accessToken) {
      fetchCategories();
    }
  }, [accessToken, fetchCategories]);

  useEffect(() => {
    if (accessToken) {
      setCurrentPage(1);
      fetchRecords(1, debouncedSearchTerm, selectedCategory);
    }
  }, [accessToken, debouncedSearchTerm, selectedCategory, fetchRecords]);

  useEffect(() => {
    if (accessToken) {
      fetchRecords(currentPage, debouncedSearchTerm, selectedCategory);
    }
  }, [currentPage, accessToken, debouncedSearchTerm, selectedCategory, fetchRecords]);

  const handleRecordAdded = () => {
    fetchRecords(currentPage, debouncedSearchTerm, selectedCategory);
  };

  const handleRecordUpdated = () => {
    fetchRecords(currentPage, debouncedSearchTerm, selectedCategory);
  };

  // Sort records locally by date only
  const sortedRecords = React.useMemo(() => {
    const sorted = [...records].sort((a, b) => {
      const comparison = new Date(a.examinedAt).getTime() - new Date(b.examinedAt).getTime();
      return sortOrder === 'asc' ? comparison : -comparison;
    });

    return sorted;
  }, [records, sortOrder]);

  const totalPages = Math.ceil(total / ITEMS_PER_PAGE);

  if (!userData) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center">
          <p>Musisz być zalogowany, aby przeglądać dokumenty medyczne.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="space-y-8">
        {/* Header Section */}
        <div className="bg-white rounded-xl border border-gray-200 p-8 shadow-sm">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <div className="space-y-3">
              <h1 className="text-4xl font-bold flex items-center gap-3 text-gray-900">
                <div className="p-2 bg-gray-100 rounded-xl">
                  <FileText className="h-8 w-8 text-gray-700" />
                </div>
                Moje dokumenty medyczne
              </h1>
              <p className="text-lg text-gray-600">Zarządzaj swoimi dokumentami medycznymi w jednym miejscu</p>
            </div>
            <div className="flex-shrink-0">
              <AddMedicalRecordDialog
                categories={categories}
                onRecordAdded={handleRecordAdded}
              />
            </div>
          </div>
        </div>

        {/* Filters Section */}
        <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
          <div className="flex flex-col lg:flex-row gap-6 items-stretch lg:items-center justify-between">
            {/* Search and Category Filters */}
            <div className="flex-1">
              <MedicalRecordsFilters
                searchTerm={searchTerm}
                onSearchChange={setSearchTerm}
                selectedCategory={selectedCategory}
                onCategoryChange={setSelectedCategory}
                categories={categories}
              />
            </div>

            {/* Sort Controls */}
            {total > 0 && (
              <div className="flex items-center gap-3">
                <span className="text-sm font-semibold text-gray-700 whitespace-nowrap">Sortuj:</span>
                <Select
                  value={sortOrder}
                  onValueChange={(value: 'asc' | 'desc') => setSortOrder(value)}
                >
                  <SelectTrigger className="w-40 h-9 text-sm border-gray-200 bg-gray-50">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="desc">Od najnowszych</SelectItem>
                    <SelectItem value="asc">Od najstarszych</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}
          </div>
        </div>

        {/* Content Section */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {Array.from({ length: 8 }).map((_, index) => (
              <div
                key={index}
                className="bg-white rounded-lg border border-gray-200 shadow-sm animate-pulse"
              >
                <div className="p-4 space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="h-5 w-5 bg-gray-200 rounded"></div>
                      <div className="h-4 bg-gray-200 rounded w-32"></div>
                    </div>
                    <div className="flex gap-1">
                      <div className="h-8 w-8 bg-gray-200 rounded"></div>
                      <div className="h-8 w-8 bg-gray-200 rounded"></div>
                      <div className="h-8 w-8 bg-gray-200 rounded"></div>
                    </div>
                  </div>
                  <div className="h-6 bg-gray-200 rounded w-20"></div>
                  <div className="space-y-2">
                    <div className="h-4 bg-gray-200 rounded w-full"></div>
                    <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                  </div>
                  <div className="h-16 bg-gray-200 rounded"></div>
                </div>
              </div>
            ))}
          </div>
        ) : sortedRecords.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-lg border border-gray-200 shadow-sm">
            <div className="max-w-md mx-auto">
              {/* Enhanced empty state with illustration */}
              <div className="relative mb-6">
                <div className="mx-auto w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center">
                  <FileText className="h-12 w-12 text-gray-400" />
                </div>
                <div className="absolute -top-2 -right-2 w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                  <span className="text-blue-600 text-xs font-bold">+</span>
                </div>
              </div>

              <h3 className="text-xl font-semibold mb-3 text-gray-900">
                {searchTerm || (selectedCategory && selectedCategory !== 'all')
                  ? 'Brak wyników wyszukiwania'
                  : 'Brak dokumentów medycznych'}
              </h3>

              <p className="text-gray-600 mb-6 leading-relaxed">
                {searchTerm || (selectedCategory && selectedCategory !== 'all')
                  ? 'Spróbuj zmienić kryteria wyszukiwania lub dodać nowy dokument.'
                  : 'Rozpocznij od dodania swojego pierwszego dokumentu medycznego. Wszystkie Twoje badania będą przechowywane w jednym miejscu.'}
              </p>

              {!searchTerm && (!selectedCategory || selectedCategory === 'all') && (
                <div className="space-y-4">
                  <AddMedicalRecordDialog
                    categories={categories}
                    onRecordAdded={handleRecordAdded}
                  />
                  <div className="text-sm text-gray-500">
                    <p>💡 Wskazówka: Możesz przesyłać dokumenty w formatach PDF, JPG, PNG</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        ) : (
          <>
            {/* Results Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {sortedRecords.map((record, index) => (
                <div
                  key={record.id}
                  className="transform transition-all duration-200 hover:-translate-y-1 animate-fade-in-up"
                  style={{
                    animationDelay: `${index * 50}ms`,
                  }}
                >
                  <MedicalRecordCard
                    record={record}
                    categories={categories}
                    onRecordUpdated={handleRecordUpdated}
                  />
                </div>
              ))}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex justify-center mt-8">
                <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-2">
                  <Pagination>
                    <PaginationContent>
                      <PaginationItem>
                        <PaginationPrevious
                          onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
                          className={currentPage === 1 ? 'pointer-events-none opacity-50' : 'cursor-pointer'}
                        />
                      </PaginationItem>

                      {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                        const page = i + 1;
                        return (
                          <PaginationItem key={page}>
                            <PaginationLink
                              onClick={() => setCurrentPage(page)}
                              isActive={currentPage === page}
                              className="cursor-pointer"
                            >
                              {page}
                            </PaginationLink>
                          </PaginationItem>
                        );
                      })}

                      <PaginationItem>
                        <PaginationNext
                          onClick={() => setCurrentPage((prev) => Math.min(totalPages, prev + 1))}
                          className={currentPage === totalPages ? 'pointer-events-none opacity-50' : 'cursor-pointer'}
                        />
                      </PaginationItem>
                    </PaginationContent>
                  </Pagination>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default MedicalRecordsPage;
