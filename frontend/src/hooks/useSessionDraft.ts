import { useCallback, useState } from 'react';

/** Giữ dữ liệu form trong session khi mất mạng hoặc reload ngoài ý muốn. */
export function useSessionDraft<T>(storageKey: string, initialValue: T) {
  const [value, setValueState] = useState<T>(() => {
    try {
      const rawValue = sessionStorage.getItem(storageKey);
      return rawValue ? (JSON.parse(rawValue) as T) : initialValue;
    } catch {
      return initialValue;
    }
  });

  const setValue = useCallback(
    (nextValue: T | ((current: T) => T)) => {
      setValueState((current) => {
        const resolved =
          typeof nextValue === 'function'
            ? (nextValue as (current: T) => T)(current)
            : nextValue;
        try {
          sessionStorage.setItem(storageKey, JSON.stringify(resolved));
        } catch {
          // Storage có thể bị khóa hoặc hết dung lượng; state trong bộ nhớ vẫn được giữ.
        }
        return resolved;
      });
    },
    [storageKey],
  );

  const clearDraft = useCallback(() => {
    try {
      sessionStorage.removeItem(storageKey);
    } finally {
      setValueState(initialValue);
    }
  }, [initialValue, storageKey]);

  return { value, setValue, clearDraft };
}
