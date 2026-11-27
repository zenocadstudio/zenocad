
// ==========================================
// NEXUS — DIGITAL UNIVERSE
// ==========================================

const planets = {
  aurelia: {
    name: "Aurelia",
    number: "PLANET 001",
    type: "Roccioso",
    climate: "Temperato",
    description: "Aurelia è un pianeta immaginario famoso per le sue enormi tempeste dorate. Le sue montagne riflettono la luce di una stella lontana e i suoi deserti sembrano brillare durante la notte.",
    gradient: "radial-gradient(circle at 30% 25%, #fff0a8, #e99a54 40%, #874b74 80%)",
    glow: "#efa65f"
  },
  nyx: {
    name: "Nyx",
    number: "PLANET 002",
    type: "Oscuro",
    climate: "Freddo",
    description: "Nyx è un mondo misterioso, avvolto da una gigantesca atmosfera viola. Si dice che nel suo cielo siano visibili aurore luminose che durano per settimane.",
    gradient: "radial-gradient(circle at 30% 25%, #d9b6ff, #7548c5 45%, #17102c 85%)",
    glow: "#9b6bff"
  },
  oceanis: {
    name: "Oceanis",
    number: "PLANET 003",
    type: "Oceanico",
    climate: "Umido",
    description: "Oceanis è ricoperto da un oceano immenso. Non esistono continenti conosciuti: solo isole galleggianti e nuvole che riflettono il colore del mare.",
    gradient: "radial-gradient(circle at 30% 25%, #b4f4ff, #2889ce 45%, #10244f 85%)",
    glow: "#45baff"
  },
  ignis: {
    name: "Ignis",
    number: "PLANET 004",
    type: "Vulcanico",
    climate: "Estremo",
    description: "Ignis è un pianeta immaginario ricco di montagne vulcaniche. Dall'orbita si possono osservare grandi fiumi luminosi che attraversano la sua superficie.",
    gradient: "radial-gradient(circle at 30% 25%, #ffdf9a, #f15b35 45%, #501b35 85%)",
    glow: "#ff663d"
  },
  glacius: {
    name: "Glacius",
    number: "PLANET 005",
    type: "Ghiacciato",
    climate: "Glaciale",
    description: "Glacius è un pianeta ricoperto di ghiaccio azzurro. Le sue enormi distese riflettono la luce delle stelle, creando paesaggi luminosi e silenziosi.",
    gradient: "radial-gradient(circle at 30% 25%, #ffffff, #8de5fa 45%, #3660a4 85%)",
    glow: "#8de5fa"
  },
  verdantis: {
    name: "Verdantis",
    number: "PLANET 006",
    type: "Naturale",
    climate: "Tropicale",
    description: "Verdantis è un mondo immaginario pieno di foreste gigantesche. Le piante producono una luce verde naturale e il cielo assume sfumature turchesi.",
    gradient: "radial-gradient(circle at 30% 25%, #c6ffad, #4aaf71 45%, #163b49 85%)",
    glow: "#6de69b"
  }
};

// ==========================================
// MENU MOBILE
// ==========================================

const menuButton = document.getElementById("menuButton");
const navLinks = document.getElementById("navLinks");

menuButton.addEventListener("click", () => {
  navLinks.classList.toggle("open");

  menuButton.textContent = navLinks.classList.contains("open")
    ? "✕"
    : "☰";
});

navLinks.querySelectorAll("a").forEach(link => {
  link.addEventListener("click", () => {
    navLinks.classList.remove("open");
    menuButton.textContent = "☰";
  });
});

// ==========================================
// RICERCA PIANETI
// ==========================================

const searchInput = document.getElementById("planetSearch");
const planetCards = document.querySelectorAll(".planet-card");
const emptyMessage = document.getElementById("emptyMessage");
const planetCount = document.getElementById("planetCount");

function searchPlanets() {
  const query = searchInput.value.trim().toLowerCase();
  let visible = 0;

  planetCards.forEach(card => {
    const matches = card.textContent.toLowerCase().includes(query);

    card.style.display = matches ? "" : "none";

    if (matches) visible++;
  });

  planetCount.textContent = String(visible).padStart(2, "0");
  emptyMessage.hidden = visible !== 0;
}

searchInput.addEventListener("input", searchPlanets);

// ==========================================
// MODAL PIANETI
// ==========================================

const modal = document.getElementById("planetModal");
const modalBackdrop = document.getElementById("modalBackdrop");
const modalClose = document.getElementById("modalClose");
const modalDone = document.getElementById("modalDone");

function openPlanet(id) {
  const planet = planets[id];

  if (!planet) return;

  document.getElementById("modalTitle").textContent = planet.name;
  document.getElementById("modalNumber").textContent = planet.number;
  document.getElementById("modalDescription").textContent = planet.description;
  document.getElementById("modalType").textContent = planet.type;
  document.getElementById("modalClimate").textContent = planet.climate;

  const modalPlanet = document.getElementById("modalPlanet");

  modalPlanet.innerHTML = "<div></div>";
  modalPlanet.firstElementChild.style.setProperty(
    "--planet-gradient",
    planet.gradient
  );
  modalPlanet.firstElementChild.style.setProperty(
    "--planet-glow",
    planet.glow
  );

  modal.classList.add("active");
  modal.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";

  modalClose.focus();
}

function closePlanet() {
  modal.classList.remove("active");
  modal.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
}

document.querySelectorAll("[data-open]").forEach(button => {
  button.addEventListener("click", () => {
    openPlanet(button.dataset.open);
  });
});

modalClose.addEventListener("click", closePlanet);
modalDone.addEventListener("click", closePlanet);
modalBackdrop.addEventListener("click", closePlanet);

document.addEventListener("keydown", event => {
  if (event.key === "Escape") closePlanet();
});

// ==========================================
// CURIOSITÀ SPAZIALI
// ==========================================

const facts = [
  "La luce del Sole impiega circa 8 minuti e 20 secondi per raggiungere la Terra.",
  "Giove è il pianeta più grande del Sistema Solare.",
  "Un giorno su Venere dura più di un suo anno.",
  "Saturno è famoso per i suoi spettacolari anelli.",
  "La Via Lattea contiene un numero enorme di stelle.",
  "La Luna si allontana lentamente dalla Terra.",
  "Marte ospita Olympus Mons, uno dei vulcani più grandi conosciuti.",
  "Lo spazio non è completamente vuoto: contiene gas, polveri e particelle.",
  "Le stelle possono avere colori diversi in base alla loro temperatura.",
  "Nettuno è conosciuto per i suoi venti estremamente veloci."
];

const factText = document.getElementById("factText");
const factButton = document.getElementById("factButton");

let previousFact = -1;

function newFact() {
  let index;

  do {
    index = Math.floor(Math.random() * facts.length);
  } while (index === previousFact && facts.length > 1);

  previousFact = index;

  factText.style.opacity = "0";

  setTimeout(() => {
    factText.textContent = facts[index];
    factText.style.opacity = "1";
  }, 180);
}

factText.style.transition = "opacity .2s ease";
factButton.addEventListener("click", newFact);

// ==========================================
// PARTICELLE E STELLE
// ==========================================

const canvas = document.getElementById("stars");
const ctx = canvas.getContext("2d");

let stars = [];
let animationFrame;
let width = 0;
let height = 0;

const reducedMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)"
).matches;

function resizeCanvas() {
  const ratio = Math.min(window.devicePixelRatio || 1, 2);

  width = window.innerWidth;
  height = window.innerHeight;

  canvas.width = width * ratio;
  canvas.height = height * ratio;

  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);

  createStars();
}

function createStars() {
  const amount = Math.min(
    180,
    Math.floor((width * height) / 6500)
  );

  stars = Array.from({ length: amount }, () => ({
    x: Math.random() * width,
    y: Math.random() * height,
    size: Math.random() * 1.5 + 0.3,
    alpha: Math.random() * 0.7 + 0.2,
    speed: Math.random() * 0.25 + 0.03
  }));
}

function drawStars() {
  ctx.clearRect(0, 0, width, height);

  stars.forEach(star => {
    star.alpha += (Math.random() - 0.5) * 0.025;
    star.alpha = Math.max(0.15, Math.min(0.9, star.alpha));

    if (!reducedMotion) {
      star.y -= star.speed;

      if (star.y < 0) {
        star.y = height;
        star.x = Math.random() * width;
      }
    }

    ctx.beginPath();
    ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);

    ctx.fillStyle = `rgba(200, 220, 255, ${star.alpha})`;
    ctx.fill();
  });

  if (!reducedMotion) {
    animationFrame = requestAnimationFrame(drawStars);
  }
}

window.addEventListener("resize", resizeCanvas);

resizeCanvas();
drawStars();

// ==========================================
// TORNA IN ALTO
// ==========================================

const topButton = document.getElementById("topButton");

window.addEventListener("scroll", () => {
  if (window.scrollY > 500) {
    topButton.classList.add("visible");
  } else {
    topButton.classList.remove("visible");
  }
});

topButton.addEventListener("click", () => {
  window.scrollTo({
    top: 0,
    behavior: reducedMotion ? "auto" : "smooth"
  });
});

// ==========================================
// ANNO AUTOMATICO NELLA CONSOLE
// ==========================================

console.log("✦ NEXUS Digital Universe avviato.");
console.log("Esplora i pianeti e scopri l'universo!");
