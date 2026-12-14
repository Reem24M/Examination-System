if (sessionStorage.getItem("token") === "true") {
  window.location.replace("../../index.html");
}

function togglePassword(id, btn) {
  const input = document.getElementById(id);
  const isHidden = input.type === "password";
  input.type = isHidden ? "text" : "password";
  btn.classList.toggle("on", isHidden);
}

function setError(id, message) {
  const input = document.getElementById(id);
  const errorText = document.getElementById("err-" + id);
  errorText.textContent = message;
  if (message === "") {
    input.classList.remove("invalid");
  } else {
    input.classList.add("invalid");
  }
}

function checkFirstname() {
  const value = document.getElementById("firstname").value.trim();
  if (value === "") {
    setError("firstname", "First name is required.");
    return false;
  }
  if (!/^[A-Za-z]+$/.test(value)) {
    setError("firstname", "Only letters are allowed.");
    return false;
  }
  setError("firstname", "");
  return true;
}

function checkLastname() {
  const value = document.getElementById("lastname").value.trim();
  if (value === "") {
    setError("lastname", "Last name is required.");
    return false;
  }
  if (!/^[A-Za-z]+$/.test(value)) {
    setError("lastname", "Only letters are allowed.");
    return false;
  }
  setError("lastname", "");
  return true;
}

function checkEmail() {
  const value = document.getElementById("email").value.trim();
  if (value === "") {
    setError("email", "Email is required.");
    return false;
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
    setError("email", "Enter a valid email address.");
    return false;
  }
  setError("email", "");
  return true;
}

function checkPassword() {
  const value = document.getElementById("password").value;

  if (value === "") {
    setError("password", "Password is required.");
    return false;
  }
  if (value.length < 8) {
    setError("password", "At least 8 characters required.");
    return false;
  }
  if (!/[A-Z]/.test(value)) {
    setError("password", "Add at least one uppercase letter.");
    return false;
  }
  if (!/[a-z]/.test(value)) {
    setError("password", "Add at least one lowercase letter.");
    return false;
  }
  if (!/[0-9]/.test(value)) {
    setError("password", "Add at least one number.");
    return false;
  }
  if (!/[^A-Za-z0-9]/.test(value)) {
    setError("password", "Add at least one special symbol.");
    return false;
  }

  setError("password", "");
  return true;
}

function checkConfirm() {
  const password = document.getElementById("password").value;
  const confirm = document.getElementById("confirm").value;

  if (confirm === "") {
    setError("confirm", "Please confirm your password.");
    return false;
  }
  if (confirm !== password) {
    setError("confirm", "Passwords do not match.");
    return false;
  }

  setError("confirm", "");
  return true;
}

const firstnameInput = document.getElementById("firstname");
const lastnameInput = document.getElementById("lastname");
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");
const confirmInput = document.getElementById("confirm");

firstnameInput.addEventListener("blur", checkFirstname);
lastnameInput.addEventListener("blur", checkLastname);
emailInput.addEventListener("blur", checkEmail);
passwordInput.addEventListener("blur", checkPassword);
confirmInput.addEventListener("blur", checkConfirm);

firstnameInput.addEventListener("input", function () {
  if (firstnameInput.classList.contains("invalid")) checkFirstname();
});
lastnameInput.addEventListener("input", function () {
  if (lastnameInput.classList.contains("invalid")) checkLastname();
});
emailInput.addEventListener("input", function () {
  if (emailInput.classList.contains("invalid")) checkEmail();
});
passwordInput.addEventListener("input", function () {
  if (passwordInput.classList.contains("invalid")) checkPassword();
});
confirmInput.addEventListener("input", function () {
  if (confirmInput.classList.contains("invalid")) checkConfirm();
});

function saveUser(firstname, lastname, email, password) {
  
  let users = JSON.parse(localStorage.getItem("users")) || [];

  const emailExists = users.some(function (user) {
    return user.email === email;
  });

  if (emailExists) {
    setError("email", "This email is already registered.");
    return false;
  }

  const newUser = {
    firstname: firstname,
    lastname: lastname,
    email: email,
    password: password,
    hasTakenExam: false,
  };

  users.push(newUser);
  localStorage.setItem("users", JSON.stringify(users));
  return true;
}

document.getElementById("signupForm").addEventListener("submit", function (event) {
  event.preventDefault();

  const firstnameOk = checkFirstname();
  const lastnameOk = checkLastname();
  const emailOk = checkEmail();
  const passwordOk = checkPassword();
  const confirmOk = checkConfirm();

  if (!(firstnameOk && lastnameOk && emailOk && passwordOk && confirmOk)) {
    return;
  }

  const firstname = firstnameInput.value.trim();
  const lastname = lastnameInput.value.trim();
  const email = emailInput.value.trim();
  const password = passwordInput.value;

  const saved = saveUser(firstname, lastname, email, password);
  if (!saved) return;

  window.location.replace("../login/login.html");
});

// Detect Back / Forward navigation
window.addEventListener("pageshow", function (event) {
    if (event.persisted) {
        window.location.reload();
    }
});

// Detect browser history navigation
window.addEventListener("popstate", function () {
    window.location.reload();
});