export type ToastKind = "success" | "error" | "info";

export type ToastMessage = {
  id: string;
  kind: ToastKind;
  title: string;
  description?: string;
};

type Listener = (msg: ToastMessage) => void;
const listeners = new Set<Listener>();

export function subscribeToToasts(listener: Listener) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function toast(kind: ToastKind, title: string, description?: string) {
  const msg: ToastMessage = { id: `${Date.now()}-${Math.random().toString(36).slice(2)}`, kind, title, description };
  for (const l of listeners) l(msg);
}
