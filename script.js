// 1. Grab your existing HTML elements by their exact classes
const boxes = document.querySelectorAll(".box");
const searchInput = document.querySelector(".search-input");
const searchSelect = document.querySelector(".search-select");
const searchIcon = document.querySelector(".search-icon");
const navCart = document.querySelector(".nav-cart");
const backToTop = document.querySelector(".foot-panel1");
const panelOps = document.querySelectorAll(".panel-ops p");

// 2. Product prices & details mapped to your 8 existing boxes
const productDetails = [
  { id: 1, title: "Classic Cotton Casual Shirt", price: 24.99 },
  { id: 2, title: "Daily Grooming & Care Kit", price: 18.50 },
  { id: 3, title: "Modern Wooden Accent Table", price: 89.00 },
  { id: 4, title: "Flagship 5G Smartphone", price: 499.00 },
  { id: 5, title: "Hydrating Skincare & Makeup Set", price: 32.00 },
  { id: 6, title: "Pet Care & Feeding Essentials", price: 21.75 },
  { id: 7, title: "Creative Kids Building Set", price: 27.99 },
  { id: 8, title: "Seasonal Streetwear Collection", price: 45.00 }
];

// 3. Load saved cart from localStorage
let cart = JSON.parse(localStorage.getItem("amazonCart")) || [];

function saveCart() {
  localStorage.setItem("amazonCart", JSON.stringify(cart));
}

function updateCartCount() {
  const total = cart.reduce((sum, item) => sum + item.qty, 0);
  navCart.innerHTML = `<i class="fa-solid fa-cart-shopping"></i> Cart (${total})`;
}

// 4. Enhance each existing .box with price, "Add to Cart" button & populate dropdown
boxes.forEach((box, index) => {
  const content = box.querySelector(".box-content");
  const category = box.querySelector("h2").textContent.trim();
  const imgDiv = box.querySelector(".box-img");
  const seeMore = content.querySelector("p");
  const info = productDetails[index] || { id: index + 1, title: category, price: 29.99 };

  // Extract image URL from inline style
  const bgImage = imgDiv.style.backgroundImage.replace(/^url\(["']?/, "").replace(/["']?\)$/, "");

  // Store metadata on the box for search/filter
  box.dataset.category = category;
  box.dataset.title = info.title;

  // Add category to top <select class="search-select">
  const opt = document.createElement("option");
  opt.value = category;
  opt.textContent = category;
  searchSelect.appendChild(opt);

  // Add price & Add to Cart button cleanly inside .box-content
  const priceTag = document.createElement("p");
  priceTag.textContent = `$${info.price.toFixed(2)}`;
  priceTag.style.cssText = "color: #b12704; font-weight: 700; font-size: 1.1rem; margin: 6px 0;";

  const btn = document.createElement("button");
  btn.textContent = "Add to Cart";
  btn.style.cssText =
    "background: #ffd814; border: 1px solid #fcd200; border-radius: 20px; padding: 7px 14px; width: 100%; font-weight: 700; cursor: pointer; margin-top: 6px;";

  btn.addEventListener("click", () => {
    const existing = cart.find((item) => item.id === info.id);
    if (existing) {
      existing.qty += 1;
    } else {
      cart.push({ id: info.id, name: info.title, price: info.price, image: bgImage, qty: 1 });
    }
    saveCart();
    updateCartCount();
    btn.textContent = "Added ✓";
    setTimeout(() => (btn.textContent = "Add to Cart"), 900);
  });

  content.insertBefore(priceTag, seeMore);
  content.appendChild(btn);
});

// 5. Live Search & Category Dropdown Filter
function filterBoxes() {
  const query = searchInput.value.trim().toLowerCase();
  const selectedCat = searchSelect.value;

  boxes.forEach((box) => {
    const cat = box.dataset.category.toLowerCase();
    const title = box.dataset.title.toLowerCase();
    const matchesCat = selectedCat === "All" || box.dataset.category === selectedCat;
    const matchesSearch = cat.includes(query) || title.includes(query);
    box.style.display = matchesCat && matchesSearch ? "block" : "none";
  });
}

searchInput.addEventListener("input", filterBoxes);
searchIcon.addEventListener("click", filterBoxes);
searchSelect.addEventListener("change", filterBoxes);

// 6. Slide-Out Cart Drawer (Created via JS so HTML stays untouched)
const overlay = document.createElement("div");
overlay.style.cssText =
  "position: fixed; inset: 0; background: rgba(0,0,0,0.5); display: none; z-index: 999;";

const drawer = document.createElement("div");
drawer.style.cssText =
  "position: fixed; top: 0; right: -380px; width: 350px; max-width: 90vw; height: 100vh; background: white; z-index: 1000; display: flex; flex-direction: column; transition: right 0.25s ease; box-shadow: -3px 0 12px rgba(0,0,0,0.25);";

document.body.appendChild(overlay);
document.body.appendChild(drawer);

function renderCartDrawer() {
  const totalQty = cart.reduce((sum, i) => sum + i.qty, 0);
  const totalPrice = cart.reduce((sum, i) => sum + i.price * i.qty, 0);

  drawer.innerHTML = `
    <div style="background:#222f3d; color:white; padding:16px; display:flex; justify-content:space-between; align-items:center;">
      <h3 style="margin:0;">Your Cart (${totalQty})</h3>
      <button id="close-drawer" style="background:none; border:none; color:white; font-size:1.5rem; cursor:pointer;">&times;</button>
    </div>
    <div style="flex:1; overflow-y:auto; padding:15px;">
      ${
        cart.length === 0
          ? `<p style="text-align:center; color:#555; margin-top:40px;">Your Amazon Cart is empty.</p>`
          : cart
              .map(
                (item) => `
            <div style="display:flex; gap:10px; border-bottom:1px solid #eee; padding-bottom:12px; margin-bottom:12px;">
              <img src="${item.image}" style="width:65px; height:65px; object-fit:cover; border-radius:4px;">
              <div style="flex:1;">
                <p style="font-weight:700; font-size:0.9rem; margin-bottom:4px;">${item.name}</p>
                <p style="color:#b12704; font-weight:700; margin-bottom:6px;">$${(item.price * item.qty).toFixed(2)}</p>
                <div style="display:flex; align-items:center; gap:8px;">
                  <button class="qty-minus" data-id="${item.id}" style="padding:2px 8px; cursor:pointer;">-</button>
                  <span>${item.qty}</span>
                  <button class="qty-plus" data-id="${item.id}" style="padding:2px 8px; cursor:pointer;">+</button>
                  <button class="item-del" data-id="${item.id}" style="margin-left:auto; background:none; border:none; color:#007185; cursor:pointer;">Delete</button>
                </div>
              </div>
            </div>
          `
              )
              .join("")
      }
    </div>
    <div style="padding:15px; border-top:1px solid #ddd; background:#f8f8f8;">
      <div style="display:flex; justify-content:space-between; font-weight:700; margin-bottom:10px;">
        <span>Subtotal:</span>
        <span style="color:#b12704;">$${totalPrice.toFixed(2)}</span>
      </div>
      <button id="checkout-btn" style="width:100%; background:#ffd814; border:1px solid #fcd200; border-radius:8px; padding:10px; font-weight:700; cursor:pointer;">
        Proceed to Checkout
      </button>
    </div>
  `;

  drawer.querySelector("#close-drawer").onclick = closeCart;

  drawer.querySelectorAll(".qty-plus").forEach((b) => {
    b.onclick = () => {
      const item = cart.find((i) => i.id === Number(b.dataset.id));
      if (item) item.qty += 1;
      saveCart();
      updateCartCount();
      renderCartDrawer();
    };
  });

  drawer.querySelectorAll(".qty-minus").forEach((b) => {
    b.onclick = () => {
      const id = Number(b.dataset.id);
      const item = cart.find((i) => i.id === id);
      if (item) {
        item.qty -= 1;
        if (item.qty <= 0) cart = cart.filter((i) => i.id !== id);
      }
      saveCart();
      updateCartCount();
      renderCartDrawer();
    };
  });

  drawer.querySelectorAll(".item-del").forEach((b) => {
    b.onclick = () => {
      const id = Number(b.dataset.id);
      cart = cart.filter((i) => i.id !== id);
      saveCart();
      updateCartCount();
      renderCartDrawer();
    };
  });

  drawer.querySelector("#checkout-btn").onclick = () => {
    if (cart.length === 0) return alert("Your cart is empty!");
    alert(`Order placed successfully! Total: $${totalPrice.toFixed(2)}`);
    cart = [];
    saveCart();
    updateCartCount();
    renderCartDrawer();
    closeCart();
  };
}

function openCart() {
  renderCartDrawer();
  overlay.style.display = "block";
  drawer.style.right = "0";
}

function closeCart() {
  overlay.style.display = "none";
  drawer.style.right = "-380px";
}

navCart.style.cursor = "pointer";
navCart.addEventListener("click", openCart);
overlay.addEventListener("click", closeCart);

// 7. Smooth "Back to Top"
if (backToTop) {
  backToTop.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
}

// Initialize cart counter on load
updateCartCount();
