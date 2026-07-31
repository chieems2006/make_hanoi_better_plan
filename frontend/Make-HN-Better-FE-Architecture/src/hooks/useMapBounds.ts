import { useState } from 'react';
import type { MapBounds } from '@/types/map.types';

export function useMapBounds(initial: MapBounds) {
  const [bounds, setBounds] = useState(initial);
  return { bounds, setBounds };
}
