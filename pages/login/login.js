
var form = document.getElementById("loginForm");

form.addEventListener("submit", (e) => {
    e.preventDefault();

    var email = document.getElementById("email").value.trim();
    var password = document.getElementById("password").value;

    var emailError = document.getElementById("err-email");
    var passwordError = document.getElementById("err-password");

    emailError.textContent = "";
    passwordError.textContent = "";

    let isValid = true;

    if (!email) {
        emailError.textContent = "Email is required";
        isValid = false;
    } else if (!document.getElementById("email").validity.valid) {
        emailError.textContent = "Please enter a valid email";
        isValid = false;
    }

    
    if (!password) {
        passwordError.textContent = "Password is required";
        isValid = false;
    } else if (password.length < 8) {
        passwordError.textContent = "Password must be at least 8 characters";
        isValid = false;
    }

    if (!isValid) return;

   
    var users = JSON.parse(localStorage.getItem("users")) || [];

    const user = users.find(user =>
        user.email.toLowerCase() === email.toLowerCase() &&
        user.password === password
    );

    if (!user) {
        passwordError.textContent = "Invalid Email or Password";
        return;
    }

    sessionStorage.setItem("token", true);
    sessionStorage.setItem("user", JSON.stringify(user));

    alert("Login Successfully");

window.location.href = "../exam-intro/exam-intro.html";
});
