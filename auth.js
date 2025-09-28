// Authentication JavaScript for Paws & Play
class AuthManager {
  constructor() {
    this.currentUser = null;
    this.init();
  }

  init() {
    this.checkSession();
    this.bindEvents();
  }

  bindEvents() {
    // Login form
    const loginForm = document.getElementById("loginForm");
    if (loginForm) {
      loginForm.addEventListener("submit", (e) => this.handleLogin(e));
    }

    // Register form
    const registerForm = document.getElementById("registerForm");
    if (registerForm) {
      registerForm.addEventListener("submit", (e) => this.handleRegister(e));
    }

    // Login button
    const loginBtn = document.getElementById("loginBtn");
    if (loginBtn) {
      loginBtn.addEventListener("click", () => this.showLoginSlider());
    }

    // Close slider
    const closeSlider = document.getElementById("closeSlider");
    if (closeSlider) {
      closeSlider.addEventListener("click", () => this.hideLoginSlider());
    }

    // Show login from register page
    const showLogin = document.getElementById("showLogin");
    if (showLogin) {
      showLogin.addEventListener("click", (e) => {
        e.preventDefault();
        this.showLoginSlider();
      });
    }

    // Overlay click to close
    const sliderOverlay = document.getElementById("sliderOverlay");
    if (sliderOverlay) {
      sliderOverlay.addEventListener("click", (e) => {
        if (e.target === sliderOverlay) {
          this.hideLoginSlider();
        }
      });
    }

    // Password confirmation validation
    const confirmPassword = document.getElementById("confirmPassword");
    const password = document.getElementById("password");
    if (confirmPassword && password) {
      confirmPassword.addEventListener("input", () => {
        if (confirmPassword.value !== password.value) {
          confirmPassword.setCustomValidity("Passwords do not match");
        } else {
          confirmPassword.setCustomValidity("");
        }
      });
    }
  }

  async checkSession() {
    try {
      const response = await fetch("api/check_session.php");
      const data = await response.json();

      if (data.success) {
        this.currentUser = data.user;
        this.updateUI();
      }
    } catch (error) {
      console.log("No active session");
    }
  }

  async handleLogin(e) {
    e.preventDefault();

    const formData = new FormData(e.target);
    const loginData = {
      email: formData.get("email"),
      password: formData.get("password"),
    };

    const loginBtn = e.target.querySelector('button[type="submit"]');
    const originalText = loginBtn.innerHTML;
    loginBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Logging in...';
    loginBtn.disabled = true;

    try {
      const response = await fetch("api/login.php", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(loginData),
      });

      const data = await response.json();

      if (data.success) {
        this.currentUser = data.user;
        this.showMessage("Login successful! Welcome back!", "success");
        this.hideLoginSlider();
        this.updateUI();

        // Redirect to home if on register page
        if (window.location.pathname.includes("register.html")) {
          setTimeout(() => {
            window.location.href = "index.html";
          }, 1500);
        }
      } else {
        this.showMessage(data.message, "error");
      }
    } catch (error) {
      this.showMessage("Login failed. Please try again.", "error");
    } finally {
      loginBtn.innerHTML = originalText;
      loginBtn.disabled = false;
    }
  }

  async handleRegister(e) {
    e.preventDefault();

    const formData = new FormData(e.target);
    const registerData = {
      username: formData.get("username"),
      email: formData.get("email"),
      password: formData.get("password"),
      confirm_password: formData.get("confirm_password"),
      first_name: formData.get("first_name"),
      last_name: formData.get("last_name"),
      phone: formData.get("phone"),
    };

    // Client-side validation
    if (registerData.password !== registerData.confirm_password) {
      this.showMessage("Passwords do not match", "error");
      return;
    }

    if (!document.getElementById("agreeTerms").checked) {
      this.showMessage("Please agree to the Terms of Service", "error");
      return;
    }

    const registerBtn = e.target.querySelector('button[type="submit"]');
    const originalText = registerBtn.innerHTML;
    registerBtn.innerHTML =
      '<i class="fas fa-spinner fa-spin"></i> Creating Account...';
    registerBtn.disabled = true;

    try {
      const response = await fetch("api/register.php", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(registerData),
      });

      const data = await response.json();

      if (data.success) {
        this.currentUser = data.user;
        this.showMessage(
          "Registration successful! Welcome to Paws & Play!",
          "success"
        );

        setTimeout(() => {
          window.location.href = "index.html";
        }, 2000);
      } else {
        this.showMessage(data.message, "error");
      }
    } catch (error) {
      this.showMessage("Registration failed. Please try again.", "error");
    } finally {
      registerBtn.innerHTML = originalText;
      registerBtn.disabled = false;
    }
  }

  async logout() {
    try {
      const response = await fetch("api/logout.php", {
        method: "POST",
      });

      const data = await response.json();

      if (data.success) {
        this.currentUser = null;
        this.updateUI();
        this.showMessage("Logged out successfully", "success");
      }
    } catch (error) {
      console.error("Logout error:", error);
    }
  }

  updateUI() {
    const loginBtn = document.getElementById("loginBtn");

    if (this.currentUser && loginBtn) {
      loginBtn.innerHTML = `<i class="fas fa-user"></i> ${this.currentUser.first_name}`;
      loginBtn.onclick = () => this.showUserMenu();
    } else if (loginBtn) {
      loginBtn.innerHTML = '<i class="fas fa-user"></i> Login';
      loginBtn.onclick = () => this.showLoginSlider();
    }

    // Update cart count if user is logged in
    this.updateCartCount();
  }

  showUserMenu() {
    // Create user dropdown menu
    const existingMenu = document.getElementById("userMenu");
    if (existingMenu) {
      existingMenu.remove();
      return;
    }

    const menu = document.createElement("div");
    menu.id = "userMenu";
    menu.className = "user-menu";
    menu.innerHTML = `
            <div class="user-menu-header">
                <strong>${this.currentUser.first_name} ${this.currentUser.last_name}</strong>
                <small>${this.currentUser.email}</small>
            </div>
            <div class="user-menu-items">
                <a href="#" onclick="authManager.viewProfile()"><i class="fas fa-user"></i> Profile</a>
                <a href="#" onclick="authManager.viewOrders()"><i class="fas fa-shopping-bag"></i> Orders</a>
                <a href="cart.html"><i class="fas fa-shopping-cart"></i> Cart</a>
                <hr>
                <a href="#" onclick="authManager.logout()"><i class="fas fa-sign-out-alt"></i> Logout</a>
            </div>
        `;

    const loginBtn = document.getElementById("loginBtn");
    loginBtn.parentNode.appendChild(menu);

    // Close menu when clicking outside
    setTimeout(() => {
      document.addEventListener("click", function closeMenu(e) {
        if (!menu.contains(e.target) && e.target !== loginBtn) {
          menu.remove();
          document.removeEventListener("click", closeMenu);
        }
      });
    }, 100);
  }

  showLoginSlider() {
    const slider = document.getElementById("sliderOverlay");
    if (slider) {
      slider.style.display = "flex";
      document.body.style.overflow = "hidden";
    }
  }

  hideLoginSlider() {
    const slider = document.getElementById("sliderOverlay");
    if (slider) {
      slider.style.display = "none";
      document.body.style.overflow = "auto";
    }
  }

  showMessage(message, type = "info") {
    const messageEl = document.getElementById("authMessage");
    if (messageEl) {
      messageEl.className = `auth-message ${type}`;
      messageEl.textContent = message;
      messageEl.style.display = "block";

      setTimeout(() => {
        messageEl.style.display = "none";
      }, 5000);
    } else {
      // Fallback to alert if no message element
      alert(message);
    }
  }

  updateCartCount() {
    // This would typically fetch cart items from the server
    // For now, we'll just update the display
    const cartCount = document.querySelector(".cart-count");
    if (cartCount && this.currentUser) {
      // You can implement cart functionality here
    }
  }

  viewProfile() {
    alert("Profile page coming soon!");
    document.getElementById("userMenu").remove();
  }

  viewOrders() {
    alert("Orders page coming soon!");
    document.getElementById("userMenu").remove();
  }
}

// Initialize auth manager when DOM is loaded
document.addEventListener("DOMContentLoaded", () => {
  window.authManager = new AuthManager();
});

// Export for use in other scripts
if (typeof module !== "undefined" && module.exports) {
  module.exports = AuthManager;
}
