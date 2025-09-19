import React from 'react';
import { Input } from './ui/Input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/Select';
import { Button } from './ui/Button';
import { MedicalRecordCategory } from '../api/types/medicalRecord';
import { Search, X, Filter } from 'lucide-react';

interface MedicalRecordsFiltersProps {
  searchTerm: string;
  onSearchChange: (value: string) => void;
  selectedCategory: string;
  onCategoryChange: (value: string) => void;
  categories: MedicalRecordCategory[];
  onClearFilters?: () => void;
}

export const MedicalRecordsFilters: React.FC<MedicalRecordsFiltersProps> = ({
  searchTerm,
  onSearchChange,
  selectedCategory,
  onCategoryChange,
  categories,
  onClearFilters,
}) => {
  const hasActiveFilters = searchTerm || selectedCategory !== 'all';

  const clearFilters = () => {
    if (onClearFilters) {
      onClearFilters();
    } else {
      onSearchChange('');
      onCategoryChange('all');
    }
  };

  return (
    <div className="flex flex-col sm:flex-row gap-4 items-stretch sm:items-center">
      <div className="flex-1 max-w-xl">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <Input
            placeholder="Wyszukaj po nazwie dokumentu..."
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
            className="pl-10 pr-10 h-10 border-gray-200 focus:border-teal-500 focus:ring-1 focus:ring-teal-500/20 transition-all duration-200"
          />
          {searchTerm && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onSearchChange('')}
              className="absolute right-1 top-1/2 -translate-y-1/2 h-8 w-8 p-0 hover:bg-gray-100 transition-all duration-200"
            >
              <X className="h-4 w-4 text-gray-500" />
            </Button>
          )}
        </div>
      </div>

      <div className="flex gap-3 items-center">
        <div className="w-full sm:w-auto sm:min-w-[180px]">
          <Select
            value={selectedCategory}
            onValueChange={onCategoryChange}
          >
            <SelectTrigger className="h-10 w-60 border-gray-200 focus:border-teal-500 focus:ring-1 focus:ring-teal-500/20 transition-all duration-200 cursor-pointer">
              <div className="flex items-center gap-2">
                <Filter className="h-4 w-4 text-gray-500" />
                <SelectValue placeholder="Wszystkie kategorie" />
              </div>
            </SelectTrigger>
            <SelectContent className="border-gray-200">
              <SelectItem
                value="all"
                className="cursor-pointer hover:bg-accent hover:text-accent-foreground"
              >
                Wszystkie kategorie
              </SelectItem>
              {categories.map((category) => (
                <SelectItem
                  key={category.id}
                  value={category.id}
                  className="cursor-pointer hover:bg-accent hover:text-accent-foreground"
                >
                  {category.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {hasActiveFilters && (
          <Button
            variant="ghost"
            size="sm"
            onClick={clearFilters}
            className="text-gray-500 hover:text-gray-700 hover:bg-gray-100 px-3 h-10 transition-all duration-200"
          >
            <X className="h-4 w-4 mr-1" />
            Wyczyść
          </Button>
        )}
      </div>
    </div>
  );
};
