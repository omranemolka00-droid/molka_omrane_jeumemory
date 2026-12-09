// Sélection des éléments HTML
const gameBoard = document.getElementById('game-board');
const movesDisplay = document.getElementById('moves');
const restartBtn = document.getElementById('restart-btn');

// Liste des symboles des cartes
const emojis = ['🚀', '💻', '🎮', '🎧', '🍕', '🌟'];

// Variables du jeu
let flippedCards = [];
let moves = 0;

// Fonction pour mélanger les cartes
function shuffleArray(array) {
    for (let i = array.length - 1; i > 0; i--) {
        let j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
}

// Création d'une carte
function createCard(emoji) {
    const card = document.createElement('div');

    card.classList.add('card');
    card.dataset.value = emoji;
    card.textContent = '?';

    card.addEventListener('click', function() {
        flipCard(card);
    });

    return card;
}

// Retourner une carte
function flipCard(card) {

    if (card.classList.contains('flipped') ||
        card.classList.contains('matched') ||
        flippedCards.length === 2) {
        return;
    }

    card.classList.add('flipped');
    card.textContent = card.dataset.value;

    flippedCards.push(card);

    if (flippedCards.length === 2) {
        moves++;
        movesDisplay.textContent = moves;

        checkMatch();
    }
}

// Vérifier si les deux cartes sont identiques
function checkMatch() {

    const card1 = flippedCards[0];
    const card2 = flippedCards[1];

    if (card1.dataset.value === card2.dataset.value) {

        card1.classList.add('matched');
        card2.classList.add('matched');

        flippedCards = [];

    } else {

        setTimeout(function() {
            card1.classList.remove('flipped');
            card2.classList.remove('flipped');

            card1.textContent = '?';
            card2.textContent = '?';

            flippedCards = [];
        }, 1000);
    }
}

// Initialiser une nouvelle partie
function initGame() {

    gameBoard.innerHTML = '';
    moves = 0;
    flippedCards = [];

    movesDisplay.textContent = '0';

    const cardDeck = [...emojis, ...emojis];

    shuffleArray(cardDeck);

    cardDeck.forEach(function(emoji) {
        const card = createCard(emoji);
        gameBoard.appendChild(card);
    });
}

// Bouton nouvelle partie
restartBtn.addEventListener('click', initGame);

// Lancer le jeu
initGame();
