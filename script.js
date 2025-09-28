// Paws & Play - Enhanced Cart System with Universal Add to Cart
// All prices and transactions in Indian Rupees (₹)

// Indian Rupee Currency Utilities
const CurrencyUtils = {
  // Format amount in Indian Rupees
  format: function (amount) {
    if (typeof amount !== "number" || isNaN(amount)) {
      return "₹0";
    }

    // Use Indian number formatting with proper comma placement
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  },

  // Parse INR amount from text (removes ₹ and commas)
  parse: function (priceText) {
    if (!priceText) return 0;

    // Convert to string and handle different price formats
    let cleanPrice = priceText.toString();

    // Remove ₹ symbol and extra spaces
    cleanPrice = cleanPrice.replace(/₹/g, "").trim();

    // Handle cases like "₹1,999 ₹2,499" (take first price)
    if (cleanPrice.includes(" ")) {
      cleanPrice = cleanPrice.split(" ")[0];
    }

    // Remove commas and any remaining non-numeric characters except decimal point
    cleanPrice = cleanPrice.replace(/,/g, "").replace(/[^\d.]/g, "");

    const amount = parseFloat(cleanPrice) || 0;
    return Math.round(amount); // Round to nearest rupee
  },

  // Calculate GST (18% for India)
  calculateGST: function (amount) {
    return Math.round(amount * 0.18);
  },

  // Calculate total with GST
  calculateTotal: function (subtotal, shipping = 0) {
    const gst = this.calculateGST(subtotal);
    return subtotal + shipping + gst;
  },

  // Check if eligible for free shipping (above ₹1000)
  isFreeShippingEligible: function (amount) {
    return amount >= 1000;
  },

  // Get shipping cost
  getShippingCost: function (amount) {
    return this.isFreeShippingEligible(amount) ? 0 : 99;
  },
};

// Shopping Cart Management (All in INR)
const CartManager = {
  CART_KEY: "paws_cart_inr_v1",

  // Load cart from localStorage with validation
  loadCart: function () {
    try {
      const cartData = JSON.parse(localStorage.getItem(this.CART_KEY) || "[]");

      // Validate and fix cart data
      const validatedCart = cartData.map((item) => ({
        id:
          item.id ||
          Date.now().toString() + Math.random().toString(36).substr(2, 9),
        title: item.title || "Pet Product",
        description: item.description || "",
        price: Number(item.price) || 0,
        quantity: Math.max(1, Number(item.quantity) || 1),
        image: item.image || "",
        addedAt: item.addedAt || new Date().toISOString(),
      }));

      // Save validated data back if there were changes
      if (JSON.stringify(cartData) !== JSON.stringify(validatedCart)) {
        this.saveCart(validatedCart);
      }

      return validatedCart;
    } catch (e) {
      console.error("Error loading cart:", e);
      return [];
    }
  },

  // Save cart to localStorage
  saveCart: function (items) {
    try {
      localStorage.setItem(this.CART_KEY, JSON.stringify(items));
      this.updateCartBadge();
    } catch (e) {
      console.error("Error saving cart:", e);
    }
  },

  // Add item to cart
  addItem: function (product) {
    const items = this.loadCart();
    const existingItem = items.find(
      (item) => item.title === product.title && item.price === product.price
    );

    if (existingItem) {
      existingItem.quantity += 1;
    } else {
      // Generate unique ID using timestamp and random number
      const uniqueId =
        Date.now().toString() + Math.random().toString(36).substr(2, 9);

      items.push({
        id: uniqueId,
        title: product.title,
        description: product.description || "",
        price: Number(product.price) || 0, // Ensure it's a number
        quantity: 1,
        image: product.image || "",
        addedAt: new Date().toISOString(),
      });
    }

    this.saveCart(items);
    return true;
  },

  // Remove item from cart
  removeItem: function (itemId) {
    const items = this.loadCart();
    const filteredItems = items.filter(
      (item) => item.id.toString() !== itemId.toString()
    );
    this.saveCart(filteredItems);
    console.log(
      `Removed item ${itemId}, remaining items:`,
      filteredItems.length
    );
  },

  // Update item quantity
  updateQuantity: function (itemId, newQuantity) {
    const items = this.loadCart();
    const item = items.find((item) => item.id.toString() === itemId.toString());

    if (item) {
      if (newQuantity <= 0) {
        this.removeItem(itemId);
      } else {
        item.quantity = newQuantity;
        this.saveCart(items);
      }
    }
  },

  // Get cart total count
  getTotalCount: function () {
    const items = this.loadCart();
    return items.reduce((total, item) => total + item.quantity, 0);
  },

  // Get cart subtotal in INR
  getSubtotal: function () {
    const items = this.loadCart();
    return items.reduce((total, item) => total + item.price * item.quantity, 0);
  },

  // Get cart summary with all costs in INR
  getCartSummary: function () {
    const subtotal = this.getSubtotal();
    const shipping = CurrencyUtils.getShippingCost(subtotal);
    const gst = CurrencyUtils.calculateGST(subtotal);
    const total = subtotal + shipping + gst;

    return {
      subtotal: subtotal,
      shipping: shipping,
      gst: gst,
      total: total,
      itemCount: this.getTotalCount(),
      freeShipping: CurrencyUtils.isFreeShippingEligible(subtotal),
    };
  },

  // Update cart badge in UI
  updateCartBadge: function () {
    const badges = document.querySelectorAll(".cart-count");
    const count = this.getTotalCount();

    badges.forEach((badge) => {
      if (badge) {
        badge.textContent = count;

        // Add visual feedback
        badge.classList.remove("updated");
        setTimeout(() => {
          badge.classList.add("updated");
        }, 10);

        // Remove animation class after animation completes
        setTimeout(() => {
          badge.classList.remove("updated");
        }, 600);
      }
    });

    // Update page title with cart count
    if (count > 0) {
      document.title = `(${count}) Paws & Play - Pet Store`;
    } else {
      document.title = "Paws & Play - Pet Store";
    }
  },

  // Clear entire cart
  clearCart: function () {
    localStorage.removeItem(this.CART_KEY);
    this.updateCartBadge();
  },

  // Migrate old cart data to new format
  migrateOldCart: function () {
    const oldCartKeys = ["paws_cart_v1", "paws_cart"];
    let migrated = false;

    oldCartKeys.forEach((oldKey) => {
      try {
        const oldCart = localStorage.getItem(oldKey);
        if (oldCart) {
          const oldItems = JSON.parse(oldCart);
          const currentItems = this.loadCart();

          // Convert old format to new format
          oldItems.forEach((oldItem, index) => {
            const newItem = {
              id:
                Date.now().toString() +
                index.toString() +
                Math.random().toString(36).substr(2, 5),
              title: oldItem.title || "Pet Product",
              description: oldItem.description || "",
              price: Number(oldItem.price) || 0,
              quantity: Number(oldItem.qty || oldItem.quantity) || 1,
              image: oldItem.image || "",
              addedAt: new Date().toISOString(),
            };

            // Check if item already exists
            const exists = currentItems.find(
              (item) =>
                item.title === newItem.title && item.price === newItem.price
            );

            if (!exists) {
              currentItems.push(newItem);
              migrated = true;
            }
          });

          if (migrated) {
            this.saveCart(currentItems);
            localStorage.removeItem(oldKey); // Remove old cart
            console.log(`Migrated cart from ${oldKey}`);
          }
        }
      } catch (e) {
        console.error(`Error migrating cart from ${oldKey}:`, e);
      }
    });

    return migrated;
  },

  // Debug function to check cart status
  debugCart: function () {
    console.log("=== CART DEBUG INFO ===");
    console.log("Cart Key:", this.CART_KEY);
    console.log("Raw Cart Data:", localStorage.getItem(this.CART_KEY));
    console.log("Parsed Cart:", this.loadCart());
    console.log("Total Count:", this.getTotalCount());
    console.log("Subtotal:", this.getSubtotal());
    console.log("Cart Summary:", this.getCartSummary());
    console.log("=====================");
  },
};

// Product Management
const ProductManager = {
  // Extract product data from DOM element
  extractProductData: function (productCard) {
    if (!productCard) return null;

    const titleElement = productCard.querySelector("h3");
    const priceElement = productCard.querySelector(".product-price");
    const descriptionElement = productCard.querySelector("p");
    const imageElement = productCard.querySelector("img");

    const title = titleElement
      ? titleElement.textContent.trim()
      : "Pet Product";
    const description = descriptionElement
      ? descriptionElement.textContent.trim()
      : "";

    // Parse price - should already be in INR
    let price = 0;
    if (priceElement) {
      const priceText = priceElement.textContent;
      price = CurrencyUtils.parse(priceText);
    }

    // Get image
    let image = "";
    if (imageElement) {
      image = imageElement.src;
    } else {
      // Fallback for emoji-based products
      const emojiElement = productCard.querySelector(".pet-emoji");
      if (emojiElement) {
        const emoji = emojiElement.textContent.trim();
        image = `https://dummyimage.com/200x200/f0f0f0/333?text=${encodeURIComponent(
          emoji
        )}`;
      }
    }

    return {
      title: title,
      description: description,
      price: price,
      image: image,
    };
  },
};

// Notification System
const NotificationManager = {
  show: function (message, type = "info", duration = 3000) {
    // Remove existing notification
    const existing = document.querySelector(".notification");
    if (existing) {
      existing.remove();
    }

    // Create notification element
    const notification = document.createElement("div");
    notification.className = `notification notification-${type}`;

    // Set colors based on type
    const colors = {
      success: "#27ae60",
      error: "#e74c3c",
      warning: "#f39c12",
      info: "#3498db",
    };

    notification.innerHTML = `
      <div class="notification-content">
        <span class="notification-message">${message}</span>
        <button class="notification-close">&times;</button>
      </div>
    `;

    // Style the notification
    notification.style.cssText = `
      position: fixed;
      top: 100px;
      right: 20px;
      background: ${colors[type] || colors.info};
      color: white;
      padding: 15px 20px;
      border-radius: 10px;
      box-shadow: 0 4px 20px rgba(0,0,0,0.2);
      z-index: 3000;
      animation: slideInRight 0.3s ease;
      max-width: 350px;
      font-family: 'Comic Neue', sans-serif;
    `;

    document.body.appendChild(notification);

    // Close button functionality
    const closeBtn = notification.querySelector(".notification-close");
    closeBtn.addEventListener("click", () => {
      this.hide(notification);
    });

    // Auto-hide after duration
    setTimeout(() => {
      if (notification.parentNode) {
        this.hide(notification);
      }
    }, duration);
  },

  hide: function (notification) {
    notification.style.animation = "slideOutRight 0.3s ease";
    setTimeout(() => {
      if (notification.parentNode) {
        notification.remove();
      }
    }, 300);
  },
};

// Authentication Manager
const AuthManager = {
  currentUser: null,

  // Check if user is logged in
  isLoggedIn: function () {
    return this.currentUser !== null;
  },

  // Check session on page load
  checkSession: async function () {
    try {
      const response = await fetch("api/check_session.php");
      const data = await response.json();

      if (data.success) {
        this.currentUser = data.user;
        this.updateUI();
        return true;
      }
    } catch (error) {
      console.log("No active session");
    }
    return false;
  },

  // Update UI based on auth state
  updateUI: function () {
    const loginBtn = document.getElementById("loginBtn");

    if (this.currentUser && loginBtn) {
      loginBtn.innerHTML = `<i class="fas fa-user"></i> ${this.currentUser.first_name}`;
      loginBtn.dataset.authed = "true";
    } else if (loginBtn) {
      loginBtn.innerHTML = '<i class="fas fa-user"></i> Login';
      loginBtn.dataset.authed = "false";
    }
  },
};

// Enhanced Add to Cart Functionality with Cart Redirection
function initializeAddToCartButtons() {
  const addToCartButtons = document.querySelectorAll(".btn-add-cart");

  addToCartButtons.forEach((button) => {
    button.addEventListener("click", function (e) {
      e.preventDefault();

      const productCard = this.closest(".product-card");
      const productData = ProductManager.extractProductData(productCard);

      if (!productData) {
        NotificationManager.show(
          "Error: Could not add product to cart",
          "error"
        );
        return;
      }

      // Add to cart
      const success = CartManager.addItem(productData);

      if (success) {
        // Visual feedback
        this.style.background =
          "linear-gradient(135deg, #27ae60 0%, #2ecc71 100%)";
        this.innerHTML = '<i class="fas fa-check"></i> Added!';

        const summary = CartManager.getCartSummary();

        // Show success notification
        NotificationManager.show(
          `${productData.title} added to cart! Total: ${CurrencyUtils.format(
            summary.total
          )} (${summary.itemCount} items)`,
          "success",
          4000
        );

        // Create "Go to Cart" button notification
        setTimeout(() => {
          const goToCartNotification = document.createElement("div");
          goToCartNotification.className = "cart-redirect-notification";
          goToCartNotification.innerHTML = `
            <div class="cart-notification-content">
              <div class="cart-notification-text">
                <i class="fas fa-shopping-cart"></i>
                <span>Item added successfully!</span>
              </div>
              <div class="cart-notification-actions">
                <button class="btn btn-sm btn-secondary" onclick="continueShoppingAction()">
                  Continue Shopping
                </button>
                <button class="btn btn-sm btn-primary" onclick="goToCartAction()">
                  <i class="fas fa-shopping-cart"></i> View Cart
                </button>
              </div>
            </div>
          `;

          goToCartNotification.style.cssText = `
            position: fixed;
            top: 120px;
            right: 20px;
            background: white;
            border: 2px solid #27ae60;
            border-radius: 15px;
            padding: 20px;
            box-shadow: 0 10px 30px rgba(0,0,0,0.2);
            z-index: 3001;
            animation: slideInRight 0.3s ease;
            max-width: 350px;
            font-family: 'Comic Neue', sans-serif;
          `;

          document.body.appendChild(goToCartNotification);

          // Auto-remove after 6 seconds
          setTimeout(() => {
            if (goToCartNotification.parentNode) {
              goToCartNotification.style.animation = "slideOutRight 0.3s ease";
              setTimeout(() => goToCartNotification.remove(), 300);
            }
          }, 6000);
        }, 1000);

        // Reset button after delay
        setTimeout(() => {
          this.style.background = "";
          this.innerHTML = "Add to Cart";
        }, 3000);
      } else {
        NotificationManager.show("Failed to add item to cart", "error");
      }
    });
  });
}

// Global functions for cart notification actions
function goToCartAction() {
  // Remove notification
  const notification = document.querySelector(".cart-redirect-notification");
  if (notification) notification.remove();

  // Redirect to cart page
  window.location.href = "cart.html";
}

function continueShoppingAction() {
  // Remove notification
  const notification = document.querySelector(".cart-redirect-notification");
  if (notification) notification.remove();

  // Show continue shopping message
  if (window.NotificationManager) {
    NotificationManager.show("Happy shopping! 🛍️", "success", 2000);
  }
}

// Login Slider Functionality
function initializeLoginSlider() {
  const loginBtn = document.getElementById("loginBtn");
  const sliderOverlay = document.getElementById("sliderOverlay");
  const closeSlider = document.getElementById("closeSlider");
  const loginForm = document.getElementById("loginForm");

  if (!loginBtn) return;

  loginBtn.addEventListener("click", function () {
    if (AuthManager.isLoggedIn()) {
      // Show user menu or logout
      if (confirm("Do you want to logout?")) {
        AuthManager.logout();
      }
    } else if (sliderOverlay) {
      sliderOverlay.style.display = "flex";
      document.body.style.overflow = "hidden";
    }
  });

  if (closeSlider && sliderOverlay) {
    closeSlider.addEventListener("click", function () {
      sliderOverlay.style.display = "none";
      document.body.style.overflow = "auto";
    });

    sliderOverlay.addEventListener("click", function (e) {
      if (e.target === sliderOverlay) {
        sliderOverlay.style.display = "none";
        document.body.style.overflow = "auto";
      }
    });
  }
}

// Search Functionality
function initializeSearch() {
  const searchInput = document.querySelector(".search-input");
  const searchBtn = document.querySelector(".search-btn");

  if (searchInput && searchBtn) {
    searchBtn.addEventListener("click", function () {
      performSearch(searchInput.value);
    });

    searchInput.addEventListener("keypress", function (e) {
      if (e.key === "Enter") {
        performSearch(this.value);
      }
    });
  }
}

function performSearch(query) {
  if (query.trim()) {
    NotificationManager.show(`Searching for: "${query}"`, "info");
    filterProducts(query);
  }
}

function filterProducts(query) {
  const productCards = document.querySelectorAll(".product-card");
  const searchTerm = query.toLowerCase();
  let visibleCount = 0;

  productCards.forEach((card) => {
    const title = card.querySelector("h3")?.textContent?.toLowerCase() || "";
    const description =
      card.querySelector("p")?.textContent?.toLowerCase() || "";

    if (title.includes(searchTerm) || description.includes(searchTerm)) {
      card.style.display = "block";
      card.style.animation = "slideInUp 0.5s ease";
      visibleCount++;
    } else {
      card.style.display = "none";
    }
  });

  if (visibleCount === 0) {
    NotificationManager.show(
      "No products found matching your search",
      "warning"
    );
  }
}

// Mobile Menu
function initializeMobileMenu() {
  const menuBtn = document.getElementById("menuBtn");
  const navMenu = document.querySelector(".nav-menu");

  if (menuBtn && navMenu) {
    menuBtn.addEventListener("click", function () {
      navMenu.classList.toggle("active");
      this.classList.toggle("active");
    });
  }
}

// Main Initialization
document.addEventListener("DOMContentLoaded", function () {
  console.log("🐾 Paws & Play - Universal Cart System Loaded");

  // Initialize all systems
  initializeApp();
});

async function initializeApp() {
  // Check authentication
  await AuthManager.checkSession();

  // Migrate old cart data if exists
  const migrated = CartManager.migrateOldCart();
  if (migrated) {
    NotificationManager.show("Cart data updated to new format", "info", 2000);
  }

  // Initialize cart
  CartManager.updateCartBadge();

  // Initialize UI components
  initializeLoginSlider();
  initializeAddToCartButtons(); // This will handle ALL "Add to Cart" buttons
  initializeSearch();
  initializeMobileMenu();

  console.log("✅ All systems initialized with INR currency");
  console.log("🛒 Universal Add to Cart system active on all pages");

  // Debug cart if in development
  if (
    window.location.hostname === "localhost" ||
    window.location.hostname === "127.0.0.1"
  ) {
    console.log(
      "🛒 Cart Debug Info Available - Run CartManager.debugCart() in console"
    );
  }
}

// Add required CSS animations
const style = document.createElement("style");
style.textContent = `
  @keyframes slideInUp {
    from {
      opacity: 0;
      transform: translateY(30px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }
  
  @keyframes slideInRight {
    from {
      opacity: 0;
      transform: translateX(100%);
    }
    to {
      opacity: 1;
      transform: translateX(0);
    }
  }
  
  @keyframes slideOutRight {
    from {
      opacity: 1;
      transform: translateX(0);
    }
    to {
      opacity: 0;
      transform: translateX(100%);
    }
  }
  
  @keyframes bounce {
    0%, 20%, 50%, 80%, 100% {
      transform: translateY(0);
    }
    40% {
      transform: translateY(-10px);
    }
    60% {
      transform: translateY(-5px);
    }
  }
  
  .cart-notification-content {
    display: flex;
    flex-direction: column;
    gap: 15px;
  }
  
  .cart-notification-text {
    display: flex;
    align-items: center;
    gap: 10px;
    font-weight: 600;
    color: #27ae60;
  }
  
  .cart-notification-actions {
    display: flex;
    gap: 10px;
    justify-content: flex-end;
  }
  
  .btn-sm {
    padding: 8px 15px;
    font-size: 13px;
    border-radius: 20px;
    border: none;
    cursor: pointer;
    font-weight: 600;
    transition: all 0.3s ease;
  }
  
  .btn-sm.btn-primary {
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: white;
  }
  
  .btn-sm.btn-secondary {
    background: #f8f9fa;
    color: #666;
    border: 1px solid #ddd;
  }
  
  .btn-sm:hover {
    transform: translateY(-2px);
    box-shadow: 0 5px 15px rgba(0,0,0,0.2);
  }
  
  .cart-count.updated {
    animation: pulse 0.6s ease;
  }
  
  @keyframes pulse {
    0% { transform: scale(1); }
    50% { transform: scale(1.2); }
    100% { transform: scale(1); }
  }
`;

document.head.appendChild(style);

// Export for global access
window.CurrencyUtils = CurrencyUtils;
window.CartManager = CartManager;
window.AuthManager = AuthManager;
window.NotificationManager = NotificationManager;
window.ProductManager = ProductManager;

console.log("🇮🇳 Paws & Play JavaScript loaded - Universal Cart System Active!");
