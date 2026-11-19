export function fitPreview(width: number, height: number, maxWidth: number) {
  const scale = Math.min(1, maxWidth / width);
  return {
    width: Math.round(width * scale),
    height: Math.round(height * scale),
  };
}

export function encodeSessionPhoto(canvas: Pick<HTMLCanvasElement, "toDataURL">) {
  return canvas.toDataURL("image/jpeg", 0.82);
}
