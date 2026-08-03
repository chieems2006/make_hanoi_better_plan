import { createContext, useCallback, useContext, useMemo, useState, type PropsWithChildren } from 'react';

type ToastTone = 'success' | 'info' | 'warning' | 'error';
interface ToastItem { id: string; message: string; tone: ToastTone }
interface ToastContextValue { showToast: (message: string, tone?: ToastTone) => void }

const ToastContext = createContext<ToastContextValue | null>(null);

export function ToastProvider({ children }: PropsWithChildren) {
    const [items, setItems] = useState<ToastItem[]>([]);

    const showToast = useCallback((message: string, tone: ToastTone = 'info'): void => {
        const id = `${Date.now()}-${Math.random()}`;
        setItems((current) => [...current.filter((item) => item.message !== message), { id, message, tone }]);
        window.setTimeout(() => setItems((current) => current.filter((item) => item.id !== id)), 4200);
    }, []);

    const value = useMemo(() => ({ showToast }), [showToast]);

    return (
        <ToastContext.Provider value={value}>
            {children}
            <div className="toast-region" aria-live="polite" aria-atomic="false">
                {items.map((item) => <div key={item.id} className={`toast toast--${item.tone}`}>{item.message}</div>)}
            </div>
        </ToastContext.Provider>
    );
}

export function useToast(): ToastContextValue {
    const context = useContext(ToastContext);
    if (!context) throw new Error('useToast must be used inside ToastProvider');
    return context;
}
