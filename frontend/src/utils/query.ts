export type QueryValue = string | number | boolean | null | undefined;

export function compactQueryParams(params: object): Record<string, QueryValue> {
  return Object.fromEntries(
    Object.entries(params as Record<string, unknown>).filter(([, value]) => {
      if (value === null || value === undefined || value === '') return false;
      if (Array.isArray(value)) return value.length > 0;
      return true;
    }),
  ) as Record<string, QueryValue>;
}

export function setSearchParam(
  searchParams: URLSearchParams,
  key: string,
  value: string | number | null | undefined,
): URLSearchParams {
  const next = new URLSearchParams(searchParams);
  if (value === null || value === undefined || value === '') next.delete(key);
  else next.set(key, String(value));
  return next;
}

export function parseFiniteNumber(value: string | null, fallback: number): number {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}
