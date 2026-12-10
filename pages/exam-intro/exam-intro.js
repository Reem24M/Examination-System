
const enterExamButton = document.getElementById("enterExam");

enterExamButton.addEventListener("click", () => {
  window.location.href = "../exam/exam.html";
});

if (sessionStorage.getItem("token") !== "true") {
  window.location.replace("../login/login.html");
}