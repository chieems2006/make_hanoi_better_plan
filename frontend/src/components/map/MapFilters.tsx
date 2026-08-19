import { FilterChip } from '@/components/ui/Chip';
import type { CategorySummary, StoryReport } from '@/types/report.types';

interface MapFiltersProps {
  categories: CategorySummary[];
  reports: StoryReport[];
  selectedCategoryId: string;
  onSelect: (categoryId: string) => void;
}

export function MapFilters({ categories, reports, selectedCategoryId, onSelect }: MapFiltersProps) {
  const followingCount = reports.filter((r) => r.isInterested).length;

  return (
    <nav className="filter-rail" aria-label="Lọc phản ánh theo danh mục">
      <FilterChip
        selected={selectedCategoryId === 'all'}
        count={reports.length}
        onClick={() => onSelect('all')}
      >
        Tất cả
      </FilterChip>
      <FilterChip
        selected={selectedCategoryId === 'following'}
        count={followingCount}
        onClick={() => onSelect('following')}
      >
        <span style={{ marginRight: '4px' }}>⭐</span>
        Đang quan tâm
      </FilterChip>
      {categories.map((category) => {
        const count = reports.filter(
          (report) =>
            report.category.id === category.id ||
            (report.category.code && report.category.code.toLowerCase() === category.code.toLowerCase()) ||
            report.category.name.toLowerCase() === category.name.toLowerCase()
        ).length;

        return (
          <FilterChip
            key={category.id}
            selected={selectedCategoryId === category.id}
            count={count}
            onClick={() => onSelect(category.id)}
          >
            <span className="chip-color-dot" style={{ background: category.color }} aria-hidden="true" />
            {category.name}
          </FilterChip>
        );
      })}
    </nav>
  );
}
