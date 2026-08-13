import L from 'leaflet';

export interface ReportClusterData {
    id: string;
    latitude: number;
    longitude: number;
    reportIds: string[];
    colors: string[];
}

function clamp(value: number, min: number, max: number): number {
    return Math.min(max, Math.max(min, value));
}

export function createReportClusterIcon(cluster: ReportClusterData): L.DivIcon {
    const colors = Array.from(new Set(cluster.colors)).slice(0, 6);
    const ringColors = colors.length > 1
        ? colors
            .map(
                (color, index) =>
                    `${color} ${(index / colors.length) * 100}% ${((index + 1) / colors.length) * 100}%`,
            )
            .join(',')
        : `${colors[0] ?? '#89B449'} 0 100%`;
    const count = cluster.reportIds.length;
    const size = clamp(44 + Math.log2(Math.max(2, count)) * 5, 48, 68);

    return L.divIcon({
        className: 'leaflet-cluster-marker',
        html: `<div class="leaflet-cluster-core" style="--cluster-size:${size}px;--cluster-ring:conic-gradient(${ringColors})"><span>${count}</span><small>phản ánh</small></div>`,
        iconSize: [size + 12, size + 12],
        iconAnchor: [(size + 12) / 2, (size + 12) / 2],
    });
}