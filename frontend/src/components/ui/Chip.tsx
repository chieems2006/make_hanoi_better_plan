import type { ButtonHTMLAttributes } from 'react';

interface ChipProps extends ButtonHTMLAttributes<HTMLButtonElement> {
    selected?: boolean;
    count?: number;
}

export function FilterChip({ selected = false, count, className = '', children, ...props }: ChipProps) {
    return (
        <button
            type="button"
            aria-pressed={selected}
            className={`filter-chip ${selected ? 'filter-chip--selected' : ''} ${className}`.trim()}
            {...props}
        >
            <span className="filter-chip__label">{children}</span>
            {typeof count === 'number' ? <span className="chip-count">{count}</span> : null}
        </button>
    );
}
