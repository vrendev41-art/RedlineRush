// REDLINE RUSH — TOUCH GAMEPAD 0.2

const controls = window.controls;

const style = document.createElement("style");

style.textContent = `

#left, #right {
  display:none !important;
}

.controls.left {
  display:none !important;
}

#joystick {
  position:fixed;
  left:max(26px,env(safe-area-inset-left));
  bottom:max(22px,env(safe-area-inset-bottom));

  width:clamp(112px,32vh,180px);
  aspect-ratio:1;

  border-radius:50%;
  border:2px solid rgba(180,220,255,0.55);

  background:
    radial-gradient(circle,
    rgba(26,48,75,0.38),
    rgba(3,13,30,0.63));

  box-shadow:
    inset 0 0 24px #0099ff44,
    0 0 18px #00000055;

  z-index:6;

  touch-action:none;
  user-select:none;

  display:flex;
  align-items:center;
  justify-content:center;
}

#joystick::before {
  content:"";
  position:absolute;
  width:84%;
  height:2px;
  background:#ffffff30;
}

#joystick::after {
  content:"";
  position:absolute;
  height:84%;
  width:2px;
  background:#ffffff30;
}

#stick {
  position:absolute;

  width:44%;
  height:44%;

  border-radius:50%;

  background:
    radial-gradient(circle at 35% 25%,
    #85caff,#1678c8 45%,#06305c);

  border:2px solid #b9eaff;

  box-shadow:
    0 4px 15px #0009,
    0 0 14px #008cff88,
    inset 0 0 12px #ffffff44;

  pointer-events:none;
  z-index:2;

  display:flex;
  align-items:center;
  justify-content:center;

  font-size:25px;
  font-weight:bold;
}

#stick.active {
  box-shadow:
    0 0 25px #00bbff,
    inset 0 0 15px #ffffff66;
}

.joyArrow {
  position:absolute;
  color:#ffffff99;
  font-size:19px;
  pointer-events:none;
}

.controls.right {
  position:fixed;

  right:max(22px,env(safe-area-inset-right));
  bottom:max(18px,env(safe-area-inset-bottom));

  width:clamp(190px,49vh,280px);
  height:clamp(160px,42vh,240px);

  display:block;
  z-index:6;

  pointer-events:none;
}

.controls.right button {
  position:absolute;
  border-radius:50%;

  display:flex;
  align-items:center;
  justify-content:center;

  touch-action:none;
  user-select:none;
  pointer-events:auto;

  color:white;
  font-weight:900;
  font-style:italic;

  border:2px solid #ffffff99;

  transition:
    transform 0.06s,
    filter 0.06s;

  text-shadow:0 2px 4px #0009;

  backdrop-filter:blur(3px);
}

#gas {
  width:48%;
  height:auto;
  aspect-ratio:1;

  right:0;
  bottom:0;

  font-size:clamp(18px,4.5vh,28px);

  background:
    radial-gradient(circle at 35% 25%,
    #3aff8ccc,#009d49cc 55%,#004722dd);

  box-shadow:
    0 0 16px #00ff6655,
    inset 0 0 12px #ffffff44;
}

#brake {
  width:37%;
  height:auto;
  aspect-ratio:1;

  left:3%;
  bottom:0;

  font-size:clamp(11px,2.8vh,17px);

  background:
    radial-gradient(circle at 35% 25%,
    #ff697acc,#d90031cc 55%,#710016dd);

  box-shadow:
    0 0 15px #ff002255,
    inset 0 0 12px #ffffff44;
}

#nitro {
  width:36%;
  height:auto;
  aspect-ratio:1;

  top:0;
  left:22%;

  font-size:clamp(16px,4vh,23px);

  background:
    radial-gradient(circle at 35% 25%,
    #48ddffdd,#006cdddd 55%,#002a80dd);

  box-shadow:
    0 0 18px #00aaff88,
    inset 0 0 12px #ffffff55;
}

.controls.right button.pressed {
  transform:scale(0.88);
  filter:brightness(1.55);
  border-color:white;
}

#hud {
  touch-action:none;
}

body {
  overscroll-behavior:none;
}

@media(max-height:350px) {
  #joystick {
    width:100px;
    bottom:12px;
    left:15px;
  }

  .controls.right {
    width:165px;
    height:140px;
    bottom:12px;
    right:15px;
  }
}

`;

document.head.appendChild(style);

const hud = document.getElementById("hud");

const joystick = document.createElement("div");

joystick.id = "joystick";

joystick.innerHTML = `
  <div class="joyArrow"
  style="left:7%">◀</div>

  <div class="joyArrow"
  style="right:7%">▶</div>

  <div class="joyArrow"
  style="top:5%">▲</div>

  <div class="joyArrow"
  style="bottom:5%">▼</div>

  <div id="stick">✥</div>
`;

hud.appendChild(joystick);

const stick = document.getElementById("stick");

document.getElementById("gas").textContent =
  "ГАЗ";

document.getElementById("brake").textContent =
  "ТОРМОЗ";

document.getElementById("nitro").textContent =
  "N₂O";

let activePointer = null;

let sensitivity = 1.15;

const deadZone = 0.08;

function moveJoystick(event) {

  if(event.pointerId !== activePointer) return;

  event.preventDefault();

  const rect = joystick.getBoundingClientRect();

  const centerX = rect.left + rect.width/2;
  const centerY = rect.top + rect.height/2;

  const radius = rect.width*0.30;

  let dx = event.clientX-centerX;
  let dy = event.clientY-centerY;

  const distance = Math.hypot(dx,dy);

  if(distance>radius) {
    dx = dx/distance*radius;
    dy = dy/distance*radius;
  }

  stick.style.transform =
    "translate("+dx+"px,"+dy+"px)";

  let steering = dx/radius;

  if(Math.abs(steering)<deadZone) {
    steering = 0;
  } else {
    steering =
      Math.sign(steering) *
      (Math.abs(steering)-deadZone) /
      (1-deadZone);
  }

  steering = Math.max(
    -1,
    Math.min(1,steering*sensitivity)
  );

  controls.left = Math.max(0,-steering);
  controls.right = Math.max(0,steering);
}

function releaseJoystick(event) {

  if(
    event &&
    event.pointerId !== undefined &&
    event.pointerId !== activePointer
  ) return;

  activePointer = null;

  controls.left = 0;
  controls.right = 0;

  stick.classList.remove("active");

  stick.style.transition =
    "transform 0.13s ease-out";

  stick.style.transform =
    "translate(0px,0px)";
}

joystick.addEventListener(
  "pointerdown",event => {

    if(activePointer !== null) return;

    event.preventDefault();

    activePointer = event.pointerId;

    joystick.setPointerCapture(
      event.pointerId
    );

    stick.style.transition = "none";

    stick.classList.add("active");

    moveJoystick(event);
  }
);

joystick.addEventListener(
  "pointermove",moveJoystick
);

joystick.addEventListener(
  "pointerup",releaseJoystick
);

joystick.addEventListener(
  "pointercancel",releaseJoystick
);

joystick.addEventListener(
  "lostpointercapture",releaseJoystick
);

joystick.addEventListener(
  "contextmenu",event => {
    event.preventDefault();
  }
);

function resetControls() {

  releaseJoystick();

  for(const key of Object.keys(controls)) {

    controls[key] = false;

    const button = document.getElementById(key);

    if(button) {
      button.classList.remove("pressed");
    }
  }
}

window.addEventListener(
  "blur",resetControls
);

window.addEventListener(
  "resize",releaseJoystick
);

document.addEventListener(
  "visibilitychange",() => {

    if(document.hidden) {
      resetControls();
    }
  }
);

console.log("REDLINE RUSH GAMEPAD 0.2 READY");
