// =============================================
// script.js - Form validation (Person 2)
// Used by: contact.html
// =============================================

document.addEventListener("DOMContentLoaded", function () {
  const form = document.getElementById("memberForm");
  if (!form) return; // stop if this page has no form

  const successMessage = document.getElementById("successMessage");
  const messageBox = document.getElementById("message");
  const charCount = document.getElementById("charCount");
  const dobInput = document.getElementById("dob");

  // Do not allow a date of birth in the future
  dobInput.max = new Date().toISOString().split("T")[0];

  // Live character counter for the textarea
  messageBox.addEventListener("input", function () {
    charCount.textContent = messageBox.value.length;
  });

  // When the user presses Submit
  form.addEventListener("submit", function (event) {
    event.preventDefault(); // stop the page from reloading

    // Check every field using the HTML rules (required, type="email", pattern, etc.)
    if (!form.checkValidity()) {
      form.classList.add("was-validated"); // show red error messages
      successMessage.classList.add("d-none");
      form.querySelector(":invalid").focus(); // jump to the first wrong field
      return;
    }

    // All fields are correct: show a confirmation message
    const name = document.getElementById("fullName").value.trim();
    const membership = document.getElementById("membership").value;

    successMessage.innerHTML =
      '<i class="bi bi-check-circle-fill"></i> Thank you, <strong>' +
      escapeHTML(name) +
      "</strong>! Your <strong>" +
      escapeHTML(membership) +
      "</strong> membership registration has been received. We will email you soon.";
    successMessage.classList.remove("d-none");
    successMessage.scrollIntoView({ behavior: "smooth", block: "center" });

    // Clear the form for the next person
    form.reset();
    form.classList.remove("was-validated");
    charCount.textContent = "0";
  });

  // When the user presses Clear
  form.addEventListener("reset", function () {
    form.classList.remove("was-validated");
    charCount.textContent = "0";
  });
});

// Prevent HTML code being typed into the name box from running
function escapeHTML(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}
