// ===== 1. Mobile menu toggle =====
const menuBtn = document.querySelector(".menu-btn");
const navMenu = document.querySelector(".nav-menu");

menuBtn.addEventListener("click", function () {
  const isOpen = navMenu.classList.toggle("open");
  menuBtn.setAttribute("aria-expanded", isOpen);
});

// Close the menu after a link is clicked
navMenu.querySelectorAll("a").forEach(function (link) {
  link.addEventListener("click", function () {
    navMenu.classList.remove("open");
    menuBtn.setAttribute("aria-expanded", "false");
  });
});

// ===== 2. Category filter =====
const filterButtons = document.querySelectorAll(".filter-btn");
const cards = document.querySelectorAll(".card");

function filterPosts(category) {
  // Show a card if its category matches, hide it if not
  cards.forEach(function (card) {
    card.hidden = category !== "all" && card.dataset.category !== category;
  });

  // Highlight the selected button
  filterButtons.forEach(function (button) {
    const isActive = button.dataset.filter === category;
    button.classList.toggle("active", isActive);
    button.setAttribute("aria-pressed", isActive);
  });
}

// Filter buttons, plus the Technology and Programming links
document.querySelectorAll("[data-filter]").forEach(function (item) {
  item.addEventListener("click", function () {
    filterPosts(item.dataset.filter);
  });
});
