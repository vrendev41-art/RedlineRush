import * as THREE from
"https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js";

const $ = id => document.getElementById(id);

let renderer;
let scene;
let camera;
let player;
let snow;

let running = false;
let paused = false;
let initialized = false;

let distance = 0;
let speed = 0;
let lateral = 0;
let steering = 0;
let nitro = 100;
let health = 100;
let raceTime = 0;
let cooldown = 0;

let lastTime = 0;
let lastDraw = 0;
let fpsTime = 0;
let frames = 0;

const bots = [];
const laps = 4;
const roadWidth = 18;
const up = new THREE.Vector3(0,1,0);

const track = new THREE.CatmullRomCurve3([
  new THREE.Vector3(0,0,300),
  new THREE.Vector3(0,0,50),
  new THREE.Vector3(60,0,-200),
  new THREE.Vector3(240,0,-320),
  new THREE.Vector3(450,0,-280),
  new THREE.Vector3(520,0,-60),
  new THREE.Vector3(430,0,100),
  new THREE.Vector3(490,0,300),
  new THREE.Vector3(380,0,480),
  new THREE.Vector3(160,0,500),
  new THREE.Vector3(20,0,430)
],true);

track.arcLengthDivisions = 2000;

const length = track.getLength();

function point(d) {
  const t = ((d % length) + length) % length;
  return track.getPointAt(t / length);
}

function direction(d) {
  const t = ((d % length) + length) % length;
  return track.getTangentAt(t / length);
}

function side(dir) {
  return new THREE.Vector3(
    -dir.z,0,dir.x
  ).normalize();
}

function material(color,metal = 0) {
  return new THREE.MeshStandardMaterial({
    color,
    metalness:metal,
    roughness:0.48
  });
}

function box(parent,w,h,d,color,x,y,z) {

  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(w,h,d),
    material(color,0.25)
  );

  mesh.position.set(x,y,z);

  parent.add(mesh);

  return mesh;
}

function createCar(color,simple = false) {

  const car = new THREE.Group();

  box(car,2.08,0.48,4.5,
    color,0,0.62,0);

  box(car,2.14,0.17,4.56,
    0x10151e,0,0.32,0);

  const cabin = box(
    car,1.67,0.51,2.12,
    0x112739,0,1.04,0.05
  );

  cabin.scale.x = 0.95;

  box(car,1.55,0.12,1.67,
    color,0,1.33,0.12);

  box(car,1.93,0.13,0.25,
    0x151924,0,1.04,2.04);

  for(const x of [-0.72,0.72]) {

    const light = box(
      car,0.55,0.12,0.06,
      0xff0022,x,0.73,2.27
    );

    light.material.emissive.setHex(0xff0011);
    light.material.emissiveIntensity = 2;

    box(car,0.52,0.12,0.06,
      0xe5faff,x,0.66,-2.27);
  }

  if(!simple) {

    box(car,0.44,0.19,0.05,
      0xffffff,0,0.54,2.3);

    box(car,1.35,0.16,0.12,
      0x090c11,0,0.36,2.31);

    for(const x of [-0.68,0.68]) {
      box(car,0.08,0.25,0.12,
        0x161b23,x,0.96,2.03);
    }
  }

  const wheelGeometry =
    new THREE.CylinderGeometry(
      0.39,0.39,0.32,
      simple ? 8 : 20
    );

  const tireMaterial = material(0x101014);

  for(const x of [-1.01,1.01]) {
    for(const z of [-1.42,1.42]) {

      const wheel = new THREE.Mesh(
        wheelGeometry,tireMaterial
      );

      wheel.rotation.z = Math.PI/2;

      wheel.position.set(x,0.4,z);

      car.add(wheel);

      if(!simple) {

        const rim = new THREE.Mesh(
          new THREE.CylinderGeometry(
            0.23,0.23,0.34,16
          ),
          material(0xaab4c8,0.8)
        );

        rim.rotation.z = Math.PI/2;
        rim.position.copy(wheel.position);

        car.add(rim);
      }
    }
  }

  scene.add(car);

  return car;
}

function makeStrip(offset,width,color,dashed=false) {

  const vertices = [];
  const indices = [];

  const segments = 600;

  for(let i=0;i<=segments;i++) {

    const d = length*i/segments;

    const p = point(d);
    const right = side(direction(d));

    const a = p.clone().addScaledVector(
      right,offset-width/2
    );

    const b = p.clone().addScaledVector(
      right,offset+width/2
    );

    const y = width > 10 ? 0.02 : 0.055;

    vertices.push(a.x,y,a.z,b.x,y,b.z);

    if(i < segments && (!dashed || i%4<2)) {

      const k = i*2;

      indices.push(
        k,k+2,k+1,
        k+1,k+2,k+3
      );
    }
  }

  const geo = new THREE.BufferGeometry();

  geo.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(vertices,3)
  );

  geo.setIndex(indices);
  geo.computeVertexNormals();

  const mat = new THREE.MeshStandardMaterial({
    color,
    side:THREE.DoubleSide,
    roughness:0.9
  });

  scene.add(new THREE.Mesh(geo,mat));
}

function createTrack() {

  makeStrip(0,roadWidth,0x343e4b);

  makeStrip(-8.6,0.27,0xffffff);
  makeStrip(8.6,0.27,0xffffff);

  makeStrip(0,0.17,0xffffff,true);
  makeStrip(-4.4,0.12,0xcdd6de,true);
  makeStrip(4.4,0.12,0xcdd6de,true);

  makeStrip(-9.1,0.48,0xe42a3a,true);
  makeStrip(9.1,0.48,0xe42a3a,true);

  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(5000,5000),
    material(0xe3eef8)
  );

  ground.rotation.x = -Math.PI/2;
  ground.position.y = -0.04;

  scene.add(ground);

  const start = point(0);
  const dir = direction(0);
  const right = side(dir);

  for(let i=0;i<18;i++) {
    for(let j=0;j<2;j++) {

      const tile = box(
        scene,1,0.018,1,
        (i+j)%2 ? 0xffffff : 0x111111,
        0,0,0
      );

      tile.position.copy(start)
        .addScaledVector(right,i-8.5)
        .addScaledVector(dir,j);

      tile.position.y = 0.075;

      tile.rotation.y =
        Math.atan2(-dir.x,-dir.z);
    }
  }

  for(const s of [-1,1]) {

    const p = start.clone()
      .addScaledVector(right,s*10);

    box(scene,0.5,7,0.5,
      0x262d39,p.x,3.5,p.z);
  }

  const arch = box(
    scene,20.5,1.5,0.55,
    0xd81738,start.x,7,start.z
  );

  arch.rotation.y =
    Math.atan2(-dir.x,-dir.z);

  const canvas = document.createElement("canvas");

  canvas.width = 1024;
  canvas.height = 128;

  const ctx = canvas.getContext("2d");

  ctx.fillStyle = "#d81738";
  ctx.fillRect(0,0,1024,128);

  ctx.fillStyle = "white";
  ctx.textAlign = "center";
  ctx.font = "italic bold 84px Arial";

  ctx.fillText("REDLINE RUSH",512,94);

  const banner = new THREE.Mesh(
    new THREE.PlaneGeometry(18,1.35),
    new THREE.MeshBasicMaterial({
      map:new THREE.CanvasTexture(canvas),
      side:THREE.DoubleSide
    })
  );

  banner.position.copy(arch.position);
  banner.position.addScaledVector(dir,-0.3);
  banner.rotation.y = arch.rotation.y;

  scene.add(banner);
}

function createNature() {

  const treeCount = 450;

  const treeGeometry =
    new THREE.ConeGeometry(2.5,8,7);

  const trees = new THREE.InstancedMesh(
    treeGeometry,
    material(0x15504b),
    treeCount
  );

  const caps = new THREE.InstancedMesh(
    new THREE.ConeGeometry(2.04,6.5,7),
    material(0xf4faff),
    treeCount
  );

  const dummy = new THREE.Object3D();

  for(let i=0;i<treeCount;i++) {

    const d = i/treeCount*length;
    const p = point(d);

    const offset =
      (i%2 ? 1 : -1) *
      (15+Math.random()*42);

    p.addScaledVector(
      side(direction(d)),offset
    );

    const size = 0.75+Math.random()*1.35;

    dummy.position.set(
      p.x,4*size,p.z
    );

    dummy.scale.setScalar(size);
    dummy.updateMatrix();

    trees.setMatrixAt(i,dummy.matrix);

    dummy.position.y = 5.1*size;
    dummy.updateMatrix();

    caps.setMatrixAt(i,dummy.matrix);
  }

  scene.add(trees,caps);

  for(let i=0;i<48;i++) {

    const angle = i/48*Math.PI*2;

    const radius = 760+Math.random()*300;
    const height = 130+Math.random()*290;

    const x = 250+Math.cos(angle)*radius;
    const z = 90+Math.sin(angle)*radius;

    const mountain = new THREE.Mesh(
      new THREE.ConeGeometry(
        140+Math.random()*110,
        height,7
      ),
      material(0x8fa8c2)
    );

    mountain.position.set(x,height/2-10,z);

    scene.add(mountain);

    const peak = new THREE.Mesh(
      new THREE.ConeGeometry(
        78,height*0.52,7
      ),
      material(0xf5fbff)
    );

    peak.position.set(
      x,height*0.75-9,z
    );

    scene.add(peak);
  }
}

function createSnow() {

  const positions = [];

  for(let i=0;i<1200;i++) {

    positions.push(
      Math.random()*100-50,
      Math.random()*45,
      Math.random()*100-50
    );
  }

  const geometry = new THREE.BufferGeometry();

  geometry.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(positions,3)
  );

  snow = new THREE.Points(
    geometry,
    new THREE.PointsMaterial({
      color:0xffffff,
      size:0.13,
      transparent:true,
      opacity:0.88
    })
  );

  scene.add(snow);
}

function updateSnow(dt) {

  snow.position.x = player.position.x;
  snow.position.z = player.position.z;

  const pos = snow.geometry.attributes.position;

  for(let i=0;i<pos.count;i++) {

    let y = pos.getY(i)-dt*7;

    if(y<0) y=45;

    pos.setY(i,y);
  }

  pos.needsUpdate = true;
}

function makeBots() {

  const colors = [
    0x006aff,
    0xffc400,
    0x36de74,
    0xfe4b19,
    0xc0c9d9,
    0x8235ed,
    0x00d7ef,
    0xff3173
  ];

  for(let i=0;i<20;i++) {

    bots.push({
      mesh:createCar(
        colors[i%colors.length],true
      ),

      d:0,
      lane:0,
      speed:0,
      maxSpeed:52+Math.random()*23,
      index:i
    });
  }
}

function placeCar(car,d,lane) {

  const p = point(d);
  const dir = direction(d);

  p.addScaledVector(side(dir),lane);

  car.position.copy(p);
  car.position.y = 0.06;

  car.rotation.y =
    Math.atan2(-dir.x,-dir.z);
}

function updateBots(dt) {

  let rank = 1;

  for(const bot of bots) {

    bot.speed = Math.min(
      bot.maxSpeed,
      bot.speed+dt*10
    );

    bot.d += bot.speed*dt;

    const lane =
      bot.lane+
      Math.sin(raceTime*0.4+bot.index)*0.65;

    placeCar(bot.mesh,bot.d,lane);

    if(bot.d>distance) rank++;

    const delta =
      Math.abs(
        THREE.MathUtils.euclideanModulo(
          bot.d-distance+length/2,length
        )-length/2
      );

    if(
      delta<4.15 &&
      Math.abs(lane-lateral)<2.02 &&
      cooldown<=0
    ) {

      health = Math.max(0,health-6);

      speed *= 0.71;

      lateral += lateral>lane ? 1.1 : -1.1;

      cooldown = 1.1;

      if(navigator.vibrate) {
        navigator.vibrate(45);
      }
    }
  }

  $("position").textContent =
    "МЕСТО "+rank+"/21";

  return rank;
}

function updatePlayer(dt) {

  const c = window.controls;

  cooldown = Math.max(0,cooldown-dt);

  const turn =
    Number(c.right)-Number(c.left);

  steering +=
    (turn-steering)*Math.min(1,dt*9);

  const boost =
    c.nitro && nitro>0 && speed>6;

  const maxSpeed =
    (86+(boost ? 26 : 0))*
    (0.65+health*0.0035);

  if(c.gas) {
    speed += (boost ? 29 : 16)*dt;
  } else {
    speed -= 5*dt;
  }

  if(c.brake) speed -= 36*dt;

  if(boost) {
    nitro = Math.max(0,nitro-dt*24);
  } else {
    nitro = Math.min(100,nitro+dt*3);
  }

  speed = Math.max(0,speed);

  if(speed>maxSpeed) {
    speed = Math.max(
      maxSpeed,speed-dt*22
    );
  }

  const dir = direction(distance);
  const ahead = direction(distance+12);

  const curve =
    ahead.dot(side(dir));

  lateral +=
    steering*dt*Math.min(15,speed*0.48);

  lateral -=
    curve*speed*speed*dt*0.007;

  if(Math.abs(lateral)>8.3) {

    speed = Math.max(0,speed-23*dt);
  }

  if(Math.abs(lateral)>10.5) {

    lateral = Math.sign(lateral)*10.5;

    if(cooldown<=0 && speed>10) {

      health = Math.max(0,health-4);
      speed *= 0.74;
      cooldown = 0.8;
    }
  }

  distance += speed*dt;

  placeCar(player,distance,lateral);

  player.rotation.y -= steering*0.13;
  player.rotation.z = -steering*0.045;

  const forward = direction(distance);

  const cameraPoint =
    player.position.clone()
    .addScaledVector(
      forward,-8.2-speed*0.012
    );

  cameraPoint.y += 3.8;

  camera.position.lerp(
    cameraPoint,
    1-Math.exp(-dt*22)
  );

  const target = player.position.clone()
    .addScaledVector(forward,10);

  target.y += 1.15;

  camera.lookAt(target);

  const desiredFov =
    65+speed*0.12+(boost ? 7 : 0);

  camera.fov +=
    (desiredFov-camera.fov)*dt*5;

  camera.updateProjectionMatrix();
}

function updateHUD() {

  const kmh = Math.round(speed*3.6);

  $("speed").textContent = kmh;

  $("gear").textContent =
    "AUTO • "+
    Math.min(8,1+Math.floor(kmh/48));

  $("nitroBar").style.width =
    nitro+"%";

  $("healthBar").style.width =
    health+"%";

  $("healthBar").style.background =
    health>60 ? "#21f293" :
    health>30 ? "#ffbe23" : "#ff2447";

  $("healthText").textContent =
    "КУЗОВ "+Math.round(health)+"%";

  $("lap").textContent =
    "КРУГ "+
    Math.min(laps,Math.floor(distance/length)+1)
    +"/"+laps;

  const m = Math.floor(raceTime/60);
  const s = Math.floor(raceTime%60);
  const f = Math.floor((raceTime%1)*100);

  $("timer").textContent =
    String(m).padStart(2,"0")+":"+
    String(s).padStart(2,"0")+"."+
    String(f).padStart(2,"0");
}

function resize() {

  if(!renderer) return;

  const q = window.raceSettings.quality;

  const ratio =
    q==="high" ? 1.6 :
    q==="medium" ? 1.1 : 0.75;

  renderer.setPixelRatio(
    Math.min(devicePixelRatio,ratio)
  );

  renderer.setSize(
    innerWidth,innerHeight,false
  );

  camera.aspect = innerWidth/innerHeight;

  camera.updateProjectionMatrix();
}

function setup() {

  renderer = new THREE.WebGLRenderer({
    canvas:$("game"),
    antialias:true,
    powerPreference:"high-performance"
  });

  renderer.outputColorSpace =
    THREE.SRGBColorSpace;

  renderer.toneMapping =
    THREE.ACESFilmicToneMapping;

  renderer.toneMappingExposure = 1.08;

  scene = new THREE.Scene();

  scene.background =
    new THREE.Color(0x87bce4);

  scene.fog =
    new THREE.FogExp2(0xd6e6fa,0.0017);

  camera = new THREE.PerspectiveCamera(
    70,innerWidth/innerHeight,0.1,1800
  );

  scene.add(
    new THREE.HemisphereLight(
      0xe4f4ff,0x8393aa,2.1
    )
  );

  const sun = new THREE.DirectionalLight(
    0xfff2dc,2.3
  );

  sun.position.set(-120,200,100);

  scene.add(sun);

  createTrack();
  createNature();
  createSnow();

  player = createCar(0xe10835);

  makeBots();

  window.addEventListener("resize",resize);

  createPauseMenu();

  initialized = true;
}

function createPauseMenu() {

  const panel = document.createElement("div");

  panel.id = "racePause";

  panel.className = "screen hidden";

  panel.innerHTML = `
    <div class="panel">
      <h2 id="pauseTitle">ПАУЗА</h2>
      <p id="raceResult"></p>

      <button id="resumeRace"
      class="primary">ПРОДОЛЖИТЬ</button>

      <button id="restartRace">
      ЗАНОВО</button>

      <button id="exitRace">
      ГЛАВНОЕ МЕНЮ</button>
    </div>
  `;

  document.body.appendChild(panel);

  $("resumeRace").onclick = () => {

    paused = false;

    panel.classList.add("hidden");

    lastTime = performance.now();
  };

  $("restartRace").onclick = () => {

    panel.classList.add("hidden");

    reset();
  };

  $("exitRace").onclick = () => {

    running = false;
    paused = false;

    panel.classList.add("hidden");

    $("hud").classList.add("hidden");
    $("menu").classList.remove("hidden");

    $("status").textContent = "";
  };

  window.pauseGame = () => {

    if(!running || paused) return;

    paused = true;

    $("pauseTitle").textContent = "ПАУЗА";

    $("raceResult").textContent = "";

    $("resumeRace").style.display = "block";

    panel.classList.remove("hidden");
  };
}

function finish(rank) {

  paused = true;

  $("pauseTitle").textContent =
    health<=0 ?
    "МАШИНА ПОВРЕЖДЕНА" :
    "🏁 ФИНИШ";

  $("raceResult").textContent =
    "Место: "+rank+"/21 • "+
    $("timer").textContent;

  $("resumeRace").style.display = "none";

  $("racePause").classList.remove("hidden");
}

function reset() {

  distance = 0;
  speed = 0;
  lateral = 0;
  steering = 0;
  nitro = 100;
  health = 100;
  raceTime = 0;
  cooldown = 0;

  paused = false;

  for(const key in window.controls) {

    window.controls[key] = false;

    $(key).classList.remove("pressed");
  }

  for(let i=0;i<bots.length;i++) {

    const bot = bots[i];

    bot.d = 10+Math.floor(i/4)*9;

    bot.lane = [-6,-2,2,6][i%4];

    bot.speed = 0;

    placeCar(bot.mesh,bot.d,bot.lane);
  }

  placeCar(player,0,0);

  camera.position.copy(player.position)
    .addScaledVector(direction(0),-8.2);

  camera.position.y += 3.8;

  updatePlayer(0);
  updateHUD();

  lastTime = performance.now();
  lastDraw = lastTime;
  fpsTime = lastTime;
  frames = 0;
}

function animate(now) {

  if(!running) return;

  requestAnimationFrame(animate);

  if(paused) {

    lastTime = now;

    return;
  }

  const limit =
    1000/window.raceSettings.fps;

  const elapsed = now-lastDraw;

  if(elapsed<limit-0.7) return;

  lastDraw = now;

  const dt = Math.min(
    (now-lastTime)/1000,0.06
  );

  lastTime = now;

  raceTime += dt;

  updatePlayer(dt);

  const rank = updateBots(dt);

  updateSnow(dt);
  updateHUD();

  renderer.render(scene,camera);

  frames++;

  if(now-fpsTime>=1000) {

    $("fpsCounter").textContent =
      window.raceSettings.showFps ?
      "FPS: "+
      Math.round(frames*1000/(now-fpsTime))
      : "";

    fpsTime = now;
    frames = 0;
  }

  if(distance>=length*laps || health<=0) {
    finish(rank);
  }
}

document.addEventListener(
  "visibilitychange",() => {

    if(document.hidden && running && !paused) {
      window.pauseGame();
    }
  }
);

export function start() {

  if(!initialized) setup();

  resize();

  reset();

  if(!running) {

    running = true;

    requestAnimationFrame(animate);
  }
}
