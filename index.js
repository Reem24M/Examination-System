const token = sessionStorage.getItem("token");
const userRaw = sessionStorage.getItem("user");

if (token === "true" && userRaw) {
  const user = JSON.parse(userRaw);

  document.getElementById("guestButtons").style.display = "none";
  document.getElementById("userArea").style.display = "flex";

  document.getElementById("userName").textContent =
    "Welcome back, " + user.firstname + "!";

  const examBtn = document.getElementById("examBtn");

  if (user.hasTakenExam === true) {
    document.getElementById("welcomeTag").textContent = "EXAM COMPLETED";
    document.getElementById("tagline").textContent =
      "You've already completed your exam. Review your results below.";

    examBtn.textContent = "See Your Results";
    examBtn.href = "pages/result/result.html";
    examBtn.classList.remove("login");
    examBtn.classList.add("results");
  } else {
    document.getElementById("welcomeTag").textContent = "READY TO START";
    document.getElementById("tagline").textContent =
      "You haven't taken your exam yet. Start now and see where you stand.";

    examBtn.textContent = "Start Your Exam";
    examBtn.href = "pages/exam-intro/exam-intro.html";
  }
}

document.getElementById("logoutBtn").addEventListener("click", function () {
  sessionStorage.removeItem("token");
  sessionStorage.removeItem("user");
  window.location.reload();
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