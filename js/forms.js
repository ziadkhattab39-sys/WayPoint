// WAYPOINT - forms.js
// Front-end validation only. Nothing is sent anywhere.

document.querySelectorAll("form").forEach(function (form) {
  form.addEventListener("submit", function (event) {
    event.preventDefault();
    var f = form.elements;
    var message = form.querySelector(".message");
    var error = "";

    if (f.fullname && f.fullname.value.trim().length < 2) {
      error = "Please enter your name (at least 2 characters).";
    } else if (!/^\S+@\S+\.\S+$/.test(f.email.value)) {
      error = "Please enter a valid email address.";
    } else if (f.password && f.password.value.length < 6) {
      error = "Password must be at least 6 characters.";
    } else if (f.confirm && f.confirm.value != f.password.value) {
      error = "Passwords do not match.";
    } else if (f.note && f.note.value.trim().length < 10) {
      error = "Your message must be at least 10 characters.";
    }

    if (error) {
      message.className = "message error";
      message.textContent = error;
    } else {
      message.className = "message success";
      message.textContent = form.dataset.success;
      form.reset();
    }
  });
});
