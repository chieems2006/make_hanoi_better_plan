import { useCallback, useState } from 'react';

export interface CapturedLocation {
  lat: number;
  lng: number;
  accuracyMeters: number;
  capturedAt: string;
  source: 'gps';
}

export type GeolocationStatus = 'idle' | 'requesting' | 'success' | 'error';

export interface GeolocationErrorState {
  code: 'UNSUPPORTED' | 'PERMISSION_DENIED' | 'POSITION_UNAVAILABLE' | 'TIMEOUT' | 'UNKNOWN';
  message: string;
}

function mapGeolocationError(error: GeolocationPositionError): GeolocationErrorState {
  switch (error.code) {
    case error.PERMISSION_DENIED:
      return {
        code: 'PERMISSION_DENIED',
        message: 'Bạn chưa cho phép truy cập vị trí. Hãy đặt ghim thủ công trên bản đồ.',
      };
    case error.POSITION_UNAVAILABLE:
      return {
        code: 'POSITION_UNAVAILABLE',
        message: 'Không thể xác định vị trí hiện tại. Hãy thử lại hoặc đặt ghim thủ công.',
      };
    case error.TIMEOUT:
      return {
        code: 'TIMEOUT',
        message: 'Yêu cầu lấy vị trí quá thời gian. Hãy thử lại hoặc đặt ghim thủ công.',
      };
    default:
      return { code: 'UNKNOWN', message: 'Không thể lấy vị trí hiện tại.' };
  }
}

/**
 * Không tự gọi GPS khi mount. Component chỉ gọi requestPosition sau khi người dùng
 * chủ động chọn dùng vị trí hiện tại, đúng yêu cầu xin phép rõ ràng trong SRS.
 */
export function useGeolocation() {
  const [status, setStatus] = useState<GeolocationStatus>('idle');
  const [position, setPosition] = useState<CapturedLocation | null>(null);
  const [error, setError] = useState<GeolocationErrorState | null>(null);

  const requestPosition = useCallback(() => {
    if (!('geolocation' in navigator)) {
      const unsupported: GeolocationErrorState = {
        code: 'UNSUPPORTED',
        message: 'Trình duyệt không hỗ trợ định vị. Hãy đặt ghim thủ công trên bản đồ.',
      };
      setStatus('error');
      setError(unsupported);
      return Promise.reject(unsupported);
    }

    setStatus('requesting');
    setError(null);

    return new Promise<CapturedLocation>((resolve, reject) => {
      navigator.geolocation.getCurrentPosition(
        ({ coords, timestamp }) => {
          const captured: CapturedLocation = {
            lat: coords.latitude,
            lng: coords.longitude,
            accuracyMeters: Math.max(0, coords.accuracy),
            capturedAt: new Date(timestamp).toISOString(),
            source: 'gps',
          };
          setPosition(captured);
          setStatus('success');
          resolve(captured);
        },
        (reason) => {
          const mappedError = mapGeolocationError(reason);
          setError(mappedError);
          setStatus('error');
          reject(mappedError);
        },
        {
          enableHighAccuracy: true,
          timeout: 12_000,
          maximumAge: 30_000,
        },
      );
    });
  }, []);

  const reset = useCallback(() => {
    setStatus('idle');
    setPosition(null);
    setError(null);
  }, []);

  return {
    status,
    position,
    error,
    requestPosition,
    locate: requestPosition,
    reset,
    isRequesting: status === 'requesting',
  };
}
