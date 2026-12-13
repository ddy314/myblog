export type ToastTone = "default" | "accent";

export interface ToastItem {
  id: number;
  message: string;
  tone: ToastTone;
}

let nextToastId = 1;

export function useToast() {
  const toasts = useState<ToastItem[]>("site-toasts", () => []);

  function dismissToast(id: number) {
    toasts.value = toasts.value.filter((item) => item.id !== id);
  }

  function showToast(message: string, tone: ToastTone = "default") {
    const id = nextToastId++;
    toasts.value = [...toasts.value.slice(-2), { id, message, tone }];

    if (import.meta.client) {
      window.setTimeout(() => {
        dismissToast(id);
      }, 2200);
    }
  }

  return {
    toasts,
    showToast,
    dismissToast,
  };
}
