import React, { useState, useEffect, useContext, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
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
  const { userData } = useContext(AuthContext);
  const [searchParams, setSearchParams] = useSearchParams();

  const [records, setRecords] = useState<MedicalRecord[]>([]);
  const [categories, setCategories] = useState<MedicalRecordCategory[]>([]);
  const [total, setTotal] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  // Get values from URL query parameters with defaults
  const searchTerm = searchParams.get('search') || '';
  const selectedCategory = searchParams.get('category') || 'all';
  const sortOrder = (searchParams.get('sort') as 'asc' | 'desc') || 'desc';
  const currentPage = parseInt(searchParams.get('page') || '1', 10);

  const setSearchTerm = useCallback(
    (value: string) => {
      const newParams = new URLSearchParams(searchParams);
      if (value) {
        newParams.set('search', value);
      } else {
        newParams.delete('search');
      }
      newParams.delete('page');
      setSearchParams(newParams);
    },
    [searchParams, setSearchParams],
  );

  const setSelectedCategory = useCallback(
    (value: string) => {
      const newParams = new URLSearchParams(searchParams);
      if (value && value !== 'all') {
        newParams.set('category', value);
      } else {
        newParams.delete('category');
      }
      // Reset page when category changes
      newParams.delete('page');
      setSearchParams(newParams);
    },
    [searchParams, setSearchParams],
  );

  const setSortOrder = useCallback(
    (value: 'asc' | 'desc') => {
      const newParams = new URLSearchParams(searchParams);
      if (value !== 'desc') {
        newParams.set('sort', value);
      } else {
        newParams.delete('sort');
      }
      setSearchParams(newParams);
    },
    [searchParams, setSearchParams],
  );

  const setCurrentPage = useCallback(
    (page: number) => {
      const newParams = new URLSearchParams(searchParams);
      if (page > 1) {
        newParams.set('page', page.toString());
      } else {
        newParams.delete('page');
      }
      setSearchParams(newParams);
    },
    [searchParams, setSearchParams],
  );

  const clearFilters = useCallback(() => {
    const newParams = new URLSearchParams(searchParams);
    newParams.delete('search');
    newParams.delete('category');
    newParams.delete('page');
    setSearchParams(newParams);
  }, [searchParams, setSearchParams]);

  const debouncedSearchTerm = useDebounce(searchTerm, 500);

  const fetchCategories = useCallback(async () => {
    try {
      const response = await getMedicalRecordCategories({ pageSize: 100 });
      setCategories(response.data);
    } catch (error) {
      console.error('Error fetching categories:', error);
      toast.error('Błąd podczas pobierania kategorii');
    }
  }, []);

  const fetchRecords = useCallback(
    async (page: number = 1, search: string = '', categoryId: string = '') => {
      setIsLoading(true);
      try {
        const response = await getMedicalRecords({
          page,
          pageSize: ITEMS_PER_PAGE,
          name: search || undefined,
          // TODO: add search by slug
          categoryId: categoryId && categoryId !== 'all' ? categoryId : undefined,
          sortField: 'examinedAt',
          sortOrder,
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
    [sortOrder],
  );

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  useEffect(() => {
    fetchRecords(currentPage, debouncedSearchTerm, selectedCategory);
  }, [currentPage, debouncedSearchTerm, selectedCategory, fetchRecords]);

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
    <div className="container mx-auto px-4 py-8 min-h-screen">
      <div className="space-y-8">
        {/* Header Section */}
        <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
          <div className="flex flex-col gap-6">
            {/* Page Title and Add Button */}
            <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
              <div>
                <h1 className="text-2xl font-bold text-gray-900 mb-1">Dokumenty medyczne</h1>
                <p className="text-gray-600">Zarządzaj swoimi badaniami i dokumentacją medyczną</p>
              </div>
              <div className="flex-shrink-0">
                <AddMedicalRecordDialog
                  categories={categories}
                  onRecordAdded={handleRecordAdded}
                />
              </div>
            </div>

            {/* Filters and Sort Controls */}
            <div className="flex flex-col lg:flex-row gap-6 items-stretch lg:items-center justify-between">
              {/* Search and Category Filters */}
              <div className="flex-1">
                <MedicalRecordsFilters
                  searchTerm={searchTerm}
                  onSearchChange={setSearchTerm}
                  selectedCategory={selectedCategory}
                  onCategoryChange={setSelectedCategory}
                  categories={categories}
                  onClearFilters={clearFilters}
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
                <AddMedicalRecordDialog
                  categories={categories}
                  onRecordAdded={handleRecordAdded}
                />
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
                          onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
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
                          onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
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
