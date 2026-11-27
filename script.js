const cells = document.querySelectorAll(".cell");
const statusText = document.getElementById("status");
const resetBtn = document.getElementById("reset-btn");
const modeSelect = document.getElementById("mode");
const scoreXEl = document.getElementById("score-x");
const scoreOEl = document.getElementById("score-o");
const scoreDrawEl = document.getElementById("score-draw");

const WINNING_COMBINATIONS = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    [0, 4, 8],
    [2, 4, 6],
];

let board = Array(9).fill(null);
let currentPlayer = "X";
let gameActive = true;
let scores = { X: 0, O: 0, draw: 0 };

function handleCellClick(e) {
    const cell = e.target;
    const index = Number(cell.dataset.index);

    if (!gameActive || board[index] !== null) return;

    makeMove(index, currentPlayer);

    if (gameActive && modeSelect.value === "ai" && currentPlayer === "O") {
        gameActive = false; // Brief lock while computer "thinks"
        setTimeout(() => {
            const aiIndex = chooseComputerMove();
            gameActive = true;
            if (aiIndex !== null) {
                makeMove(aiIndex, "O");
            }
        }, 250);
    }
}

function makeMove(index, player) {
    board[index] = player;
    const cell = cells[index];
    cell.textContent = player;
    cell.disabled = true;

    const winCombo = checkWin(player);
    if (winCombo) {
        gameActive = false;
        highlightWin(winCombo);
        scores[player] += 1;
        updateScoreboard();
        statusText.textContent =
            modeSelect.value === "ai" && player === "O"
                ? "Computer (O) wins!"
                : `Player ${player} wins!`;
        return;
    }

    if (board.every((val) => val !== null)) {
        gameActive = false;
        scores.draw += 1;
        updateScoreboard();
        statusText.textContent = "It's a draw!";
        return;
    }

    currentPlayer = player === "X" ? "O" : "X";
    statusText.textContent =
        modeSelect.value === "ai" && currentPlayer === "O"
            ? "Computer (O) is thinking..."
            : `Player ${currentPlayer}'s turn`;
}

function checkWin(player) {
    return (
        WINNING_COMBINATIONS.find((combo) =>
            combo.every((index) => board[index] === player)
        ) || null
    );
}

function highlightWin(combo) {
    combo.forEach((index) => cells[index].classList.add("win"));
    cells.forEach((cell) => (cell.disabled = true));
}

function chooseComputerMove() {
    const available = board
        .map((val, idx) => (val === null ? idx : null))
        .filter((idx) => idx !== null);

    if (available.length === 0) return null;

    // 1. Win if possible
    for (const idx of available) {
        board[idx] = "O";
        if (checkWin("O")) {
            board[idx] = null;
            return idx;
        }
        board[idx] = null;
    }

    // 2. Block X if X is about to win
    for (const idx of available) {
        board[idx] = "X";
        if (checkWin("X")) {
            board[idx] = null;
            return idx;
        }
        board[idx] = null;
    }

    // 3. Take center if open, otherwise random available cell
    if (board[4] === null) return 4;
    return available[Math.floor(Math.random() * available.length)];
}

function updateScoreboard() {
    scoreXEl.textContent = scores.X;
    scoreOEl.textContent = scores.O;
    scoreDrawEl.textContent = scores.draw;
}

function resetGame() {
    board = Array(9).fill(null);
    currentPlayer = "X";
    gameActive = true;
    statusText.textContent = "Player X's turn";

    cells.forEach((cell) => {
        cell.textContent = "";
        cell.disabled = false;
        cell.classList.remove("win");
    });
}

cells.forEach((cell) => cell.addEventListener("click", handleCellClick));
resetBtn.addEventListener("click", resetGame);
modeSelect.addEventListener("change", resetGame);