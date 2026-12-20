// REDLINE RUSH — TOUCH CONTROLS 0.3

(() => {

  const controls = window.controls;

  const style = document.createElement("style");

  style.textContent = `

  #joystick,
  .controls.left {
    display:none !important;
  }

  #arrowPad {
    position:fixed;

    left:max(22px,env(safe-area-inset-left));
    bottom:max(24px,env(safe-area-inset-bottom));

    display:flex;
    align-items:center;
    gap:16px;

    z-index:6;

    pointer-events:none;
    touch-action:none;
  }

  .raceArrow {
    width:clamp(82px,23vh,135px);
    height:clamp(82px,23vh,135px);

    border-radius:28px;

    border:2px solid rgba(160,215,255,.85);

    background:
      linear-gradient(
        145deg,
        rgba(40,105,180,.65),
        rgba(5,20,45,.65)
      );

    box-shadow:
      inset 0 2px 8px rgba(255,255,255,.16),
      0 4px 15px rgba(0,0,0,.35);

    color:white;

    font-size:clamp(38px,12vh,72px);
    font-weight:900;

    display:flex;
    align-items:center;
    justify-content:center;

    padding:0;
    margin:0;

    pointer-events:auto;
    touch-action:none;

    user-select:none;
    -webkit-user-select:none;
    -webkit-touch-callout:none;
    -webkit-tap-highlight-color:transparent;
  }

  .raceArrow.pressed {
    background:rgba(0,145,255,.85);

    border-color:white;

    box-shadow:
      0 0 24px rgba(0,170,255,.9),
      inset 0 0 15px rgba(255,255,255,.3);

    transform:scale(.95);
  }

  .controls.right {

    position:fixed !important;

    right:max(22px,env(safe-area-inset-right))
      !important;

    bottom:max(22px,env(safe-area-inset-bottom))
      !important;

    width:clamp(200px,51vh,285px) !important;
    height:clamp(175px,45vh,250px) !important;

    display:block !important;

    pointer-events:none;
    touch-action:none;

    z-index:6;
  }

  #gas,
  #brake,
  #nitro {

    position:absolute !important;

    border-radius:50% !important;

    height:auto !important;
    aspect-ratio:1;

    margin:0 !important;
    padding:0 !important;

    box-sizing:border-box;

    display:flex !important;
    align-items:center;
    justify-content:center;

    color:white;

    font-weight:900;

    pointer-events:auto;
    touch-action:none;

    user-select:none;
    -webkit-user-select:none;
    -webkit-touch-callout:none;
    -webkit-tap-highlight-color:transparent;

    box-shadow:
      inset 0 3px 10px rgba(255,255,255,.2),
      0 4px 16px rgba(0,0,0,.35);
  }

  #gas {

    width:48% !important;

    right:0;
    bottom:0;

    background:rgba(0,155,65,.65) !important;

    border:3px solid #65ff9d !important;

    font-size:clamp(18px,5vh,28px);
  }

  #brake {

    width:37% !important;

    left:0;
    bottom:0;

    background:rgba(205,25,40,.65) !important;

    border:3px solid #ff8080 !important;

    font-size:clamp(11px,3vh,17px);
  }

  #nitro {

    width:35% !important;

    left:21%;
    top:0;

    background:rgba(0,105,235,.75) !important;

    border:3px solid #73dfff !important;

    font-size:clamp(17px,5vh,28px);
  }

  #gas.pressed {

    background:#00bd50 !important;

    box-shadow:0 0 25px #00ff77;

    transform:scale(.95);
  }

  #brake.pressed {

    background:#ef1735 !important;

    box-shadow:0 0 25px #ff3344;

    transform:scale(.95);
  }

  #nitro.pressed {

    background:#008cff !important;

    box-shadow:0 0 28px #00d5ff;

    transform:scale(.95);
  }

  body:has(#racePause:not(.hidden)) #arrowPad,
  body:has(#racePause:not(.hidden)) .controls.right {
    display:none !important;
  }

  @media(max-height:350px) {

    #arrowPad {
      left:14px;
      bottom:14px;
      gap:10px;
    }

    .raceArrow {
      width:74px;
      height:74px;
      font-size:38px;
    }

    .controls.right {
      width:185px !important;
      height:158px !important;
    }
  }

  `;

  document.head.appendChild(style);

  const hud = document.getElementById("hud");

  const arrows = document.createElement("div");

  arrows.id = "arrowPad";

  arrows.innerHTML = `
    <button
      type="button"
      class="raceArrow"
      id="arrowLeft">◀</button>

    <button
      type="button"
      class="raceArrow"
      id="arrowRight">▶</button>
  `;

  hud.appendChild(arrows);

  const activeButtons = [];

  function bindButton(id, action, label) {

    const oldButton = document.getElementById(id);

    if (!oldButton) return;

    // Убираем предыдущие обработчики касаний
    const button = oldButton.cloneNode(true);

    oldButton.replaceWith(button);

    if (label) {
      button.textContent = label;
    }

    const fingers = new Set();

    function updateState() {

      const pressed = fingers.size > 0;

      controls[action] = pressed;

      button.classList.toggle("pressed", pressed);
    }

    button.addEventListener("pointerdown", event => {

      event.preventDefault();

      fingers.add(event.pointerId);

      try {
        button.setPointerCapture(event.pointerId);
      } catch {}

      updateState();

    }, { passive:false });

    function release(event) {

      fingers.delete(event.pointerId);

      updateState();
    }

    button.addEventListener("pointerup", release);

    button.addEventListener("pointercancel", release);

    button.addEventListener(
      "lostpointercapture",
      release
    );

    button.addEventListener("contextmenu", event => {
      event.preventDefault();
    });

    activeButtons.push(() => {

      fingers.clear();

      updateState();
    });
  }

  bindButton("arrowLeft", "left", "◀");

  bindButton("arrowRight", "right", "▶");

  bindButton("gas", "gas", "ГАЗ");

  bindButton("brake", "brake", "ТОРМОЗ");

  bindButton("nitro", "nitro", "N₂O");

  function resetControls() {

    activeButtons.forEach(reset => reset());

  }

  window.addEventListener("blur", resetControls);

  document.addEventListener("visibilitychange", () => {

    if (document.hidden) {

      resetControls();

    }

  });

  const pausePanel = () =>
    document.getElementById("racePause");

  const observer = new MutationObserver(() => {

    const pause = pausePanel();

    if (
      hud.classList.contains("hidden") ||
      (pause && !pause.classList.contains("hidden"))
    ) {

      resetControls();

    }

  });

  observer.observe(document.body, {

    subtree:true,
    attributes:true,
    attributeFilter:["class"]

  });

  console.log("REDLINE RUSH CONTROLS 0.3 READY");

})();
