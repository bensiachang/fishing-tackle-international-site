import {
  ADMIN_PASSWORD,
  seedCategories,
  seedContent,
  seedProducts,
  seedSettings
} from "./data.js";

const prefix = "fishingSite:";
const keys = {
  initialized: `${prefix}initialized`,
  categories: `${prefix}categories`,
  products: `${prefix}products`,
  inquiries: `${prefix}inquiries`,
  content: `${prefix}content`,
  settings: `${prefix}settings`,
  cart: `${prefix}cart`,
  adminSession: `${prefix}adminSession`
};

const inquiryStatuses = ["New", "Contacted", "Quoted", "Sample Sent", "Won", "Lost"];

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function read(key, fallback) {
  const raw = localStorage.getItem(key);
  if (!raw) return clone(fallback);
  try {
    return JSON.parse(raw);
  } catch (error) {
    console.warn(`Failed to parse ${key}`, error);
    return clone(fallback);
  }
}

function write(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
  return value;
}

function createId(prefixName) {
  return `${prefixName}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export function initializeStore() {
  if (localStorage.getItem(keys.initialized)) return;
  write(keys.categories, seedCategories);
  write(keys.products, seedProducts);
  write(keys.inquiries, []);
  write(keys.content, seedContent);
  write(keys.settings, seedSettings);
  write(keys.cart, []);
  localStorage.setItem(keys.initialized, "true");
}

export function getCategories() {
  initializeStore();
  return read(keys.categories, seedCategories).sort((a, b) => Number(a.sortOrder) - Number(b.sortOrder));
}

export function saveCategories(categories) {
  return write(keys.categories, categories);
}

export function getProducts() {
  initializeStore();
  return read(keys.products, seedProducts);
}

export function saveProducts(products) {
  return write(keys.products, products);
}

export function getInquiries() {
  initializeStore();
  return read(keys.inquiries, []);
}

export function saveInquiries(inquiries) {
  return write(keys.inquiries, inquiries);
}

export function getContent() {
  initializeStore();
  return read(keys.content, seedContent);
}

export function saveContent(content) {
  return write(keys.content, content);
}

export function getSettings() {
  initializeStore();
  return read(keys.settings, seedSettings);
}

export function saveSettings(settings) {
  return write(keys.settings, settings);
}

export function getCart() {
  initializeStore();
  return read(keys.cart, []);
}

export function saveCart(cart) {
  return write(keys.cart, cart);
}

export function addToCart(productId) {
  const cart = getCart();
  const existing = cart.find((item) => item.productId === productId);
  if (existing) {
    existing.quantity += 1;
  } else {
    cart.push({ productId, quantity: 1, note: "" });
  }
  return saveCart(cart);
}

export function removeFromCart(productId) {
  return saveCart(getCart().filter((item) => item.productId !== productId));
}

export function updateCartItem(productId, updates) {
  const cart = getCart().map((item) => {
    if (item.productId !== productId) return item;
    return { ...item, ...updates };
  });
  return saveCart(cart);
}

export function clearCart() {
  return saveCart([]);
}

export function createInquiry(payload) {
  const inquiries = getInquiries();
  const inquiry = {
    id: createId("inq"),
    number: `RFQ-${new Date().getFullYear()}-${String(inquiries.length + 1).padStart(4, "0")}`,
    status: "New",
    createdAt: new Date().toISOString(),
    ...payload
  };
  inquiries.unshift(inquiry);
  saveInquiries(inquiries);
  return inquiry;
}

export function updateInquiryStatus(id, status) {
  if (!inquiryStatuses.includes(status)) {
    throw new Error(`Invalid inquiry status: ${status}`);
  }
  const inquiries = getInquiries().map((inquiry) =>
    inquiry.id === id ? { ...inquiry, status } : inquiry
  );
  saveInquiries(inquiries);
  return inquiries.find((inquiry) => inquiry.id === id);
}

export function isAdminLoggedIn() {
  return localStorage.getItem(keys.adminSession) === "true";
}

export function loginAdmin(password) {
  const valid = password === ADMIN_PASSWORD;
  if (valid) {
    localStorage.setItem(keys.adminSession, "true");
  }
  return valid;
}

export function logoutAdmin() {
  localStorage.removeItem(keys.adminSession);
}

export function upsertProduct(product) {
  const products = getProducts();
  const normalized = {
    ...product,
    id: product.id || createId("prod"),
    tags: Array.isArray(product.tags)
      ? product.tags
      : String(product.tags || "")
          .split(",")
          .map((tag) => tag.trim())
          .filter(Boolean),
    featured: Boolean(product.featured),
    newArrival: Boolean(product.newArrival),
    published: Boolean(product.published)
  };
  const index = products.findIndex((item) => item.id === normalized.id);
  if (index >= 0) {
    products[index] = normalized;
  } else {
    products.unshift(normalized);
  }
  saveProducts(products);
  return normalized;
}

export function deleteProduct(id) {
  return saveProducts(getProducts().filter((product) => product.id !== id));
}

export function upsertCategory(category) {
  const categories = getCategories();
  const normalized = {
    ...category,
    id: category.id || createId("cat"),
    sortOrder: Number(category.sortOrder || categories.length + 1),
    published: Boolean(category.published)
  };
  const index = categories.findIndex((item) => item.id === normalized.id);
  if (index >= 0) {
    categories[index] = normalized;
  } else {
    categories.push(normalized);
  }
  saveCategories(categories);
  return normalized;
}

export function deleteCategory(id) {
  return saveCategories(getCategories().filter((category) => category.id !== id));
}
