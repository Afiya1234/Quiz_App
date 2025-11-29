// -----------------
// QUIZ QUESTIONS
// -----------------
const questionBank = {
    html: [
        {
            question: "What does HTML stand for?",
            options: ["Hyper Text Markup Language", "High Text Makeup Language", "Hyper Transfer Markup Link", "Home Tool Markup Language"],
            answer: "Hyper Text Markup Language"
        },
        {
            question: "Which HTML tag is used for the largest heading?",
            options: ["<h6>", "<h1>", "<head>", "<title>"],
            answer: "<h1>"
        },
        {
            question: "Which tag is used to insert an image?",
            options: ["<img>", "<pic>", "<src>", "<image>"],
            answer: "<img>"
        }
    ],
    css: [
        {
            question: "Which language is used for styling web pages?",
            options: ["HTML", "CSS", "JavaScript", "PHP"],
            answer: "CSS"
        },
        {
            question: "Which CSS property controls the text size?",
            options: ["font-style", "text-size", "font-size", "size"],
            answer: "font-size"
        },
        {
            question: "How do you write a comment in CSS?",
            options: ["/* comment */", "// comment", "# comment", "<!-- comment -->"],
            answer: "/* comment */"
        }
    ],
    js: [
        {
            question: "JavaScript is a ___ language.",
            options: ["Programming", "Markup", "Styling", "Database"],
            answer: "Programming"
        },
        {
            question: "Which keyword is used to define a variable in JS?",
            options: ["var", "let", "const", "All of the above"],
            answer: "All of the above"
        },
        {
            question: "Which method prints output to the console?",
            options: ["console.write()", "console.output()", "console.log()", "print()"],
            answer: "console.log()"
        }
    ],
    general: [
        {
            question: "Which planet is known as the Red Planet?",
            options: ["Earth", "Venus", "Mars", "Jupiter"],
            answer: "Mars"
        },
        {
            question: "National animal of India?",
            options: ["Elephant", "Lion", "Tiger", "Peacock"],
            answer: "Tiger"
        },
        {
            question: "Fastest land animal?",
            options: ["Cheetah", "Leopard", "Tiger", "Lion"],
            answer: "Cheetah"
        }
    ]
};

// -----------------
// DOM ELEMENTS
// -----------------
const startScreen = document.getElementById("startScreen");
const quizScreen = document.getElementById("quizScreen");
const resultScreen = document.getElementById("resultScreen");
const reviewScreen = document.getElementById("reviewScreen");

const categorySelect = document.getElementById("categorySelect");
const difficultySelect = document.getElementById("difficultySelect");
const startBtn = document.getElementById("startBtn");

const questionEl = document.getElementById("question");
const optionsEl = document.getElementById("options");
const nextBtn = document.getElementById("nextBtn");

const timerEl = document.getElementById("timer");
const globalTimerEl = document.getElementById("globalTimer");

const progressFill = document.getElementById("progressFill");
const questionCount = document.getElementById("questionCount");

const finalScore = document.getElementById("finalScore");
const bestScore = document.getElementById("bestScore");

const reviewContainer = document.getElementById("reviewContainer");

const restartBtn = document.getElementById("restartBtn");
const reviewBtn = document.getElementById("reviewBtn");
const homeBtn = document.getElementById("homeBtn");

const correctSound = document.getElementById("correctSound");
const wrongSound = document.getElementById("wrongSound");
const soundToggle = document.getElementById("soundToggle");

let questions = [];
let index = 0;
let score = 0;
let selectedAnswer = "";
let timer;
let timeLeft = 20;
let globalTime = 0;
let globalTimer;
let reviewList = [];

// -------------------------
// START QUIZ
// -------------------------
startBtn.onclick = () => {
    const category = categorySelect.value;
    const difficulty = difficultySelect.value;

    questions = [...questionBank[category]];

    if (difficulty === "medium") questions.push(...questions);
    if (difficulty === "hard") questions.push(...questions, ...questions);

    shuffleArray(questions);

    startScreen.classList.remove("active");
    quizScreen.classList.add("active");

    index = 0;
    score = 0;
    globalTime = 0;

    startGlobalTimer();
    loadQuestion();
};

// -------------------------
// LOAD QUESTION
// -------------------------
function loadQuestion() {
    clearInterval(timer);
    timeLeft = 20;
    timerEl.innerText = `${timeLeft}s`;
    startTimer();

    const q = questions[index];

    questionCount.innerText = `Question ${index + 1} / ${questions.length}`;
    progressFill.style.width = ((index + 1) / questions.length) * 100 + "%";

    questionEl.innerText = q.question;

    optionsEl.innerHTML = "";
    selectedAnswer = "";

    let shuffledOptions = [...q.options];
    shuffleArray(shuffledOptions);

    shuffledOptions.forEach(option => {
        const div = document.createElement("div");
        div.classList.add("option");
        div.innerText = option;

        div.onclick = () => handleOptionClick(div, option, q.answer);
        optionsEl.appendChild(div);
    });
}

// -------------------------
// HANDLE OPTION CLICK
// -------------------------
function handleOptionClick(div, option, correct) {
    if (selectedAnswer) return;
    selectedAnswer = option;

    if (option === correct) {
        div.classList.add("correct");
        score++;
        if (soundToggle.checked) correctSound.play();
    } else {
        div.classList.add("wrong");
        if (soundToggle.checked) wrongSound.play();
    }

    reviewList.push({
        question: questions[index].question,
        correct,
        selected: option
    });

    document.querySelectorAll(".option").forEach(o => o.style.pointerEvents = "none");
}

// -------------------------
// TIMER
// -------------------------
function startTimer() {
    timer = setInterval(() => {
        timeLeft--;
        timerEl.innerText = `${timeLeft}s`;

        if (timeLeft <= 0) {
            clearInterval(timer);
            nextBtn.click();
        }
    }, 1000);
}

// -------------------------
// GLOBAL TIMER
// -------------------------
function startGlobalTimer() {
    globalTimer = setInterval(() => {
        globalTime++;
        let min = Math.floor(globalTime / 60);
        let sec = globalTime % 60;
        globalTimerEl.innerText = `${min}:${sec < 10 ? "0" : ""}${sec}`;
    }, 1000);
}

// -------------------------
// NEXT BUTTON
// -------------------------
nextBtn.onclick = () => {
    index++;
    if (index < questions.length) {
        loadQuestion();
    } else {
        endQuiz();
    }
};

// -------------------------
// END QUIZ
// -------------------------
function endQuiz() {
    clearInterval(timer);
    clearInterval(globalTimer);

    quizScreen.classList.remove("active");
    resultScreen.classList.add("active");

    finalScore.innerText = `You scored ${score} / ${questions.length}`;

    let high = localStorage.getItem("bestScore") || 0;
    if (score > high) {
        localStorage.setItem("bestScore", score);
        high = score;
    }

    bestScore.innerText = `Best Score: ${high}`;

    runConfetti();
}

// -------------------------
// REVIEW ANSWERS
// -------------------------
reviewBtn.onclick = () => {
    resultScreen.classList.remove("active");
    reviewScreen.classList.add("active");

    reviewContainer.innerHTML = "";

    reviewList.forEach((item, i) => {
        const div = document.createElement("div");
        div.classList.add("review-box");

        div.innerHTML = `
            <h3>${i + 1}. ${item.question}</h3>
            <p>Your answer: <b style="color:${item.selected === item.correct ? "green" : "red"}">${item.selected}</b></p>
            <p>Correct answer: <b style="color:green">${item.correct}</b></p>
        `;

        reviewContainer.appendChild(div);
    });
};

// -------------------------
// HOME BUTTON
// -------------------------
homeBtn.onclick = () => {
    reviewScreen.classList.remove("active");
    startScreen.classList.add("active");
};

// -------------------------
// RESTART QUIZ
// -------------------------
restartBtn.onclick = () => {
    resultScreen.classList.remove("active");
    startScreen.classList.add("active");
};

// -------------------------
// DARK MODE
// -------------------------
document.getElementById("themeToggle").onchange = () => {
    document.body.classList.toggle("dark");
};

// -------------------------
// SHUFFLE ARRAY
// -------------------------
function shuffleArray(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
    }
}

// -------------------------
// CONFETTI
// -------------------------
function runConfetti() {
    const duration = 3 * 1000;
    const end = Date.now() + duration;

    (function frame() {
        confetti({
            particleCount: 5,
            angle: 60,
            spread: 55,
            origin: { x: 0 }
        });
        confetti({
            particleCount: 5,
            angle: 120,
            spread: 55,
            origin: { x: 1 }
        });

        if (Date.now() < end) requestAnimationFrame(frame);
    })();
}


