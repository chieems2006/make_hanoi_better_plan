import type { ChangeEvent, FormEvent } from 'react';

interface MapSearchProps {
    value: string;
    onChange: (value: string) => void;
    onSubmit: () => void;
}

export function MapSearch({ value, onChange, onSubmit }: MapSearchProps) {
    const handleSubmit = (event: FormEvent<HTMLFormElement>): void => {
        event.preventDefault();
        onSubmit();
    };

    return (
        <form className="map-search" role="search" onSubmit={handleSubmit}>
            <label className="sr-only" htmlFor="map-search-input">Tìm mã, địa điểm hoặc phản ánh</label>
            <span aria-hidden="true">⌕</span>
            <input
                id="map-search-input"
                value={value}
                onChange={(event: ChangeEvent<HTMLInputElement>) => onChange(event.target.value)}
                placeholder="Tìm mã, địa điểm hoặc phản ánh"
                autoComplete="off"
            />
            <button type="submit" aria-label="Tìm kiếm">Tìm</button>
        </form>
    );
}
