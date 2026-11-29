let timetable = null;
let selectedFilter = "Vše";
let tickHandle = null;

const stopSelect = document.getElementById("stopSelect");
const departureList = document.getElementById("departureList");
const emptyState = document.getElementById("emptyState");
const selectedStop = document.getElementById("selectedStop");

function toMinutes(clock) {
  const [h, m] = clock.split(":").map(Number);
  return h * 60 + m;
}
function fromMinutes(value) {
  const total = Math.round(value);
  return `${String(Math.floor(total / 60) % 24).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;
}
function currentMinutes() {
  const now = new Date();
  return now.getHours() * 60 + now.getMinutes() + now.getSeconds() / 60;
}
function buildDepartures(stopName) {
  const rows = [];
  const serviceEnd = toMinutes(timetable.serviceEnd);

  for (const route of timetable.routes) {
    if (selectedFilter !== "Vše" && route.type !== selectedFilter) continue;

    for (const direction of route.directions) {
      let elapsed = 0;
      for (let i = 0; i < direction.stops.length; i++) {
        const stop = direction.stops[i];
        if (i > 0) elapsed += stop.minutes;
        // Zastávka na konci směru se nezobrazuje – spoj tam svou jízdu končí.
        if (stop.name === stopName && i < direction.stops.length - 1) {
          const first = toMinutes(direction.firstDeparture);
          // Interval se počítá od prvního odjezdu z výchozí konečné.
          for (let start = first; start <= serviceEnd; start += route.interval) {
            rows.push({
              line: route.line,
              type: route.type,
              color: route.color,
              colorName: route.colorName,
              destination: direction.destination,
              time: start + elapsed
            });
          }
        }
      }
    }
  }
  return rows.sort((a, b) => a.time - b.time || Number(a.line) - Number(b.line));
}
function countdownText(minutesLeft) {
  if (minutesLeft < -0.5) return "odjelo";
  if (minutesLeft < 0.5) return "teď";
  const mins = Math.floor(minutesLeft);
  const secs = Math.floor((minutesLeft - mins) * 60);
  if (mins === 0) return `${secs} s`;
  return `${mins} min`;
}
function render() {
  const stop = stopSelect.value;
  selectedStop.textContent = stop || "Vyberte zastávku";
  if (!stop) {
    departureList.innerHTML = "";
    emptyState.classList.remove("hidden");
    return;
  }
  const now = currentMinutes();
  // Zobrazit pouze budoucí odjezdy a maximálně 10 nejbližších.
  const rows = buildDepartures(stop)
    .filter(row => row.time >= now - 0.02)
    .slice(0, 10);
  departureList.innerHTML = "";
  emptyState.classList.toggle("hidden", rows.length > 0);

  for (const row of rows) {
    const item = document.createElement("div");
    item.className = "departure-row";
    const lineCell = document.createElement("div");
    const badge = document.createElement("span");
    badge.className = "line-badge";
    badge.style.background = row.color;
    badge.textContent = row.line;
    lineCell.appendChild(badge);
    const type = document.createElement("div");
    type.className = "line-type";
    type.textContent = row.type;
    lineCell.appendChild(type);

    const destination = document.createElement("div");
    destination.className = "destination";
    destination.textContent = row.destination;
    const time = document.createElement("div");
    time.className = "time";
    time.textContent = fromMinutes(row.time);
    const countdown = document.createElement("div");
    countdown.className = "countdown";
    const left = row.time - now;
    countdown.textContent = countdownText(left);
    if (left >= 0 && left <= 5) countdown.classList.add("soon");

    item.append(lineCell, destination, time, countdown);
    departureList.appendChild(item);
  }
}
function populateStops() {
  const names = new Set();
  for (const route of timetable.routes) {
    for (const direction of route.directions) {
      for (const stop of direction.stops) names.add(stop.name);
    }
  }
  const sorted = [...names].sort((a, b) => a.localeCompare(b, "sk"));
  stopSelect.innerHTML = '<option value="">Vyberte zastávku…</option>';
  for (const name of sorted) {
    const option = document.createElement("option");
    option.value = name;
    option.textContent = name;
    stopSelect.appendChild(option);
  }
  const preferred = sorted.includes("Hlavná stanica") ? "Hlavná stanica" : sorted[0];
  if (preferred) stopSelect.value = preferred;
  render();
}
function updateClock() {
  const now = new Date();
  document.getElementById("clock").textContent =
    now.toLocaleTimeString("cs-CZ", {hour:"2-digit", minute:"2-digit", second:"2-digit"});
  document.getElementById("updated").textContent = "Aktualizováno " +
    now.toLocaleTimeString("cs-CZ", {hour:"2-digit", minute:"2-digit", second:"2-digit"});
  render();
}

document.querySelectorAll(".filter").forEach(button => {
  button.addEventListener("click", () => {
    selectedFilter = button.dataset.filter;
    document.querySelectorAll(".filter").forEach(b => b.classList.toggle("active", b === button));
    render();
  });
});
stopSelect.addEventListener("change", render);

fetch("departures.json")
  .then(response => {
    if (!response.ok) throw new Error("Nepodařilo se načíst departures.json");
    return response.json();
  })
  .then(data => {
    timetable = data;
    populateStops();
    updateClock();
    tickHandle = setInterval(updateClock, 1000);
  })
  .catch(error => {
    departureList.innerHTML = "";
    emptyState.classList.remove("hidden");
    emptyState.textContent = "Chyba při načítání jízdních řádů. Zkontrolujte soubor departures.json.";
    console.error(error);
  });
