import { MapFilters } from '@/components/map/MapFilters';
import { MapSearch } from '@/components/map/MapSearch';
import { ReportMap } from '@/components/map/ReportMap';

export function HomePage() {
  return <div className="home-page"><header className="map-header"><strong>Make HN Better</strong><MapSearch /><button>Phản ánh tại đây</button></header><MapFilters /><ReportMap /></div>;
}
