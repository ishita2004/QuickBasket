const productPhoto = (filename) => `/products/${filename}`;
const products = [
  { id: "p1", name: "Alphonso Mangoes", detail: "Sweet, juicy & golden", weight: "2 pcs (approx. 350g)", price: 149, mrp: 199, badge: "BESTSELLER", category: "Fruits & Veggies", emoji: "🥭", imageUrl: productPhoto("mangoes.jpg"), bg: "#fff2d6" },
  { id: "p2", name: "Farm Fresh Eggs", detail: "Protein-packed goodness", weight: "6 pieces", price: 59, mrp: 72, badge: "FRESH TODAY", category: "Dairy, Bread & Eggs", emoji: "🥚", imageUrl: productPhoto("eggs.jpg"), bg: "#f8f1e4" },
  { id: "p3", name: "Avocado (Hass)", detail: "Creamy & ready to eat", weight: "1 piece (approx. 200g)", price: 89, mrp: 120, badge: "RIPE & READY", category: "Fruits & Veggies", emoji: "🥑", imageUrl: productPhoto("avocado.jpg"), bg: "#edf4df" },
  { id: "p4", name: "Toned Milk", detail: "The good-morning kind", weight: "1 litre", price: 68, mrp: 72, badge: "FARM FRESH", category: "Dairy, Bread & Eggs", emoji: "🥛", imageUrl: productPhoto("milk.jpg"), bg: "#edf5fb" },
  { id: "p5", name: "Sourdough Bread", detail: "Slow-made, soft inside", weight: "400g · 1 loaf", price: 119, mrp: 145, badge: "BAKERY PICK", category: "Dairy, Bread & Eggs", emoji: "🍞", imageUrl: productPhoto("sourdough.jpg"), bg: "#faeee4" },
  { id: "p6", name: "Baby Spinach", detail: "Tender leaves, big goodness", weight: "100g", price: 39, mrp: 49, badge: "FRESH TODAY", category: "Fruits & Veggies", emoji: "🥬", imageUrl: productPhoto("spinach.jpg"), bg: "#eaf3e5" },
  { id: "p7", name: "Masala Oats", detail: "A warm hug in a bowl", weight: "400g", price: 99, mrp: 125, badge: "LOVED LOTS", category: "Munchies", emoji: "🥣", imageUrl: productPhoto("oats.jpg"), bg: "#f4efe4" },
  { id: "p8", name: "Dark Chocolate", detail: "A little moment of joy", weight: "100g", price: 125, mrp: 150, badge: "TREAT YOURSELF", category: "Munchies", emoji: "🍫", imageUrl: productPhoto("chocolate.jpg"), bg: "#f5e9e3" },
  { id: "p9", name: "Navel Oranges", detail: "Bright, sweet & sunny", weight: "4 pcs (approx. 500g)", price: 79, mrp: 99, badge: "VITAMIN C", category: "Fruits & Veggies", emoji: "🍊", imageUrl: productPhoto("oranges.jpg"), bg: "#fff0df" },
  { id: "p10", name: "Classic Salted Chips", detail: "Crispy little happiness", weight: "170g", price: 49, mrp: 60, badge: "SNACK TIME", category: "Munchies", emoji: "🍟", imageUrl: productPhoto("chips.jpg"), bg: "#fff2db" },
  { id: "p11", name: "Fresh Orange Juice", detail: "Bright, refreshing & chilled", weight: "1 litre", price: 99, mrp: 125, badge: "CHILLED", category: "Cold Drinks", emoji: "🧃", imageUrl: productPhoto("mango-juice.jpg"), bg: "#fff0df" },
  { id: "p12", name: "Classic Cola", detail: "An ice-cold fizzy favourite", weight: "300 ml", price: 40, mrp: 50, badge: "FAN FAVOURITE", category: "Cold Drinks", emoji: "🥤", imageUrl: productPhoto("cola.jpg"), bg: "#fae7e5" },
  { id: "p13", name: "Spicy Ramen Noodles", detail: "A quick, warming noodle bowl", weight: "70g", price: 39, mrp: 50, badge: "READY IN MINUTES", category: "Instant Food", emoji: "🍜", imageUrl: productPhoto("ramen.jpg"), bg: "#f7eadb" },
  { id: "p14", name: "Veg Hakka Noodles", detail: "A quick savoury noodle meal", weight: "70g", price: 35, mrp: 45, badge: "QUICK MEAL", category: "Instant Food", emoji: "🍝", imageUrl: productPhoto("cup-noodles.jpg"), bg: "#f4eddd" },
  { id: "p15", name: "Cafe-Style Coffee", detail: "Smooth, rich coffee flavour", weight: "250 ml", price: 89, mrp: 110, badge: "COFFEE BREAK", category: "Tea, Coffee & More", emoji: "☕", imageUrl: productPhoto("coffee.jpg"), bg: "#efe7df" },
  { id: "p16", name: "Masala Chai", detail: "A warming spiced tea", weight: "250g", price: 129, mrp: 160, badge: "TEA TIME", category: "Tea, Coffee & More", emoji: "🫖", imageUrl: productPhoto("tea.jpg"), bg: "#f4eddf" },
  { id: "p17", name: "Chocolate Chip Cookies", detail: "Golden, buttery & chocolatey", weight: "200g", price: 89, mrp: 110, badge: "BAKERY FAVOURITE", category: "Bakery & Biscuits", emoji: "🍪", imageUrl: productPhoto("cookies.jpg"), bg: "#f7eadf" },
  { id: "p18", name: "Butter Cookies", detail: "A sweet little tea-time treat", weight: "200g", price: 69, mrp: 85, badge: "TEA-TIME TREAT", category: "Bakery & Biscuits", emoji: "🍪", imageUrl: productPhoto("biscuits.jpg"), bg: "#f5eee4" },
  { id: "p19", name: "Nourishing Hair Mask", detail: "A little care for dry hair", weight: "200 ml", price: 179, mrp: 220, badge: "SELF-CARE", category: "Personal Care", emoji: "🧴", imageUrl: productPhoto("lotion.jpg"), bg: "#f1ebf5" },
  { id: "p20", name: "Daily Face Cleanser", detail: "A gentle everyday cleanse", weight: "100 ml", price: 149, mrp: 190, badge: "DAILY ESSENTIAL", category: "Personal Care", emoji: "🧼", imageUrl: productPhoto("face-wash.jpg"), bg: "#edf0f7" }
];

const categories = [
  { name: "Fruits & Veggies", emoji: "🥑", bg: "#eff5e8" },
  { name: "Dairy, Bread & Eggs", emoji: "🥛", bg: "#f1f3eb" },
  { name: "Munchies", emoji: "🍿", bg: "#fff0e7" },
  { name: "Cold Drinks", emoji: "🥤", bg: "#e9f4f4" },
  { name: "Instant Food", emoji: "🍜", bg: "#fbefdc" },
  { name: "Tea, Coffee & More", emoji: "☕", bg: "#f3eee6" },
  { name: "Bakery & Biscuits", emoji: "🍪", bg: "#f9eee2" },
  { name: "Personal Care", emoji: "🧴", bg: "#f1ebf5" }
];

const cart = new Map(JSON.parse(localStorage.getItem("quickbasket-cart") || "[]"));
let selectedCategory = "";
let query = "";
let visibleOffset = 0;
let toastTimer;

const productGrid = document.querySelector("#productGrid");
const cartDrawer = document.querySelector("#cartDrawer");
const drawerBackdrop = document.querySelector("#drawerBackdrop");

function visibleProducts() {
  return products.filter((product) => {
    const matchesCategory = !selectedCategory || product.category === selectedCategory;
    const searchText = `${product.name} ${product.detail} ${product.category}`.toLowerCase();
    return matchesCategory && searchText.includes(query.toLowerCase());
  });
}

function renderCategories() {
  const list = document.querySelector("#categoryList");
  list.innerHTML = categories.map((category) => `
    <button class="category-card ${selectedCategory === category.name ? "active" : ""}" type="button" data-category="${category.name}">
      <span class="category-art" style="background:${category.bg}">${category.emoji}</span>
      <span>${category.name}</span>
    </button>
  `).join("");
  list.querySelectorAll("[data-category]").forEach((button) => {
    button.addEventListener("click", () => {
      selectedCategory = selectedCategory === button.dataset.category ? "" : button.dataset.category;
      visibleOffset = 0;
      document.querySelector("#productTitle").innerHTML = selectedCategory ? `${selectedCategory} <span class="title-spark">✳</span>` : 'Fresh picks for you <span class="title-spark">✳</span>';
      renderCategories();
      renderProducts();
      document.querySelector("#productsSection").scrollIntoView({ behavior: "smooth", block: "start" });
    });
  });
}

function productCard(product) {
  const count = cart.get(product.id) || 0;
  return `
    <article class="product-card">
      <div class="product-visual" style="background:${product.bg}">
        <span class="product-badge">${product.badge}</span>
        <img class="product-photo" src="${product.imageUrl}" alt="${product.name}" loading="eager" decoding="async">
      </div>
      <div class="product-info">
        <span class="product-weight">${product.weight}</span>
        <p class="product-name">${product.name}</p>
        <div class="product-bottom">
          <span><span class="product-price">₹${product.price}</span><span class="product-mrp">₹${product.mrp}</span></span>
          ${count ? quantityControl(product.id, count) : `<button class="add-button" type="button" data-add="${product.id}">ADD +</button>`}
        </div>
      </div>
    </article>
  `;
}

function quantityControl(id, count) {
  return `<span class="quantity-control"><button type="button" data-change="${id}" data-delta="-1" aria-label="Remove one">−</button><b>${count}</b><button type="button" data-change="${id}" data-delta="1" aria-label="Add one">+</button></span>`;
}

function renderProducts() {
  const matches = visibleProducts();
  const shown = matches.slice(visibleOffset, visibleOffset + 5);
  productGrid.innerHTML = shown.map(productCard).join("");
  document.querySelector("#emptyState").classList.toggle("hidden", matches.length > 0);
  productGrid.classList.toggle("hidden", matches.length === 0);
  document.querySelector("#resultsCount").textContent = `${matches.length} lovely finds`;
  productGrid.querySelectorAll("[data-add]").forEach((button) => button.addEventListener("click", () => changeCart(button.dataset.add, 1)));
  productGrid.querySelectorAll("[data-change]").forEach((button) => button.addEventListener("click", () => changeCart(button.dataset.change, Number(button.dataset.delta))));
}

function changeCart(id, delta) {
  const next = (cart.get(id) || 0) + delta;
  if (next <= 0) cart.delete(id);
  else cart.set(id, next);
  localStorage.setItem("quickbasket-cart", JSON.stringify([...cart.entries()]));
  renderProducts();
  renderCart();
  if (delta > 0) showToast(`${products.find((product) => product.id === id)?.name} added to your basket`);
}

function renderCart() {
  const count = [...cart.values()].reduce((total, quantity) => total + quantity, 0);
  const subtotal = [...cart.entries()].reduce((total, [id, quantity]) => total + products.find((item) => item.id === id).price * quantity, 0);
  const delivery = subtotal === 0 || subtotal >= 499 ? 0 : 30;
  document.querySelector("#cartCount").textContent = count;
  document.querySelector("#drawerItemCount").textContent = count ? `(${count})` : "";
  document.querySelector("#cartEmpty").classList.toggle("hidden", count > 0);
  document.querySelector("#cartFooter").classList.toggle("hidden", count === 0);
  document.querySelector("#aiRecipeCard").classList.toggle("hidden", count === 0);
  document.querySelector("#cartItems").innerHTML = [...cart.entries()].map(([id, quantity]) => {
    const item = products.find((product) => product.id === id);
    if (!item) return "";
    return `<div class="cart-line"><span class="cart-line-art" style="background:${item.bg}"><img src="${item.imageUrl}" alt="" loading="eager" decoding="async"></span><span class="cart-line-info"><strong>${item.name}</strong><small>${item.weight}</small><span class="product-price">₹${item.price}</span></span>${quantityControl(id, quantity)}</div>`;
  }).join("");
  document.querySelector("#cartItems").querySelectorAll("[data-change]").forEach((button) => button.addEventListener("click", () => changeCart(button.dataset.change, Number(button.dataset.delta))));
  document.querySelector("#cartSubtotal").textContent = `₹${subtotal}`;
  document.querySelector("#deliveryCost").textContent = delivery ? `₹${delivery}` : "FREE";
  document.querySelector("#cartTotal").textContent = `₹${subtotal + delivery}`;
  document.querySelector("#deliveryProgress").style.width = `${Math.min(100, subtotal / 499 * 100)}%`;
  document.querySelector("#deliveryMessage").textContent = subtotal >= 499 ? "Lovely! You’ve unlocked free delivery" : subtotal ? `Add ₹${499 - subtotal} more for free delivery` : "Add items to start your basket";
}

function showToast(message) {
  const toast = document.querySelector("#toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2300);
}

function openCart() {
  cartDrawer.classList.add("open");
  cartDrawer.setAttribute("aria-hidden", "false");
  drawerBackdrop.classList.remove("hidden");
}

function closeCart() {
  cartDrawer.classList.remove("open");
  cartDrawer.setAttribute("aria-hidden", "true");
  drawerBackdrop.classList.add("hidden");
}

document.querySelector("#searchInput").addEventListener("input", (event) => {
  query = event.target.value.trim();
  visibleOffset = 0;
  if (query) {
    selectedCategory = "";
    renderCategories();
  }
  renderProducts();
  document.querySelector("#productTitle").innerHTML = query ? `Search results <span class="title-spark">✳</span>` : 'Fresh picks for you <span class="title-spark">✳</span>';
});
document.querySelector("#cartButton").addEventListener("click", openCart);
document.querySelector("#closeCartButton").addEventListener("click", closeCart);
drawerBackdrop.addEventListener("click", closeCart);
document.querySelector("#continueShopping").addEventListener("click", closeCart);
document.querySelector("#shopNowButton").addEventListener("click", () => document.querySelector("#productsSection").scrollIntoView({ behavior: "smooth" }));
document.querySelector("#allCategoriesButton").addEventListener("click", () => {
  selectedCategory = "";
  document.querySelector("#productTitle").innerHTML = 'Fresh picks for you <span class="title-spark">✳</span>';
  renderCategories();
  renderProducts();
});
document.querySelector("#clearFilters").addEventListener("click", () => {
  query = "";
  selectedCategory = "";
  document.querySelector("#searchInput").value = "";
  document.querySelector("#productTitle").innerHTML = 'Fresh picks for you <span class="title-spark">✳</span>';
  renderCategories();
  renderProducts();
});
document.querySelector("#previousProducts").addEventListener("click", () => {
  visibleOffset = Math.max(0, visibleOffset - 5);
  renderProducts();
});
document.querySelector("#nextProducts").addEventListener("click", () => {
  const length = visibleProducts().length;
  visibleOffset = visibleOffset + 5 >= length ? 0 : visibleOffset + 5;
  renderProducts();
});
document.querySelector("#checkoutButton").addEventListener("click", () => {
  if (cart.size === 0) {
    showToast("Add something to your basket before checkout.");
    return;
  }
  closeCart();
  window.location.href = "/checkout";
});
document.querySelector("#aiRecipeButton").addEventListener("click", async () => {
  const button = document.querySelector("#aiRecipeButton");
  const result = document.querySelector("#aiRecipeResult");
  const items = [...cart.entries()].map(([id, quantity]) => ({
    name: products.find((product) => product.id === id)?.name,
    quantity
  })).filter((item) => item.name);

  button.disabled = true;
  button.textContent = "✨ Thinking of something tasty…";
  result.classList.remove("hidden");
  result.textContent = "Asking Gemini for an idea. A saved local suggestion will appear if Gemini is unavailable…";
  try {
    const response = await fetch("/api/ai/recipe", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ items })
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Could not get a recipe.");
    result.textContent = data.notice ? `${data.notice}\n\n${data.recipe}` : data.recipe;
  } catch (error) {
    result.textContent = error instanceof Error ? error.message : "Could not get a recipe. Please try again.";
  } finally {
    button.disabled = false;
    button.textContent = "✨ Suggest another recipe";
  }
});
document.querySelector("#offerButton").addEventListener("click", () => {
  navigator.clipboard?.writeText("HELLO10").then(() => showToast("HELLO10 copied — enjoy your first-basket treat!")).catch(() => showToast("Use code HELLO10 at checkout!"));
});
document.querySelector("#locationButton").addEventListener("click", () => showToast("Delivery location: Indiranagar, Bengaluru"));
document.querySelector(".account-button").addEventListener("click", () => showToast("Sign-in will be available in a future version"));
document.addEventListener("keydown", (event) => {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
    event.preventDefault();
    document.querySelector("#searchInput").focus();
  }
  if (event.key === "Escape") closeCart();
});

renderCategories();
renderProducts();
renderCart();
