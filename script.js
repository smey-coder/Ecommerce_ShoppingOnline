// Dummy product data (make sure you load your products array)
const productContainer = document.querySelector(".product-list");
const isProductDetailPage = document.querySelector(".product-detail");
const isCartPage = document.querySelector(".cart");

if (productContainer) {
  displayProducts();
} else if (isProductDetailPage) {
  displayProductDetail();
} else if (isCartPage) {
  displayCart();
}

// ==============================
// Product Listing Page
// ==============================
function displayProducts() {
  products.forEach(product => {
    const productCard = document.createElement("div");
    productCard.classList.add("product-card");

    productCard.innerHTML = `
      <div class="img-box">
        <img src="${product.colors[0].mainImage}" alt="${product.title}">
      </div>
      <h2 class="title">${product.title}</h2>
      <span class="price">${product.price}</span>
    `;

    productContainer.appendChild(productCard);

    const imgBox = productCard.querySelector(".img-box");
    imgBox.addEventListener("click", () => {
      sessionStorage.setItem("selectedProduct", JSON.stringify(product));
      window.location.href = "product-detail.html";
    });
  });
}

// ==============================
// Product Detail Page
// ==============================
function displayProductDetail() {
  const productData = JSON.parse(sessionStorage.getItem("selectedProduct"));
  if (!productData) return;

  const titleE1 = document.querySelector(".title");
  const priceE1 = document.querySelector(".price");
  const descriptionE1 = document.querySelector(".description");
  const mainImageContainer = document.querySelector(".main-img");
  const thumbnailContainer = document.querySelector(".thumbnail-list");
  const colorContainer = document.querySelector(".color-options");
  const sizeContainer = document.querySelector(".size-options");
  const addToCartBtn = document.querySelector("#add-cart-btn");

  let selectedColor = productData.colors[0];
  let selectedSize = selectedColor.sizes[0];

  function updateProductDisplay(colorData) {
    if (!colorData.sizes.includes(selectedSize)) {
      selectedSize = colorData.sizes[0];
    }

    mainImageContainer.innerHTML = `<img src="${colorData.mainImage}" alt="${productData.title}">`;

    thumbnailContainer.innerHTML = "";
    const allThumbnails = [colorData.mainImage].concat(colorData.thumbnails.slice(0, 3));
    allThumbnails.forEach(thumb => {
      const img = document.createElement("img");
      img.src = thumb;
      img.alt = productData.title;
      thumbnailContainer.appendChild(img);
      img.addEventListener("click", () => {
        mainImageContainer.innerHTML = `<img src="${thumb}" alt="${productData.title}">`;
      });
    });

    colorContainer.innerHTML = "";
    productData.colors.forEach(color => {
      const img = document.createElement("img");
      img.src = color.mainImage;
      img.alt = color.name;
      if (color.name === colorData.name) img.classList.add("selected");
      colorContainer.appendChild(img);

      img.addEventListener("click", () => {
        selectedColor = color;
        updateProductDisplay(color);
      });
    });

    sizeContainer.innerHTML = "";
    colorData.sizes.forEach(size => {
      const btn = document.createElement("button");
      btn.textContent = size;
      if (size === selectedSize) btn.classList.add("selected");
      sizeContainer.appendChild(btn);
      btn.addEventListener("click", () => {
        document.querySelectorAll(".size-options button").forEach(el => el.classList.remove("selected"));
        btn.classList.add("selected");
        selectedSize = size;
      });
    });
  }

  titleE1.textContent = productData.title;
  priceE1.textContent = productData.price;
  descriptionE1.textContent = productData.description;

  updateProductDisplay(selectedColor);

  addToCartBtn.addEventListener("click", () => {
    addToCart(productData, selectedColor, selectedSize);
  });
}

// ==============================
// Add to Cart
// ==============================
function addToCart(product, color, size) {
  let cart = JSON.parse(localStorage.getItem("cart")) || [];
  const existingItem = cart.find(item => item.id === product.id && item.color === color.name && item.size == size);

  if (existingItem) {
    existingItem.quantity += 1;
  } else {
    cart.push({
      id: product.id,
      title: product.title,
      price: product.price,
      image: color.mainImage,
      color: color.name,
      size: size,
      quantity: 1
    });
  }
  localStorage.setItem("cart", JSON.stringify(cart));
  updateCartBadge();
}

// ==============================
// Cart Page
// ==============================
function displayCart() {
  const cart = JSON.parse(localStorage.getItem("cart")) || [];

  const cartItemsContainer = document.querySelector(".cart-items");
  const subtotalE1 = document.querySelector(".subtotal");
  const grandTotalE1 = document.querySelector(".grand-total");

  cartItemsContainer.innerHTML = "";
  if (cart.length === 0) {
    cartItemsContainer.innerHTML = "<p>Your cart is empty.</p>";
    subtotalE1.textContent = "$0";
    grandTotalE1.textContent = "$0";
    return;
  }

  let subtotal = 0;
  cart.forEach((item, index) => {
    const itemTotal = parseFloat(item.price.replace("$", "")) * item.quantity;
    subtotal += itemTotal;

    const cartItem = document.createElement("div");
    cartItem.classList.add("cart-item");

    cartItem.innerHTML = `
      <div class="product">
        <img src="${item.image}">
        <div class="item-detail">
          <p>${item.title}</p>
          <div class="size-color-box">
            <span class="size">${item.size}</span>
            <span class="color">${item.color}</span>
          </div>
        </div>
      </div>
      <span class="price">${item.price}</span>
      <div class="quantity">
        <input type="number" value="${item.quantity}" min="1" data-index="${index}">
      </div>
      <span class="total-price">$${itemTotal}</span>
      <button class="remove" data-index="${index}"><i class="ri-close-line"></i></button>
    `;

    cartItemsContainer.appendChild(cartItem);
  });

  subtotalE1.textContent = `$${subtotal.toFixed(2)}`;
  grandTotalE1.textContent = `$${subtotal.toFixed(2)}`;
  removeCartItem();
  updateCartQuantity();
}

function removeCartItem() {
  document.querySelectorAll(".remove").forEach(button => {
    button.addEventListener("click", function () {
      let cart = JSON.parse(localStorage.getItem("cart")) || [];
      const index = this.getAttribute("data-index");
      cart.splice(index, 1);
      localStorage.setItem("cart", JSON.stringify(cart));
      displayCart();
      updateCartBadge();
    });
  });
}

function updateCartQuantity() {
  document.querySelectorAll(".quantity input").forEach(input => {
    input.addEventListener("change", function () {
      let cart = JSON.parse(localStorage.getItem("cart")) || [];
      const index = this.getAttribute("data-index");
      cart[index].quantity = parseInt(this.value);
      localStorage.setItem("cart", JSON.stringify(cart));
      displayCart();
      updateCartBadge();
    });
  });
}

// ==============================
// Cart Badge
// ==============================
function updateCartBadge() {
  const cart = JSON.parse(localStorage.getItem("cart")) || [];
  const cartCount = cart.reduce((total, item) => total + item.quantity, 0);
  const badge = document.querySelector(".cart-item-count");

  if (badge) {
    if (cartCount > 0) {
      badge.textContent = cartCount;
      badge.style.display = "inline-block";
    } else {
      badge.style.display = "none";
    }
  }
}

updateCartBadge();


// Format number as currency
function formatCurrency(num) {
  return "$" + num.toFixed(2);
}

// Calculate cart totals
function calculateCart() {
  const cartItems = document.querySelectorAll(".cart-item");
  let subtotal = 0;

  cartItems.forEach(item => {
    const price = parseFloat(item.querySelector(".price").textContent.replace("$", "")) || 0;
    const qtyInput = item.querySelector(".quantity input");
    const qty = parseInt(qtyInput.value, 10) || 1;
    const rowTotal = price * qty;

    item.querySelector(".total-price").textContent = formatCurrency(rowTotal);
    subtotal += rowTotal;
  });

  document.querySelector(".subtotal").textContent = formatCurrency(subtotal);
  document.querySelector(".grand-total").textContent = formatCurrency(subtotal); // delivery free
  return subtotal;
}

// Attach events for quantity & remove buttons
function attachCartEvents() {
  const cartItems = document.querySelectorAll(".cart-item");

  cartItems.forEach(item => {
    const qtyInput = item.querySelector(".quantity input");
    qtyInput.addEventListener("input", () => {
      if (qtyInput.value < 1) qtyInput.value = 1;
      calculateCart();
    });

    const removeBtn = item.querySelector(".remove");
    removeBtn.addEventListener("click", () => {
      item.remove();
      calculateCart();
    });
  });
}

// Generate invoice HTML
function generateInvoice() {
  const items = document.querySelectorAll(".cart-item");
  if (items.length === 0) return alert("Your cart is empty!");

  const subtotal = calculateCart();
  const taxRate = 0.1;
  const tax = subtotal * taxRate;
  const delivery = 0; // free delivery
  const grandTotal = subtotal + tax + delivery;

  const invoiceNumber = "INV-" + Math.floor(Math.random() * 1000000);
  const date = new Date().toLocaleString();

  let rowsHtml = "";
  items.forEach(item => {
    const name = item.querySelector(".item-detail p").textContent;
    const price = item.querySelector(".price").textContent;
    const qty = item.querySelector(".quantity input").value;
    const total = item.querySelector(".total-price").textContent;
    rowsHtml += `<tr>
      <td>${name}</td>
      <td>${price}</td>
      <td>${qty}</td>
      <td>${total}</td>
    </tr>`;
  });

  const invoiceHtml = `
    <html>
    <head>
      <title>Invoice</title>
      <style>
        body { font-family: Arial; padding: 20px; }
        h2 { text-align: center; }
        table { width: 100%; border-collapse: collapse; margin-top: 20px; }
        table, th, td { border: 1px solid #000; }
        th, td { padding: 8px; text-align: center; }
        .totals { margin-top: 20px; float: right; }
      </style>
    </head>
    <body>
      <h2>Invoice</h2>
      <p><b>Invoice No:</b> ${invoiceNumber}</p>
      <p><b>Date:</b> ${date}</p>
      <table>
        <thead>
          <tr>
            <th>Product</th>
            <th>Price</th>
            <th>Quantity</th>
            <th>Total</th>
          </tr>
        </thead>
        <tbody>
          ${rowsHtml}
        </tbody>
      </table>
      <div class="totals">
        <p>Subtotal: ${formatCurrency(subtotal)}</p>
        <p>Tax (10%): ${formatCurrency(tax)}</p>
        <p>Delivery: ${formatCurrency(delivery)}</p>
        <p><b>Grand Total: ${formatCurrency(grandTotal)}</b></p>
      </div>
    </body>
    </html>
  `;

  const invoiceWindow = window.open('', '_blank');
  invoiceWindow.document.write(invoiceHtml);
  invoiceWindow.document.close();
  invoiceWindow.focus();
  invoiceWindow.print();
}

// Checkout button
function CheckOut() {
  const btn = document.querySelector(".btn");
  btn.addEventListener("click", () => {
    const items = document.querySelectorAll(".cart-item");
    if (items.length === 0) return alert("Your cart is empty!");

    alert("✅ Order placed successfully! Generating invoice...");
    generateInvoice();
  });
}

// Initialize
document.addEventListener("DOMContentLoaded", () => {
  calculateCart();
  attachCartEvents();
  CheckOut();
});
