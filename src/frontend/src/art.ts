async function image(src: string) {
  const im = new Image();
  im.src = src;
  await im.decode();
  return im;
}
export async function prepareArt(canvas: HTMLCanvasElement) {
  const [logo] = await Promise.all([
    image("/art/logo.jpg"),
    image("/art/soldiers.png"),
    document.fonts.ready,
  ]);
  if (!canvas.isConnected) return;
  const w = logo.width;
  const h = logo.height;
  const temp = document.createElement("canvas");
  temp.width = w;
  temp.height = h;
  const ctx = temp.getContext("2d")!;
  ctx.drawImage(logo, 0, 0);
  const pixels = ctx.getImageData(0, 0, w, h);
  const p = pixels.data;
  let left = w;
  let top = h;
  let right = 0;
  let bottom = 0;
  for (let i = 0; i < p.length; i += 4) {
    const peak = Math.max(p[i], p[i + 1], p[i + 2]);
    const s = Math.min(1, Math.max(0, (peak - 12) / 60));
    const a = s * s * (3 - 2 * s);
    p[i + 3] = 255 * a;
    if (!a) continue;
    for (let j = i; j < i + 3; j++) p[j] /= a;
    if (peak < 50) continue;
    const x = (i / 4) % w;
    const y = Math.floor(i / 4 / w);
    left = Math.min(left, x);
    right = Math.max(right, x);
    top = Math.min(top, y);
    bottom = Math.max(bottom, y);
  }
  ctx.putImageData(pixels, 0, 0);
  canvas.width = right - left + 9;
  canvas.height = bottom - top + 9;
  canvas.getContext("2d")!.drawImage(temp, 4 - left, 4 - top);
}
