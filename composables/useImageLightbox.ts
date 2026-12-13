export interface LightboxPayload {
  src: string;
  alt?: string;
  caption?: string;
}

export function useImageLightbox() {
  const current = useState<LightboxPayload | null>("image-lightbox", () => null);
  const isOpen = computed(() => current.value !== null);

  function openLightbox(payload: LightboxPayload) {
    if (!payload.src) return;
    current.value = payload;
  }

  function closeLightbox() {
    current.value = null;
  }

  return {
    current,
    isOpen,
    openLightbox,
    closeLightbox,
  };
}
