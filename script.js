"use strict";

// ============================================================
// CampusKart — script.js
// No frameworks, no libraries. Plain, readable JavaScript.
// ============================================================

// ---------- Sidebar ----------
(function initSidebar() {
  const toggle = document.getElementById("sidebar-toggle");
  const sidebar = document.getElementById("sidebar");
  const overlay = document.getElementById("sidebar-overlay");
  const close = document.getElementById("sidebar-close");

  if (!toggle || !sidebar) return;

  function open() {
    sidebar.classList.add("open");
    overlay?.classList.add("show");
  }
  function shut() {
    sidebar.classList.remove("open");
    overlay?.classList.remove("show");
  }

  toggle.addEventListener("click", open);
  close?.addEventListener("click", shut);
  overlay?.addEventListener("click", shut);
})();


// ---------- Marketplace: filtering & search ----------
(function initMarketplace() {
  const categoryList = document.getElementById("category-list");
  const searchInput = document.getElementById("search-input");
  const resultsCount = document.getElementById("results-count");
  const emptyState = document.getElementById("empty-state");
  const clearBtn = document.getElementById("clear-filters");
  const grid = document.getElementById("product-grid");

  if (!grid) return;

  const cards = Array.from(grid.querySelectorAll(".product-card"));
  let selectedCategory = "All";

  function filter() {
    const query = searchInput ? searchInput.value.trim().toLowerCase() : "";
    let visible = 0;

    cards.forEach(function (card) {
      const catOk = selectedCategory === "All" || card.dataset.category === selectedCategory;
      const searchOk = card.textContent.toLowerCase().includes(query);
      const show = catOk && searchOk;
      card.hidden = !show;
      if (show) visible++;
    });

    if (resultsCount) resultsCount.textContent = "Showing " + visible + " item" + (visible === 1 ? "" : "s");
    if (emptyState) emptyState.hidden = visible > 0;
    if (clearBtn) clearBtn.hidden = selectedCategory === "All" && query === "";
  }

  if (categoryList) {
    categoryList.addEventListener("click", function (e) {
      const btn = e.target.closest(".chip");
      if (!btn) return;
      selectedCategory = btn.dataset.category || "All";
      categoryList.querySelectorAll(".chip").forEach(function (c) {
        c.classList.toggle("selected", c === btn);
      });
      filter();
    });
  }

  searchInput?.addEventListener("input", filter);

  if (clearBtn) {
    clearBtn.addEventListener("click", function () {
      selectedCategory = "All";
      if (searchInput) searchInput.value = "";
      categoryList?.querySelectorAll(".chip").forEach(function (c, i) {
        c.classList.toggle("selected", i === 0);
      });
      filter();
    });
  }

  filter();
})();


// ---------- Product detail modal ----------
(function initProductModal() {
  const modal = document.getElementById("product-modal");
  const closeBtn = document.getElementById("modal-close");
  const grid = document.getElementById("product-grid");

  if (!modal || !grid) return;

  function openModal(card) {
    document.getElementById("modal-img").src = card.querySelector(".card-img img")?.src || "";
    document.getElementById("modal-img").alt = card.querySelector("h3")?.textContent || "";
    document.getElementById("modal-title").textContent = card.querySelector("h3")?.textContent || "";
    document.getElementById("modal-price").textContent = card.querySelector(".card-price")?.textContent || "";
    document.getElementById("modal-desc").textContent = card.dataset.description || "";
    document.getElementById("modal-reason-text").textContent = card.dataset.reason || "";
    document.getElementById("modal-category").textContent = card.dataset.category || "";
    document.getElementById("modal-condition").textContent = card.dataset.condition || "";
    document.getElementById("modal-location").textContent = card.dataset.location || "";
    document.getElementById("modal-seller-name").textContent = card.dataset.seller || "";

    // Contact seller link — goes to seller.html with query params
    var contactBtn = document.getElementById("modal-contact-btn");
    if (contactBtn) {
      var params = new URLSearchParams();
      params.set("name", card.dataset.seller || "");
      params.set("email", card.dataset.sellerEmail || "");
      params.set("phone", card.dataset.sellerPhone || "");
      params.set("college", card.dataset.sellerCollege || "");
      params.set("item", card.querySelector("h3")?.textContent || "");
      params.set("price", card.querySelector(".card-price")?.textContent || "");
      params.set("desc", card.dataset.description || "");
      params.set("condition", card.dataset.condition || "");
      params.set("location", card.dataset.location || "");
      params.set("img", card.querySelector(".card-img img")?.getAttribute("src") || "");
      contactBtn.href = "seller.html?" + params.toString();
    }

    modal.hidden = false;
    document.body.style.overflow = "hidden";
  }

  function closeModal() {
    modal.hidden = true;
    document.body.style.overflow = "";
  }

  grid.addEventListener("click", function (e) {
    var card = e.target.closest(".product-card");
    if (!card) return;
    openModal(card);
  });

  closeBtn?.addEventListener("click", closeModal);

  modal.addEventListener("click", function (e) {
    if (e.target === modal) closeModal();
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && !modal.hidden) closeModal();
  });
})();


// ---------- Seller page: populate from URL params ----------
(function initSellerPage() {
  if (!document.querySelector(".seller-section")) return;

  var params = new URLSearchParams(window.location.search);

  var setTextById = function (id, val) {
    var el = document.getElementById(id);
    if (el) el.textContent = val || "";
  };

  setTextById("seller-name", params.get("name"));
  setTextById("seller-college", params.get("college"));

  var emailLink = document.getElementById("seller-email");
  if (emailLink) {
    var email = params.get("email") || "";
    emailLink.textContent = email;
    emailLink.href = "mailto:" + email;
  }

  var phoneLink = document.getElementById("seller-phone");
  if (phoneLink) {
    var phone = params.get("phone") || "";
    phoneLink.textContent = phone;
    phoneLink.href = "tel:" + phone;
  }

  setTextById("context-title", params.get("item"));
  setTextById("context-price", params.get("price"));
  setTextById("context-desc", params.get("desc"));
  setTextById("context-condition", params.get("condition"));
  setTextById("context-location", params.get("location"));

  var contextImg = document.getElementById("context-img");
  if (contextImg) contextImg.src = params.get("img") || "";
})();


// ---------- Auth forms: signup ----------
(function initSignup() {
  var form = document.getElementById("signup-form");
  if (!form) return;

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var errorEl = document.getElementById("signup-error");
    errorEl.hidden = true;
    errorEl.textContent = "";

    var name = form.elements.name.value.trim();
    var email = form.elements.email.value.trim();
    var college = form.elements.college.value.trim();
    var phone = form.elements.phone.value.trim();
    var password = form.elements.password.value;
    var confirm = form.elements.confirm.value;

    if (!name) return showError(errorEl, "Please enter your name.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return showError(errorEl, "Please enter a valid email.");
    if (!college) return showError(errorEl, "Please enter your college name.");
    if (!/^\d{10}$/.test(phone)) return showError(errorEl, "Phone number must be 10 digits.");
    if (password.length < 6) return showError(errorEl, "Password must be at least 6 characters.");
    if (password !== confirm) return showError(errorEl, "Passwords do not match.");

    // Save to localStorage (demo only — not real auth)
    var user = { name: name, email: email, college: college, phone: phone };
    localStorage.setItem("ck_user", JSON.stringify(user));
    localStorage.setItem("ck_loggedin", "true");
    window.location.href = "profile.html";
  });
})();


// ---------- Auth forms: login ----------
(function initLogin() {
  var form = document.getElementById("login-form");
  if (!form) return;

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var errorEl = document.getElementById("login-error");
    errorEl.hidden = true;
    errorEl.textContent = "";

    var email = form.elements.email.value.trim();
    var password = form.elements.password.value;

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return showError(errorEl, "Please enter a valid email.");
    if (password.length < 6) return showError(errorEl, "Password must be at least 6 characters.");

    // Demo: check if user exists in localStorage
    var stored = localStorage.getItem("ck_user");
    if (stored) {
      var user = JSON.parse(stored);
      if (user.email === email) {
        localStorage.setItem("ck_loggedin", "true");
        window.location.href = "index.html";
        return;
      }
    }

    // If no stored user, still allow login for demo
    localStorage.setItem("ck_loggedin", "true");
    if (!stored) {
      localStorage.setItem("ck_user", JSON.stringify({ name: "Student", email: email, college: "", phone: "" }));
    }
    window.location.href = "index.html";
  });
})();


// ---------- Profile page ----------
(function initProfile() {
  if (!document.querySelector(".profile-section")) return;

  var loggedIn = localStorage.getItem("ck_loggedin") === "true";
  if (!loggedIn) {
    window.location.href = "login.html";
    return;
  }

  var stored = localStorage.getItem("ck_user");
  var user = stored ? JSON.parse(stored) : {};

  // Fill display
  var setTextById = function (id, val) {
    var el = document.getElementById(id);
    if (el) el.textContent = val || "";
  };
  setTextById("profile-name", user.name || "Student");
  setTextById("profile-college", user.college || "College not set");
  setTextById("profile-email", user.email || "");

  // Fill form
  var form = document.getElementById("profile-form");
  if (form) {
    form.elements.name.value = user.name || "";
    form.elements.college.value = user.college || "";
    form.elements.phone.value = user.phone || "";
    form.elements.bio.value = user.bio || "";

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      user.name = form.elements.name.value.trim();
      user.college = form.elements.college.value.trim();
      user.phone = form.elements.phone.value.trim();
      user.bio = form.elements.bio.value.trim();
      localStorage.setItem("ck_user", JSON.stringify(user));

      setTextById("profile-name", user.name);
      setTextById("profile-college", user.college || "College not set");

      // Brief confirmation
      var btn = form.querySelector(".btn-primary");
      var original = btn.textContent;
      btn.textContent = "Saved";
      setTimeout(function () { btn.textContent = original; }, 1500);
    });
  }

  // Avatar upload
  var avatarInput = document.getElementById("avatar-input");
  var avatarContainer = document.getElementById("profile-avatar");
  if (avatarInput && avatarContainer) {
    // Load saved avatar
    var savedAvatar = localStorage.getItem("ck_avatar");
    if (savedAvatar) {
      showAvatarImage(avatarContainer, savedAvatar);
    }

    avatarInput.addEventListener("change", function () {
      var file = avatarInput.files[0];
      if (!file) return;
      var reader = new FileReader();
      reader.onload = function (ev) {
        var dataUrl = ev.target.result;
        localStorage.setItem("ck_avatar", dataUrl);
        showAvatarImage(avatarContainer, dataUrl);
      };
      reader.readAsDataURL(file);
    });
  }

  // Show user listings from localStorage
  var listingsContainer = document.getElementById("user-listings");
  var userListings = JSON.parse(localStorage.getItem("ck_listings") || "[]");
  if (listingsContainer && userListings.length > 0) {
    listingsContainer.innerHTML = "";
    userListings.forEach(function (item) {
      var div = document.createElement("div");
      div.className = "user-listing-item";
      div.style.cssText = "display:flex;gap:12px;align-items:center;padding:12px 0;border-bottom:1px solid var(--line);";
      div.innerHTML =
        '<div style="font-size:14px;font-weight:600;">' + escapeHtml(item.name) + '</div>' +
        '<span style="font-size:14px;color:var(--terracotta);font-weight:700;">' + escapeHtml(item.price) + '</span>' +
        '<span style="font-size:12px;color:var(--muted);">' + escapeHtml(item.category) + '</span>';
      listingsContainer.appendChild(div);
    });
  }

  // Logout
  var logoutBtn = document.getElementById("logout-btn");
  if (logoutBtn) {
    logoutBtn.addEventListener("click", function () {
      localStorage.removeItem("ck_loggedin");
      window.location.href = "index.html";
    });
  }
})();

function showAvatarImage(container, src) {
  var svg = container.querySelector("svg");
  if (svg) svg.style.display = "none";
  var existing = container.querySelector("img.user-photo");
  if (existing) {
    existing.src = src;
  } else {
    var img = document.createElement("img");
    img.className = "user-photo";
    img.src = src;
    img.alt = "Your photo";
    container.insertBefore(img, container.firstChild);
  }
}


// ---------- Sell form ----------
(function initSellForm() {
  var form = document.getElementById("sell-form");
  if (!form) return;

  var imageInput = document.getElementById("sell-images");
  var previewRow = document.getElementById("image-preview-row");
  var selectedFiles = [];

  // Image preview
  if (imageInput && previewRow) {
    imageInput.addEventListener("change", function () {
      var newFiles = Array.from(imageInput.files);
      selectedFiles = selectedFiles.concat(newFiles).slice(0, 5);
      renderPreviews();
    });
  }

  function renderPreviews() {
    if (!previewRow) return;
    previewRow.innerHTML = "";
    selectedFiles.forEach(function (file, i) {
      var reader = new FileReader();
      reader.onload = function (ev) {
        var thumb = document.createElement("div");
        thumb.className = "preview-thumb";
        thumb.innerHTML =
          '<img src="' + ev.target.result + '" alt="Preview">' +
          '<button type="button" class="preview-remove" data-index="' + i + '">&times;</button>';
        previewRow.appendChild(thumb);
      };
      reader.readAsDataURL(file);
    });
  }

  if (previewRow) {
    previewRow.addEventListener("click", function (e) {
      var removeBtn = e.target.closest(".preview-remove");
      if (!removeBtn) return;
      var idx = parseInt(removeBtn.dataset.index, 10);
      selectedFiles.splice(idx, 1);
      renderPreviews();
    });
  }

  // Submit
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var errorEl = document.getElementById("sell-error");
    errorEl.hidden = true;
    errorEl.textContent = "";

    var name = form.elements.name.value.trim();
    var category = form.elements.category.value;
    var condition = form.elements.condition.value;
    var price = form.elements.price.value.trim();
    var description = form.elements.description.value.trim();
    var location = form.elements.location.value.trim();
    var contactEmail = form.elements.contactEmail.value.trim();

    if (!name) return showError(errorEl, "Please enter the item name.");
    if (!category) return showError(errorEl, "Please select a category.");
    if (!condition) return showError(errorEl, "Please select the condition.");
    if (!price) return showError(errorEl, "Please enter a price.");
    if (!description) return showError(errorEl, "Please add a description.");
    if (!location) return showError(errorEl, "Please enter a pickup location.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactEmail)) return showError(errorEl, "Please enter a valid email.");

    // Save to localStorage
    var listings = JSON.parse(localStorage.getItem("ck_listings") || "[]");
    listings.push({
      name: name,
      category: category,
      condition: condition,
      price: "₹" + price,
      description: description,
      location: location,
      email: contactEmail,
      phone: form.elements.contactPhone?.value.trim() || "",
      date: new Date().toISOString()
    });
    localStorage.setItem("ck_listings", JSON.stringify(listings));

    // Show success
    var overlay = document.createElement("div");
    overlay.className = "success-overlay";
    overlay.innerHTML =
      '<div class="success-box">' +
        '<h2>Item posted</h2>' +
        '<p>Your listing for "' + escapeHtml(name) + '" is now live.</p>' +
        '<a class="btn-primary" href="index.html">Back to listings</a>' +
      '</div>';
    document.body.appendChild(overlay);
  });
})();


// ---------- Update header for logged-in users ----------
(function updateHeader() {
  var loggedIn = localStorage.getItem("ck_loggedin") === "true";
  var actions = document.getElementById("header-actions");
  if (!actions) return;

  if (loggedIn) {
    var user = JSON.parse(localStorage.getItem("ck_user") || "{}");
    actions.innerHTML = '<a class="header-btn" href="profile.html">' + escapeHtml(user.name || "Profile") + '</a>';
  }

  // Also update sidebar
  var sidebarNav = document.querySelector(".sidebar-nav");
  if (sidebarNav && loggedIn) {
    var user = JSON.parse(localStorage.getItem("ck_user") || "{}");
    var links = sidebarNav.querySelectorAll("a");
    links.forEach(function (link) {
      if (link.getAttribute("href") === "login.html" || link.getAttribute("href") === "signup.html") {
        link.remove();
      }
    });
    var profileLink = document.createElement("a");
    profileLink.href = "profile.html";
    profileLink.textContent = user.name || "Profile";
    sidebarNav.appendChild(profileLink);
  }
})();


// ---------- Helpers ----------
function showError(el, msg) {
  el.textContent = msg;
  el.hidden = false;
}

function escapeHtml(str) {
  var div = document.createElement("div");
  div.appendChild(document.createTextNode(str));
  return div.innerHTML;
}
