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
import { Skeleton } from '../components/ui/Skeleton';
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
        });

        // Filtrujemy po kategorii po stronie frontendu, ponieważ API nie obsługuje tego parametru
        let filteredRecords = response.data;
        if (categoryId && categoryId !== 'all') {
          filteredRecords = response.data.filter((record) => record.categoryId === categoryId);
        }

        setRecords(filteredRecords);
        setTotal(categoryId && categoryId !== 'all' ? filteredRecords.length : response.total);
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

  const totalPages = Math.ceil(total / ITEMS_PER_PAGE);

  if (!userData) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center">
          <p>Musisz być zalogowany, aby przeglądać rekordy medyczne.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-2">
              <FileText className="h-8 w-8" />
              Moje rekordy medyczne
            </h1>
            <p className="text-muted-foreground mt-2">Zarządzaj swoimi dokumentami medycznymi w jednym miejscu</p>
          </div>
          <AddMedicalRecordDialog
            categories={categories}
            onRecordAdded={handleRecordAdded}
          />
        </div>

        <MedicalRecordsFilters
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
          selectedCategory={selectedCategory}
          onCategoryChange={setSelectedCategory}
          categories={categories}
        />

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, index) => (
              <div
                key={index}
                className="space-y-3"
              >
                <Skeleton className="h-48 w-full" />
              </div>
            ))}
          </div>
        ) : records.length === 0 ? (
          <div className="text-center py-12">
            <FileText className="h-24 w-24 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">Brak rekordów medycznych</h3>
            <p className="text-muted-foreground mb-4">
              {searchTerm || (selectedCategory && selectedCategory !== 'all')
                ? 'Nie znaleziono rekordów spełniających kryteria wyszukiwania.'
                : 'Nie masz jeszcze żadnych rekordów medycznych.'}
            </p>
            {!searchTerm && (!selectedCategory || selectedCategory === 'all') && (
              <AddMedicalRecordDialog
                categories={categories}
                onRecordAdded={handleRecordAdded}
              />
            )}
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">
                Znaleziono {total} rekord{total !== 1 ? 'ów' : ''}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {records.map((record) => (
                <MedicalRecordCard
                  key={record.id}
                  record={record}
                />
              ))}
            </div>

            {totalPages > 1 && (
              <div className="flex justify-center">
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
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default MedicalRecordsPage;
