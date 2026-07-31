export interface MapBounds {
  west: number;
  south: number;
  east: number;
  north: number;
}

export interface MapFilters {
  categoryId?: string;
  status?: string;
  wardId?: string;
  priority?: string;
  query?: string;
}
