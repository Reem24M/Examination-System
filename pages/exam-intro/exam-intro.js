if (sessionStorage.getItem("token") !== "true" || !sessionStorage.getItem("user")) {
  window.location.replace("../login/login.html");
}

const currentUser = JSON.parse(sessionStorage.getItem("user"));

if (currentUser.hasTakenExam === true) {
  window.location.replace("../result/result.html");
}

const enterExamButton = document.getElementById("enterExam");

enterExamButton.addEventListener("click", () => {
  window.location.href = "../exam/exam.html";
});