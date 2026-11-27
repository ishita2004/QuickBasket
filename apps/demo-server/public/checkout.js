const productPhoto = (filename) => `/products/${filename}`;
const catalog = [
  { id: "p1", name: "Alphonso Mangoes", weight: "2 pcs (approx. 350g)", price: 149, emoji: "🥭", imageUrl: productPhoto("mangoes.jpg") },
  { id: "p2", name: "Farm Fresh Eggs", weight: "6 pieces", price: 59, emoji: "🥚", imageUrl: productPhoto("eggs.jpg") },
  { id: "p3", name: "Avocado (Hass)", weight: "1 piece (approx. 200g)", price: 89, emoji: "🥑", imageUrl: productPhoto("avocado.jpg") },
  { id: "p4", name: "Toned Milk", weight: "1 litre", price: 68, emoji: "🥛", imageUrl: productPhoto("milk.jpg") },
  { id: "p5", name: "Sourdough Bread", weight: "400g · 1 loaf", price: 119, emoji: "🍞", imageUrl: productPhoto("sourdough.jpg") },
  { id: "p6", name: "Baby Spinach", weight: "100g", price: 39, emoji: "🥬", imageUrl: productPhoto("spinach.jpg") },
  { id: "p7", name: "Masala Oats", weight: "400g", price: 99, emoji: "🥣", imageUrl: productPhoto("oats.jpg") },
  { id: "p8", name: "Dark Chocolate", weight: "100g", price: 125, emoji: "🍫", imageUrl: productPhoto("chocolate.jpg") },
  { id: "p9", name: "Navel Oranges", weight: "4 pcs (approx. 500g)", price: 79, emoji: "🍊", imageUrl: productPhoto("oranges.jpg") },
  { id: "p10", name: "Classic Salted Chips", weight: "170g", price: 49, emoji: "🍟", imageUrl: productPhoto("chips.jpg") },
  { id: "p11", name: "Fresh Orange Juice", weight: "1 litre", price: 99, emoji: "🧃", imageUrl: productPhoto("mango-juice.jpg") },
  { id: "p12", name: "Classic Cola", weight: "300 ml", price: 40, emoji: "🥤", imageUrl: productPhoto("cola.jpg") },
  { id: "p13", name: "Spicy Ramen Noodles", weight: "70g", price: 39, emoji: "🍜", imageUrl: productPhoto("ramen.jpg") },
  { id: "p14", name: "Veg Hakka Noodles", weight: "70g", price: 35, emoji: "🍝", imageUrl: productPhoto("cup-noodles.jpg") },
  { id: "p15", name: "Cafe-Style Coffee", weight: "250 ml", price: 89, emoji: "☕", imageUrl: productPhoto("coffee.jpg") },
  { id: "p16", name: "Masala Chai", weight: "250g", price: 129, emoji: "🫖", imageUrl: productPhoto("tea.jpg") },
  { id: "p17", name: "Chocolate Chip Cookies", weight: "200g", price: 89, emoji: "🍪", imageUrl: productPhoto("cookies.jpg") },
  { id: "p18", name: "Butter Cookies", weight: "200g", price: 69, emoji: "🍪", imageUrl: productPhoto("biscuits.jpg") },
  { id: "p19", name: "Nourishing Hair Mask", weight: "200 ml", price: 179, emoji: "🧴", imageUrl: productPhoto("lotion.jpg") },
  { id: "p20", name: "Daily Face Cleanser", weight: "100 ml", price: 149, emoji: "🧼", imageUrl: productPhoto("face-wash.jpg") }
];

const cart = new Map(JSON.parse(localStorage.getItem("quickbasket-cart") || "[]"));
const couponStorageKey = "quickbasket-coupon";
let coupon = localStorage.getItem(couponStorageKey) || "";

const form = document.querySelector("#checkoutForm");
const summaryItems = document.querySelector("#summaryItems");
const couponInput = document.querySelector("#couponInput");
const couponMessage = document.querySelector("#couponMessage");

function getBasketItems() {
  return [...cart.entries()]
    .map(([id, quantity]) => ({ product: catalog.find((item) => item.id === id), quantity }))
    .filter((entry) => entry.product && Number.isInteger(entry.quantity) && entry.quantity > 0);
}

function currency(amount) {
  return `₹${amount.toLocaleString("en-IN")}`;
}

function calculateTotals(items) {
  const subtotal = items.reduce((sum, { product, quantity }) => sum + product.price * quantity, 0);
  const discount = coupon === "HELLO10" ? Math.round(subtotal * 0.1) : 0;
  const deliveryFee = subtotal >= 499 ? 0 : 30;
  return { subtotal, discount, deliveryFee, total: subtotal - discount + deliveryFee };
}

function renderSummary() {
  const items = getBasketItems();
  const totals = calculateTotals(items);
  summaryItems.replaceChildren();

  for (const { product, quantity } of items) {
    const row = document.createElement("div");
    row.className = "summary-product";
    row.innerHTML = '<span class="summary-product-art"></span><span class="summary-product-copy"><strong></strong><small></small></span><span class="summary-product-price"></span>';
    const image = document.createElement("img");
    image.src = product.imageUrl;
    image.alt = product.name;
    image.loading = "eager";
    image.decoding = "async";
    row.querySelector(".summary-product-art").append(image);
    row.querySelector(".summary-product-copy strong").textContent = product.name;
    row.querySelector(".summary-product-copy small").textContent = `${product.weight} · Qty ${quantity}`;
    row.querySelector(".summary-product-price").textContent = currency(product.price * quantity);
    summaryItems.append(row);
  }

  document.querySelector("#summarySubtotal").textContent = currency(totals.subtotal);
  document.querySelector("#summaryDiscount").textContent = `−${currency(totals.discount)}`;
  document.querySelector("#discountRow").classList.toggle("hidden", totals.discount === 0);
  document.querySelector("#summaryDelivery").textContent = totals.deliveryFee ? currency(totals.deliveryFee) : "FREE";
  document.querySelector("#summaryTotal").textContent = currency(totals.total);
  document.querySelector("#desktopPlaceOrder").disabled = items.length === 0;
  document.querySelector(".mobile-place-order").disabled = items.length === 0;
  if (items.length === 0) {
    const error = document.querySelector("#checkoutError");
    error.textContent = "Your basket is empty. Add a few good things before checkout.";
    error.classList.remove("hidden");
  }
}

function showConfirmation(order) {
  document.querySelector("#checkoutMain").classList.add("hidden");
  document.querySelector("#confirmationMain").classList.remove("hidden");
  document.querySelector(".checkout-steps").innerHTML = '<span class="step-done">1 <b>Basket</b></span><i></i><span class="step-done">2 <b>Checkout</b></span><i></i><span class="step-active">3 <b>Confirmation</b></span>';
  document.querySelector("#confirmationOrderId").textContent = order.id.slice(0, 8).toUpperCase();
  document.querySelector("#confirmationEta").textContent = `Estimated delivery: ${order.eta}`;
  document.querySelector("#confirmationAddress").textContent = `${order.customer.name} · +91 ${order.customer.phone}\n${order.customer.address}${order.customer.landmark ? ` · Near ${order.customer.landmark}` : ""}`;
  document.querySelector("#confirmationTotal").textContent = currency(order.total);

  const lines = document.querySelector("#confirmationItems");
  lines.replaceChildren();
  for (const item of order.items) {
    const line = document.createElement("div");
    line.className = "confirmation-line";
    const image = document.createElement("img");
    image.className = "confirmation-line-image";
    image.src = item.imageUrl;
    image.alt = "";
    image.loading = "eager";
    image.decoding = "async";
    const name = document.createElement("span");
    name.className = "confirmation-line-name";
    name.textContent = `${item.name} × ${item.quantity}`;
    const price = document.createElement("b");
    price.textContent = currency(item.lineTotal);
    line.append(image, name, price);
    lines.append(line);
  }
  window.scrollTo({ top: 0, behavior: "smooth" });
}

async function loadConfirmation(orderId) {
  document.querySelector("#checkoutMain").classList.add("hidden");
  document.querySelector("#confirmationMain").classList.remove("hidden");
  document.querySelector(".confirmation-intro").textContent = "Looking up your demo order…";
  try {
    const response = await fetch(`/api/orders/${encodeURIComponent(orderId)}`);
    const order = await response.json();
    if (!response.ok) throw new Error(order.error || "Order not found.");
    showConfirmation(order);
  } catch (error) {
    const confirmation = document.querySelector("#confirmationMain");
    confirmation.innerHTML = '<section class="confirmation-card"><div class="confirmation-check">!</div><h1>We couldn’t find that order</h1><p class="confirmation-intro"></p><a class="back-home-button" href="/">Back to the good stuff →</a></section>';
    confirmation.querySelector(".confirmation-intro").textContent = error.message;
  }
}

function applyCoupon() {
  const value = couponInput.value.trim().toUpperCase();
  if (value !== "HELLO10") {
    coupon = "";
    localStorage.removeItem(couponStorageKey);
    couponMessage.textContent = value ? "That code didn’t work. Try HELLO10." : "Enter HELLO10 for 10% off.";
    couponMessage.className = "coupon-error";
    renderSummary();
    return;
  }
  coupon = value;
  localStorage.setItem(couponStorageKey, coupon);
  couponMessage.textContent = "Lovely! 10% off has been applied.";
  couponMessage.className = "coupon-success";
  renderSummary();
}

document.querySelectorAll('input[name="deliverySlot"],input[name="paymentMethod"]').forEach((input) => {
  input.addEventListener("change", () => {
    document.querySelectorAll(`input[name="${input.name}"]`).forEach((radio) => {
      radio.closest(".choice-card").classList.toggle("selected", radio.checked);
    });
  });
});
document.querySelector("#applyCoupon").addEventListener("click", applyCoupon);
couponInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    event.preventDefault();
    applyCoupon();
  }
});

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const items = getBasketItems();
  if (!items.length) {
    document.querySelector("#checkoutError").textContent = "Your basket is empty. Add a few good things before checkout.";
    document.querySelector("#checkoutError").classList.remove("hidden");
    return;
  }
  if (!form.reportValidity()) return;

  const submitButtons = [...document.querySelectorAll(".place-order-button")];
  const error = document.querySelector("#checkoutError");
  error.classList.add("hidden");
  for (const button of submitButtons) {
    button.disabled = true;
    button.textContent = "Placing your demo order…";
  }

  const formData = new FormData(form);
  const payload = {
    customer: {
      name: formData.get("name"),
      phone: formData.get("phone"),
      address: formData.get("address"),
      landmark: formData.get("landmark")
    },
    deliverySlot: formData.get("deliverySlot"),
    paymentMethod: formData.get("paymentMethod"),
    coupon,
    items: items.map(({ product, quantity }) => ({ id: product.id, quantity }))
  };

  try {
    const response = await fetch("/api/orders", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(payload)
    });
    const order = await response.json();
    if (!response.ok) throw new Error(order.error || "Could not place your order.");
    localStorage.removeItem("quickbasket-cart");
    localStorage.removeItem(couponStorageKey);
    window.history.replaceState({}, "", `/checkout?order=${encodeURIComponent(order.id)}`);
    showConfirmation(order);
  } catch (submitError) {
    error.textContent = submitError instanceof Error ? submitError.message : "Could not place your order. Please try again.";
    error.classList.remove("hidden");
  } finally {
    for (const button of submitButtons) {
      button.disabled = false;
      button.innerHTML = 'Place demo order <span>→</span>';
    }
  }
});

const orderId = new URLSearchParams(window.location.search).get("order");
if (orderId) {
  loadConfirmation(orderId);
} else {
  if (coupon) {
    couponInput.value = coupon;
    couponMessage.textContent = "Lovely! 10% off has been applied.";
    couponMessage.className = "coupon-success";
  }
  renderSummary();
}
