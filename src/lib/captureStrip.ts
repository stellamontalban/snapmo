export function getCaptureSlots(total: number, photos: string[], running: boolean) {
  return Array.from({ length: total }, (_, index) => ({
    number: index + 1,
    photo: photos[index] ?? null,
    active: running && index === photos.length,
  }));
}
