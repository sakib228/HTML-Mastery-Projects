// ===== Mobile menu =====
const menuBtn = document.querySelector(".menu-btn");
const navMenu = document.querySelector(".nav-menu");

function closeMenu() {
  navMenu.classList.remove("open");
  menuBtn.setAttribute("aria-expanded", "false");
}

menuBtn.addEventListener("click", function () {
  const isOpen = navMenu.classList.toggle("open");
  menuBtn.setAttribute("aria-expanded", isOpen);
});

navMenu.querySelectorAll("a").forEach(function (link) {
  link.addEventListener("click", closeMenu);
});

// ===== Contact form validation =====
const form = document.querySelector("#contactForm");
const nameInput = document.querySelector("#name");
const emailInput = document.querySelector("#email");
const messageInput = document.querySelector("#message");
const formStatus = document.querySelector("#formStatus");

document.querySelector("#sendBtn").disabled = false;

// Show a message under a field. An empty message means "no error".
function showError(input, message) {
  document.querySelector("#" + input.id + "-error").textContent = message;
  input.setAttribute("aria-invalid", message !== "");
  return message === "";
}

function checkName() {
  const isShort = nameInput.value.trim().length < 3;
  return showError(nameInput, isShort ? "Please enter at least 3 characters." : "");
}

function checkEmail() {
  // validity.valid uses the browser's own email check
  const isWrong = emailInput.value === "" || !emailInput.validity.valid;
  return showError(emailInput, isWrong ? "Please enter a valid email address." : "");
}

function checkMessage() {
  const isShort = messageInput.value.trim().length < 10;
  return showError(messageInput, isShort ? "Message must be at least 10 characters." : "");
}

form.addEventListener("submit", function (event) {
  event.preventDefault(); // no page reload
  formStatus.textContent = "";

  // Run all three checks so every error shows at once
  const nameOk = checkName();
  const emailOk = checkEmail();
  const messageOk = checkMessage();

  if (nameOk && emailOk && messageOk) {
    form.reset();
    formStatus.textContent = "Your details look good. This is a demo, so nothing was sent.";
  }
});

// Re-check a field while the user is fixing its error
function recheckWhileTyping(input, check) {
  input.addEventListener("input", function () {
    formStatus.textContent = "";
    if (input.getAttribute("aria-invalid") === "true") check();
  });
}

recheckWhileTyping(nameInput, checkName);
recheckWhileTyping(emailInput, checkEmail);
recheckWhileTyping(messageInput, checkMessage);

// ===== Footer year =====
document.querySelector("#year").textContent = new Date().getFullYear();
