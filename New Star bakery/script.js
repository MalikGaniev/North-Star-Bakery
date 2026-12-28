const storageKey = "northStarFavorites";
const products = [
  { id: "signature", name: "Signature Loaf" },
  { id: "sandwich", name: "Sandwich bread" },
  { id: "pastries", name: "Cookies and pastries" },
  { id: "cake", name: "Celebration cake" }
];

let favorites = loadFavorites();

function loadFavorites() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) || "[]");
    if (!Array.isArray(saved)) return [];
    return products.filter(product => saved.includes(product.id))
      .map(product => product.id);
  } catch {
    return [];
  }
}

function saveFavorites() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(favorites));
    return true;
  } catch {
    return false;
  }
}

function getFavoriteNames() {
  return products.filter(product => favorites.includes(product.id))
    .map(product => product.name);
}

function toggleFavorite(id) {
  if (favorites.includes(id)) {
    favorites = favorites.filter(favorite => favorite !== id);
  } else {
    favorites.push(id);
  }

  const saved = saveFavorites();
  renderFavorites();
  document.querySelector("#favorite-status").textContent = saved
    ? "Your favorites have been saved."
    : "Favorites updated, but browser storage is unavailable.";
}

function renderFavorites() {
  const names = getFavoriteNames();
  const list = document.querySelector("#favorite-list");
  list.replaceChildren();

  names.forEach(name => {
    const item = document.createElement("li");
    item.textContent = name;
    list.appendChild(item);
  });

  document.querySelector("#favorite-count").textContent =
    "Saved favorites (" + names.length + ")";
  document.querySelector("#favorite-empty").hidden = names.length > 0;
  document.querySelector("#favorite-preorder").hidden = names.length === 0;

  document.querySelectorAll("[data-product]").forEach(button => {
    const product = products.find(item => item.id === button.dataset.product);
    const selected = favorites.includes(product.id);
    button.textContent = (selected ? "Remove " : "Save ") + product.name;
    button.setAttribute("aria-pressed", String(selected));
  });
}

function setupFavorites() {
  const options = document.querySelector("#favorite-options");
  products.forEach(product => {
    const button = document.createElement("button");
    button.type = "button";
    button.dataset.product = product.id;
    button.addEventListener("click", () => toggleFavorite(product.id));
    options.appendChild(button);
  });
  renderFavorites();
}

const validationRules = [
  {
    id: "name",
    check: field => field.value.trim() ? "" : "Please enter your name."
  },
  {
    id: "email",
    check: field => !field.value.trim() ? "Please enter your email address."
      : field.validity.typeMismatch || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(field.value.trim())
        ? "Enter a valid email address, such as name@example.com." : ""
  },
  {
    id: "request",
    check: field => field.value ? "" : "Please select a request type."
  },
  {
    id: "details",
    check: field => field.value.trim().length < 10
      ? "Please enter at least 10 characters describing your request." : ""
  }
];

function validateField(rule) {
  const field = document.getElementById(rule.id);
  const message = rule.check(field);
  document.getElementById(rule.id + "-error").textContent = message;
  if (message) {
    field.setAttribute("aria-invalid", "true");
  } else {
    field.removeAttribute("aria-invalid");
  }
  return !message;
}

function fillFavorites() {
  const names = getFavoriteNames();
  if (!names.length) return;

  const details = document.querySelector("#details");
  const text = "I would like to preorder: " + names.join(", ") + ".";

  if (!details.value.includes(text)) {
    details.value = details.value.trim()
      ? details.value.trimEnd() + "\n" + text : text;
  }
  const request = document.querySelector("#request");
  if (!request.value) request.value = "preorder";

  validateField(validationRules.find(rule => rule.id === "details"));
  validateField(validationRules.find(rule => rule.id === "request"));
  document.querySelector("#prefill-status").textContent =
    "Saved favorites added to your request.";
}

function setupForm(form) {

  form.noValidate = true;
  const status = document.querySelector("#form-status");

  validationRules.forEach(rule => {
    const field = document.getElementById(rule.id);
    ["input", "change"].forEach(event => {
      field.addEventListener(event, () => {
        status.textContent = "";
        if (field.getAttribute("aria-invalid") === "true") {
          validateField(rule);
        }
      });
    });
  });

  form.addEventListener("submit", event => {
    event.preventDefault();
    const invalidRules = validationRules.filter(rule => !validateField(rule));
    if (invalidRules.length) {
      status.textContent = "Please correct the highlighted fields.";
      document.getElementById(invalidRules[0].id).focus();
    } else {
      status.textContent = "Your request is ready. This demonstration does not send orders.";
    }
  });

  if (favorites.length) {
    document.querySelector("#prefill-controls").hidden = false;
    document.querySelector("#use-favorites").addEventListener("click", fillFavorites);
    if (new URLSearchParams(location.search).get("favorites") === "1") {
      fillFavorites();
    }
  }
}

if (document.querySelector("#favorites-panel")) setupFavorites();
const form = document.querySelector("#preorder-form");
if (form) setupForm(form);
