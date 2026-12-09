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
    setError("password", "Password must be at least 8 characters.");
    return false;
  }
  setError("password", "");
  return true;
}

const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");

emailInput.addEventListener("blur", checkEmail);
passwordInput.addEventListener("blur", checkPassword);

emailInput.addEventListener("input", function () {
  if (emailInput.classList.contains("invalid")) checkEmail();
});
passwordInput.addEventListener("input", function () {
  if (passwordInput.classList.contains("invalid")) checkPassword();
});

function findUser(email, password) {
  const users = JSON.parse(localStorage.getItem("users")) || [];

  const user = users.find(function (u) {
    return (
      u.email.toLowerCase() === email.toLowerCase() &&
      u.password === password
    );
  });

  return user || null;
}

document.getElementById("loginForm").addEventListener("submit", function (event) {
  event.preventDefault();

  const emailOk = checkEmail();
  const passwordOk = checkPassword();

  if (!(emailOk && passwordOk)) return;

  const email = emailInput.value.trim();
  const password = passwordInput.value;

  const user = findUser(email, password);

  if (!user) {
    setError("password", "Invalid email or password.");
    return;
  }

  sessionStorage.setItem("token", "true");
  sessionStorage.setItem("user", JSON.stringify(user));

  window.location.href = "../exam-intro/exam-intro.html";
});