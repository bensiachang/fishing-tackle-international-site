const CART_KEY = "blueharbor:rfqCart";

function escapeHtml(value = "") {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function readCart() {
  try {
    const parsed = JSON.parse(localStorage.getItem(CART_KEY) || "[]");
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function normalizeQuantity(value) {
  const quantity = Number(value);
  return Number.isFinite(quantity) && quantity > 0 ? Math.floor(quantity) : 1;
}

function writeCart(cart) {
  try {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
    return true;
  } catch {
    return false;
  } finally {
    updateCartCount();
  }
}

function clearCartStorage() {
  try {
    localStorage.removeItem(CART_KEY);
  } catch {
    return false;
  } finally {
    updateCartCount();
  }

  return true;
}

function updateCartCount() {
  const count = readCart().reduce((total, item) => {
    return total + normalizeQuantity(item.quantity);
  }, 0);

  document.querySelectorAll("[data-cart-count]").forEach((node) => {
    node.textContent = String(count);
  });
}

function addToCart(button) {
  const product = {
    id: button.dataset.productId || "",
    name: button.dataset.productName || "Unnamed product",
    category: button.dataset.productCategory || "Fishing tackle",
    moq: button.dataset.productMoq || "MOQ by quotation",
    quantity: 1,
    note: ""
  };

  if (!product.id) {
    return;
  }

  const cart = readCart();
  const existing = cart.find((item) => item.id === product.id);

  if (existing) {
    existing.quantity = normalizeQuantity(existing.quantity) + 1;
  } else {
    cart.push(product);
  }

  const saved = writeCart(cart);
  button.textContent = saved ? "Added to RFQ" : "Storage unavailable";

  window.setTimeout(() => {
    button.textContent = "Add to RFQ";
  }, 1200);
}

function renderQuoteCart() {
  const root = document.querySelector("[data-quote-cart]");

  if (!root) {
    return;
  }

  const cart = readCart();

  if (!cart.length) {
    root.innerHTML = [
      '<p class="muted">Your inquiry cart is empty. You can still send a general request.</p>',
      '<a class="btn secondary" href="/products/">Browse Products</a>'
    ].join("");
    return;
  }

  root.innerHTML = cart
    .map((item) => {
      const id = escapeHtml(item.id);
      const name = escapeHtml(item.name || "Unnamed product");
      const category = escapeHtml(item.category || "Fishing tackle");
      const moq = escapeHtml(item.moq || "MOQ by quotation");
      const quantity = normalizeQuantity(item.quantity);
      const note = escapeHtml(item.note || "");

      return `<div class="card cart-item">
        <strong>${name}</strong>
        <span class="muted">${category} | ${moq}</span>
        <div class="form-grid">
          <label class="field">
            <span>Quantity</span>
            <input class="input" data-cart-quantity="${id}" type="number" min="1" value="${quantity}" aria-label="Quantity">
          </label>
          <label class="field">
            <span>Note</span>
            <input class="input" data-cart-note="${id}" value="${note}" placeholder="Quantity or packaging note" aria-label="Note">
          </label>
        </div>
        <button class="btn secondary" data-remove-cart-item="${id}" type="button">Remove</button>
      </div>`;
    })
    .join("");
}

function updateCartItem(id, updates) {
  const cart = readCart().map((item) => {
    return item.id === id ? { ...item, ...updates } : item;
  });

  writeCart(cart);
  renderQuoteCart();
}

function removeCartItem(id) {
  const cart = readCart().filter((item) => item.id !== id);
  writeCart(cart);
  renderQuoteCart();
}

function handleQuoteForm(form) {
  const data = Object.fromEntries(new FormData(form).entries());
  const required = ["name", "country", "email", "buyerType", "message"];
  const missing = required.filter((field) => !String(data[field] || "").trim());

  form.querySelectorAll(".error").forEach((node) => node.remove());

  if (missing.length) {
    const missingText = missing.map((field) => escapeHtml(field)).join(", ");
    form.insertAdjacentHTML(
      "afterbegin",
      `<div class="error">Please complete: ${missingText}</div>`
    );
    return;
  }

  const rfqNumber = `RFQ-${new Date().getFullYear()}-${String(Date.now()).slice(-6)}`;
  clearCartStorage();
  renderQuoteCart();
  form.outerHTML = `<div class="notice"><strong>${escapeHtml(rfqNumber)} received.</strong><br>Thank you. This demo stores the inquiry locally; connect email or CRM delivery in the next backend phase.</div>`;
}

document.addEventListener("click", (event) => {
  const addButton = event.target.closest("[data-add-product]");
  if (addButton) {
    addToCart(addButton);
  }

  const removeButton = event.target.closest("[data-remove-cart-item]");
  if (removeButton) {
    removeCartItem(removeButton.dataset.removeCartItem);
  }
});

document.addEventListener("change", (event) => {
  if (event.target.matches("[data-cart-quantity]")) {
    updateCartItem(event.target.dataset.cartQuantity, {
      quantity: normalizeQuantity(event.target.value)
    });
  }

  if (event.target.matches("[data-cart-note]")) {
    updateCartItem(event.target.dataset.cartNote, {
      note: event.target.value
    });
  }
});

document.addEventListener("submit", (event) => {
  if (event.target.matches("[data-rfq-form]")) {
    event.preventDefault();
    handleQuoteForm(event.target);
  }
});

updateCartCount();
renderQuoteCart();
