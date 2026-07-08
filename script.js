/*
=========================================
EVA Deck
Versie : 0.5
Auteur : Kevin & ChatGPT
=========================================
*/

// ================================
// LEVELS / PUNTEN
// ================================

const levels = {
    1: { stars: "★", points: 1, skipPenalty: -1, color: "#3cb371" },
    2: { stars: "★★", points: 2, skipPenalty: -2, color: "#66bb6a" },
    3: { stars: "★★★", points: 4, skipPenalty: -4, color: "#ffb300" },
    4: { stars: "★★★★", points: 6, skipPenalty: -6, color: "#ff7043" },
    5: { stars: "★★★★★", points: 10, skipPenalty: -10, color: "#d80032" }
};

// ================================
// SPELINSTELLINGEN
// ================================

let settings = {
    playerOne: "Eva",
    playerTwo: "Patries",
    totalRounds: 1,
    cardsPerRound: 10
};

// ================================
// SPELSTATUS
// ================================

let currentRound = 1;
let currentCard = null;
let usedCardIds = [];
let cardNumber = 0;
let currentPlayer = "Eva";

let gameState = "closed";

let scores = {
    playerOne: 0,
    playerTwo: 0
};

// ================================
// HTML ELEMENTEN
// ================================

const startScreen = document.getElementById("startScreen");
const gameScreen = document.getElementById("gameScreen");

const startButton = document.getElementById("startButton");

const skipButton = document.getElementById("skipButton");
const approveButton = document.getElementById("approveButton");
const rejectButton = document.getElementById("rejectButton");

const playerOneInput = document.getElementById("playerOne");
const playerTwoInput = document.getElementById("playerTwo");
const roundAmountInput = document.getElementById("roundAmount");
const cardsPerRoundInput = document.getElementById("cardsPerRound");

const categoryChecks = document.querySelectorAll(".categoryCheck");

const gameSubtitle = document.getElementById("gameSubtitle");
const card = document.getElementById("card");
const cardCategory = document.getElementById("cardCategory");
const cardText = document.getElementById("cardText");
const cardsLeft = document.getElementById("cardsLeft");

const roundInfo = document.getElementById("roundInfo");
const turnInfo = document.getElementById("turnInfo");
const cardCounter = document.getElementById("cardCounter");

const playerOneName = document.getElementById("playerOneName");
const playerTwoName = document.getElementById("playerTwoName");

const scoreEva = document.getElementById("scoreEva");
const scorePatries = document.getElementById("scorePatries");

// ================================
// EVENT LISTENERS
// ================================

startButton.addEventListener("click", startGame);
card.addEventListener("click", handleCardClick);
skipButton.addEventListener("click", skipCard);
approveButton.addEventListener("click", approveCard);
rejectButton.addEventListener("click", rejectCard);

// ================================
// START SPEL
// ================================

function startGame() {
    settings.playerOne = playerOneInput.value || "Eva";
    settings.playerTwo = playerTwoInput.value || "Patries";
    settings.totalRounds = parseInt(roundAmountInput.value) || 1;
    settings.cardsPerRound = parseInt(cardsPerRoundInput.value) || 10;

    currentRound = 1;
    currentCard = null;
    usedCardIds = [];
    cardNumber = 0;
    currentPlayer = settings.playerOne;
    gameState = "closed";

    scores.playerOne = 0;
    scores.playerTwo = 0;

    playerOneName.innerText = settings.playerOne;
    playerTwoName.innerText = settings.playerTwo;

    startScreen.classList.add("hidden");
    gameScreen.classList.remove("hidden");

    hideActionButtons();

    card.classList.remove("flipped");
    cardCategory.innerText = "EVA";
    cardCategory.style.color = "#d80032";
    cardText.innerText = `${currentPlayer} is aan zet. Tik op de kaart.`;

    updateScreen();
}

// ================================
// KAART KLIKKEN
// ================================

function handleCardClick() {
    if (gameState !== "closed") {
        return;
    }

    drawCard();
}

// ================================
// CATEGORIEËN EN KAARTEN
// ================================

function getActiveCategories() {
    const activeCategories = [];

    categoryChecks.forEach(check => {
        if (check.checked) {
            activeCategories.push(check.value);
        }
    });

    return activeCategories;
}

function getAvailableCards() {
    const activeCategories = getActiveCategories();

    if (activeCategories.length === 0) {
        return [];
    }

    return cards.filter(cardItem =>
        cardItem.enabled !== false &&
        activeCategories.includes(cardItem.category) &&
        !usedCardIds.includes(cardItem.id)
    );
}

// ================================
// KAART TREKKEN
// ================================

function drawCard() {
    gameState = "busy";

    const availableCards = getAvailableCards();

    if (cardNumber >= settings.cardsPerRound) {
        showEndOfRound();
        return;
    }

    if (availableCards.length === 0) {
        cardCategory.innerText = "Geen kaarten";
        cardCategory.style.color = "#d80032";
        cardText.innerText = "Geen kaarten beschikbaar in de geselecteerde categorieën.";
        card.classList.add("flipped");
        gameState = "open";
        return;
    }

    currentCard = availableCards[Math.floor(Math.random() * availableCards.length)];
    usedCardIds.push(currentCard.id);
    cardNumber++;

    const level = levels[currentCard.level];

    cardCategory.innerText = currentCard.category + "\n" + level.stars;
    cardCategory.style.color = level.color;
    cardText.innerText = currentCard.text;

    updateScreen();

    card.classList.add("flipped");

    setTimeout(() => {
        showActionButtons();
        gameState = "open";
    }, 850);
}

// ================================
// BEOORDELING
// ================================

function approveCard() {
    if (gameState !== "open" || !currentCard) {
        return;
    }

    const level = levels[currentCard.level];

    if (currentPlayer === settings.playerOne) {
        scores.playerOne += level.points;
    } else {
        scores.playerTwo += level.points;
    }

    cardCategory.innerText = "Goedgekeurd";
    cardCategory.style.color = "#3cb371";
    cardText.innerText = `+${level.points} punten`;

    updateScreen();
    closeCardAndNextTurn();
}

function rejectCard() {
    if (gameState !== "open" || !currentCard) {
        return;
    }

    cardCategory.innerText = "Geen punt";
    cardCategory.style.color = "#d80032";
    cardText.innerText = "Deze kaart levert geen punten op.";

    updateScreen();
    closeCardAndNextTurn();
}

function skipCard() {
    if (gameState !== "open" || !currentCard) {
        return;
    }

    const level = levels[currentCard.level];

    if (currentPlayer === settings.playerOne) {
        scores.playerOne += level.skipPenalty;
    } else {
        scores.playerTwo += level.skipPenalty;
    }

    cardCategory.innerText = "Nieuwe kaart";
    cardCategory.style.color = "#ffb300";
    cardText.innerText = `${level.skipPenalty} punten`;

    updateScreen();

    closeCardAndDrawAgain();
}

// ================================
// KAART SLUITEN
// ================================

function closeCardAndNextTurn() {
    gameState = "busy";
    hideActionButtons();

    setTimeout(() => {
        card.classList.remove("flipped");

        setTimeout(() => {
            currentCard = null;

            if (cardNumber >= settings.cardsPerRound) {
                showEndOfRound();
                return;
            }

            switchPlayer();

            cardCategory.innerText = "EVA";
            cardCategory.style.color = "#d80032";
            cardText.innerText = `${currentPlayer} is aan zet. Tik op de kaart.`;

            updateScreen();
            gameState = "closed";
        }, 850);
    }, 900);
}

function closeCardAndDrawAgain() {
    gameState = "busy";
    hideActionButtons();

    setTimeout(() => {
        card.classList.remove("flipped");

        setTimeout(() => {
            currentCard = null;
            gameState = "closed";
            drawCard();
        }, 850);
    }, 900);
}

function switchPlayer() {
    currentPlayer =
        currentPlayer === settings.playerOne
            ? settings.playerTwo
            : settings.playerOne;
}

// ================================
// EINDE RONDE / EINDE SPEL
// ================================

function showEndOfRound() {
    gameState = "busy";
    hideActionButtons();

    card.classList.add("flipped");

    if (currentRound < settings.totalRounds) {
        cardCategory.innerText = "Ronde klaar";
        cardCategory.style.color = "#d80032";
        cardText.innerText = `Ronde ${currentRound} is klaar. Tik op de kaart voor ronde ${currentRound + 1}.`;

        currentRound++;
        cardNumber = 0;
        currentCard = null;
        currentPlayer = settings.playerOne;
        gameState = "closed";

        updateScreen();
        return;
    }

    let winnerText = "";

    if (scores.playerOne > scores.playerTwo) {
        winnerText = `${settings.playerOne} wint het spel.`;
    } else if (scores.playerTwo > scores.playerOne) {
        winnerText = `${settings.playerTwo} wint het spel.`;
    } else {
        winnerText = "Gelijkspel.";
    }

    cardCategory.innerText = "Eindstand";
    cardCategory.style.color = "#d80032";
    cardText.innerText = `${winnerText}\n${settings.playerOne}: ${scores.playerOne} - ${settings.playerTwo}: ${scores.playerTwo}`;

    updateScreen();
    gameState = "finished";
}

// ================================
// KNOPPEN TONEN / VERBERGEN
// ================================

function showActionButtons() {
    skipButton.classList.remove("hiddenButton");
    approveButton.classList.remove("hiddenButton");
    rejectButton.classList.remove("hiddenButton");
}

function hideActionButtons() {
    skipButton.classList.add("hiddenButton");
    approveButton.classList.add("hiddenButton");
    rejectButton.classList.add("hiddenButton");
}

// ================================
// SCHERM BIJWERKEN
// ================================

function updateScreen() {
    const availableCards = getAvailableCards();

    gameSubtitle.innerText = `Ronde ${currentRound}`;
    roundInfo.innerText = `Ronde ${currentRound} van ${settings.totalRounds}`;
    turnInfo.innerText = `${currentPlayer} is aan zet`;
    cardCounter.innerText = `Kaart ${cardNumber} van ${settings.cardsPerRound}`;

    scoreEva.innerText = scores.playerOne;
    scorePatries.innerText = scores.playerTwo;

    cardsLeft.innerText = `Beschikbare kaarten: ${availableCards.length}`;
}
if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("./service-worker.js");
}