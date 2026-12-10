console.log("exam")
console.log(questions)

if (sessionStorage.getItem("token") !== "true") {
  window.location.replace("../login/login.html");
}