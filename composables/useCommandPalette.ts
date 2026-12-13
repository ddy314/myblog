export function useCommandPalette() {
  const isOpen = useState<boolean>("command-palette-open", () => false);

  function openPalette() {
    isOpen.value = true;
  }

  function closePalette() {
    isOpen.value = false;
  }

  function togglePalette() {
    isOpen.value = !isOpen.value;
  }

  return {
    isOpen,
    openPalette,
    closePalette,
    togglePalette,
  };
}
