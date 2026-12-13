const questionNumber = document.getElementById("question-number");
const questionText = document.getElementById("question-text");
const answersContainer = document.getElementById("answers-container");
//buttons
const nextBtn = document.getElementById("next-btn");
const preBtn = document.getElementById("prev-btn")
const subBtn = document.getElementById("submit-btn")
let currentQuestionIndex = 0;
const userAnswers = {};


function displayQuestion() {

    const currentQuestion = questions[currentQuestionIndex];

    const questionNum = String(currentQuestionIndex + 1).padStart(2, "0");

    questionNumber.textContent = `QUESTION ${questionNum}`;

    questionText.textContent = currentQuestion.question;

    answersContainer.innerHTML = "";

    currentQuestion.options.forEach((option, index) => {
        const letter = String.fromCharCode(65 + index);
        const label = document.createElement("label");
        label.classList.add("answer");

        const input = document.createElement("input");

        input.type = "radio";
        input.name = "answer";
        input.value = option;

        if (userAnswers[currentQuestion.id] === option) {
            input.checked = true;
        }

        input.addEventListener("change", () => {
            userAnswers[currentQuestion.id] = option;
        });

        const answerLetter = document.createElement("span");

        answerLetter.classList.add("answer-letter");
        answerLetter.textContent = letter;

        const answerText = document.createElement("span");

        answerText.textContent = option;

        label.append(input, answerLetter, answerText);

        answersContainer.appendChild(label);

    });
    preBtn.style.display = currentQuestionIndex === 0 ? "none" : "";

    nextBtn.style.display = currentQuestionIndex === questions.length - 1 ? "none" : "";

}
nextBtn.addEventListener("click", () => {
    if (currentQuestionIndex === questions.length - 1) {
        return;
    }
    currentQuestionIndex++;
    displayQuestion();
});
preBtn.addEventListener("click", () => {
    if (currentQuestionIndex === 0) return;
    currentQuestionIndex--;
    displayQuestion();
});
subBtn.addEventListener("click", () => {
    const unansweredQuestions = questions.filter(
        question => !userAnswers[question.id]
    );

    if (unansweredQuestions.length > 0) {
        alert("Please answer all questions first.");
        return;
    }

    const confirmSubmit = confirm("Are you sure you want to submit?");

    if (confirmSubmit) {
        finishExam();
    }

})

function finishExam() {
    let score = 0;

    questions.forEach((question) => {
        if (userAnswers[question.id] === question.correctAnswer) {
            score++;
        }
    });

    const currentUser = JSON.parse(sessionStorage.getItem("user"));

    if (!currentUser) {
        alert("Please login first");
        return;
    }

    const users = JSON.parse(localStorage.getItem("users")) || [];

    const userIndex = users.findIndex(
        user => user.email.toLowerCase() === currentUser.email.toLowerCase()
    );

    if (userIndex === -1) {
        alert("User not found");
        return;
    }

    const user = users[userIndex];

    user.attempts ||= [];

    // const alreadyTaken = user.attempts.some(
    //     attempt => attempt.examId === 1 && attempt.isCompleted
    // );

    // if (alreadyTaken) {
    //     window.location.replace("../result/result.html");
    //     return;
    // }

    const result = {
        examId: 1,
        score: score,
        totalQuestions: questions.length,
        percentage: (score / questions.length) * 100,
        isCompleted: true,
        answers: userAnswers
    };

    user.attempts.push(result);
    user.hasTakenExam = true;

    localStorage.setItem("users", JSON.stringify(users));

    sessionStorage.setItem("user", JSON.stringify(user));

    window.location.replace("../result/result.html");
}


displayQuestion();

