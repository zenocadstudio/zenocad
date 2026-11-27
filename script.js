
const rooms = [
  {
    name: "INGRESSO",
    title: "Ingresso principale",
    caption: "La villa è silenziosa. Qualcosa non torna...",
    objects: [
      {
        id: "lettera",
        icon: "✉️",
        name: "Lettera",
        description: "Una lettera lasciata sul tavolo. Dice: «Questa notte il diamante cambierà proprietario». La scrittura sembra elegante e ordinata.",
        clue: "Una lettera misteriosa"
      },
      {
        id: "orologio",
        icon: "🕰️",
        name: "Orologio",
        description: "L'orologio si è fermato alle 23:15. Qualcuno potrebbe averlo toccato.",
        clue: "L'orologio fermo alle 23:15"
      },
      {
        id: "vaso",
        icon: "🏺",
        name: "Vaso",
        description: "Il vaso è vuoto, ma sul fondo trovi un piccolo frammento di carta con una parola: STUDIO.",
        clue: "Un frammento con scritto STUDIO"
      }
    ]
  },
  {
    name: "BIBLIOTECA",
    title: "Biblioteca antica",
    caption: "Tra gli scaffali polverosi sembra nascondersi un segreto...",
    objects: [
      {
        id: "libro",
        icon: "📕",
        name: "Libro",
        description: "Un libro è stato spostato di recente. Tra le pagine trovi un biglietto: «Non fidarti delle apparenze».",
        clue: "Un biglietto nascosto nel libro"
      },
      {
        id: "guanto",
        icon: "🧤",
        name: "Guanto",
        description: "Un guanto elegante, con una piccola macchia di inchiostro blu. Potrebbe appartenere a qualcuno che scrive molto.",
        clue: "Un guanto macchiato d'inchiostro blu"
      },
      {
        id: "scaffale",
        icon: "📚",
        name: "Scaffale",
        description: "Dietro alcuni libri trovi una chiave con un'etichetta: «ARCHIVIO».",
        clue: "La chiave dell'archivio"
      }
    ]
  },
  {
    name: "STUDIO",
    title: "Studio del proprietario",
    caption: "La scrivania è in disordine. Qui è successo qualcosa...",
    objects: [
      {
        id: "scrivania",
        icon: "🗄️",
        name: "Scrivania",
        description: "Un documento riporta una consegna programmata per mezzanotte. La firma è quella di Vittoria.",
        clue: "Un documento firmato da Vittoria"
      },
      {
        id: "calamaio",
        icon: "🖋️",
        name: "Calamaio",
        description: "L'inchiostro è blu, proprio come la macchia sul guanto trovato in biblioteca.",
        clue: "L'inchiostro blu dello studio"
      },
      {
        id: "cassaforte",
        icon: "🔐",
        name: "Cassaforte",
        description: "La cassaforte è aperta. Il diamante non c'è più, ma sul bordo è rimasto un filo dorato.",
        clue: "Un filo dorato sulla cassaforte"
      }
    ]
  },
  {
    name: "ARCHIVIO",
    title: "Archivio segreto",
    caption: "Documenti antichi e una scoperta inattesa...",
    objects: [
      {
        id: "registro",
        icon: "📜",
        name: "Registro",
        description: "Il registro mostra che Vittoria aveva già chiesto informazioni sul diamante settimane prima.",
        clue: "Vittoria aveva studiato il diamante"
      },
      {
        id: "fotografia",
        icon: "🖼️",
        name: "Fotografia",
        description: "Una vecchia foto mostra Vittoria con un accessorio dorato identico al filo trovato sulla cassaforte.",
        clue: "La fotografia con l'accessorio dorato"
      },
      {
        id: "scatola",
        icon: "🎁",
        name: "Scatola",
        description: "Una scatola vuota contiene un biglietto: «Il diamante non è mai uscito dalla villa».",
        clue: "Il diamante è ancora nella villa"
      }
    ]
  }
];

const suspects = {
  elena: {
    name: "Elena — La governante",
    text: "«Ero in cucina a preparare il tè. Ho sentito un rumore verso le undici e mezza, ma non sono entrata nello studio.»"
  },
  marco: {
    name: "Marco — Il nipote",
    text: "«Ero nella biblioteca. Cercavo un vecchio libro di famiglia. Non ho alcun interesse per quel diamante.»"
  },
  vittoria: {
    name: "Vittoria — La collezionista",
    text: "«Sono venuta solo per ammirare la collezione. Non sono mai entrata nello studio e non so nulla della cassaforte.»"
  }
};

let currentRoom = 0;
const foundClues = new Set();
const examinedObjects = new Set();
let soundEnabled = false;

const $ = (id) => document.getElementById(id);

function renderRoom() {
  const room = rooms[currentRoom];

  $("roomTitle").textContent = room.title;
  $("roomName").textContent = room.name;
  $("roomNumber").textContent =
    String(currentRoom + 1).padStart(2, "0") + " / 04";
  $("sceneCaption").textContent = room.caption;

  $("objects").innerHTML = room.objects.map(object => {
    const found = examinedObjects.has(object.id);

    return `
      <button class="object-button ${found ? "found" : ""}"
        data-object="${object.id}">
        <span class="object-icon">${object.icon}</span>
        <span>${object.name}${found ? " ✓" : ""}</span>
      </button>
    `;
  }).join("");

  document.querySelectorAll(".object-button").forEach(button => {
    button.addEventListener("click", () => {
      examineObject(button.dataset.object);
    });
  });
}

function updateProgress() {
  const count = foundClues.size;
  $("clueCount").textContent = count;
  $("progressFill").style.width = (count / 6 * 100) + "%";

  if (count === 0) {
    $("progressText").textContent = "La tua indagine è appena iniziata.";
  } else if (count < 6) {
    $("progressText").textContent = "Continua a cercare: ogni dettaglio conta.";
  } else {
    $("progressText").textContent = "Hai raccolto molti indizi. È ora di ragionare!";
  }

  $("clueList").innerHTML = count === 0
    ? '<p class="empty-state">Non hai ancora raccolto indizi.</p>'
    : [...foundClues].map(clue => `
        <div class="clue-item">
          <span>✦</span>
          <span>${clue}</span>
        </div>
      `).join("");
}

function showModal(title, text, eyebrow = "ANALISI", actions = []) {
  $("modalTitle").textContent = title;
  $("modalText").textContent = text;
  $("modalEyebrow").textContent = eyebrow;

  $("modalActions").innerHTML = actions.map(action => `
    <button class="modal-action ${action.primary ? "primary" : ""}"
      data-action="${action.id}">
      ${action.label}
    </button>
  `).join("");

  $("modal").classList.add("active");

  document.querySelectorAll("[data-action]").forEach(button => {
    button.addEventListener("click", () => {
      const action = actions.find(item => item.id === button.dataset.action);
      if (action) action.callback();
    });
  });
}

function closeModal() {
  $("modal").classList.remove("active");
}

function examineObject(id) {
  const room = rooms[currentRoom];
  const object = room.objects.find(item => item.id === id);

  if (!object) return;

  if (examinedObjects.has(id)) {
    showModal(object.name, object.description, "GIÀ ESAMINATO");
    return;
  }

  examinedObjects.add(id);
  foundClues.add(object.clue);

  renderRoom();
  updateProgress();

  showModal(
    object.name,
    object.description,
    "NUOVO INDIZIO ✦",
    [{
      id: "continue",
      label: "Aggiungi al taccuino",
      primary: true,
      callback: closeModal
    }]
  );

  playTone(520);
}

function changeRoom(direction) {
  currentRoom =
    (currentRoom + direction + rooms.length) % rooms.length;

  renderRoom();
  playTone(330);
}

function interrogateSuspect(id) {
  const suspect = suspects[id];
  if (!suspect) return;

  showModal(
    suspect.name,
    suspect.text,
    "INTERROGATORIO",
    [{
      id: "close",
      label: "Continua l'indagine",
      primary: true,
      callback: closeModal
    }]
  );
}

function solveCase() {
  if (foundClues.size < 6) {
    showModal(
      "Non ancora, detective...",
      "Hai raccolto " + foundClues.size +
      " indizi su 6 necessari. Esplora le stanze e interroga i sospettati prima di formulare un'accusa.",
      "INDAGINE INCOMPLETA"
    );
    return;
  }

  showModal(
    "Chi ha rubato il diamante?",
    "Hai raccolto gli indizi. Ora scegli il sospettato che ritieni responsabile.",
    "ACCUSA FINALE",
    [
      {
        id: "elena",
        label: "Elena",
        callback: () => checkAnswer("elena")
      },
      {
        id: "marco",
        label: "Marco",
        callback: () => checkAnswer("marco")
      },
      {
        id: "vittoria",
        label: "Vittoria",
        primary: true,
        callback: () => checkAnswer("vittoria")
      }
    ]
  );
}

function checkAnswer(answer) {
  if (answer === "vittoria") {
    showModal(
      "CASO RISOLTO",
      "Complimenti, detective! Vittoria aveva pianificato il furto. Il documento, il guanto con l'inchiostro blu e la fotografia con il filo dorato hanno rivelato il suo piano. Il biglietto nell'archivio conferma che il diamante è ancora nella villa. Hai risolto il mistero!",
      "✦ VITTORIA DEL DETECTIVE ✦",
      [{
        id: "restart",
        label: "Gioca di nuovo",
        primary: true,
        callback: restartGame
      }]
    );
  } else {
    showModal(
      "Accusa sbagliata",
      "Gli indizi non confermano questa accusa. Rileggi il taccuino e pensa a chi aveva un legame con la cassaforte, l'inchiostro e il documento.",
      "CASO ANCORA APERTO",
      [{
        id: "retry",
        label: "Riprova",
        primary: true,
        callback: closeModal
      }]
    );
  }
}

function restartGame() {
  currentRoom = 0;
  foundClues.clear();
  examinedObjects.clear();
  updateProgress();
  renderRoom();
  closeModal();
}

function playTone(frequency) {
  if (!soundEnabled) return;

  try {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;

    const context = new AudioContext();
    const oscillator = context.createOscillator();
    const gain = context.createGain();

    oscillator.frequency.value = frequency;
    oscillator.type = "sine";
    gain.gain.setValueAtTime(.05, context.currentTime);
    gain.gain.exponentialRampToValueAtTime(
      .001, context.currentTime + .18
    );

    oscillator.connect(gain);
    gain.connect(context.destination);

    oscillator.start();
    oscillator.stop(context.currentTime + .18);
    oscillator.onended = () => context.close();
  } catch (error) {
    console.warn("Audio non disponibile.");
  }
}

$("prevRoom").addEventListener("click", () => changeRoom(-1));
$("nextRoom").addEventListener("click", () => changeRoom(1));
$("solveButton").addEventListener("click", solveCase);

$("closeModal").addEventListener("click", closeModal);

$("modal").addEventListener("click", event => {
  if (event.target === $("modal")) closeModal();
});

document.querySelectorAll(".suspect").forEach(button => {
  button.addEventListener("click", () => {
    interrogateSuspect(button.dataset.suspect);
  });
});

$("soundButton").addEventListener("click", () => {
  soundEnabled = !soundEnabled;
  $("soundButton").textContent = soundEnabled ? "♫ ON" : "♫";
  if (soundEnabled) playTone(440);
});

document.addEventListener("keydown", event => {
  if (event.key === "Escape") closeModal();
  if (event.key === "ArrowRight") changeRoom(1);
  if (event.key === "ArrowLeft") changeRoom(-1);
});

renderRoom();
updateProgress();
