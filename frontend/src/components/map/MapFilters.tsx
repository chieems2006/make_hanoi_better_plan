import { FilterChip } from '@/components/ui/Chip';
import type { CategorySummary, StoryReport } from '@/types/report.types';

interface MapFiltersProps {
    categories: CategorySummary[];
    reports: StoryReport[];
    selectedCategoryId: string;
    onSelect: (categoryId: string) => void;
}

export function MapFilters({ categories, reports, selectedCategoryId, onSelect }: MapFiltersProps) {
    return (
        <nav className="filter-rail" aria-label="Lọc phản ánh theo danh mục">
            <FilterChip
                selected={selectedCategoryId === 'all'}
                count={reports.length}
                onClick={() => onSelect('all')}
            >
                Tất cả
            </FilterChip>
            {categories.map((category) => (
                <FilterChip
                    key={category.id}
                    selected={selectedCategoryId === category.id}
                    count={reports.filter((report) => report.category.id === category.id).length}
                    onClick={() => onSelect(category.id)}
                >
                    <span className="chip-color-dot" style={{ background: category.color }} aria-hidden="true" />
                    {category.name}
                </FilterChip>
            ))}
        </nav>
    );
}
