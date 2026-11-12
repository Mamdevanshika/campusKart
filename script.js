"use strict";

let selectedCategory = "All";

const categoryList = document.getElementById("category-list");
const categoryButtons = document.querySelectorAll(".category-chip");
const productCards = document.querySelectorAll(".product-card");
const searchInput = document.getElementById("search-input");
const resultsCount = document.getElementById("results-count");
const emptyMessage = document.getElementById("empty-state");
const clearButton = document.getElementById("clear-filters");
const marketplaceView = document.getElementById("marketplace-view");
const loginView = document.getElementById("login-view");
const loginForm = document.forms.loginForm;
const loginError = document.getElementById("login-error");
const productModal = document.getElementById("productModal");

function showView(view) {
  if (!marketplaceView || !loginView) return;

  const showLogin = view === "login";
  marketplaceView.hidden = showLogin;
  loginView.hidden = !showLogin;
}

function navigateToView(event) {
  const target = event.currentTarget;
  const view = target.hash === "#login-view" ? "login" : "marketplace";
  const hash = view === "login" ? "#login-view" : "#marketplace";

  if (!marketplaceView || !loginView) return;

  event.preventDefault();
  if (window.location.hash !== hash) window.location.hash = hash;
  showView(view);

  if (view === "marketplace") {
    document.getElementById("marketplace")?.scrollIntoView();
  }
}

function filterProducts() {
  if (!resultsCount || !emptyMessage || !clearButton) return;

  const searchText = searchInput ? searchInput.value.trim().toLowerCase() : "";
  let visibleCount = 0;

  productCards.forEach((card) => {
    const categoryMatches =
      selectedCategory === "All" || card.dataset.category === selectedCategory;
    const searchMatches = card.textContent.toLowerCase().includes(searchText);
    const visible = categoryMatches && searchMatches;

    card.hidden = !visible;
    if (visible) visibleCount++;
  });

  resultsCount.textContent =
    `Showing ${visibleCount} ${visibleCount === 1 ? "item" : "items"}`;
  emptyMessage.hidden = visibleCount > 0;
  clearButton.hidden = selectedCategory === "All" && searchText === "";
}

function selectCategory(event) {
  const button = event.target.closest(".category-chip");
  if (!button) return;

  selectedCategory = button.dataset.category || "All";

  categoryButtons.forEach((item) => {
    const selected = item === button;
    item.classList.toggle("is-selected", selected);
    item.setAttribute("aria-pressed", String(selected));
  });

  filterProducts();
}

function clearFilters() {
  selectedCategory = "All";
  if (searchInput) searchInput.value = "";

  categoryButtons.forEach((button, index) => {
    const selected = index === 0;
    button.classList.toggle("is-selected", selected);
    button.setAttribute("aria-pressed", String(selected));
  });

  filterProducts();
}

function validateForm(event) {
  event.preventDefault();

  const form = event.currentTarget;
  const emailInput = form.elements.email;
  const passwordInput = form.elements.password;
  const error = form.querySelector(".form-error");
  const email = emailInput.value.trim();
  const password = passwordInput.value;

  error.hidden = true;
  error.textContent = "";

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    error.textContent = "Please enter a valid email address.";
    error.hidden = false;
    emailInput.focus();
    return;
  }

  if (password.length < 6) {
    error.textContent = "Password must be at least 6 characters long.";
    error.hidden = false;
    passwordInput.focus();
    return;
  }

  // Demo behavior only: this does not authenticate or store credentials.
  if (marketplaceView && loginView) {
    window.location.hash = "#marketplace";
    showView("marketplace");
    document.getElementById("marketplace")?.scrollIntoView();
  } else {
    window.location.href = "index.html";
  }
}

categoryList?.addEventListener("click", selectCategory);
searchInput?.addEventListener("input", filterProducts);
clearButton?.addEventListener("click", clearFilters);

document.querySelectorAll('a[href="#login-view"], a[href="#marketplace"]')
  .forEach((link) => link.addEventListener("click", navigateToView));

loginForm?.addEventListener("submit", validateForm);

// Apply Bootstrap card styling and add a details trigger to every listing.
productCards.forEach((card) => {
  const productName = card.querySelector(".product-title")?.textContent.trim();
  const descriptions = {
    "Minimal desk lamp": "A gently used desk lamp in good working condition. Great for late-night study sessions.",
    "Wireless headphones": "Wireless headphones in good condition, with clear sound and comfortable ear cushions.",
    "Design of Everyday Things": "A pre-loved copy of this design classic. Pages are intact and ready for another reader.",
    "Everyday Canvas neakers": "Casual canvas sneakers in good condition. Ask Sai to confirm the size.",
    "Study Table": "A sturdy study table with a clean top and room for books and a laptop.",
    "35mm Film Camera": "A 35mm film camera for your next photo walk. Ask Akshay about its condition and accessories.",
    "Ceramic Plant Pot": "A ceramic plant pot that would look lovely on a desk or windowsill.",
    "College Backpack": "A campus-ready backpack with room for books and everyday essentials."
  };
  const sellerReasons = {
    "Minimal desk lamp": "Upgraded to a brighter lamp.",
    "Wireless headphones": "Switching to a noise-cancelling pair.",
    "Design of Everyday Things": "Finished reading and making room on the shelf.",
    "Everyday Canvas neakers": "Bought the wrong size.",
    "Study Table": "Moving to a smaller room.",
    "Nikon Digital Camera": "Selling after upgrading the camera.",
    "Ceramic Plant Pot": "Changing up the room decor.",
    "College Backpack": "Got a larger bag for the new semester."
  };
  card.dataset.description = descriptions[productName] || "Contact the seller for more details.";
  card.dataset.sellerReason = sellerReasons[productName] || "The seller no longer needs it.";
  card.classList.add("card");
  const image = card.querySelector(".product-image");
  const details = card.querySelector(".product-details");
  image?.classList.add("card-img-top");
  details?.classList.add("card-body");

  if (details && !details.querySelector(".product-more")) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "btn btn-primary product-more";
    button.dataset.bsToggle = "modal";
    button.dataset.bsTarget = "#productModal";
    button.textContent = "Click for More info";
    details.append(button);
  }

  // Open the same product details modal when any non-control area of a card is clicked.
  card.addEventListener("click", (event) => {
    if (event.target.closest("button, a, input, select, textarea, label")) return;
    if (!productModal || !window.bootstrap?.Modal) return;

    window.bootstrap.Modal.getOrCreateInstance(productModal).show(card);
  });
});

productModal?.addEventListener("show.bs.modal", (event) => {
  const card = event.relatedTarget?.closest(".product-card");
  if (!card) return;

  const cardImage = card.querySelector(".product-image img");
  const modalImage = document.getElementById("modalProductImage");
  if (cardImage && modalImage) {
    modalImage.src = cardImage.currentSrc || cardImage.src;
    modalImage.alt = cardImage.alt || card.querySelector(".product-title")?.textContent.trim() || "Product image";
    modalImage.hidden = false;
  } else if (modalImage) {
    modalImage.removeAttribute("src");
    modalImage.hidden = true;
  }

  document.getElementById("productModalTitle").textContent =
    card.querySelector(".product-title")?.textContent.trim() || "Product details";
  document.getElementById("modalPrice").textContent =
    card.querySelector(".product-price")?.textContent.trim() || "";
  document.getElementById("modalDescription").textContent =
    card.dataset.description || "Contact the seller for more details.";
  document.getElementById("modalSellerReason").textContent =
    card.dataset.sellerReason || "The seller no longer needs it.";
  document.getElementById("modalCategory").textContent = card.dataset.category || "";
  document.getElementById("modalSeller").textContent =
    card.querySelector(".product-seller")?.textContent.trim() || "";
});

window.addEventListener("hashchange", () => {
  showView(window.location.hash === "#login-view" ? "login" : "marketplace");
});

showView(window.location.hash === "#login-view" ? "login" : "marketplace");
filterProducts();
