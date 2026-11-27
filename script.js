// =====================================
// NEON HOME PRO - SMART HOME SYSTEM
// =====================================

// STATO DELLA CASA

const rooms = {
    living: {
        name: "Soggiorno",
        icon: "🛋️",
        light: false,
        brightness: 70
    },
    kitchen: {
        name: "Cucina",
        icon: "🍽️",
        light: false,
        brightness: 70
    },
    bedroom: {
        name: "Camera",
        icon: "🛏️",
        light: false,
        brightness: 70
    },
    bathroom: {
        name: "Bagno",
        icon: "🚿",
        light: false,
        brightness: 70
    }
};

let currentRoom = "living";
let fanOn = false;
let securityOn = false;
let temperature = 22;
let fanSpeed = 1;

// =====================================
// OROLOGIO E DATA
// =====================================

function updateClock() {
    const now = new Date();

    document.getElementById("clock").textContent =
        now.toLocaleTimeString("it-IT");

    document.getElementById("date").textContent =
        now.toLocaleDateString("it-IT", {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric"
        });
}

updateClock();
setInterval(updateClock, 1000);

// =====================================
// SELEZIONE DELLE STANZE
// =====================================

function selectRoom(roomId) {
    currentRoom = roomId;

    document.querySelectorAll(".room").forEach(room => {
        room.classList.remove("selected");
    });

    const roomButtons = {
        living: ".room-living",
        kitchen: ".room-kitchen",
        bedroom: ".room-bedroom",
        bathroom: ".room-bathroom"
    };

    document.querySelector(roomButtons[roomId])
        .classList.add("selected");

    const room = rooms[roomId];

    document.getElementById("roomIcon").textContent = room.icon;
    document.getElementById("roomName").textContent = room.name;

    document.getElementById("brightness").value =
        room.brightness;

    document.getElementById("brightnessValue").textContent =
        room.brightness + "%";

    updateRoomDisplay();
    updateStats();
}

// =====================================
// CONTROLLO DELLE LUCI
// =====================================

function toggleLight() {
    const room = rooms[currentRoom];

    room.light = !room.light;

    updateRoomDisplay();
    updateIndicators();
    updateStats();
}

function changeBrightness() {
    const value = Number(
        document.getElementById("brightness").value
    );

    rooms[currentRoom].brightness = value;

    document.getElementById("brightnessValue").textContent =
        value + "%";

    updateStats();
}

function updateRoomDisplay() {
    const room = rooms[currentRoom];

    document.getElementById("lightText").textContent =
        room.light ? "Luce accesa" : "Luce spenta";

    document.getElementById("lightCircle")
        .classList.toggle("on", room.light);

    document.getElementById("lightSwitch")
        .classList.toggle("on", room.light);

    document.getElementById("roomState").textContent =
        room.light ? "ATTIVO" : "STANDBY";
}

// =====================================
// INDICATORI DELLA PIANTINA
// =====================================

function updateIndicators() {
    Object.keys(rooms).forEach(id => {
        const indicator = document.getElementById(
            id + "Indicator"
        );

        indicator.textContent =
            rooms[id].light ? "● ON" : "● OFF";

        indicator.classList.toggle(
            "on",
            rooms[id].light
        );
    });
}

// =====================================
// TEMPERATURA
// =====================================

function changeTemp() {
    temperature = Number(
        document.getElementById("temperature").value
    );

    document.getElementById("tempValue").textContent =
        temperature;

    updateStats();
}

// =====================================
// VENTILATORE
// =====================================

function toggleFan() {
    fanOn = !fanOn;

    document.getElementById("fanText").textContent =
        fanOn ? "Ventilatore acceso" : "Ventilatore spento";

    document.getElementById("fanButton").textContent =
        fanOn ? "SPEGNI VENTOLA" : "ATTIVA VENTOLA";

    document.getElementById("fanButton")
        .classList.toggle("active", fanOn);

    updateStats();
}

function changeFanSpeed() {
    fanSpeed = Number(
        document.getElementById("fanSpeed").value
    );

    document.getElementById("fanSpeedValue").textContent =
        fanSpeed;

    updateStats();
}

// =====================================
// SISTEMA DI SICUREZZA
// =====================================

function toggleSecurity() {
    securityOn = !securityOn;

    document.getElementById("alarmText").textContent =
        securityOn ? "Protezione attiva" : "Sistema disattivato";

    document.getElementById("alarmButton").textContent =
        securityOn ? "DISATTIVA ALLARME" : "ATTIVA ALLARME";

    document.getElementById("alarmButton")
        .classList.toggle("active", securityOn);

    updateStats();
}

// =====================================
// MODALITA' AUTOMATICHE
// =====================================

function setScene(scene) {

    // Prima azzeriamo tutte le selezioni

    document.querySelectorAll(".scene").forEach(button => {
        button.classList.remove("selected");
    });

    const buttons = document.querySelectorAll(".scene");

    const sceneIndexes = {
        relax: 0,
        night: 1,
        away: 2,
        normal: 3
    };

    buttons[sceneIndexes[scene]].classList.add("selected");

    if (scene === "relax") {

        // Soggiorno acceso con luce soffusa

        Object.keys(rooms).forEach(id => {
            rooms[id].light = false;
        });

        rooms.living.light = true;
        rooms.living.brightness = 35;

        temperature = 22;
        fanOn = false;
        securityOn = false;

        document.getElementById("sceneMessage").textContent =
            "🌙 Modalità relax attivata!";

    } else if (scene === "night") {

        // Tutte le luci spente

        Object.keys(rooms).forEach(id => {
            rooms[id].light = false;
        });

        fanOn = false;
        securityOn = true;

        document.getElementById("sceneMessage").textContent =
            "🌃 Modalità notte attivata!";

    } else if (scene === "away") {

        // Casa vuota: luci spente e sicurezza attiva

        Object.keys(rooms).forEach(id => {
            rooms[id].light = false;
        });

        fanOn = false;
        securityOn = true;

        document.getElementById("sceneMessage").textContent =
            "🚪 Modalità fuori casa attivata!";

    } else if (scene === "normal") {

        // Impostazioni standard

        Object.keys(rooms).forEach(id => {
            rooms[id].light = false;
            rooms[id].brightness = 70;
        });

        temperature = 22;
        fanOn = false;
        securityOn = false;

        document.getElementById("sceneMessage").textContent =
            "☀️ Modalità normale attivata!";
    }

    // Aggiorniamo tutti i controlli

    document.getElementById("temperature").value =
        temperature;

    document.getElementById("tempValue").textContent =
        temperature;

    document.getElementById("fanText").textContent =
        fanOn ? "Ventilatore acceso" : "Ventilatore spento";

    document.getElementById("fanButton").textContent =
        fanOn ? "SPEGNI VENTOLA" : "ATTIVA VENTOLA";

    document.getElementById("fanButton")
        .classList.toggle("active", fanOn);

    document.getElementById("alarmText").textContent =
        securityOn ? "Protezione attiva" : "Sistema disattivato";

    document.getElementById("alarmButton").textContent =
        securityOn ? "DISATTIVA ALLARME" : "ATTIVA ALLARME";

    document.getElementById("alarmButton")
        .classList.toggle("active", securityOn);

    document.getElementById("securityStat").textContent =
        securityOn ? "ON" : "OFF";

    document.getElementById("brightness").value =
        rooms[currentRoom].brightness;

    document.getElementById("brightnessValue").textContent =
        rooms[currentRoom].brightness + "%";

    updateRoomDisplay();
    updateIndicators();
    updateStats();
}

// =====================================
// AGGIORNAMENTO STATISTICHE
// =====================================

function updateStats() {

    const activeLights = Object.values(rooms)
        .filter(room => room.light).length;

    const activeDevices =
        activeLights +
        (fanOn ? 1 : 0) +
        (securityOn ? 1 : 0);

    const lightEnergy = Object.values(rooms).reduce(
        (total, room) => {
            return total + (
                room.light
                    ? 0.06 * room.brightness / 100
                    : 0
            );
        },
        0
    );

    const fanEnergy = fanOn
        ? 0.04 * fanSpeed
        : 0;

    const securityEnergy = securityOn ? 0.02 : 0;

    const totalEnergy =
        lightEnergy + fanEnergy + securityEnergy;

    document.getElementById("activeCount").textContent =
        activeDevices;

    document.getElementById("tempStat").textContent =
        temperature;

    document.getElementById("energyStat").textContent =
        totalEnergy.toFixed(2);

    document.getElementById("energyBig").textContent =
        totalEnergy.toFixed(2);

    document.getElementById("securityStat").textContent =
        securityOn ? "ON" : "OFF";
}

// =====================================
// AVVIO DEL SISTEMA
// =====================================

selectRoom("living");
updateIndicators();
updateStats();

console.log("NEON HOME PRO avviata correttamente!");
