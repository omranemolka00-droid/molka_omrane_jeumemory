const gameBoard = document.getElementById('game-board');
const movesDisplay = document.getElementById('moves');
const timerDisplay = document.getElementById('timer');
const difficultySelect = document.getElementById('difficulty');
const restartBtn = document.getElementById('restart-btn');
const victoryModal = document.getElementById('victory-modal');
const playAgainBtn = document.getElementById('play-again-btn');
const emojis = ['🚀', '💻', '🎮', '🎧', '🍕', '🌟', '🔥', '⚡', '🎨', '🏆', '🎲', '🛸'];
let cards = [];
let flippedCards = [];
let matchedPairs = 0;
let moves = 0;
let timer = null;
let seconds = 0;
let isGameStarted = false;
let lockBoard = false;
const levels = {
    easy: { pairs: 6, label: 'Facile' },
    medium: { pairs: 8, label: 'Moyen' },
    hard: { pairs: 12, label: 'Difficile' }
};

function initGame() {
    const currentLevel = difficultySelect.value;
    const numPairs = levels[currentLevel].pairs;
    
    clearInterval(timer);
    seconds = 0;
    moves = 0;
    matchedPairs = 0;
    flippedCards = [];
    isGameStarted = false;
    lockBoard = false;
    movesDisplay.textContent = '0';
    timerDisplay.textContent = '00:00';
    victoryModal.classList.add('hidden');
    document.getElementById('new-record-msg').classList.add('hidden');
    gameBoard.className = `game-board ${currentLevel}`;
    updateBestScoreDisplay(currentLevel);
    const selectedEmojis = emojis.slice(0, numPairs);
    const cardDeck = [...selectedEmojis, ...selectedEmojis];
    shuffleArray(cardDeck);
    gameBoard.innerHTML = '';
    cardDeck.forEach((emoji) => {
        const card = createCardElement(emoji);
        gameBoard.appendChild(card);
    });
}


function shuffleArray(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
}
function createCardElement(emoji) {
    const card = document.createElement('div');
    card.classList.add('card');
    card.dataset.value = emoji;

    card.innerHTML = `
        <div class="card-face card-back"></div>
        <div class="card-face card-front">${emoji}</div>
    `;

    card.addEventListener('click', () => handleCardClick(card));
    return card;
}

function handleCardClick(card) {
    if (lockBoard || card.classList.contains('flipped') || card.classList.contains('matched')) {
        return;
    }

    
    if (!isGameStarted) {
        startTimer();
        isGameStarted = true;
    }

    card.classList.add('flipped');
    flippedCards.push(card);

    if (flippedCards.length === 2) {
        incrementMoves();
        checkForMatch();
    }
}

function checkForMatch() {
    lockBoard = true;
    const [card1, card2] = flippedCards;
    const isMatch = card1.dataset.value === card2.dataset.value;

    if (isMatch) {
        disableMatchedCards(card1, card2);
    } else {
        unflipCards(card1, card2);
    }
}

function disableMatchedCards(card1, card2) {
    card1.classList.add('matched');
    card2.classList.add('matched');
    matchedPairs++;
    flippedCards = [];
    lockBoard = false;

    const totalPairs = levels[difficultySelect.value].pairs;
    if (matchedPairs === totalPairs) {
        endGame();
    }
}

function unflipCards(card1, card2) {
    setTimeout(() => {
        card1.classList.remove('flipped');
        card2.classList.remove('flipped');
        flippedCards = [];
        lockBoard = false;
    }, 900);
}

function incrementMoves() {
    moves++;
    movesDisplay.textContent = moves;
}

function startTimer() {
    timer = setInterval(() => {
        seconds++;
        timerDisplay.textContent = formatTime(seconds);
    }, 1000);
}

function formatTime(totalSeconds) {
    const mins = Math.floor(totalSeconds / 60).toString().padStart(2, '0');
    const secs = (totalSeconds % 60).toString().padStart(2, '0');
    return `${mins}:${secs}`;
}

function endGame() {
    clearInterval(timer);
    const currentLevel = difficultySelect.value;
    const isNewRecord = saveBestScore(currentLevel, moves, seconds);

    document.getElementById('modal-level').textContent = levels[currentLevel].label;
    document.getElementById('final-moves').textContent = moves;
    document.getElementById('final-time').textContent = formatTime(seconds);
    
    if (isNewRecord) {
        document.getElementById('new-record-msg').classList.remove('hidden');
    }

    updateBestScoreDisplay(currentLevel);
    setTimeout(() => {
        victoryModal.classList.remove('hidden');
    }, 500);
}

function saveBestScore(level, currentMoves, currentTime) {
    const storageKey = `memory_best_${level}`;
    const savedData = JSON.parse(localStorage.getItem(storageKey));
    let newRecord = false;

    if (!savedData) {
        localStorage.setItem(storageKey, JSON.stringify({ moves: currentMoves, time: currentTime }));
        newRecord = true;
    } else {
        const bestMoves = Math.min(savedData.moves, currentMoves);
        const bestTime = Math.min(savedData.time, currentTime);
        
        if (currentMoves < savedData.moves || currentTime < savedData.time) {
            newRecord = true;
        }
        localStorage.setItem(storageKey, JSON.stringify({ moves: bestMoves, time: bestTime }));
    }
    return newRecord;
}


function updateBestScoreDisplay(level) {
    document.getElementById('current-level-label').textContent = levels[level].label;
    const savedData = JSON.parse(localStorage.getItem(`memory_best_${level}`));
    
    if (savedData) {
        document.getElementById('best-moves').textContent = `${savedData.moves} coups`;
        document.getElementById('best-time').textContent = formatTime(savedData.time);
    } else {
        document.getElementById('best-moves').textContent = '--';
        document.getElementById('best-time').textContent = '--';
    }
}


restartBtn.addEventListener('click', initGame);
playAgainBtn.addEventListener('click', initGame);
difficultySelect.addEventListener('change', initGame);

// Lancement initial au chargement de la page
initGame();
