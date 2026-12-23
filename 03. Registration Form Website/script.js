const form = document.querySelector("#registrationForm");
const successMessage = document.querySelector("#successMessage");
const password = document.querySelector("#password");
const confirmPassword = document.querySelector("#confirmPassword");

// We show our own error messages instead of the browser's popups.
// The HTML rules (required, minlength, pattern...) are still checked.
form.noValidate = true;
document.querySelector("#submitBtn").disabled = false;

// A date of birth cannot be in the future
const now = new Date();
now.setMinutes(now.getMinutes() - now.getTimezoneOffset()); // local date
document.querySelector("#dob").max = now.toISOString().split("T")[0];

// Set an error on "Confirm Password" if the two passwords differ
function checkPasswords() {
  const isDifferent = confirmPassword.value !== "" && confirmPassword.value !== password.value;
  confirmPassword.setCustomValidity(isDifferent ? "Passwords do not match." : "");
}

// Return the message for one field ("" means the field is fine)
function getErrorMessage(field) {
  const value = field.value.trim();

  if (field.validity.valueMissing) return "This field is required.";
  if (field.type === "email" && field.validity.typeMismatch) return "Please enter a valid email address.";

  // Spaces alone should not count as an answer
  if (field.type !== "password" && value === "") return "This field is required.";
  if (field.minLength > 0 && value.length < field.minLength) {
    return "Please enter at least " + field.minLength + " characters.";
  }

  if (field.validity.patternMismatch) return "Please follow the format shown above.";
  if (field.validity.rangeOverflow || field.validity.rangeUnderflow) return "Please choose a valid date.";

  return field.validationMessage; // includes "Passwords do not match."
}

// Show or clear the message under a field
function validateField(field) {
  const message = getErrorMessage(field);
  document.querySelector("#" + field.name + "-error").textContent = message;
  field.setAttribute("aria-invalid", message !== "");
  return message === "";
}

// All fields, using only the first radio button for gender
function getFields() {
  return Array.from(form.querySelectorAll("input, select, textarea")).filter(function (field) {
    return field.type !== "radio" || field.value === "male";
  });
}

// Check a field again while the user is fixing it
form.addEventListener("input", function (event) {
  checkPasswords();

  const field = event.target.type === "radio"
    ? form.querySelector('input[name="gender"]')
    : event.target;

  if (field.hasAttribute("aria-invalid")) validateField(field);

  if (field === password && confirmPassword.value !== "") validateField(confirmPassword);

  successMessage.hidden = true;
});

form.addEventListener("submit", function (event) {
  event.preventDefault(); // stops the page from reloading
  successMessage.hidden = true;
  checkPasswords();

  const invalidFields = getFields().filter(function (field) {
    return !validateField(field);
  });

  if (invalidFields.length > 0) {
    invalidFields[0].focus();
    return;
  }

  // Nothing is sent or stored. We only show a message.
  const name = document.querySelector("#fullName").value.trim();
  form.reset();
  successMessage.textContent = "Thank you, " + name + "! Your form was filled in correctly. (Demo only: nothing was saved.)";
  successMessage.hidden = false;
  successMessage.focus();
});

// Runs for the Reset button and for form.reset()
form.addEventListener("reset", function () {
  confirmPassword.setCustomValidity("");
  successMessage.hidden = true;

  form.querySelectorAll(".error").forEach(function (error) {
    error.textContent = "";
  });
  form.querySelectorAll("[aria-invalid]").forEach(function (field) {
    field.removeAttribute("aria-invalid");
  });
});
