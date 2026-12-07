"use strict";

const STORAGE_KEY = "rittenstaat.claims.v1";
const form = document.querySelector("#claim-form");
const fields = document.querySelector("#claim-fields");
const message = document.querySelector("#submit-message");
const storageError = document.querySelector("#storage-error");
const list = document.querySelector("#claim-list");
const currency = new Intl.NumberFormat("nl-NL", { style: "currency", currency: "EUR" });
const number = new Intl.NumberFormat("nl-NL", { maximumFractionDigits: 2 });
const dateFormat = new Intl.DateTimeFormat("nl-NL", { day: "numeric", month: "long", year: "numeric" });
let claims = [];

function setToday() {
  const today = new Date();
  form.elements.date.value = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
}

function validDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T12:00:00`);
  return Number.isFinite(date.getTime()) &&
    date.getFullYear() === Number(value.slice(0, 4)) &&
    date.getMonth() + 1 === Number(value.slice(5, 7)) &&
    date.getDate() === Number(value.slice(8, 10));
}

function validPlace(value) {
  return typeof value === "string" && value.trim().length > 0 && value.length <= 160;
}

function validClaim(claim) {
  return claim !== null && typeof claim === "object" &&
    validDate(claim.date) && validPlace(claim.departure) && validPlace(claim.destination) &&
    Number.isFinite(claim.kilometers) && claim.kilometers > 0 && claim.kilometers <= 1000000 &&
    Number.isInteger(claim.amountCents) && claim.amountCents > 0 && claim.amountCents <= 100000000 &&
    Number.isInteger(claim.vatCents) && claim.vatCents >= 0 && claim.vatCents <= claim.amountCents;
}

function readClaims() {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored === null) return [];
  const parsed = JSON.parse(stored);
  if (!Array.isArray(parsed) || !parsed.every(validClaim)) {
    throw new Error("De opgeslagen declaraties hebben een ongeldig formaat.");
  }
  return parsed;
}

function element(tag, className, text) {
  const node = document.createElement(tag);
  node.className = className;
  node.textContent = text;
  return node;
}

function renderClaims() {
  list.replaceChildren();
  for (const claim of [...claims].reverse()) {
    const item = element("li", "claim-item", "");
    const top = element("div", "claim-top", "");
    const date = element("time", "", dateFormat.format(new Date(`${claim.date}T12:00:00`)));
    date.dateTime = claim.date;
    top.append(date, element("span", "claim-status", "Ingediend"));
    const route = element("p", "claim-route", "");
    route.append(document.createTextNode(claim.departure), element("span", "", " naar "), document.createTextNode(claim.destination));
    const bottom = element("div", "claim-bottom", "");
    bottom.append(element("span", "", `${number.format(claim.kilometers)} km`), element("strong", "claim-amount", currency.format(claim.amountCents / 100)));
    item.append(top, route, bottom, element("p", "claim-vat", `Waarvan btw: ${currency.format(claim.vatCents / 100)}`));
    list.append(item);
  }
  document.querySelector("#empty-state").hidden = claims.length > 0;
  document.querySelector("#claim-count").textContent = `${claims.length} ${claims.length === 1 ? "rit" : "ritten"}`;
  document.querySelector("#totals").hidden = claims.length === 0;
  document.querySelector("#total-amount").textContent = currency.format(claims.reduce((sum, claim) => sum + claim.amountCents, 0) / 100);
}

function showMessage(text, isError = false) {
  message.textContent = text;
  message.classList.toggle("error", isError);
  message.hidden = false;
}

form.addEventListener("input", (event) => {
  if (event.target instanceof HTMLInputElement) event.target.setCustomValidity("");
  form.elements.vat.setCustomValidity("");
  message.hidden = true;
});

form.addEventListener("submit", (event) => {
  event.preventDefault();
  for (const name of ["departure", "destination"]) {
    const input = form.elements[name];
    input.setCustomValidity(input.value.trim() ? "" : "Vul een vertrekpunt of bestemming in, niet alleen spaties.");
  }
  const amountCents = Math.round(form.elements.amount.valueAsNumber * 100);
  const vatCents = Math.round(form.elements.vat.valueAsNumber * 100);
  form.elements.vat.setCustomValidity(vatCents > amountCents ? "Het btw-bedrag mag niet hoger zijn dan het totale bedrag." : "");
  if (!form.reportValidity()) return;
  const claim = {
    date: form.elements.date.value,
    departure: form.elements.departure.value.trim(),
    destination: form.elements.destination.value.trim(),
    kilometers: form.elements.kilometers.valueAsNumber,
    amountCents,
    vatCents,
  };
  if (!validClaim(claim)) {
    showMessage("Controleer je gegevens. Vul een geldige datum, route, kilometers en bedragen in.", true);
    return;
  }
  try {
    // Read again before writing so another tab's submissions are preserved.
    const nextClaims = [...readClaims(), claim];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(nextClaims));
    claims = nextClaims;
  } catch (error) {
    console.error("Declaratie opslaan mislukt:", error);
    showMessage("Je declaratie is niet ingediend. Browseropslag is niet beschikbaar, vol of bevat ongeldige gegevens. Je invoer is behouden. Controleer je browserinstellingen en probeer opnieuw.", true);
    return;
  }
  renderClaims();
  form.reset();
  setToday();
  showMessage("Declaratie ingediend en opgeslagen in deze browser. Niet verstuurd naar je werkgever.");
});

function loadClaims() {
  try {
    claims = readClaims();
    renderClaims();
    fields.disabled = false;
    storageError.hidden = true;
  } catch (error) {
    console.error("Declaraties laden mislukt:", error);
    fields.disabled = true;
    storageError.textContent = "Je opgeslagen declaraties kunnen niet worden geladen. Indienen is geblokkeerd om gegevensverlies te voorkomen. Controleer de browseropslag en herlaad de pagina. Bestaande gegevens zijn niet overschreven.";
    storageError.hidden = false;
    document.querySelector("#empty-state").hidden = true;
  }
}

window.addEventListener("storage", (event) => {
  if (event.key === STORAGE_KEY || event.key === null) loadClaims();
});
setToday();
loadClaims();
