import type { PropsWithChildren } from 'react';
export function Modal({ children }: PropsWithChildren) {
  return <div role="dialog" aria-modal="true" className="modal">{children}</div>;
}
