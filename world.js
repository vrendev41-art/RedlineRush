// REDLINE RUSH RETRO 0.3
// SNOW WORLD ENGINE

const SEGMENT = 5;
const VIEW = 145;
const ROAD_HALF = 8;
const CAMERA_HEIGHT = 1.65;

const snowflakes = [];

const backgroundCache = new Map();

function randomSeed(seed) {

  const n = Math.sin(seed * 127.1) * 43758.5453;

  return n - Math.floor(n);
}

function poly(ctx, points, color) {

  ctx.fillStyle = color;

  ctx.beginPath();

  ctx.moveTo(points[0][0], points[0][1]);

  for (let i = 1; i < points.length; i++) {

    ctx.lineTo(points[i][0], points[i][1]);

  }

  ctx.closePath();

  ctx.fill();
}

function rect(ctx, x, y, w, h, color) {

  ctx.fillStyle = color;

  ctx.fillRect(x, y, w, h);
}

// НЕБО

function drawSky(ctx, w, h, horizon) {

  const sky = ctx.createLinearGradient(
    0, 0, 0, horizon
  );

  sky.addColorStop(0, "#4597bf");
  sky.addColorStop(0.55, "#81c9de");
  sky.addColorStop(1, "#c7e5ec");

  ctx.fillStyle = sky;

  ctx.fillRect(0, 0, w, h);

  rect(
    ctx,
    0,
    horizon,
    w,
    h - horizon,
    "#edf1f2"
  );
}

// СОЗДАНИЕ ГОР

function mountainLayer(
  ctx,
  width,
  height,
  base,
  count,
  color,
  shadow,
  seed
) {

  const step = width / count;

  for (let i = -2; i < count + 2; i++) {

    const x = i * step;

    const peak =
      base -
      height *
      (0.45 + randomSeed(i + seed) * 0.55);

    const peakX =
      x + step *
      (0.2 + randomSeed(i + seed + 20) * 0.6);

    poly(ctx, [

      [x - step * 0.8, base],
      [x, base - height * 0.2],
      [peakX, peak],
      [x + step * 1.4, base]

    ], color);

    poly(ctx, [

      [peakX, peak],
      [x + step * 1.4, base],
      [peakX + step * 0.12, base],
      [peakX + step * 0.22, peak + height * 0.36]

    ], shadow);

    poly(ctx, [

      [peakX - step * 0.27, peak + height * 0.27],
      [peakX, peak],
      [peakX + step * 0.32, peak + height * 0.28],
      [peakX + step * 0.08, peak + height * 0.2],
      [peakX, peak + height * 0.31],
      [peakX - step * 0.09, peak + height * 0.19]

    ], "#f6f8ff");
  }
}

// ДЕРЕВЕНСКИЙ ДОМ

function drawHouse(ctx, x, y, size, seed) {

  const colors = [

    "#b76551",
    "#7696aa",
    "#d9a36d",
    "#a96650",
    "#8592a7",
    "#e0b99b"

  ];

  const color =
    colors[Math.floor(randomSeed(seed) * colors.length)];

  const width = size * 1.25;

  rect(
    ctx,
    x - width / 2,
    y - size * 0.64,
    width,
    size * 0.64,
    color
  );

  poly(ctx, [

    [x - width * 0.62, y - size * 0.62],
    [x, y - size],
    [x + width * 0.62, y - size * 0.62]

  ], "#764e51");

  poly(ctx, [

    [x - width * 0.62, y - size * 0.65],
    [x, y - size * 1.08],
    [x + width * 0.62, y - size * 0.67],
    [x + width * 0.47, y - size * 0.67],
    [x, y - size * 0.93],
    [x - width * 0.47, y - size * 0.65]

  ], "#ffffff");

  rect(
    ctx,
    x - size * 0.1,
    y - size * 0.37,
    size * 0.2,
    size * 0.37,
    "#513e3e"
  );

  for (const side of [-1, 1]) {

    rect(
      ctx,
      x + side * size * 0.34 - size * 0.1,
      y - size * 0.47,
      size * 0.2,
      size * 0.21,
      "#ffdb92"
    );
  }

  rect(
    ctx,
    x + size * 0.31,
    y - size * 0.98,
    size * 0.1,
    size * 0.29,
    "#95605a"
  );
}

// ПАНОРАМА ГОРИЗОНТА

function makeBackground() {

  const canvas = document.createElement("canvas");

  canvas.width = 1280;
  canvas.height = 180;

  const ctx = canvas.getContext("2d");

  ctx.imageSmoothingEnabled = false;

  mountainLayer(
    ctx,
    1280,
    132,
    180,
    12,
    "#cad7ed",
    "#acbcda",
    10
  );

  mountainLayer(
    ctx,
    1280,
    88,
    180,
    17,
    "#a2b8d4",
    "#829bbd",
    50
  );

  mountainLayer(
    ctx,
    1280,
    51,
    180,
    23,
    "#d7e3ef",
    "#afc5db",
    90
  );

  for (let i = 0; i < 62; i++) {

    const x = i * 21;

    const size =
      11 + randomSeed(i + 200) * 17;

    drawHouse(
      ctx,
      x,
      179,
      size,
      i + 400
    );
  }

  return canvas;
}

function drawBackground(
  ctx,
  w,
  h,
  horizon,
  heading
) {

  if (!backgroundCache.has("snow")) {

    backgroundCache.set(
      "snow",
      makeBackground()
    );
  }

  const bg = backgroundCache.get("snow");

  const width = w * 1.45;

  const height = h * 0.27;

  const shift =
    ((heading / (Math.PI * 2) * width) % width
    + width) % width;

  ctx.save();

  ctx.imageSmoothingEnabled = false;

  for (let i = -1; i <= 1; i++) {

    ctx.drawImage(
      bg,
      i * width - shift,
      horizon - height + 1,
      width,
      height
    );
  }

  ctx.restore();
}

// ЗАСНЕЖЕННЫЕ ЕЛИ

function drawTree(ctx, x, y, size) {

  if (size < 2) return;

  rect(
    ctx,
    x - size * 0.045,
    y - size * 0.3,
    size * 0.09,
    size * 0.3,
    "#584b44"
  );

  for (let i = 0; i < 4; i++) {

    const top = y - size * (0.57 + i * 0.15);

    const width = size * (0.29 - i * 0.045);

    poly(ctx, [

      [x, top],
      [x - width, top + size * 0.42],
      [x + width, top + size * 0.42]

    ], "#24584e");

    poly(ctx, [

      [x, top],
      [x - width * 0.88, top + size * 0.31],
      [x - width * 0.27, top + size * 0.25],
      [x, top + size * 0.32],
      [x + width * 0.35, top + size * 0.24],
      [x + width * 0.88, top + size * 0.31]

    ], "#f8fcff");
  }
}

// УКАЗАТЕЛИ ПОВОРОТОВ

function drawSign(ctx, x, y, size, direction) {

  if (size < 3) return;

  rect(
    ctx,
    x - size * 0.04,
    y - size,
    size * 0.08,
    size,
    "#69757e"
  );

  rect(
    ctx,
    x - size * 0.5,
    y - size * 1.25,
    size,
    size * 0.62,
    "#b72c39"
  );

  const d = direction;

  poly(ctx, [

    [x - d * size * 0.31, y - size * 1.16],
    [x + d * size * 0.02, y - size * 1.16],
    [x + d * size * 0.33, y - size * 0.94],
    [x + d * size * 0.02, y - size * 0.71],
    [x - d * size * 0.31, y - size * 0.71],
    [x, y - size * 0.94]

  ], "#ffffff");
}

// ОБОЧИННЫЕ СТОЛБИКИ

function drawMarker(ctx, x, y, size) {

  if (size < 2) return;

  rect(
    ctx,
    x - size * 0.09,
    y - size,
    size * 0.18,
    size,
    "#ffffff"
  );

  rect(
    ctx,
    x - size * 0.09,
    y - size * 0.86,
    size * 0.18,
    size * 0.28,
    "#e1333e"
  );
}

// РИСОВАНИЕ УЧАСТКА ДОРОГИ

function roadStrip(
  ctx,
  near,
  far,
  left,
  right,
  color
) {

  poly(ctx, [

    [
      near.x + near.half * left,
      near.y + 0.5
    ],

    [
      near.x + near.half * right,
      near.y + 0.5
    ],

    [
      far.x + far.half * right,
      far.y - 0.5
    ],

    [
      far.x + far.half * left,
      far.y - 0.5
    ]

  ], color);
}

function drawRoadSegment(ctx, w, near, far) {

  const id = near.id;

  const stripe = Math.floor(id / 3) % 2 === 0;

  // Снежное поле

  rect(
    ctx,
    0,
    far.y - 0.5,
    w,
    near.y - far.y + 1,
    stripe ? "#e7edf0" : "#f0f4f5"
  );

  // Снежная обочина

  roadStrip(
    ctx,
    near,
    far,
    -1.12,
    1.12,
    "#ffffff"
  );

  // Заснеженный асфальт

  roadStrip(
    ctx,
    near,
    far,
    -1,
    1,
    stripe ? "#c4c6ce" : "#c9cbd2"
  );

  // Красные края трассы

  const border = stripe
    ? "#e56f7c"
    : "#f19aa3";

  roadStrip(
    ctx,
    near,
    far,
    -1.035,
    -0.99,
    border
  );

  roadStrip(
    ctx,
    near,
    far,
    0.99,
    1.035,
    border
  );

  // Белые боковые линии

  roadStrip(
    ctx,
    near,
    far,
    -0.97,
    -0.95,
    "#f7f9fa"
  );

  roadStrip(
    ctx,
    near,
    far,
    0.95,
    0.97,
    "#f7f9fa"
  );

  // Дорожная разметка

  if (stripe) {

    for (const lane of [-0.5, 0, 0.5]) {

      roadStrip(
        ctx,
        near,
        far,
        lane - 0.014,
        lane + 0.014,
        "#fafafa"
      );
    }
  }

  // Следы от шин

  for (const lane of [-0.74, -0.28, 0.28, 0.74]) {

    roadStrip(
      ctx,
      near,
      far,
      lane - 0.012,
      lane + 0.012,
      "rgba(115,130,145,0.13)"
    );
  }
}

// ВРЕМЕННЫЙ ТЕСТОВЫЙ ПРОФИЛЬ ДОРОГИ

function defaultTrack(distance) {

  return {

    curve:
      Math.sin(distance / 160) * 0.0025 +
      Math.sin(distance / 83) * 0.0015,

    height:
      Math.sin(distance / 145) * 2.5 +
      Math.sin(distance / 310) * 4

  };
}

// ПРОЕКЦИЯ ПСЕВДО-3D

export function drawWorld(ctx, state = {}) {

  const w = ctx.canvas.width;

  const h = ctx.canvas.height;

  const distance = state.distance || 0;

  const lateral = state.lateral || 0;

  const heading = state.heading || 0;

  const track = state.track || defaultTrack;

  const horizon = h * 0.585;

  const focal = h * 0.86;

  const base = Math.floor(distance / SEGMENT);

  const road = [];

  const camHeight =
    track(distance).height + CAMERA_HEIGHT;

  drawSky(ctx, w, h, horizon);

  drawBackground(
    ctx,
    w,
    h,
    horizon,
    heading
  );

  let center = 0;

  let angle = 0;

  let lastZ = 0;

  let clipY = h;

  for (let i = 1; i <= VIEW; i++) {

    const id = base + i;

    const worldDistance = id * SEGMENT;

    const z = Math.max(
      0.1,
      worldDistance - distance
    );

    const data = track(worldDistance);

    const dz = z - lastZ;

    center +=
      angle * dz +
      data.curve * dz * dz * 0.5;

    angle += data.curve * dz;

    lastZ = z;

    const scale = focal / z;

    const x =
      w / 2 + (center - lateral) * scale;

    const y =
      horizon +
      (camHeight - data.height) * scale;

    const half = ROAD_HALF * scale;

    road.push({

      id,
      x,
      y,
      z,
      half,
      scale,
      clipY,
      curve:data.curve,
      center,
      worldDistance

    });

    clipY = Math.min(clipY, y);
  }

  // Дорога от горизонта к камере

  for (let i = road.length - 2; i >= 0; i--) {

    const near = road[i];

    const far = road[i + 1];

    if (near.y <= far.y) continue;

    if (far.y >= near.clipY) continue;

    if (far.y >= h) continue;

    if (near.y < 0) continue;

    drawRoadSegment(ctx, w, near, far);
  }

  // Продолжение дороги до нижней границы

  const first = road[0];

  if (first && first.y < h) {

    const scale = focal / 0.4;

    const closest = {

      id:first.id - 1,

      x:w / 2 - lateral * scale,

      y:horizon + CAMERA_HEIGHT * scale,

      half:ROAD_HALF * scale

    };

    drawRoadSegment(
      ctx,
      w,
      closest,
      first
    );
  }

  // Объекты по краям трассы

  for (let i = road.length - 1; i >= 0; i--) {

    const p = road[i];

    if (p.y > h + 30 || p.y < 0) continue;

    if (p.y > p.clipY + 1) continue;

    const s = p.scale;

    const id = p.id;

    ctx.save();

    ctx.beginPath();

    ctx.rect(0, 0, w, p.clipY + 1);

    ctx.clip();

    // Снежные деревья

    if (id % 5 === 0) {

      const side =
        randomSeed(id + 2) > 0.5 ? 1 : -1;

      const offset =
        12 + randomSeed(id + 7) * 17;

      drawTree(
        ctx,
        p.x + side * offset * s,
        p.y,
        s * (4 + randomSeed(id) * 4)
      );
    }

    // Дома

    if (id % 29 === 0) {

      const side =
        randomSeed(id + 15) > 0.5 ? 1 : -1;

      drawHouse(
        ctx,
        p.x + side * 21 * s,
        p.y,
        s * 4,
        id
      );
    }

    // Столбики

    if (id % 6 === 0) {

      drawMarker(
        ctx,
        p.x - 9.2 * s,
        p.y,
        s * 1.15
      );

      drawMarker(
        ctx,
        p.x + 9.2 * s,
        p.y,
        s * 1.15
      );
    }

    // Указатели крутых поворотов

    if (
      Math.abs(p.curve) > 0.002 &&
      id % 8 === 0
    ) {

      const dir = Math.sign(p.curve);

      drawSign(
        ctx,
        p.x - dir * 10.3 * s,
        p.y,
        s * 2.1,
        dir
      );
    }

    ctx.restore();
  }

  // Координаты для автомобилей и бонусов

  function project(ahead, lane = 0) {

    if (ahead <= 0.5) return null;

    const index =
      (distance + ahead) / SEGMENT - base - 1;

    if (index >= road.length - 1) return null;

    const n = Math.max(0, Math.floor(index));

    const a = road[n];

    const b = road[n + 1];

    if (!a || !b) return null;

    const t = Math.max(0, index - n);

    const centerX =
      index < 0
        ? a.center * ahead / a.z
        : a.center + (b.center - a.center) * t;

    const scale = focal / ahead;

    const elevation = track(distance + ahead).height;

    const x =
      w / 2 +
      (centerX + lane - lateral) * scale;

    const y =
      horizon +
      (camHeight - elevation) * scale;

    return {

      x,
      y,
      scale,
      clipY:a.clipY,
      visible:y <= a.clipY + 1

    };
  }

  return {

    road,
    horizon,
    project

  };
}

// СОЗДАНИЕ СНЕГОПАДА

export function prepareWorld() {

  snowflakes.length = 0;

  for (let i = 0; i < 220; i++) {

    snowflakes.push({

      x:Math.random(),

      y:Math.random(),

      depth:0.2 + Math.random() * 0.8,

      drift:Math.random() * 2 - 1

    });
  }

  if (!backgroundCache.has("snow")) {

    backgroundCache.set(
      "snow",
      makeBackground()
    );
  }
}

// ПЛАВНЫЙ СНЕГОПАД

export function drawSnow(
  ctx,
  dt,
  speed = 0,
  steering = 0
) {

  if (!snowflakes.length) prepareWorld();

  const w = ctx.canvas.width;

  const h = ctx.canvas.height;

  ctx.save();

  ctx.lineCap = "round";

  for (const flake of snowflakes) {

    const d = flake.depth;

    flake.y +=
      dt * d * (0.18 + speed * 0.002);

    flake.x +=
      dt * d *
      (0.07 + flake.drift * 0.06 - steering * 0.16);

    if (flake.y > 1.02) {

      flake.y = -0.02;

      flake.x = Math.random();
    }

    if (flake.x > 1.02) flake.x = -0.02;

    if (flake.x < -0.02) flake.x = 1.02;

    const x = flake.x * w;

    const y = flake.y * h;

    const size = h * 0.0035 * d;

    ctx.strokeStyle =
      `rgba(255,255,255,${0.35 + d * 0.62})`;

    ctx.lineWidth = Math.max(1, size);

    ctx.beginPath();

    ctx.moveTo(x, y);

    ctx.lineTo(
      x + size * 0.7,
      y + size * (1.5 + speed * 0.018)
    );

    ctx.stroke();
  }

  ctx.restore();
}

console.log("REDLINE RUSH RETRO WORLD READY");
