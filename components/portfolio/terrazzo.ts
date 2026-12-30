type Point = [number, number];
// Render each sample once, then reuse it on all three visible faces of a slab.
export async function makeRenderer(
  ctx: CanvasRenderingContext2D,
  swatches: NodeListOf<HTMLCanvasElement>,
) {
  let seed = 8473;
  const random = () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const palettes = [
    [
      "#cf542e",
      "#f5d1a2",
      "#e58e61",
      "#fee8ce",
      "#972b14",
      "#822a16",
      "#622c20",
      "#e87245",
      "#bd4222",
      "#ffaf78",
    ],
    [
      "#dfd9c7",
      "#9c8672",
      "#f8efd9",
      "#696457",
      "#c0b7a5",
      "#f9f4e3",
      "#493a2d",
      "#ae866e",
      "#ba5b34",
      "#beb8a2",
    ],
    [
      "#353634",
      "#a7a5a0",
      "#151818",
      "#585a56",
      "#b6aa95",
      "#1e2221",
      "#67655e",
      "#574d46",
      "#9e7767",
      "#555550",
    ],
  ];
  // Let scrolling and input run between drawing the chips and adding grain.
  const yieldToBrowser = () =>
    new Promise<void>((resume) => setTimeout(resume, 0));
  async function material(colors: string[]) {
    const tile = document.createElement("canvas");
    tile.width = tile.height = 720;
    const c = tile.getContext("2d", { willReadFrequently: true })!;
    c.fillStyle = colors[0];
    c.fillRect(0, 0, 720, 720);
    for (let i = 0; i < 5100; i++) {
      const x = random() * 720,
        y = random() * 720,
        r =
          i < 310
            ? 6 + random() * 15
            : i < 1250
              ? 2 + random() * 7
              : 0.45 + random() * 2.2;
      const n = 4 + Math.floor(random() * 6);
      c.save();
      c.translate(x, y);
      c.rotate(random() * Math.PI);
      c.scale(1, 0.32 + random() * 0.72);
      c.beginPath();
      for (let j = 0; j < n; j++) {
        const theta = ((j + random() * 0.58) * Math.PI * 2) / n,
          len = r * (0.54 + random() * 0.56);
        c.lineTo(Math.cos(theta) * len, Math.sin(theta) * len);
      }
      c.closePath();
      c.fillStyle = colors[1 + Math.floor(random() * (colors.length - 1))];
      c.globalAlpha = 0.5 + random() * 0.5;
      c.fill();
      c.restore();
    }
    await yieldToBrowser();
    const data = c.getImageData(0, 0, 720, 720);
    for (let i = 0; i < data.data.length; i += 4) {
      const noise = (random() + random() - 1) * 35;
      for (let k = 0; k < 3; k++) data.data[i + k] += noise;
    }
    c.putImageData(data, 0, 0);
    return tile;
  }
  const textures: HTMLCanvasElement[] = [];
  for (const palette of palettes) {
    await yieldToBrowser();
    textures.push(await material(palette));
  }
  swatches.forEach((canvas, i) =>
    canvas
      .getContext("2d")
      ?.drawImage(textures[i], 0, 0, 235, 235, 0, 0, 90, 90),
  );
  function path(points: Point[]) {
    ctx.beginPath();
    for (const [x, y] of points) ctx.lineTo(x, y);
    ctx.closePath();
  }
  function project(x: number, y: number, a: number, s: number): Point[] {
    const u = [s * Math.cos(a), s * 0.445 * Math.sin(a)],
      v = [-s * Math.sin(a), s * 0.445 * Math.cos(a)];
    return [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ].map(([i, j]) => [
      x + (i * u[0] + j * v[0]) / 2,
      y + (i * u[1] + j * v[1]) / 2,
    ]);
  }
  function surface(
    id: number,
    p0: Point,
    p1: Point,
    p2: Point,
    side: boolean,
    tone: number,
  ) {
    const size = 720,
      h = side ? 35 : size;
    ctx.save();
    ctx.transform(
      (p1[0] - p0[0]) / size,
      (p1[1] - p0[1]) / size,
      (p2[0] - p0[0]) / h,
      (p2[1] - p0[1]) / h,
      p0[0],
      p0[1],
    );
    ctx.drawImage(textures[id], 0, side ? 512 : 0, size, h, 0, 0, size, h);
    const ramp = ctx.createLinearGradient(0, 0, side ? 0 : 600, h);
    ramp.addColorStop(0, side ? "rgba(20,14,9," + tone + ")" : "#ffffff45");
    if (side) ramp.addColorStop(0.83, "rgba(20,14,9," + (tone + 0.08) + ")");
    ramp.addColorStop(
      1,
      side ? "rgba(12,9,7," + (tone + 0.31) + ")" : "#13080014",
    );
    ctx.fillStyle = ramp;
    ctx.fillRect(0, 0, size, h);
    ctx.restore();
  }

  return function draw(stone: number, t = 1, hover = 0) {
    ctx.setTransform(2, 0, 0, 2, 0, 0);
    ctx.clearRect(0, 0, 560, 380);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, 207);
    gradient.addColorStop(0, "#1111099c");
    gradient.addColorStop(0.6, "#15151047");
    gradient.addColorStop(1, "#17181000");
    ctx.save();
    ctx.translate(286, 301);
    ctx.scale(1.17, 0.37);
    ctx.fillStyle = gradient;
    ctx.fillRect(-220, -220, 440, 440);
    ctx.restore();
    const layers = [2, 1, 0].map((level) => {
      const id = (stone + level) % 3;
      const u = Math.min(1, Math.max(0, (t - 0.09 * (2 - level)) / 0.82));
      const ease = (1 - u) ** 3;
      const angle =
        [0.586, 0.832, 0.65][level] +
        ease * (level === 1 ? 0.37 : -0.28) +
        hover * (0.07 - level * 0.017);
      const px = 280 + ease * [34, -22, 6][level],
        py = [123, 191, 259][level] - ease * (3 - level) * 17;
      return { id, p: project(px, py, angle, 298) };
    });
    for (let i = 0; i < 3; i++) {
      const { id, p } = layers[i];
      const [a, b, c, d] = p;
      const low: Point[] = p.map(([x, y]) => [x, y + 13]);
      path([a, b, low[1], low[2], low[3], d]);
      ctx.fillStyle = palettes[id][0];
      ctx.fill();
      surface(id, d, c, low[3], true, 0.21);
      surface(id, c, b, low[2], true, 0.42);
      surface(id, a, b, d, false, 0);
      if (i < 2) {
        ctx.save();
        path(p);
        ctx.clip();
        ctx.filter = "blur(24px)";
        path(layers[i + 1].p.map(([x, y]) => [x + 20, y + 48]));
        ctx.fillStyle = "#150e09a0";
        ctx.fill();
        ctx.restore();
      }
      path(p);
      ctx.strokeStyle = "#fff7e57d";
      ctx.lineWidth = 1.15;
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(...c);
      ctx.lineTo(...low[2]);
      ctx.strokeStyle = "#fff7e545";
      ctx.stroke();
    }
  };
}
