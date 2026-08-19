import { HANOI_PLACES, type HanoiPlace } from '@/constants/hanoi-places';

/**
 * Removes Vietnamese diacritics / accents for fuzzy and fast keyword matching.
 * e.g., "Tràng Tiền" -> "trang tien", "Cầu Giấy" -> "cau giay"
 */
export function removeVietnameseTones(str: string): string {
  let normalized = str.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  normalized = normalized.replace(/[đĐ]/g, 'd');
  return normalized.toLowerCase().trim();
}

/**
 * Checks if a string contains search query tokens (accent-insensitive & case-insensitive).
 */
export function matchesVietnameseQuery(text: string, query: string): boolean {
  if (!query.trim()) return true;
  const normalizedText = removeVietnameseTones(text);
  const normalizedQuery = removeVietnameseTones(query);

  // Exact substring match
  if (normalizedText.includes(normalizedQuery)) return true;

  // Token-based matching (all query words must be present)
  const queryTokens = normalizedQuery.split(/\s+/).filter(Boolean);
  return queryTokens.every((token) => normalizedText.includes(token));
}

/**
 * Checks if search text matches report code formats (e.g., HN-2026-00101, 00101, #101, 101).
 */
export function isReportCodeMatch(reportCode: string, query: string): boolean {
  const cleanCode = reportCode.toLowerCase().replace(/[^a-z0-9]/g, '');
  const cleanQuery = query.toLowerCase().replace(/[^a-z0-9]/g, '');

  if (!cleanQuery) return false;
  return cleanCode.includes(cleanQuery) || cleanQuery.includes(cleanCode);
}

export const HANOI_DISTRICTS = [
  'Hoàn Kiếm',
  'Ba Đình',
  'Đống Đa',
  'Hai Bà Trưng',
  'Cầu Giấy',
  'Thanh Xuân',
  'Tây Hồ',
  'Long Biên',
  'Hoàng Mai',
  'Nam Từ Liêm',
  'Bắc Từ Liêm',
  'Hà Đông',
  'Sơn Tây',
  'Ba Vì',
  'Chương Mỹ',
  'Đan Phượng',
  'Đông Anh',
  'Gia Lâm',
  'Hoài Đức',
  'Mê Linh',
  'Mỹ Đức',
  'Phú Xuyên',
  'Phúc Thọ',
  'Quốc Oai',
  'Sóc Sơn',
  'Thạch Thất',
  'Thanh Oai',
  'Thanh Trì',
  'Thường Tín',
  'Ứng Hòa',
];

/**
 * Parses raw text or geocoded address to extract district and ward in Hanoi.
 */
export function parseHanoiAddressComponents(rawAddress: string): { district: string; ward: string } {
  let matchedDistrict = 'Hoàn Kiếm';
  let matchedWard = 'Tràng Tiền';

  const normalized = removeVietnameseTones(rawAddress);

  // 1. Try to find matched district
  for (const d of HANOI_DISTRICTS) {
    if (normalized.includes(removeVietnameseTones(d))) {
      matchedDistrict = d;
      break;
    }
  }

  // 2. Try to match ward from HANOI_PLACES
  for (const place of HANOI_PLACES) {
    if (place.ward && normalized.includes(removeVietnameseTones(place.ward))) {
      matchedWard = place.ward;
      if (place.district) {
        matchedDistrict = place.district;
      }
      break;
    }
  }

  // 3. Fallback check for common ward keywords like "Phường X" or "Xã Y"
  if (!matchedWard || matchedWard === 'Tràng Tiền') {
    const wardMatch = rawAddress.match(/(?:Phường|Xã|Thị trấn)\s+([A-ZÀ-Ỹa-zà-ỹ0-9\s]+?)(?:,|$)/i);
    if (wardMatch && wardMatch[1]) {
      const candidateWard = wardMatch[1].trim();
      if (candidateWard.length >= 2 && candidateWard.length <= 30) {
        matchedWard = candidateWard;
      }
    }
  }

  return {
    district: matchedDistrict,
    ward: matchedWard,
  };
}

/**
 * Given coordinates (lat, lng), finds the closest Hanoi district, ward and formatted address.
 */
export function reverseGeocodeHanoiLocation(lat: number, lng: number): {
  district: string;
  ward: string;
  address: string;
  closestPlace?: HanoiPlace;
} {
  let closest: HanoiPlace | null = null;
  let minDistance = Infinity;

  for (const place of HANOI_PLACES) {
    const dist = Math.hypot(place.coordinates.lat - lat, place.coordinates.lng - lng);
    if (dist < minDistance) {
      minDistance = dist;
      closest = place;
    }
  }

  const roundedLat = lat.toFixed(5);
  const roundedLng = lng.toFixed(5);

  if (closest) {
    const ward = closest.ward || 'Tràng Tiền';
    const district = closest.district || 'Hoàn Kiếm';
    const address = `${closest.name}, Phường ${ward}, Quận ${district}, Hà Nội`;
    return {
      district,
      ward,
      address,
      closestPlace: closest,
    };
  }

  return {
    district: 'Hoàn Kiếm',
    ward: 'Tràng Tiền',
    address: `Tọa độ (${roundedLat}, ${roundedLng}), Quận Hoàn Kiếm, Hà Nội`,
  };
}

