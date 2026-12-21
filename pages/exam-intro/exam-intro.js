if (sessionStorage.getItem("token") !== "true" || !sessionStorage.getItem("user")) {
  window.location.replace("../login/login.html");
}

const currentUser = JSON.parse(sessionStorage.getItem("user"));

if (currentUser.hasTakenExam === true) {
  window.location.replace("../result/result.html");
}

const enterExamButton = document.getElementById("enterExam");
const modal = document.getElementById("examModal");
const cancelBtn = document.getElementById("cancelExam");
const confirmBtn = document.getElementById("confirmExam");

function openModal() {
  modal.classList.add("open");
  modal.setAttribute("aria-hidden", "false");
  confirmBtn.focus();
}

function closeModal() {
  modal.classList.remove("open");
  modal.setAttribute("aria-hidden", "true");
  enterExamButton.focus();
}

enterExamButton.addEventListener("click", openModal);

cancelBtn.addEventListener("click", closeModal);

confirmBtn.addEventListener("click", () => {
  window.location.replace("../exam/exam.html");
});

// Close on overlay click
modal.addEventListener("click", (event) => {
  if (event.target === modal) closeModal();
});

// Close on Escape key
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && modal.classList.contains("open")) {
    closeModal();
  }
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