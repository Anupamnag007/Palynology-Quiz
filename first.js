const configContainer = document.querySelector(".config-container");
const quizContainer = document.querySelector(".quiz-container");
const answerOptions = document.querySelector(".answer-options");
const nextQuestionBtn = document.querySelector(".next-question-btn");
const questionStatus = document.querySelector(".question-status");
const timerDisplay = document.querySelector(".time-duration");
const resultContainer = document.querySelector(".result-container");

const QUIZ_TIME_LIMIT = 15;
let currentTime = QUIZ_TIME_LIMIT;
let timer = null;
let quizCategory = "programming";
let numberOfQuestion = 5;
let currentQuestion = null;
const questionIndexHistory = [];
let correctAnswersCount = 0;

const showQuizResult = () => {
    quizContainer.style.display = "none";
    resultContainer.style.display = "block";

    const resultText = `You answered <b>${correctAnswersCount}</b> out of <b>${numberOfQuestion}</b> questions correctly. Great effort!`;
    document.querySelector(".result-message").innerHTML = resultText;
};

const resetTimer = () => {
    clearInterval(timer);
    currentTime = QUIZ_TIME_LIMIT;
    timerDisplay.textContent = `${currentTime}s`;
};

const startTimer = () => {
    timer = setInterval(() => {
        currentTime--;
        timerDisplay.textContent = `${currentTime}s`;

        if (currentTime <= 0) {
            clearInterval(timer);
            highlightCorrectAnswer();
            nextQuestionBtn.style.visibility = "visible";

            // Fix here: Removed dark background, set transparent to avoid ugly black box
            quizContainer.querySelector(".quiz-title").style.background = "transparent";

            answerOptions.querySelectorAll(".answer-option").forEach(option => {
                option.style.pointerEvents = "none";
            });
        }
    }, 1000);
};

const getRandomQuestion = () => {
    const categoryQuestions = questions.find(cat =>
        cat.category.toLowerCase() === quizCategory.toLowerCase()
    )?.questions || [];

    if (questionIndexHistory.length >= Math.min(categoryQuestions.length, numberOfQuestion)) {
        return showQuizResult();
    }

    const availableQuestions = categoryQuestions.filter((_, index) => !questionIndexHistory.includes(index));
    const randomQuestion = availableQuestions[Math.floor(Math.random() * availableQuestions.length)];

    questionIndexHistory.push(categoryQuestions.indexOf(randomQuestion));
    return randomQuestion;
};

const highlightCorrectAnswer = () => {
    const correctOption = answerOptions.querySelectorAll(".answer-option")[currentQuestion.correctAnswer];
    correctOption.classList.add("correct");
    const iconHTML = `<span class="material-symbols-rounded">check_circle</span>`;
    correctOption.insertAdjacentHTML("beforeend", iconHTML);
};

const handleAnswer = (option, answerIndex) => {
    clearInterval(timer);
    const isCorrect = currentQuestion.correctAnswer === answerIndex;
    option.classList.add(isCorrect ? 'correct' : 'incorrect');

    if (!isCorrect) {
        highlightCorrectAnswer();
    } else {
        correctAnswersCount++;
    }

    const iconHTML = `<span class="material-symbols-rounded">${isCorrect ? 'check_circle' : 'cancel'}</span>`;
    option.insertAdjacentHTML("beforeend", iconHTML);

    answerOptions.querySelectorAll(".answer-option").forEach(option => {
        option.style.pointerEvents = "none";
    });

    nextQuestionBtn.style.visibility = "visible";
};

const renderQuestion = () => {
    currentQuestion = getRandomQuestion();
    if (!currentQuestion) return;

    resetTimer();
    startTimer();

    answerOptions.innerHTML = "";
    nextQuestionBtn.style.visibility = "hidden";
    quizContainer.querySelector(".quiz-title").style.background = "transparent";
    document.querySelector(".question-text").textContent = currentQuestion.question;
    questionStatus.innerHTML = `<b>${questionIndexHistory.length}</b> of <b>${numberOfQuestion}</b> Question`;

    currentQuestion.options.forEach((option, index) => {
        const li = document.createElement("li");
        li.classList.add("answer-option");
        li.textContent = option;
        answerOptions.appendChild(li);
        li.addEventListener("click", () => handleAnswer(li, index));
    });
};

const startQuiz = () => {
    // Get selected category and number of questions from new class names
    const selectedCategoryBtn = document.querySelector(".category-btn.active");
    const selectedQuestionBtn = document.querySelector(".question-btn.active");

    quizCategory = selectedCategoryBtn.textContent.toLowerCase();
    numberOfQuestion = parseInt(selectedQuestionBtn.textContent);

    const categoryData = questions.find(cat => cat.category.toLowerCase() === quizCategory);

    // Guard clause: not enough questions
    if (!categoryData || categoryData.questions.length < numberOfQuestion) {
        alert(`Only ${categoryData?.questions.length || 0} questions are available in "${quizCategory}". Please select fewer questions.`);
        return;
    }

    configContainer.style.display = "none";
    quizContainer.style.display = "block";

    renderQuestion();
};


//--------------
// ✅ Handle category selection
const categoryButtons = document.querySelectorAll(".category-btn");
categoryButtons.forEach(button => {
    button.addEventListener("click", () => {
        categoryButtons.forEach(btn => btn.classList.remove("active"));
        button.classList.add("active");
    });
});

// ✅ Handle question count selection
const questionButtons = document.querySelectorAll(".question-btn");
questionButtons.forEach(button => {
    button.addEventListener("click", () => {
        questionButtons.forEach(btn => btn.classList.remove("active"));
        button.classList.add("active");
    });
});
//---------------


const resetQuiz = () => {
    resetTimer();
    correctAnswersCount = 0;
    questionIndexHistory.length = 0;
    configContainer.style.display = "block";
    quizContainer.style.display = "none";
    resultContainer.style.display = "none";
};

nextQuestionBtn.addEventListener("click", renderQuestion);
document.querySelector(".try-again-btn").addEventListener("click", resetQuiz);
document.querySelector(".start-quiz-btn").addEventListener("click", startQuiz);
