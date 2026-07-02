// --- Game State Variables ---
let turnO = true;
let n = 6; 
let boardMatrix = []; 
let totalMoves = 0;
let scores = { O: 0, X: 0 };
let scoredLines = new Set(); 
let playerOName = "Player O";
let playerXName = "Player X";

// --- DOM Elements ---
const startBtn = document.querySelector("#start-btn");
const gridSizeInput = document.querySelector("#grid-size");
const btnMinus = document.querySelector("#btn-minus");
const btnPlus = document.querySelector("#btn-plus");
const p1Input = document.querySelector("#player1-name");
const p2Input = document.querySelector("#player2-name");

const setupContainer = document.querySelector("#setup-container");
const gameWrapper = document.querySelector("#game-wrapper");
const gameBoard = document.querySelector("#game-board");
const controls = document.querySelector("#controls");

const labelO = document.querySelector("#label-O");
const labelX = document.querySelector("#label-X");
const scoreODisplay = document.querySelector("#score-O");
const scoreXDisplay = document.querySelector("#score-X");
const turnIndicatorO = document.querySelector("#turn-O");
const turnIndicatorX = document.querySelector("#turn-X");

const resetBtn = document.querySelector("#reset-btn");
const newGameBtn = document.querySelector("#new-game-btn");
const msgNewBtn = document.querySelector("#msg-new-btn");
const msgContainer = document.querySelector(".msg-container");
const msg = document.querySelector("#msg");

const battleIntro = document.querySelector("#battle-intro");
const vsP1 = document.querySelector("#vs-p1");
const vsP2 = document.querySelector("#vs-p2");

// --- Grid Size +/- Button Logic ---
let currentGridSize = 6;
btnMinus.addEventListener("click", () => {
    if (currentGridSize > 3) {
        currentGridSize--;
        gridSizeInput.value = currentGridSize;
    }
});

btnPlus.addEventListener("click", () => {
    if (currentGridSize < 15) {
        currentGridSize++;
        gridSizeInput.value = currentGridSize;
    }
});

// --- Turn Indicator Logic ---
function updateTurnIndicator() {
    if (turnO) {
        turnIndicatorO.classList.add("active");
        turnIndicatorX.classList.remove("active");
    } else {
        turnIndicatorX.classList.add("active");
        turnIndicatorO.classList.remove("active");
    }
}

// --- Game Initialization & Intro ---
startBtn.addEventListener("click", () => {
    n = parseInt(gridSizeInput.value);
    
    playerOName = p1Input.value.trim() || "Player O";
    playerXName = p2Input.value.trim() || "Player X";
    
    labelO.innerText = playerOName;
    labelX.innerText = playerXName;
    vsP1.innerText = playerOName;
    vsP2.innerText = playerXName;

    setupContainer.classList.add("hide");
    battleIntro.classList.remove("hide");
    battleIntro.classList.add("play");

    setTimeout(() => {
        battleIntro.classList.add("hide"); 
        battleIntro.classList.remove("play"); 
        
        initGame(); 
        gameWrapper.classList.remove("hide"); 
        controls.classList.remove("hide"); 
    }, 5000); 
});

function initGame() {
    turnO = true;
    totalMoves = 0;
    scores = { O: 0, X: 0 };
    scoredLines.clear();
    
    scoreODisplay.innerText = "0";
    scoreXDisplay.innerText = "0";
    
    boardMatrix = Array(n).fill(null).map(() => Array(n).fill(""));
    gameBoard.style.setProperty("--grid-size", n);
    gameBoard.innerHTML = ""; 

    for (let r = 0; r < n; r++) {
        for (let c = 0; c < n; c++) {
            let box = document.createElement("button");
            box.classList.add("box");
            box.dataset.row = r;
            box.dataset.col = c;
            
            box.addEventListener("click", () => handleBoxClick(box, r, c));
            gameBoard.appendChild(box);
        }
    }
    
    msgContainer.classList.add("hide");
    updateTurnIndicator(); // Show who goes first
}

// --- Gameplay Logic ---
function handleBoxClick(box, r, c) {
    if (boardMatrix[r][c] !== "") return;

    let currentPlayer = turnO ? "O" : "X";
    boardMatrix[r][c] = currentPlayer;
    box.innerText = currentPlayer;
    box.disabled = true;

    totalMoves++;
    checkScores(); 
    
    if (totalMoves === n * n) {
        endGame();
    } else {
        turnO = !turnO; 
        updateTurnIndicator(); // Switch the turn indicator
    }
}

// --- Scoring & Line Drawing Algorithm ---
function checkScores() {
    const directions = [ [0, 1], [1, 0], [1, 1], [-1, 1] ];
    let scoredThisTurn = false;
    let lastScoringPlayer = null;

    for (let r = 0; r < n; r++) {
        for (let c = 0; c < n; c++) {
            let player = boardMatrix[r][c];
            if (player === "") continue;

            for (let [dr, dc] of directions) {
                let r2 = r + dr, c2 = c + dc;
                let r3 = r + 2 * dr, c3 = c + 2 * dc;

                if (r3 >= 0 && r3 < n && c3 >= 0 && c3 < n) {
                    if (boardMatrix[r2][c2] === player && boardMatrix[r3][c3] === player) {
                        
                        let lineKey = `${r},${c}|${r2},${c2}|${r3},${c3}`;
                        
                        if (!scoredLines.has(lineKey)) {
                            scoredLines.add(lineKey);
                            scores[player]++;
                            scoredThisTurn = true;
                            lastScoringPlayer = player;
                            drawLine(r, c, r3, c3);
                        }
                    }
                }
            }
        }
    }

    if (scoredThisTurn) {
        updateScoreDisplay(lastScoringPlayer);
    }
}

function drawLine(r1, c1, r2, c2) {
    let startBox = document.querySelector(`.box[data-row='${r1}'][data-col='${c1}']`);
    let endBox = document.querySelector(`.box[data-row='${r2}'][data-col='${c2}']`);
    
    let boardRect = gameBoard.getBoundingClientRect();
    let startRect = startBox.getBoundingClientRect();
    let endRect = endBox.getBoundingClientRect();
    
    let x1 = startRect.left - boardRect.left + (startRect.width / 2);
    let y1 = startRect.top - boardRect.top + (startRect.height / 2);
    let x2 = endRect.left - boardRect.left + (endRect.width / 2);
    let y2 = endRect.top - boardRect.top + (endRect.height / 2);
    
    let length = Math.hypot(x2 - x1, y2 - y1);
    let angle = Math.atan2(y2 - y1, x2 - x1) * (180 / Math.PI);
    
    let line = document.createElement("div");
    line.classList.add("win-line");
    line.style.width = `${length}px`; 
    line.style.left = `${x1}px`;
    line.style.top = `${y1}px`;
    line.style.transform = `rotate(${angle}deg)`;
    
    gameBoard.appendChild(line);
}

function updateScoreDisplay(player) {
    scoreODisplay.innerText = scores.O;
    scoreXDisplay.innerText = scores.X;

    let activeDisplay = player === "O" ? scoreODisplay : scoreXDisplay;
    
    activeDisplay.classList.remove("score-pop");
    void activeDisplay.offsetWidth; 
    activeDisplay.classList.add("score-pop");
}

// --- End Game & Resets ---
function endGame() {
    let winnerText = "";
    if (scores.O > scores.X) {
        winnerText = `${playerOName} Wins Match!`;
    } else if (scores.X > scores.O) {
        winnerText = `${playerXName} Wins Match!`;
    } else {
        winnerText = "It's a Tie Match!";
    }

    // Hide turn indicators when the game is over
    turnIndicatorO.classList.remove("active");
    turnIndicatorX.classList.remove("active");

    msg.innerText = winnerText;
    setTimeout(() => { msgContainer.classList.remove("hide"); }, 600);
}

function returnToSetup() {
    setupContainer.classList.remove("hide");
    gameWrapper.classList.add("hide");
    controls.classList.add("hide");
    msgContainer.classList.add("hide");
}

resetBtn.addEventListener("click", initGame);
newGameBtn.addEventListener("click", returnToSetup);
msgNewBtn.addEventListener("click", returnToSetup);