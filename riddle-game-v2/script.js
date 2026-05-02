document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const startScreen = document.getElementById('start-screen');
    const settingsScreen = document.getElementById('settings-screen');
    const gameScreen = document.getElementById('game-screen');
    const resultScreen = document.getElementById('result-screen');
    
    // Start Screen Elements
    const btnSingle = document.getElementById('btn-single-player');
    const btnMulti = document.getElementById('btn-multi-player');
    const player2Input = document.getElementById('player2-input');
    const btnToSettings = document.getElementById('btn-to-settings');
    const p1NameInput = document.getElementById('player1-name');
    const p2NameInput = document.getElementById('player2-name');

    // Settings Screen Elements
    const btnBackStart = document.getElementById('btn-back-start');
    const btnStartGame = document.getElementById('btn-start-game');
    const settingNumRiddles = document.getElementById('setting-num-riddles');
    const settingTimer = document.getElementById('setting-timer');
    const settingHints = document.getElementById('setting-hints');
    const settingOptions = document.getElementById('setting-options');

    // Game Screen Elements
    const turnIndicator = document.getElementById('turn-indicator');
    const timerDisplay = document.getElementById('timer-display');
    const scoreIndicator = document.getElementById('score-indicator');
    const progressBar = document.getElementById('game-progress');
    const riddleQuestion = document.getElementById('riddle-question');
    const hintContainer = document.getElementById('hint-container');
    const hintText = document.getElementById('hint-text');
    const optionsContainer = document.getElementById('options-container');
    const textInputContainer = document.getElementById('text-input-container');
    const answerInput = document.getElementById('answer-input');
    const btnSubmitAnswer = document.getElementById('btn-submit-answer');
    const btnUseHint = document.getElementById('btn-use-hint');
    const hintsLeftSpan = document.getElementById('hints-left');

    // Modal Elements
    const factModal = document.getElementById('fact-modal');
    const modalResultTitle = document.getElementById('modal-result-title');
    const modalCorrectAnswer = document.getElementById('modal-correct-answer');
    const modalFunFact = document.getElementById('modal-fun-fact');
    const btnNextRiddle = document.getElementById('btn-next-riddle');

    // Result Screen Elements
    const winnerAnnouncement = document.getElementById('winner-announcement');
    const finalScoresContainer = document.getElementById('final-scores-container');
    const btnPlayAgain = document.getElementById('btn-play-again');

    // State Variables
    let riddlesDatabase = [];
    let gameRiddles = [];
    let state = {
        isMultiplayer: false,
        players: [], // {name: '...', score: 0}
        settings: {
            numRiddles: 5,
            timerLength: 30,
            hintsAllowed: 3,
            showOptions: true
        },
        currentPlayerIndex: 0,
        currentRiddleIndex: 0, // overall progression
        hintsLeft: 3,
        timerId: null,
        timeRemaining: 0,
        currentRiddle: null
    };

    // Load Riddles
    fetch('riddles.json')
        .then(response => response.json())
        .then(data => {
            riddlesDatabase = data;
            console.log(`Loaded ${data.length} riddles`);
        })
        .catch(err => {
            console.error("Failed to load riddles", err);
            // Fallback riddle just in case
            riddlesDatabase = [{
                question: "I speak without a mouth and hear without ears.",
                answer: "An echo",
                options: ["An echo", "A ghost", "The wind", "A whisper"],
                hint: "Sound bouncing.",
                funFact: "Echoes need hard surfaces."
            }];
        });

    // Helper functions
    function showScreen(screen) {
        [startScreen, settingsScreen, gameScreen, resultScreen].forEach(s => s.classList.add('hidden'));
        screen.classList.remove('hidden');
    }

    // Event Listeners - Start Screen
    btnSingle.addEventListener('click', () => {
        state.isMultiplayer = false;
        btnSingle.classList.add('active');
        btnMulti.classList.remove('active');
        player2Input.classList.add('hidden');
    });

    btnMulti.addEventListener('click', () => {
        state.isMultiplayer = true;
        btnMulti.classList.add('active');
        btnSingle.classList.remove('active');
        player2Input.classList.remove('hidden');
    });

    btnToSettings.addEventListener('click', () => {
        const p1 = p1NameInput.value.trim() || "Player 1";
        const p2 = p2NameInput.value.trim() || "Player 2";
        
        state.players = [{ name: p1, score: 0 }];
        if (state.isMultiplayer) {
            state.players.push({ name: p2, score: 0 });
        }
        
        showScreen(settingsScreen);
    });

    // Event Listeners - Settings Screen
    btnBackStart.addEventListener('click', () => showScreen(startScreen));

    btnStartGame.addEventListener('click', () => {
        state.settings = {
            numRiddles: parseInt(settingNumRiddles.value) || 5,
            timerLength: parseInt(settingTimer.value) || 30,
            hintsAllowed: parseInt(settingHints.value) || 3,
            showOptions: settingOptions.checked
        };
        startGame();
    });

    // Game Logic
    function startGame() {
        // Reset state
        state.players.forEach(p => p.score = 0);
        state.currentPlayerIndex = 0;
        state.currentRiddleIndex = 0;
        state.hintsLeft = state.settings.hintsAllowed;
        
        // Select random riddles
        const totalNeeded = state.settings.numRiddles * state.players.length;
        let shuffled = [...riddlesDatabase].sort(() => 0.5 - Math.random());
        gameRiddles = shuffled.slice(0, totalNeeded);
        
        if (gameRiddles.length === 0) {
            alert("No riddles loaded!");
            return;
        }

        showScreen(gameScreen);
        loadNextRiddle();
    }

    function loadNextRiddle() {
        if (state.currentRiddleIndex >= gameRiddles.length) {
            endGame();
            return;
        }

        state.currentRiddle = gameRiddles[state.currentRiddleIndex];
        const currentPlayer = state.players[state.currentPlayerIndex];

        // UI Updates
        turnIndicator.textContent = state.isMultiplayer ? `${currentPlayer.name}'s Turn` : `Round ${state.currentRiddleIndex + 1}`;
        scoreIndicator.textContent = `Score: ${currentPlayer.score}`;
        hintsLeftSpan.textContent = state.hintsLeft;
        
        const progressPercent = (state.currentRiddleIndex / gameRiddles.length) * 100;
        progressBar.style.width = `${progressPercent}%`;

        riddleQuestion.textContent = state.currentRiddle.question;
        hintContainer.classList.add('hidden');
        btnUseHint.disabled = state.hintsLeft <= 0;

        // Options or Text input
        optionsContainer.innerHTML = '';
        if (state.settings.showOptions) {
            optionsContainer.classList.remove('hidden');
            textInputContainer.classList.add('hidden');
            
            // Render options
            state.currentRiddle.options.forEach(opt => {
                const btn = document.createElement('button');
                btn.classList.add('option-btn');
                btn.textContent = opt;
                btn.addEventListener('click', () => checkAnswer(opt));
                optionsContainer.appendChild(btn);
            });
        } else {
            optionsContainer.classList.add('hidden');
            textInputContainer.classList.remove('hidden');
            answerInput.value = '';
            answerInput.focus();
        }

        startTimer();
    }

    function startTimer() {
        clearInterval(state.timerId);
        state.timeRemaining = state.settings.timerLength;
        timerDisplay.textContent = `${state.timeRemaining}s`;

        state.timerId = setInterval(() => {
            state.timeRemaining--;
            timerDisplay.textContent = `${state.timeRemaining}s`;
            
            if (state.timeRemaining <= 0) {
                clearInterval(state.timerId);
                handleTimeout();
            }
        }, 1000);
    }

    function handleTimeout() {
        showFactModal("timeout", false);
    }

    function checkAnswer(userAnswer) {
        clearInterval(state.timerId);
        const correct = userAnswer.trim().toLowerCase() === state.currentRiddle.answer.toLowerCase();
        
        if (correct) {
            state.players[state.currentPlayerIndex].score++;
        }
        
        showFactModal(correct ? "correct" : "wrong", correct);
    }

    btnSubmitAnswer.addEventListener('click', () => {
        if (!answerInput.value.trim()) return;
        checkAnswer(answerInput.value);
    });

    answerInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter' && answerInput.value.trim()) {
            checkAnswer(answerInput.value);
        }
    });

    btnUseHint.addEventListener('click', () => {
        if (state.hintsLeft > 0) {
            state.hintsLeft--;
            hintsLeftSpan.textContent = state.hintsLeft;
            btnUseHint.disabled = state.hintsLeft <= 0;
            hintText.textContent = state.currentRiddle.hint;
            hintContainer.classList.remove('hidden');
        }
    });

    // Modal Logic
    function showFactModal(type, isCorrect) {
        factModal.classList.remove('hidden');
        modalContent = factModal.querySelector('.modal-content');
        modalContent.className = `modal-content card ${type}`;

        if (type === "correct") {
            modalResultTitle.textContent = "Correct! 🎉";
        } else if (type === "wrong") {
            modalResultTitle.textContent = "Incorrect! ❌";
        } else {
            modalResultTitle.textContent = "Time's Up! ⏰";
        }

        modalCorrectAnswer.textContent = state.currentRiddle.answer;
        modalFunFact.textContent = state.currentRiddle.funFact || "No fun fact available.";
    }

    btnNextRiddle.addEventListener('click', () => {
        factModal.classList.add('hidden');
        state.currentRiddleIndex++;
        
        if (state.isMultiplayer) {
            state.currentPlayerIndex = (state.currentPlayerIndex + 1) % state.players.length;
        }
        
        loadNextRiddle();
    });

    // End Game Logic
    function endGame() {
        showScreen(resultScreen);
        finalScoresContainer.innerHTML = '';
        
        // Sort players by score descending
        const sortedPlayers = [...state.players].sort((a, b) => b.score - a.score);
        
        if (state.isMultiplayer) {
            if (sortedPlayers[0].score === sortedPlayers[1].score) {
                winnerAnnouncement.textContent = "It's a Tie!";
            } else {
                winnerAnnouncement.textContent = `${sortedPlayers[0].name} Wins! 🏆`;
            }
        } else {
            winnerAnnouncement.textContent = "Game Complete!";
        }

        sortedPlayers.forEach((p, index) => {
            const row = document.createElement('div');
            row.className = `score-row ${index === 0 && state.isMultiplayer && sortedPlayers[0].score > sortedPlayers[1].score ? 'winner' : ''}`;
            row.innerHTML = `<span>${p.name}</span> <span>${p.score} points</span>`;
            finalScoresContainer.appendChild(row);
        });
    }

    btnPlayAgain.addEventListener('click', () => {
        showScreen(startScreen);
    });
});
