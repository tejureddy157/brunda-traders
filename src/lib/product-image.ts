/** Browser-only image optimization; keeps transparent pixels and standardizes bag scale. */
export async function optimizeProductImage(source: Blob, trim = false): Promise<Blob> {
  const bitmap = await createImageBitmap(source);
  const canvas = document.createElement("canvas");
  canvas.width = bitmap.width;
  canvas.height = bitmap.height;
  const context = canvas.getContext("2d");
  if (!context) { bitmap.close(); throw new Error("Image processing is unavailable"); }
  context.drawImage(bitmap, 0, 0);
  let left = 0, top = 0, right = bitmap.width - 1, bottom = bitmap.height - 1;
  if (trim) {
    const pixels = context.getImageData(0, 0, canvas.width, canvas.height).data;
    let transparentPixels = 0;
    left = bitmap.width; top = bitmap.height; right = -1; bottom = -1;
    for (let y = 0; y < bitmap.height; y++) {
      for (let x = 0; x < bitmap.width; x++) {
        if (pixels[(y * bitmap.width + x) * 4 + 3] <= 24) transparentPixels++;
        else {
          left = Math.min(left, x); right = Math.max(right, x);
          top = Math.min(top, y); bottom = Math.max(bottom, y);
        }
      }
    }
    if (right < left || bottom < top) { bitmap.close(); throw new Error("The generated bag is empty"); }
    if (transparentPixels < bitmap.width * bitmap.height * 0.02) {
      bitmap.close();
      throw new Error("The converted image still has a background. Please choose the photo again to start a new conversion.");
    }
  }
  const width = right - left + 1, height = bottom - top + 1;
  const output = document.createElement("canvas");
  const scale = Math.min(1, 900 / Math.max(width, height));
  output.width = Math.max(1, Math.round(width * scale));
  output.height = Math.max(1, Math.round(height * scale));
  const outputContext = output.getContext("2d");
  if (!outputContext) { bitmap.close(); throw new Error("Image processing is unavailable"); }
  outputContext.drawImage(bitmap, left, top, width, height, 0, 0, output.width, output.height);
  bitmap.close();
  return new Promise((resolve, reject) => output.toBlob(
    (blob) => blob ? resolve(blob) : reject(new Error("Could not optimize image")), "image/webp", 0.88,
  ));
}