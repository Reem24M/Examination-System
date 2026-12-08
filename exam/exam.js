/* ===================================
   EXAM PAGE LOGIC
=================================== */

document.addEventListener('DOMContentLoaded', () => {

    /* ---------------------------------
       1. GET CURRENT USER
    --------------------------------- */
    const currentUser = JSON.parse(sessionStorage.getItem('currentUser'));

    if (!currentUser) {
        window.location.href = '../login/index.html';
        return;
    }

    const fullName = `${currentUser.firstName} ${currentUser.lastName}`;
    document.getElementById('studentNameDisplay').textContent = fullName;


    /* ---------------------------------
       2. QUESTION DATA
    --------------------------------- */
    const questionBank = [
        {
            text: "I wish I ____ those words. But now it's too late.",
            answers: [
                { text: "not having said", isCorrect: false },
                { text: "have never said", isCorrect: false },
                { text: "never said", isCorrect: false },
                { text: "had never said", isCorrect: true }
            ]
        },
        {
            text: "____ in trying to solve this problem. It's clearly unsolvable.",
            answers: [
                { text: "There's no point", isCorrect: true },
                { text: "It's no point", isCorrect: false },
                { text: "There isn't point", isCorrect: false },
                { text: "It's no need", isCorrect: false }
            ]
        },
        {
            text: "By the time we arrived, the movie ____.",
            answers: [
                { text: "already started", isCorrect: false },
                { text: "had already started", isCorrect: true },
                { text: "has already started", isCorrect: false },
                { text: "was already starting", isCorrect: false }
            ]
        },
        {
            text: "She is used to ____ up early every morning.",
            answers: [
                { text: "get", isCorrect: false },
                { text: "getting", isCorrect: true },
                { text: "got", isCorrect: false },
                { text: "gets", isCorrect: false }
            ]
        },
        {
            text: "If I ____ you, I would apologize immediately.",
            answers: [
                { text: "am", isCorrect: false },
                { text: "was", isCorrect: false },
                { text: "were", isCorrect: true },
                { text: "be", isCorrect: false }
            ]
        },
        {
            text: "The report ____ by the manager before the meeting.",
            answers: [
                { text: "reviewed", isCorrect: false },
                { text: "was reviewed", isCorrect: true },
                { text: "has reviewed", isCorrect: false },
                { text: "reviews", isCorrect: false }
            ]
        },
        {
            text: "He suggested ____ a taxi to the airport.",
            answers: [
                { text: "take", isCorrect: false },
                { text: "to take", isCorrect: false },
                { text: "taking", isCorrect: true },
                { text: "took", isCorrect: false }
            ]
        },
        {
            text: "This is the restaurant ____ we first met.",
            answers: [
                { text: "which", isCorrect: false },
                { text: "where", isCorrect: true },
                { text: "who", isCorrect: false },
                { text: "what", isCorrect: false }
            ]
        },
        {
            text: "You ____ have told me earlier. I could have helped.",
            answers: [
                { text: "should", isCorrect: true },
                { text: "must", isCorrect: false },
                { text: "would", isCorrect: false },
                { text: "can", isCorrect: false }
            ]
        },
        {
            text: "Neither the teacher ____ the students were present.",
            answers: [
                { text: "or", isCorrect: false },
                { text: "and", isCorrect: false },
                { text: "nor", isCorrect: true },
                { text: "but", isCorrect: false }
            ]
        }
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
    const timeoutScreen = document.getElementById('timeoutScreen');
    const gradesScreen = document.getElementById('gradesScreen');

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

    const reviewList = document.getElementById('reviewList');


    /* ---------------------------------
       5. RENDER EXAM FUNCTIONS
    --------------------------------- */
    function renderQuestion() {
        const q = questions[currentIndex];

        questionText.textContent = q.text;

        answersList.innerHTML = '';
        q.answers.forEach((answer, idx) => {
            const option = document.createElement('div');
            option.className = 'answer-option';
            if (userAnswers[currentIndex] === idx) {
                option.classList.add('selected');
            }
            option.innerHTML = `
                <div class="answer-marker"></div>
                <span class="answer-text">${answer.text}</span>
            `;
            option.addEventListener('click', () => selectAnswer(idx));
            answersList.appendChild(option);
        });

        questionNumber.textContent = currentIndex + 1;
        questionProgressText.textContent = `Question ${currentIndex + 1} of ${questions.length}`;

        const progressPercent = ((currentIndex + 1) / questions.length) * 100;
        progressFill.style.width = `${progressPercent}%`;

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

        const sortedMarks = [...markedQuestions].sort((a, b) => a - b);

        sortedMarks.forEach(index => {
            const item = document.createElement('div');
            item.className = 'mark-item';

            item.innerHTML = `
                <span>mrk-Question ${index + 1}</span>
                <button class="remove-mark" title="Remove mark">
                    <i class="fa-solid fa-xmark"></i>
                </button>
            `;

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
        if (markedQuestions.has(index)) {
            markedQuestions.delete(index);
        } else {
            markedQuestions.add(index);
        }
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
    
    // When time runs out, force submission and show results
    function handleTimeout() {
        if (examFinished) return;
        
        // Show a brief alert to let the user know time is up
        alert("Time's up! Your exam has been submitted automatically.");
        
        // Call the same function used for manual submission
        finishExam(true); 
    }

    // Manual submission
    function handleSubmit() {
        if (examFinished) return;

        const unanswered = userAnswers.filter(a => a === null).length;
        let confirmMsg = 'Are you sure you want to submit your exam?';
        if (unanswered > 0) {
            confirmMsg = `You have ${unanswered} unanswered question(s). Are you sure you want to submit?`;
        }

        if (!confirm(confirmMsg)) return;

        finishExam(false);
    }

    // Unified function to calculate score, build review, and show grades
    function finishExam(isTimeout) {
        examFinished = true;
        clearInterval(timerInterval);

        // ---- Calculate score ----
        let correctCount = 0;
        userAnswers.forEach((selectedIdx, qIdx) => {
            if (selectedIdx === null) return;
            const correctIdx = questions[qIdx].answers.findIndex(a => a.isCorrect);
            if (selectedIdx === correctIdx) correctCount++;
        });

        const total = questions.length;
        const wrongCount = total - correctCount;
        const percentage = Math.round((correctCount / total) * 100);

        // ---- Populate summary ----
        // If it was a timeout, change the header slightly to reflect that
        if (isTimeout) {
            document.getElementById('gradesMessage').textContent =
                `Time's up, ${fullName}! Your exam was submitted automatically. Here are your results:`;
        } else {
            document.getElementById('gradesMessage').textContent =
                `Well done, ${fullName}! Here are your results:`;
        }
        
        document.getElementById('scoreValue').textContent = correctCount;
        document.getElementById('scoreTotal').textContent = `/ ${total}`;
        document.getElementById('scorePercentage').textContent = `${percentage}%`;
        document.getElementById('correctCount').textContent = correctCount;
        document.getElementById('wrongCount').textContent = wrongCount;

        // ---- Build answer review ----
        buildReview();

        // ---- Switch screens ----
        examScreen.classList.add('hidden');
        timeoutScreen.classList.add('hidden'); // Ensure timeout screen is hidden
        gradesScreen.classList.remove('hidden');
    }


    /* ---------------------------------
       9. BUILD ANSWER REVIEW
    --------------------------------- */
    function buildReview() {
        reviewList.innerHTML = '';

        questions.forEach((q, qIdx) => {
            const selectedIdx = userAnswers[qIdx];
            const correctIdx = q.answers.findIndex(a => a.isCorrect);

            // Determine status
            let status = 'unanswered';
            if (selectedIdx !== null) {
                status = selectedIdx === correctIdx ? 'correct' : 'wrong';
            }

            // Status label
            let statusHTML = '';
            if (status === 'correct') {
                statusHTML = `<span class="review-status-badge correct"><i class="fa-solid fa-check"></i> Correct</span>`;
            } else if (status === 'wrong') {
                statusHTML = `<span class="review-status-badge wrong"><i class="fa-solid fa-xmark"></i> Wrong</span>`;
            } else {
                statusHTML = `<span class="review-status-badge unanswered"><i class="fa-solid fa-minus"></i> Not Answered</span>`;
            }

            // Answers HTML
            let answersHTML = '';
            q.answers.forEach((ans, ansIdx) => {
                const isCorrectAnswer = ansIdx === correctIdx;
                const isUserChoice = ansIdx === selectedIdx;

                let rowClass = '';
                let iconHTML = '';
                let labelHTML = '';

                if (isCorrectAnswer && isUserChoice) {
                    // User picked the right one
                    rowClass = 'is-correct is-user-correct';
                    iconHTML = `<div class="answer-icon"><i class="fa-solid fa-check"></i></div>`;
                    labelHTML = `<span class="row-label">Your Answer</span>`;
                } else if (isCorrectAnswer) {
                    // Correct answer, not chosen
                    rowClass = 'is-correct';
                    iconHTML = `<div class="answer-icon"><i class="fa-solid fa-check"></i></div>`;
                    labelHTML = `<span class="row-label">Correct Answer</span>`;
                } else if (isUserChoice) {
                    // User's wrong choice
                    rowClass = 'is-user-wrong';
                    iconHTML = `<div class="answer-icon"><i class="fa-solid fa-xmark"></i></div>`;
                    labelHTML = `<span class="row-label">Your Answer</span>`;
                } else {
                    // Plain distractor
                    iconHTML = `<div class="answer-icon" style="background:#E2E8F0;color:#64748B;"><i class="fa-solid fa-minus"></i></div>`;
                }

                answersHTML += `
                    <div class="review-answer-row ${rowClass}">
                        ${iconHTML}
                        <span>${ans.text}</span>
                        ${labelHTML}
                    </div>
                `;
            });

            const unansweredNote = (status === 'unanswered')
                ? `<p class="review-unanswered-note">You did not answer this question.</p>`
                : '';

            // Final item
            const item = document.createElement('div');
            item.className = `review-item ${status}`;
            item.innerHTML = `
                <div class="review-question">
                    <p class="review-question-text">
                        <strong>Q${qIdx + 1}.</strong> ${q.text}
                    </p>
                    ${statusHTML}
                </div>
                <div class="review-answers">
                    ${answersHTML}
                </div>
                ${unansweredNote}
            `;

            reviewList.appendChild(item);
        });
    }


    /* ---------------------------------
       10. EVENT LISTENERS
    --------------------------------- */
    prevBtn.addEventListener('click', goPrev);
    nextBtn.addEventListener('click', goNext);
    markBtn.addEventListener('click', () => toggleMark(currentIndex));
    submitBtn.addEventListener('click', handleSubmit);


    /* ---------------------------------
       11. INITIAL RENDER
    --------------------------------- */
    renderQuestion();
    renderMarkList();
    startTimer();

});