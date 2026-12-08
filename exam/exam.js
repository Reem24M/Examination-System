/* ===================================
   EXAM PAGE LOGIC
=================================== */

document.addEventListener('DOMContentLoaded', () => {

    /* ---------------------------------
       1. GET CURRENT USER & GUARD
    --------------------------------- */
    const currentUser = JSON.parse(sessionStorage.getItem('currentUser'));

    if (!currentUser) {
        window.location.href = '../login/index.html';
        return;
    }

    // ---- GUARD: Prevent re-taking exam ----
    const users = JSON.parse(localStorage.getItem('examlyUsers')) || [];
    const freshUserData = users.find(u => u.email === currentUser.email);

    if (!freshUserData) {
        sessionStorage.clear();
        window.location.href = '../login/index.html';
        return;
    }

    if (freshUserData.examTaken === true) {
        if (freshUserData.lastExamData) {
            sessionStorage.setItem('examResults', JSON.stringify(freshUserData.lastExamData));
        } else {
            sessionStorage.setItem('examResults', JSON.stringify({
                fullName: `${freshUserData.firstName} ${freshUserData.lastName}`,
                questions: [],
                userAnswers: [],
                isTimeout: false,
                previousScore: freshUserData.score || 0
            }));
        }
        window.location.href = '../result/result.html';
        return;
    }

    // Use latest user data
    sessionStorage.setItem('currentUser', JSON.stringify(freshUserData));
    const fullName = `${freshUserData.firstName} ${freshUserData.lastName}`;
    document.getElementById('studentNameDisplay').textContent = fullName;


    /* ---------------------------------
       2. QUESTION DATA
    --------------------------------- */
    const questionBank = [
        { text: "I wish I ____ those words. But now it's too late.", answers: [{ text: "not having said", isCorrect: false }, { text: "have never said", isCorrect: false }, { text: "never said", isCorrect: false }, { text: "had never said", isCorrect: true }] },
        { text: "____ in trying to solve this problem. It's clearly unsolvable.", answers: [{ text: "There's no point", isCorrect: true }, { text: "It's no point", isCorrect: false }, { text: "There isn't point", isCorrect: false }, { text: "It's no need", isCorrect: false }] },
        { text: "By the time we arrived, the movie ____.", answers: [{ text: "already started", isCorrect: false }, { text: "had already started", isCorrect: true }, { text: "has already started", isCorrect: false }, { text: "was already starting", isCorrect: false }] },
        { text: "She is used to ____ up early every morning.", answers: [{ text: "get", isCorrect: false }, { text: "getting", isCorrect: true }, { text: "got", isCorrect: false }, { text: "gets", isCorrect: false }] },
        { text: "If I ____ you, I would apologize immediately.", answers: [{ text: "am", isCorrect: false }, { text: "was", isCorrect: false }, { text: "were", isCorrect: true }, { text: "be", isCorrect: false }] },
        { text: "The report ____ by the manager before the meeting.", answers: [{ text: "reviewed", isCorrect: false }, { text: "was reviewed", isCorrect: true }, { text: "has reviewed", isCorrect: false }, { text: "reviews", isCorrect: false }] },
        { text: "He suggested ____ a taxi to the airport.", answers: [{ text: "take", isCorrect: false }, { text: "to take", isCorrect: false }, { text: "taking", isCorrect: true }, { text: "took", isCorrect: false }] },
        { text: "This is the restaurant ____ we first met.", answers: [{ text: "which", isCorrect: false }, { text: "where", isCorrect: true }, { text: "who", isCorrect: false }, { text: "what", isCorrect: false }] },
        { text: "You ____ have told me earlier. I could have helped.", answers: [{ text: "should", isCorrect: true }, { text: "must", isCorrect: false }, { text: "would", isCorrect: false }, { text: "can", isCorrect: false }] },
        { text: "Neither the teacher ____ the students were present.", answers: [{ text: "or", isCorrect: false }, { text: "and", isCorrect: false }, { text: "nor", isCorrect: true }, { text: "but", isCorrect: false }] }
    ];

    const EXAM_DURATION_SECONDS = 10 * 60;


    /* ---------------------------------
       3. STATE
    --------------------------------- */
    function shuffleArray(arr) {
        const copy = [...arr];
        for (let i = copy.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [copy[i], copy[j]] = [copy[j], copy[i]];
        }
        return copy;
    }

    const questions = shuffleArray(questionBank);
    let currentIndex = 0;
    let userAnswers = new Array(questions.length).fill(null);
    let markedQuestions = new Set();
    let timeLeft = EXAM_DURATION_SECONDS;
    let timerInterval = null;
    let examFinished = false;


    /* ---------------------------------
       4. DOM ELEMENTS
    --------------------------------- */
    const examScreen = document.getElementById('examScreen');
    const questionText = document.getElementById('questionText');
    const answersList = document.getElementById('answersList');
    const questionNumber = document.getElementById('questionNumber');
    const questionProgressText = document.getElementById('questionProgressText');
    const progressFill = document.getElementById('progressFill');
    const prevBtn = document.getElementById('prevBtn');
    const nextBtn = document.getElementById('nextBtn');
    const markBtn = document.getElementById('markBtn');
    const submitBtn = document.getElementById('submitBtn');
    const markList = document.getElementById('markList');
    const timerDisplay = document.getElementById('timerDisplay');
    const timerBox = document.getElementById('timerBox');


    /* ---------------------------------
       5. RENDER FUNCTIONS
    --------------------------------- */
    function renderQuestion() {
        const q = questions[currentIndex];
        questionText.textContent = q.text;
        answersList.innerHTML = '';
        q.answers.forEach((answer, idx) => {
            const option = document.createElement('div');
            option.className = 'answer-option';
            if (userAnswers[currentIndex] === idx) option.classList.add('selected');
            option.innerHTML = `<div class="answer-marker"></div><span class="answer-text">${answer.text}</span>`;
            option.addEventListener('click', () => selectAnswer(idx));
            answersList.appendChild(option);
        });
        questionNumber.textContent = currentIndex + 1;
        questionProgressText.textContent = `Question ${currentIndex + 1} of ${questions.length}`;
        progressFill.style.width = `${((currentIndex + 1) / questions.length) * 100}%`;
        prevBtn.disabled = currentIndex === 0;
        nextBtn.disabled = currentIndex === questions.length - 1;
        if (markedQuestions.has(currentIndex)) {
            markBtn.classList.add('marked');
            markBtn.innerHTML = `<i class="fa-solid fa-bookmark"></i> Marked`;
        } else {
            markBtn.classList.remove('marked');
            markBtn.innerHTML = `<i class="fa-regular fa-bookmark"></i> Mark`;
        }
    }

    function renderMarkList() {
        markList.innerHTML = '';
        if (markedQuestions.size === 0) {
            markList.innerHTML = `<p class="empty-mark">No marked questions yet.</p>`;
            return;
        }
        [...markedQuestions].sort((a, b) => a - b).forEach(index => {
            const item = document.createElement('div');
            item.className = 'mark-item';
            item.innerHTML = `<span>mrk-Question ${index + 1}</span><button class="remove-mark" title="Remove mark"><i class="fa-solid fa-xmark"></i></button>`;
            item.addEventListener('click', (e) => {
                if (e.target.closest('.remove-mark')) return;
                currentIndex = index;
                renderQuestion();
            });
            item.querySelector('.remove-mark').addEventListener('click', (e) => {
                e.stopPropagation();
                toggleMark(index);
            });
            markList.appendChild(item);
        });
    }


    /* ---------------------------------
       6. USER ACTIONS
    --------------------------------- */
    function selectAnswer(answerIndex) {
        if (examFinished) return;
        userAnswers[currentIndex] = answerIndex;
        renderQuestion();
    }

    function goNext() {
        if (currentIndex < questions.length - 1) {
            currentIndex++;
            renderQuestion();
        }
    }

    function goPrev() {
        if (currentIndex > 0) {
            currentIndex--;
            renderQuestion();
        }
    }

    function toggleMark(index) {
        if (markedQuestions.has(index)) markedQuestions.delete(index);
        else markedQuestions.add(index);
        renderQuestion();
        renderMarkList();
    }


    /* ---------------------------------
       7. TIMER
    --------------------------------- */
    function formatTime(seconds) {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
    }

    function startTimer() {
        timerDisplay.textContent = formatTime(timeLeft);
        timerInterval = setInterval(() => {
            timeLeft--;
            timerDisplay.textContent = formatTime(timeLeft);
            if (timeLeft <= 60) {
                timerBox.classList.add('danger');
                timerBox.classList.remove('warning');
            } else if (timeLeft <= 120) {
                timerBox.classList.add('warning');
            }
            if (timeLeft <= 0) {
                clearInterval(timerInterval);
                handleTimeout();
            }
        }, 1000);
    }


    /* ---------------------------------
       8. FINISH HANDLERS
    --------------------------------- */
    function handleTimeout() {
        if (examFinished) return;
        alert("Time's up! Your exam has been submitted automatically.");
        saveAndRedirect(true);
    }

    function handleSubmit() {
        if (examFinished) return;
        const unanswered = userAnswers.filter(a => a === null).length;
        let confirmMsg = 'Are you sure you want to submit your exam?';
        if (unanswered > 0) {
            confirmMsg = `You have ${unanswered} unanswered question(s). Are you sure you want to submit?`;
        }
        if (!confirm(confirmMsg)) return;
        saveAndRedirect(false);
    }

    function saveAndRedirect(isTimeout) {
        examFinished = true;
        clearInterval(timerInterval);

        let correctCount = 0;
        userAnswers.forEach((selectedIdx, qIdx) => {
            if (selectedIdx === null) return;
            const correctIdx = questions[qIdx].answers.findIndex(a => a.isCorrect);
            if (selectedIdx === correctIdx) correctCount++;
        });

        const examData = {
            fullName: fullName,
            questions: questions,
            userAnswers: userAnswers,
            isTimeout: isTimeout
        };

        // Update user in localStorage
        let allUsers = JSON.parse(localStorage.getItem('examlyUsers')) || [];
        const userIndex = allUsers.findIndex(u => u.email === currentUser.email);

        if (userIndex !== -1) {
            allUsers[userIndex].examTaken = true;
            allUsers[userIndex].score = correctCount;
            allUsers[userIndex].lastExamData = examData;
            localStorage.setItem('examlyUsers', JSON.stringify(allUsers));
        }

        // Update current session user
        sessionStorage.setItem('currentUser', JSON.stringify(allUsers[userIndex]));

        sessionStorage.setItem('examResults', JSON.stringify(examData));
        window.location.href = '../result/result.html';
    }


    /* ---------------------------------
       9. EVENT LISTENERS
    --------------------------------- */
    prevBtn.addEventListener('click', goPrev);
    nextBtn.addEventListener('click', goNext);
    markBtn.addEventListener('click', () => toggleMark(currentIndex));
    submitBtn.addEventListener('click', handleSubmit);


    /* ---------------------------------
       10. INITIAL RENDER
    --------------------------------- */
    renderQuestion();
    renderMarkList();
    startTimer();

});