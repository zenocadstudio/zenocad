
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { TransformControls } from "three/addons/controls/TransformControls.js";

/* =====================================
   NEXUS CAD — CORE
===================================== */

const $ = id => document.getElementById(id);

let currentView = "3d";
let currentTool = "select";
let selectedObject = null;
let gridVisible = true;
let history = [];
let toastTimer;

const objects = [];
let drawings = [];

const scene = new THREE.Scene();
scene.background = new THREE.Color("#0d1420");

const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 1000);
camera.position.set(9, 8, 11);

const renderer = new THREE.WebGLRenderer({
  antialias: true,
  alpha: false
});

renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;

$("threeContainer").appendChild(renderer.domElement);

const orbit = new OrbitControls(camera, renderer.domElement);
orbit.enableDamping = true;
orbit.dampingFactor = 0.07;
orbit.target.set(0, 0, 0);
orbit.maxDistance = 100;
orbit.minDistance = 1;

scene.add(new THREE.HemisphereLight(0xc9dcff, 0x263044, 2));

const mainLight = new THREE.DirectionalLight(0xffffff, 2.5);
mainLight.position.set(8, 12, 7);
mainLight.castShadow = true;
scene.add(mainLight);

const fillLight = new THREE.PointLight(0x438cff, 25, 30);
fillLight.position.set(-6, 5, -5);
scene.add(fillLight);

const grid = new THREE.GridHelper(100, 100, 0x426080, 0x24364d);
scene.add(grid);

const axes = new THREE.AxesHelper(2.5);
scene.add(axes);

const floor = new THREE.Mesh(
  new THREE.PlaneGeometry(200, 200),
  new THREE.ShadowMaterial({ opacity: 0.13 })
);
floor.rotation.x = -Math.PI / 2;
floor.position.y = -0.015;
floor.receiveShadow = true;
scene.add(floor);

const transform = new TransformControls(camera, renderer.domElement);
transform.setMode("translate");
transform.setSpace("world");
scene.add(transform.getHelper());

transform.addEventListener("dragging-changed", event => {
  orbit.enabled = !event.value;
  if (!event.value) {
    updateProperties();
    saveHistory();
  }
});

transform.addEventListener("objectChange", () => {
  updateProperties();
});

const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();

function resize3D() {
  const container = $("threeContainer");
  const width = container.clientWidth;
  const height = container.clientHeight;

  if (!width || !height) return;

  camera.aspect = width / height;
  camera.updateProjectionMatrix();
  renderer.setSize(width, height, false);
}

function animate() {
  requestAnimationFrame(animate);
  orbit.update();
  renderer.render(scene, camera);
}

animate();
new ResizeObserver(resize3D).observe($("threeContainer"));
window.addEventListener("resize", resize3D);
setTimeout(resize3D, 100);

/* =====================================
   UTILITÀ
===================================== */

function notify(message) {
  const toast = $("toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2300);
}

function updateCount() {
  const count = objects.length + drawings.length;
  $("objectCount").textContent =
    count + (count === 1 ? " OGGETTO" : " OGGETTI");
}

function updateCoordinates(x, y, z) {
  $("coordinates").textContent =
    `X: ${x.toFixed(1)} · Y: ${y.toFixed(1)} · Z: ${z.toFixed(1)}`;
}

function setView(view) {
  currentView = view;

  document.querySelectorAll(".view-tab").forEach(button => {
    button.classList.toggle("active", button.dataset.view === view);
  });

  document.querySelectorAll(".mobile-bottom [data-view]").forEach(button => {
    button.style.color = button.dataset.view === view ? "#8dbaff" : "";
  });

  $("view3d").classList.toggle("active", view === "3d");
  $("view2d").classList.toggle("active", view === "2d");

  $("modeStatus").textContent = "MODALITÀ " + view.toUpperCase();

  if (view === "3d") {
    transform.enabled = true;
    orbit.enabled = true;
    resize3D();
  } else {
    transform.enabled = false;
    orbit.enabled = false;
    draw2D();
  }

  updateProperties();
}

document.querySelectorAll("[data-view]").forEach(button => {
  button.addEventListener("click", () => setView(button.dataset.view));
});

/* =====================================
   CREAZIONE OGGETTI 3D
===================================== */

function createGeometry(type) {
  switch (type) {
    case "box":
      return new THREE.BoxGeometry(1, 1, 1);

    case "sphere":
      return new THREE.SphereGeometry(0.5, 32, 24);

    case "cylinder":
      return new THREE.CylinderGeometry(0.5, 0.5, 1, 32);

    case "cone":
      return new THREE.ConeGeometry(0.5, 1, 32);

    default:
      return new THREE.BoxGeometry(1, 1, 1);
  }
}

function addObject(type, options = {}) {
  const geometry = createGeometry(type);

  const material = new THREE.MeshStandardMaterial({
    color: options.color || "#4d91ff",
    roughness: 0.45,
    metalness: 0.12
  });

  const mesh = new THREE.Mesh(geometry, material);

  mesh.name = options.name || (
    type.charAt(0).toUpperCase() + type.slice(1)
  );

  mesh.userData.cadType = type;
  mesh.castShadow = true;
  mesh.receiveShadow = true;

  if (options.position) {
    mesh.position.fromArray(options.position);
  } else {
    mesh.position.set(
      objects.length % 4 * 1.5,
      0.5,
      Math.floor(objects.length / 4) * 1.5
    );
  }

  if (options.rotation) {
    mesh.rotation.set(...options.rotation);
  }

  if (options.scale) {
    mesh.scale.set(...options.scale);
  }

  scene.add(mesh);
  objects.push(mesh);

  selectObject(mesh);
  updateCount();
  saveHistory();

  notify("Oggetto " + mesh.name + " creato");
  return mesh;
}

document.querySelectorAll("[data-add]").forEach(button => {
  button.addEventListener("click", () => {
    addObject(button.dataset.add);
  });
});

/* =====================================
   SELEZIONE 3D
===================================== */

function selectObject(object) {
  selectedObject = object;

  if (object) {
    transform.attach(object);
  } else {
    transform.detach();
  }

  updateProperties();
}

function pointerPosition(event) {
  const rect = renderer.domElement.getBoundingClientRect();

  pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
  pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
}

renderer.domElement.addEventListener("pointerdown", event => {
  if (currentView !== "3d" || currentTool !== "select") return;
  if (transform.dragging) return;

  pointerPosition(event);
  raycaster.setFromCamera(pointer, camera);

  const hits = raycaster.intersectObjects(objects, false);

  if (hits.length) {
    selectObject(hits[0].object);
  } else {
    selectObject(null);
  }
});

renderer.domElement.addEventListener("pointermove", event => {
  if (currentView !== "3d") return;

  const rect = renderer.domElement.getBoundingClientRect();
  const x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
  const y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

  raycaster.setFromCamera(new THREE.Vector2(x, y), camera);

  const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  const point = new THREE.Vector3();

  if (raycaster.ray.intersectPlane(plane, point)) {
    updateCoordinates(point.x, point.y, point.z);
  }
});

/* =====================================
   MODALITÀ TRASFORMAZIONE
===================================== */

document.querySelectorAll("[data-transform]").forEach(button => {
  button.addEventListener("click", () => {
    const mode = button.dataset.transform;
    transform.setMode(mode);

    if (selectedObject) {
      notify("Modalità " + mode);
    } else {
      notify("Seleziona prima un oggetto");
    }
  });
});

/* =====================================
   PANNELLO PROPRIETÀ
===================================== */

function updateProperties() {
  const empty = $("emptyProperties");
  const panel = $("objectProperties");

  if (!selectedObject) {
    empty.hidden = false;
    panel.hidden = true;
    return;
  }

  empty.hidden = true;
  panel.hidden = false;

  const obj = selectedObject;
  const color = "#" + obj.material.color.getHexString();

  $("propName").value = obj.name;
  $("propType").value = obj.userData.cadType || "Oggetto";
  $("propColor").value = color;

  $("posX").value = obj.position.x.toFixed(2);
  $("posY").value = obj.position.y.toFixed(2);
  $("posZ").value = obj.position.z.toFixed(2);

  $("rotX").value = THREE.MathUtils.radToDeg(obj.rotation.x).toFixed(1);
  $("rotY").value = THREE.MathUtils.radToDeg(obj.rotation.y).toFixed(1);
  $("rotZ").value = THREE.MathUtils.radToDeg(obj.rotation.z).toFixed(1);

  $("sizeX").value = obj.scale.x.toFixed(2);
  $("sizeY").value = obj.scale.y.toFixed(2);
  $("sizeZ").value = obj.scale.z.toFixed(2);
}

function applyProperty(id, callback) {
  $(id).addEventListener("change", () => {
    if (!selectedObject) return;

    callback(selectedObject, Number($(id).value));
    updateProperties();
    saveHistory();
  });
}

$("propName").addEventListener("change", () => {
  if (!selectedObject) return;
  selectedObject.name = $("propName").value || "Oggetto";
  saveHistory();
});

$("propColor").addEventListener("input", () => {
  if (!selectedObject) return;
  selectedObject.material.color.set($("propColor").value);
});

$("propColor").addEventListener("change", saveHistory);

[
  ["posX", (o,v) => o.position.x = v],
  ["posY", (o,v) => o.position.y = v],
  ["posZ", (o,v) => o.position.z = v],
  ["rotX", (o,v) => o.rotation.x = THREE.MathUtils.degToRad(v)],
  ["rotY", (o,v) => o.rotation.y = THREE.MathUtils.degToRad(v)],
  ["rotZ", (o,v) => o.rotation.z = THREE.MathUtils.degToRad(v)],
  ["sizeX", (o,v) => o.scale.x = Math.max(.1,v)],
  ["sizeY", (o,v) => o.scale.y = Math.max(.1,v)],
  ["sizeZ", (o,v) => o.scale.z = Math.max(.1,v)]
].forEach(([id, fn]) => applyProperty(id, fn));

/* =====================================
   ELIMINAZIONE
===================================== */

function deleteSelected() {
  if (selectedObject) {
    scene.remove(selectedObject);
    objects.splice(objects.indexOf(selectedObject), 1);
    selectedObject.geometry.dispose();
    selectedObject.material.dispose();
    selectObject(null);
    updateCount();
    saveHistory();
    notify("Oggetto eliminato");
    return;
  }

  if (currentView === "2d" && selectedDrawing !== null) {
    drawings.splice(selectedDrawing, 1);
    selectedDrawing = null;
    draw2D();
    updateCount();
    saveHistory();
    notify("Disegno eliminato");
    return;
  }

  notify("Nessun oggetto selezionato");
}

$("deleteObject").addEventListener("click", deleteSelected);
$("deleteSelected").addEventListener("click", deleteSelected);

/* =====================================
   GRIGLIA
===================================== */

$("gridToggle").addEventListener("click", () => {
  gridVisible = !gridVisible;
  grid.visible = gridVisible;
  $("gridToggle").style.color = gridVisible ? "#8dbaff" : "";
  draw2D();
});

/* =====================================
   DISEGNO 2D SU CANVAS
===================================== */

const canvas = $("canvas2d");
const ctx = canvas.getContext("2d");

let zoom2D = 1;
let offsetX = 0;
let offsetY = 0;
let drawing = false;
let startPoint = null;
let currentPoint = null;
let selectedDrawing = null;
let panStart = null;

function resize2D() {
  const rect = canvas.getBoundingClientRect();
  if (!rect.width || !rect.height) return;

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(rect.width * dpr);
  canvas.height = Math.round(rect.height * dpr);

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  draw2D();
}

new ResizeObserver(resize2D).observe(canvas);

function worldToScreen(point) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: rect.width / 2 + offsetX + point.x * zoom2D,
    y: rect.height / 2 + offsetY - point.y * zoom2D
  };
}

function screenToWorld(x, y) {
  const rect = canvas.getBoundingClientRect();

  return {
    x: (x - rect.width / 2 - offsetX) / zoom2D,
    y: -(y - rect.height / 2 - offsetY) / zoom2D
  };
}

function drawGrid() {
  if (!gridVisible) return;

  const rect = canvas.getBoundingClientRect();
  const step = 25 * zoom2D;

  if (step < 5) return;

  const originX = rect.width / 2 + offsetX;
  const originY = rect.height / 2 + offsetY;

  ctx.strokeStyle = "#1c2a3c";
  ctx.lineWidth = 1;
  ctx.beginPath();

  for (let x = ((originX % step) + step) % step; x < rect.width; x += step) {
    ctx.moveTo(x, 0);
    ctx.lineTo(x, rect.height);
  }

  for (let y = ((originY % step) + step) % step; y < rect.height; y += step) {
    ctx.moveTo(0, y);
    ctx.lineTo(rect.width, y);
  }

  ctx.stroke();

  ctx.strokeStyle = "#415b7b";
  ctx.beginPath();
  ctx.moveTo(originX, 0);
  ctx.lineTo(originX, rect.height);
  ctx.moveTo(0, originY);
  ctx.lineTo(rect.width, originY);
  ctx.stroke();
}

function drawShape(shape, preview = false) {
  const a = worldToScreen(shape.a);
  const b = worldToScreen(shape.b);

  ctx.strokeStyle = preview ? "#9cc5ff" : (shape.color || "#63a6ff");
  ctx.lineWidth = shape.selected ? 3 : 2;
  ctx.setLineDash(preview ? [6, 5] : []);
  ctx.beginPath();

  if (shape.type === "line") {
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
  }

  if (shape.type === "rect") {
    ctx.rect(a.x, a.y, b.x - a.x, b.y - a.y);
  }

  if (shape.type === "circle") {
    const radius = Math.hypot(b.x - a.x, b.y - a.y);
    ctx.arc(a.x, a.y, radius, 0, Math.PI * 2);
  }

  ctx.stroke();
  ctx.setLineDash([]);
}

function draw2D() {
  if (!ctx) return;

  const rect = canvas.getBoundingClientRect();
  if (!rect.width || !rect.height) return;

  ctx.clearRect(0, 0, rect.width, rect.height);
  ctx.fillStyle = "#0d1420";
  ctx.fillRect(0, 0, rect.width, rect.height);

  drawGrid();

  drawings.forEach((shape, index) => {
    drawShape({
      ...shape,
      selected: selectedDrawing === index
    });
  });

  if (drawing && startPoint && currentPoint) {
    drawShape({
      type: currentTool,
      a: startPoint,
      b: currentPoint
    }, true);
  }
}

function canvasPointer(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: event.clientX - rect.left,
    y: event.clientY - rect.top
  };
}

function distanceToSegment(p, a, b) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const length = dx * dx + dy * dy;

  if (!length) return Math.hypot(p.x - a.x, p.y - a.y);

  const t = Math.max(0, Math.min(1,
    ((p.x-a.x)*dx + (p.y-a.y)*dy) / length
  ));

  return Math.hypot(
    p.x - (a.x + t * dx),
    p.y - (a.y + t * dy)
  );
}

function hitTest(point, shape) {
  const a = worldToScreen(shape.a);
  const b = worldToScreen(shape.b);

  if (shape.type === "line") {
    return distanceToSegment(point, a, b) < 10;
  }

  if (shape.type === "rect") {
    const left = Math.min(a.x,b.x);
    const right = Math.max(a.x,b.x);
    const top = Math.min(a.y,b.y);
    const bottom = Math.max(a.y,b.y);

    const inside =
      point.x >= left && point.x <= right &&
      point.y >= top && point.y <= bottom;

    const nearEdge =
      Math.min(
        Math.abs(point.x-left),
        Math.abs(point.x-right),
        Math.abs(point.y-top),
        Math.abs(point.y-bottom)
      ) < 8;

    return inside || nearEdge;
  }

  if (shape.type === "circle") {
    const radius = Math.hypot(b.x-a.x,b.y-a.y);
    const distance = Math.hypot(point.x-a.x,point.y-a.y);
    return Math.abs(distance-radius) < 9;
  }

  return false;
}

canvas.addEventListener("pointerdown", event => {
  const p = canvasPointer(event);

  if (currentTool === "pan") {
    panStart = { x: event.clientX, y: event.clientY, ox: offsetX, oy: offsetY };
    canvas.setPointerCapture(event.pointerId);
    return;
  }

  if (currentTool === "select") {
    selectedDrawing = null;

    for (let i = drawings.length - 1; i >= 0; i--) {
      if (hitTest(p, drawings[i])) {
        selectedDrawing = i;
        break;
      }
    }

    draw2D();
    updateCount();
    return;
  }

  if (["line", "rect", "circle"].includes(currentTool)) {
    startPoint = screenToWorld(p.x, p.y);
    currentPoint = startPoint;
    drawing = true;
    canvas.setPointerCapture(event.pointerId);
  }
});

canvas.addEventListener("pointermove", event => {
  const p = canvasPointer(event);

  if (panStart) {
    offsetX = panStart.ox + event.clientX - panStart.x;
    offsetY = panStart.oy + event.clientY - panStart.y;
    draw2D();
    return;
  }

  if (drawing) {
    currentPoint = screenToWorld(p.x, p.y);
    draw2D();
  }
});

canvas.addEventListener("pointerup", () => {
  if (panStart) {
    panStart = null;
    return;
  }

  if (!drawing) return;

  drawing = false;

  const a = startPoint;
  const b = currentPoint;

  if (a && b && Math.hypot(b.x-a.x,b.y-a.y) > 0.05) {
    drawings.push({
      type: currentTool,
      a,
      b,
      color: "#63a6ff"
    });

    selectedDrawing = drawings.length - 1;
    updateCount();
    saveHistory();
    notify("Elemento 2D creato");
  }

  startPoint = null;
  currentPoint = null;
  draw2D();
});

canvas.addEventListener("wheel", event => {
  event.preventDefault();

  const p = canvasPointer(event);
  const before = screenToWorld(p.x,p.y);

  zoom2D = THREE.MathUtils.clamp(
    zoom2D * (event.deltaY < 0 ? 1.12 : 0.89),
    0.15,
    8
  );

  const after = worldToScreen(before);
  const rect = canvas.getBoundingClientRect();

  offsetX += p.x - after.x;
  offsetY += p.y - after.y;

  $("zoomLabel").textContent = "ZOOM " + Math.round(zoom2D*100) + "%";
  draw2D();
}, { passive: false });

/* =====================================
   STRUMENTI
===================================== */

document.querySelectorAll("[data-tool]").forEach(button => {
  button.addEventListener("click", () => {
    currentTool = button.dataset.tool;

    document.querySelectorAll("[data-tool]").forEach(item => {
      item.classList.toggle("active", item === button);
    });

    notify("Strumento: " + currentTool);
  });
});

/* =====================================
   STORICO ANNULLAMENTO
===================================== */

function getSnapshot() {
  return {
    objects: objects.map(obj => ({
      type: obj.userData.cadType,
      name: obj.name,
      position: obj.position.toArray(),
      rotation: [obj.rotation.x,obj.rotation.y,obj.rotation.z],
      scale: obj.scale.toArray(),
      color: "#" + obj.material.color.getHexString()
    })),
    drawings: JSON.parse(JSON.stringify(drawings))
  };
}

function saveHistory() {
  history.push(JSON.stringify(getSnapshot()));
  if (history.length > 40) history.shift();
}

function restoreSnapshot(snapshot) {
  objects.slice().forEach(obj => {
    scene.remove(obj);
    obj.geometry.dispose();
    obj.material.dispose();
  });

  objects.length = 0;
  selectedObject = null;
  transform.detach();

  snapshot.objects.forEach(data => {
    addObject(data.type, data);
  });

  drawings = snapshot.drawings || [];
  selectObject(null);
  updateCount();
  draw2D();
}

$("undo").addEventListener("click", () => {
  if (history.length < 2) {
    notify("Nessuna azione da annullare");
    return;
  }

  history.pop();
  const previous = JSON.parse(history[history.length - 1]);
  restoreSnapshot(previous);
  notify("Ultima azione annullata");
});

/* =====================================
   SALVATAGGIO E CARICAMENTO
===================================== */

function projectData() {
  return {
    app: "NEXUS CAD",
    version: 1,
    name: $("projectName").value,
    objects: objects.map(obj => ({
      type: obj.userData.cadType,
      name: obj.name,
      position: obj.position.toArray(),
      rotation: [obj.rotation.x,obj.rotation.y,obj.rotation.z],
      scale: obj.scale.toArray(),
      color: "#" + obj.material.color.getHexString()
    })),
    drawings
  };
}

function loadProject(data) {
  if (!data || !Array.isArray(data.objects) || !Array.isArray(data.drawings)) {
    throw new Error("File progetto non valido");
  }

  objects.slice().forEach(obj => {
    scene.remove(obj);
    obj.geometry.dispose();
    obj.material.dispose();
  });

  objects.length = 0;
  drawings = [];
  selectObject(null);

  data.objects.forEach(item => {
    if (!["box","sphere","cylinder","cone"].includes(item.type)) return;
    addObject(item.type, item);
  });

  drawings = data.drawings.filter(item =>
    ["line","rect","circle"].includes(item.type) &&
    item.a && item.b
  );

  $("projectName").value = data.name || "Progetto importato";

  selectObject(null);
  updateCount();
  draw2D();
  saveHistory();
  notify("Progetto caricato");
}

function downloadFile(filename, content, type) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");

  a.href = url;
  a.download = filename;
  a.click();

  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

$("saveProject").addEventListener("click", () => {
  try {
    localStorage.setItem("nexusCadProject", JSON.stringify(projectData()));
    notify("Progetto salvato su questo dispositivo");
  } catch {
    notify("Impossibile salvare: spazio locale insufficiente");
  }
});

$("exportProject").addEventListener("click", () => {
  const data = projectData();
  const filename = (data.name || "nexus-cad")
    .replace(/[^a-z0-9-_]/gi, "_");

  downloadFile(
    filename + ".json",
    JSON.stringify(data, null, 2),
    "application/json"
  );

  notify("File progetto esportato");
});

$("newProject").addEventListener("click", () => {
  if (!confirm("Creare un nuovo progetto? Le modifiche non salvate andranno perse.")) return;

  objects.slice().forEach(obj => {
    scene.remove(obj);
    obj.geometry.dispose();
    obj.material.dispose();
  });

  objects.length = 0;
  drawings = [];
  history = [];
  selectedDrawing = null;
  selectObject(null);

  $("projectName").value = "Nuovo progetto";
  updateCount();
  draw2D();
  saveHistory();
  notify("Nuovo progetto creato");
});

/* =====================================
   COMANDI TESTUALI
===================================== */

$("commandInput").addEventListener("keydown", event => {
  if (event.key !== "Enter") return;

  const command = event.target.value.trim().toUpperCase();
  event.target.value = "";

  const commands = {
    BOX: () => addObject("box"),
    CUBE: () => addObject("box"),
    SPHERE: () => addObject("sphere"),
    CYLINDER: () => addObject("cylinder"),
    CONE: () => addObject("cone"),
    DELETE: deleteSelected,
    GRID: () => {
      gridVisible = !gridVisible;
      grid.visible = gridVisible;
      draw2D();
      notify("Griglia aggiornata");
    },
    VIEW3D: () => setView("3d"),
    VIEW2D: () => setView("2d"),
    UNDO: () => $("undo").click()
  };

  if (commands[command]) {
    commands[command]();
  } else if (command) {
    notify("Comando non riconosciuto: " + command);
  }
});

/* =====================================
   PANNELLI E CONTROLLI MOBILE
===================================== */

document.querySelectorAll("[data-panel]").forEach(button => {
  button.addEventListener("click", () => {
    document.querySelectorAll("[data-panel]").forEach(item => {
      item.classList.toggle("active", item === button);
    });

    $("propertiesPanel").classList.toggle(
      "active", button.dataset.panel === "properties"
    );

    $("layersPanel").classList.toggle(
      "active", button.dataset.panel === "layers"
    );
  });
});

$("mobileTools").addEventListener("click", () => {
  $("mobileTools").classList.toggle("active");
  document.querySelector(".toolbar").classList.toggle("open");
  $("inspector").classList.remove("open");
});

$("mobileProperties").addEventListener("click", () => {
  $(".inspector").classList.toggle("open");
  $(".toolbar").classList.remove("open");
});

$("fullscreen").addEventListener("click", async () => {
  try {
    if (!document.fullscreenElement) {
      await document.documentElement.requestFullscreen();
    } else {
      await document.exitFullscreen();
    }
  } catch {
    notify("Schermo intero non disponibile in questo browser");
  }
});

/* =====================================
   ESPORTAZIONE DISEGNO 2D SVG
===================================== */

function exportSVG() {
  const content = drawings.map(shape => {
    const x1 = shape.a.x;
    const y1 = -shape.a.y;
    const x2 = shape.b.x;
    const y2 = -shape.b.y;
    const color = shape.color || "#63a6ff";

    if (shape.type === "line") {
      return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="0.05"/>`;
    }

    if (shape.type === "rect") {
      return `<rect x="${Math.min(x1,x2)}" y="${Math.min(y1,y2)}" width="${Math.abs(x2-x1)}" height="${Math.abs(y2-y1)}" fill="none" stroke="${color}" stroke-width="0.05"/>`;
    }

    const radius = Math.hypot(x2-x1,y2-y1);
    return `<circle cx="${x1}" cy="${y1}" r="${radius}" fill="none" stroke="${color}" stroke-width="0.05"/>`;
  }).join("\n");

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-20 -20 40 40">${content}</svg>`;

  downloadFile("nexus-disegno.svg", svg, "image/svg+xml");
}

$("commandInput").addEventListener("keydown", event => {
  if (event.key === "Enter" &&
      event.target.value.trim().toUpperCase() === "EXPORTSVG") {
    exportSVG();
  }
});

/* =====================================
   AVVIO
===================================== */

try {
  const saved = localStorage.getItem("nexusCadProject");

  if (saved) {
    loadProject(JSON.parse(saved));
  } else {
    saveHistory();
  }
} catch (error) {
  console.warn("Nessun progetto locale caricato:", error);
  saveHistory();
}

resize3D();
resize2D();
updateCount();
setView("3d");
notify("NEXUS CAD pronto");
