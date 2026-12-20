// REDLINE RUSH RETRO 0.3
// CAR SPRITE ENGINE

export const CAR_COLORS = [
  "#16ed43",
  "#ef2238",
  "#147cff",
  "#ffcb13",
  "#ffffff",
  "#ff7614",
  "#b341ff",
  "#00dcef",
  "#fa3892",
  "#a5b3c0"
];

const cache = new Map();

function shade(hex, amount) {

  const n = parseInt(hex.slice(1), 16);

  const r = Math.max(
    0, Math.min(255, (n >> 16) + amount)
  );

  const g = Math.max(
    0, Math.min(255, ((n >> 8) & 255) + amount)
  );

  const b = Math.max(
    0, Math.min(255, (n & 255) + amount)
  );

  return `rgb(${r},${g},${b})`;
}

function createSprite(color, brake, turn) {

  const canvas = document.createElement("canvas");

  canvas.width = 160;
  canvas.height = 88;

  const c = canvas.getContext("2d");

  const dark = shade(color, -95);
  const mid = shade(color, -43);
  const light = shade(color, 38);
  const shine = shade(color, 75);

  function rect(x, y, w, h, fill) {

    c.fillStyle = fill;
    c.fillRect(x, y, w, h);
  }

  function poly(points, fill) {

    c.fillStyle = fill;
    c.beginPath();

    points.forEach((p, i) => {

      if (i === 0) {
        c.moveTo(p[0], p[1]);
      } else {
        c.lineTo(p[0], p[1]);
      }

    });

    c.closePath();
    c.fill();
  }

  // Широкие задние колёса

  rect(15, 48, 28, 34, "#080a0e");
  rect(117, 48, 28, 34, "#080a0e");

  rect(17, 52, 4, 27, "#303544");
  rect(139, 52, 4, 27, "#303544");

  for (let i = 0; i < 5; i++) {

    rect(20, 55 + i * 5, 17, 2, "#171b22");

    rect(123, 55 + i * 5, 17, 2, "#171b22");
  }

  // Нижняя часть кузова

  poly([
    [12, 48],
    [23, 34],
    [43, 20],
    [117, 20],
    [137, 34],
    [148, 48],
    [145, 72],
    [132, 78],
    [28, 78],
    [15, 72]
  ], "#080d12");

  // Кузов

  poly([
    [14, 46],
    [25, 33],
    [44, 19],
    [116, 19],
    [135, 33],
    [146, 46],
    [143, 67],
    [130, 73],
    [30, 73],
    [17, 67]
  ], color);

  // Крыша

  const offset = turn * 6;

  poly([
    [34, 33],
    [48 + offset, 13],
    [57 + offset, 9],
    [103 + offset, 9],
    [112 + offset, 13],
    [126, 33]
  ], dark);

  poly([
    [37, 32],
    [50 + offset, 14],
    [58 + offset, 11],
    [102 + offset, 11],
    [110 + offset, 14],
    [123, 32]
  ], color);

  rect(59 + offset, 11, 42, 2, shine);

  // Заднее стекло

  poly([
    [41, 32],
    [54 + offset, 16],
    [106 + offset, 16],
    [119, 32]
  ], "#07131e");

  poly([
    [45, 30],
    [56 + offset, 18],
    [104 + offset, 18],
    [115, 30]
  ], "#193848");

  poly([
    [48, 28],
    [57 + offset, 19],
    [79 + offset, 19],
    [67, 28]
  ], "#315a71");

  poly([
    [73, 29],
    [83 + offset, 19],
    [89 + offset, 19],
    [79, 29]
  ], "#497991");

  rect(48, 30, 64, 2, "#050b10");

  // Боковые зеркала

  rect(20, 29, 12, 6, dark);
  rect(128, 29, 12, 6, dark);

  rect(21, 29, 10, 3, light);
  rect(129, 29, 10, 3, light);

  // Задние крылья

  poly([
    [14, 46],
    [25, 34],
    [46, 32],
    [39, 49],
    [15, 55]
  ], light);

  poly([
    [146, 46],
    [135, 34],
    [114, 32],
    [121, 49],
    [145, 55]
  ], mid);

  // Крышка двигателя

  poly([
    [39, 34],
    [121, 34],
    [128, 46],
    [32, 46]
  ], mid);

  for (let i = 0; i < 4; i++) {

    rect(
      52 + i,
      35 + i * 3,
      56 - i * 2,
      2,
      "#111c20"
    );
  }

  // Опоры антикрыла

  rect(34, 21, 6, 22, "#10151a");
  rect(120, 21, 6, 22, "#10151a");

  rect(35, 23, 2, 15, mid);
  rect(121, 23, 2, 15, mid);

  // Большое антикрыло

  poly([
    [19, 17],
    [141, 17],
    [145, 21],
    [141, 26],
    [19, 26],
    [15, 21]
  ], "#07100e");

  poly([
    [20, 18],
    [140, 18],
    [142, 21],
    [138, 23],
    [22, 23],
    [18, 21]
  ], color);

  rect(22, 18, 116, 2, shine);

  rect(16, 16, 5, 11, dark);
  rect(139, 16, 5, 11, dark);

  // Центральная задняя панель

  poly([
    [17, 47],
    [143, 47],
    [141, 62],
    [19, 62]
  ], "#10161b");

  rect(20, 48, 120, 2, "#303843");

  // Задние фонари

  const red = brake ? "#ff1832" : "#a41624";

  const bright = brake ? "#ffb4a0" : "#ff3945";

  for (const x of [22, 106]) {

    rect(x, 50, 32, 10, "#48090d");

    rect(x + 1, 51, 30, 8, red);

    rect(x + 2, 52, 28, 2, bright);

    rect(x + 2, 56, 28, 1, "#ff4545");

    rect(x + 15, 51, 2, 8, "#591017");
  }

  // Поворотники

  rect(22, 51, 5, 8, "#ff8c12");

  rect(133, 51, 5, 8, "#ff8c12");

  // Дополнительный стоп-сигнал

  rect(
    65, 45, 30, 2,
    brake ? "#ff2637" : "#641019"
  );

  // Номерной знак

  rect(61, 50, 38, 13, "#070b10");
  rect(63, 51, 34, 11, "#ecf1ed");

  c.fillStyle = "#13212b";
  c.font = "bold 8px monospace";
  c.textAlign = "center";

  c.fillText("RUSH", 80, 59);

  // Бампер

  poly([
    [17, 63],
    [143, 63],
    [139, 69],
    [124, 74],
    [36, 74],
    [21, 69]
  ], mid);

  rect(24, 64, 112, 2, light);

  // Диффузор

  poly([
    [34, 69],
    [126, 69],
    [118, 76],
    [42, 76]
  ], "#101316");

  for (let i = 0; i < 7; i++) {

    rect(55 + i * 8, 70, 3, 7, "#31363e");
  }

  // Выхлопные трубы

  for (const x of [32, 112]) {

    rect(x, 68, 16, 8, "#a9b5bf");

    rect(x + 2, 70, 12, 5, "#080b11");

    rect(x, 68, 16, 1, "#ffffff");
  }

  // Блики на кузове

  rect(21, 43, 19, 2, shine);

  rect(122, 43, 16, 2, light);

  rect(29, 67, 16, 1, shine);

  return canvas;
}

function getSprite(color, brake, turn) {

  const key = `${color}-${brake}-${turn}`;

  if (!cache.has(key)) {

    cache.set(
      key,
      createSprite(color, brake, turn)
    );
  }

  return cache.get(key);
}

export function drawCar(
  ctx,
  x,
  y,
  width,
  options = {}
) {

  const color = options.color || CAR_COLORS[0];

  const steering = Math.max(
    -1,
    Math.min(1, options.steering || 0)
  );

  const brake = Boolean(options.brake);

  const nitro = Boolean(options.nitro);

  const speed = options.speed || 0;

  const time = options.time || 0;

  const turn = Math.round(steering * 2);

  const sprite = getSprite(color, brake, turn);

  const height = width * 0.55;

  ctx.save();

  ctx.imageSmoothingEnabled = false;

  // Тень автомобиля

  ctx.fillStyle = "rgba(10,18,30,0.38)";

  ctx.beginPath();

  ctx.ellipse(
    x,
    y - height * 0.04,
    width * 0.48,
    height * 0.09,
    0,
    0,
    Math.PI * 2
  );

  ctx.fill();

  // Плавное движение подвески

  const bounce =
    Math.sin(time * 25) *
    Math.min(1, speed / 65) *
    height * 0.008;

  ctx.translate(x, y + bounce);

  ctx.rotate(steering * 0.028);

  // Автомобиль

  ctx.drawImage(
    sprite,
    -width / 2,
    -height,
    width,
    height
  );

  // Пламя нитро

  if (nitro) {

    for (const side of [-1, 1]) {

      const exhaustX = side * width * 0.25;

      const exhaustY = -height * 0.17;

      const flameLength =
        height *
        (0.23 + Math.sin(time * 42) * 0.045);

      ctx.fillStyle = "#007bff";

      ctx.beginPath();

      ctx.moveTo(
        exhaustX - width * 0.045,
        exhaustY
      );

      ctx.lineTo(
        exhaustX + width * 0.045,
        exhaustY
      );

      ctx.lineTo(
        exhaustX,
        exhaustY + flameLength
      );

      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = "#88faff";

      ctx.beginPath();

      ctx.moveTo(
        exhaustX - width * 0.025,
        exhaustY
      );

      ctx.lineTo(
        exhaustX + width * 0.025,
        exhaustY
      );

      ctx.lineTo(
        exhaustX,
        exhaustY + flameLength * 0.75
      );

      ctx.closePath();

      ctx.fill();

      ctx.fillStyle = "#ffffff";

      ctx.fillRect(
        exhaustX - width * 0.014,
        exhaustY,
        width * 0.028,
        height * 0.06
      );
    }
  }

  ctx.restore();
}

export function prepareCars() {

  for (const color of CAR_COLORS) {

    getSprite(color, false, 0);

  }

  for (let turn = -2; turn <= 2; turn++) {

    getSprite(CAR_COLORS[0], false, turn);

    getSprite(CAR_COLORS[0], true, turn);

  }
}

console.log("REDLINE RUSH RETRO CARS READY");
