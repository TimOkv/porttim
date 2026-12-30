// Capture glyph transforms at the current animation frame, including a paused pose.
export async function savePoster(line: HTMLDivElement) {
  await document.fonts.ready;
  const canvas = document.createElement("canvas");
  canvas.width = 1800;
  canvas.height = 1200;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("No 2D context");
  ctx.fillStyle = "#d2c2ff";
  ctx.fillRect(0, 0, 1800, 1200);
  const chars = Array.from(line.querySelectorAll("b"));
  const fontSize = parseFloat(getComputedStyle(line).fontSize);
  const scale = Math.min(1520 / Math.max(1, line.offsetWidth), 540 / fontSize);
  ctx.translate(900, 600);
  ctx.scale(scale, scale);
  ctx.fillStyle = "#181623";
  ctx.font = "700 " + fontSize + 'px "Matthew Oswald", sans-serif';
  ctx.textAlign = "center";
  const height = ctx.measureText("Т").actualBoundingBoxAscent;
  const origin = line.getBoundingClientRect();
  for (const char of chars) {
    const cell = char.parentElement!.getBoundingClientRect();
    const style = getComputedStyle(char);
    const pose =
      style.transform === "none"
        ? new DOMMatrix()
        : new DOMMatrix(style.transform);
    const [x, y] = style.transformOrigin.split(" ").map(parseFloat);
    ctx.save();
    ctx.translate(
      cell.left - origin.left - origin.width / 2 + x,
      cell.top - origin.top - origin.height / 2 + y,
    );
    ctx.transform(pose.a, pose.b, pose.c, pose.d, pose.e, pose.f);
    ctx.fillText(
      (char.textContent || "").toUpperCase(),
      cell.width / 2 - x,
      (cell.height + height) / 2 - y,
    );
    ctx.restore();
  }
  const png = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, "image/png"),
  );
  if (!png) throw new Error("PNG encoding failed");
  const url = URL.createObjectURL(png);
  const link = document.createElement("a");
  link.href = url;
  link.download = "okunev-type.png";
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
}
