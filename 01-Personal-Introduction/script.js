// ===== Mobile navigation toggle =====

// 1. Select the elements we need
const menuBtn = document.querySelector(".menu-btn");
const navMenu = document.querySelector(".nav-menu");

// 2. Open or close the menu when the button is clicked
menuBtn.addEventListener("click", function () {
  const isOpen = navMenu.classList.toggle("open");

  // Tell screen readers whether the menu is open
  menuBtn.setAttribute("aria-expanded", isOpen);
  menuBtn.setAttribute("aria-label", isOpen ? "Close menu" : "Open menu");
});

// 3. Close the menu after a link is clicked
navMenu.querySelectorAll("a").forEach(function (link) {
  link.addEventListener("click", function () {
    navMenu.classList.remove("open");
    menuBtn.setAttribute("aria-expanded", "false");
    menuBtn.setAttribute("aria-label", "Open menu");
  });
});

// Smooth scrolling is handled in style.css (scroll-behavior: smooth)
