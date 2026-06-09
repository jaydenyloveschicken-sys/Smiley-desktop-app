// Smiley Wordle App Module for Smiley OS

window.SmileyApps.wordle = {
    words: ["SMILE", "HAPPY", "SUNNY", "GRINS", "GLOWS", "LAUGH", "SHINE", "SWEET", "CHEER", "PEACE", "JOLLY", "PROUD", "LIGHT", "DANCE", "HEART"],
    secretWord: "",
    guesses: [],
    currentGuess: "",
    maxGuesses: 6,
    wordLength: 5,
    gameOver: false,

    init(container) {
        // Pick a random secret word
        this.secretWord = this.words[Math.floor(Math.random() * this.words.length)];
        this.guesses = [];
        this.currentGuess = "";
        this.gameOver = false;
        this.isAnimating = false;

        container.innerHTML = `
            <style>
                .wd-container {
                    padding: 1rem;
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    justify-content: space-between;
                    height: 100%;
                    gap: 0.5rem;
                }
                .wd-board {
                    display: grid;
                    grid-template-rows: repeat(6, 1fr);
                    gap: 5px;
                    width: 100%;
                    max-width: 250px;
                    flex-grow: 1;
                }
                .wd-row {
                    display: grid;
                    grid-template-columns: repeat(5, 1fr);
                    gap: 5px;
                }
                .wd-cell {
                    aspect-ratio: 1;
                    border: 2px solid rgba(255, 214, 10, 0.25);
                    border-radius: 8px;
                    background: rgba(255, 255, 255, 0.4);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-family: 'Outfit', sans-serif;
                    font-size: 1.25rem;
                    font-weight: 800;
                    text-transform: uppercase;
                    transition: all 0.3s ease;
                }
                .wd-cell.filled {
                    border-color: var(--yellow-bright);
                    transform: scale(1.05);
                }
                .wd-cell.correct {
                    background: #34c759;
                    color: white;
                    border-color: #34c759;
                }
                .wd-cell.present {
                    background: #ffcc00;
                    color: var(--text-primary);
                    border-color: #ffcc00;
                }
                .wd-cell.absent {
                    background: #8e8e93;
                    color: white;
                    border-color: #8e8e93;
                }
                .wd-keyboard {
                    display: flex;
                    flex-direction: column;
                    gap: 4px;
                    width: 100%;
                    max-width: 380px;
                    margin-top: 0.5rem;
                }
                .wd-key-row {
                    display: flex;
                    justify-content: center;
                    gap: 4px;
                }
                .wd-key {
                    background: rgba(255, 255, 255, 0.6);
                    border: 1px solid rgba(255, 214, 10, 0.2);
                    border-radius: 6px;
                    height: 38px;
                    padding: 0 6px;
                    min-width: 24px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-size: 0.8rem;
                    font-weight: 700;
                    cursor: pointer;
                    text-transform: uppercase;
                    transition: all 0.15s ease;
                }
                .wd-key:hover {
                    background: var(--yellow-bright);
                }
                .wd-key:active {
                    transform: scale(0.92);
                }
                .wd-key.wide {
                    min-width: 44px;
                }
                .wd-key.correct {
                    background: #34c759;
                    color: white;
                }
                .wd-key.present {
                    background: #ffcc00;
                    color: var(--text-primary);
                }
                .wd-key.absent {
                    background: #8e8e93;
                    color: white;
                }
                .wd-msg {
                    font-size: 0.82rem;
                    font-weight: 700;
                    color: var(--text-muted);
                    height: 18px;
                    text-align: center;
                }
            </style>
            
            <div class="wd-container">
                <div class="wd-msg" id="wdMsg">Guess the happy word! (5 letters)</div>
                
                <div class="wd-board" id="wdBoard">
                    <!-- Loaded dynamically -->
                </div>
                
                <div class="wd-keyboard" id="wdKeyboard">
                    <!-- Keys loaded dynamically -->
                </div>
            </div>
        `;

        this.renderBoard(container);
        this.renderKeyboard(container);
        this.bindEvents(container);
    },

    renderBoard(container) {
        const boardEl = container.querySelector('#wdBoard');
        boardEl.innerHTML = '';

        for (let i = 0; i < this.maxGuesses; i++) {
            const row = document.createElement('div');
            row.className = 'wd-row';
            for (let j = 0; j < this.wordLength; j++) {
                const cell = document.createElement('div');
                cell.className = 'wd-cell';
                row.appendChild(cell);
            }
            boardEl.appendChild(row);
        }
    },

    renderKeyboard(container) {
        const keyboardEl = container.querySelector('#wdKeyboard');
        keyboardEl.innerHTML = '';

        const layout = [
            ["Q", "W", "E", "R", "T", "Y", "U", "I", "O", "P"],
            ["A", "S", "D", "F", "G", "H", "J", "K", "L"],
            ["Enter", "Z", "X", "C", "V", "B", "N", "M", "⌫"]
        ];

        layout.forEach(rowKeys => {
            const rowEl = document.createElement('div');
            rowEl.className = 'wd-key-row';
            
            rowKeys.forEach(key => {
                const keyEl = document.createElement('button');
                keyEl.className = 'wd-key';
                keyEl.dataset.key = key;
                keyEl.textContent = key;
                
                if (key === 'Enter' || key === '⌫') {
                    keyEl.classList.add('wide');
                }
                rowEl.appendChild(keyEl);
            });
            keyboardEl.appendChild(rowEl);
        });
    },

    bindEvents(container) {
        const keyboardEl = container.querySelector('#wdKeyboard');
        
        // Virtual Keyboard Listener
        keyboardEl.addEventListener('click', (e) => {
            if (e.target.classList.contains('wd-key') && !this.gameOver) {
                const key = e.target.dataset.key;
                this.handleInput(key, container);
            }
        });

        // Physical Keyboard Listener
        const onKeyDown = (e) => {
            // Self-cleanup if container is removed from DOM
            if (!document.body.contains(container)) {
                document.removeEventListener('keydown', onKeyDown);
                return;
            }

            if (this.gameOver || this.isAnimating) return;

            // Make sure the active window is the Wordle window
            const activeWin = document.querySelector('.window.active');
            if (!activeWin || activeWin.id !== 'window-wordle') return;

            const key = e.key;
            if (key === 'Enter') {
                this.handleInput('Enter', container);
            } else if (key === 'Backspace') {
                this.handleInput('⌫', container);
            } else if (/^[a-zA-Z]$/.test(key)) {
                this.handleInput(key.toUpperCase(), container);
            }
        };

        // Cache listener function so we can clean it up if needed, or simply append it
        document.addEventListener('keydown', onKeyDown);

        // Store clean up hook on element to prevent multiple global document events
        container.dataset.cleanup = () => {
            document.removeEventListener('keydown', onKeyDown);
        };
    },

    handleInput(key, container) {
        if (this.gameOver || this.isAnimating || this.guesses.length >= this.maxGuesses) return;
        const msgEl = container.querySelector('#wdMsg');

        if (key === 'Enter') {
            if (this.currentGuess.length < this.wordLength) {
                msgEl.textContent = 'Too short! Needs 5 letters. 🤐';
                msgEl.style.color = '#ff3b30';
                return;
            }
            this.submitGuess(container);
        } else if (key === '⌫') {
            if (this.currentGuess.length > 0) {
                this.currentGuess = this.currentGuess.slice(0, -1);
                this.updateActiveRow(container);
            }
        } else {
            if (this.currentGuess.length < this.wordLength) {
                this.currentGuess += key;
                this.updateActiveRow(container);
            }
        }
    },

    updateActiveRow(container) {
        const rowIndex = this.guesses.length;
        const row = container.querySelectorAll('.wd-row')[rowIndex];
        const cells = row.querySelectorAll('.wd-cell');

        for (let i = 0; i < this.wordLength; i++) {
            const letter = this.currentGuess[i] || '';
            cells[i].textContent = letter;
            
            if (letter) {
                cells[i].classList.add('filled');
            } else {
                cells[i].classList.remove('filled');
            }
        }
    },

    submitGuess(container) {
        this.isAnimating = true;
        const guess = this.currentGuess;
        this.guesses.push(guess);
        this.currentGuess = "";

        const rowIndex = this.guesses.length - 1;
        const row = container.querySelectorAll('.wd-row')[rowIndex];
        const cells = row.querySelectorAll('.wd-cell');
        const msgEl = container.querySelector('#wdMsg');

        // Color coding
        const secret = this.secretWord;
        const letterStatus = Array(this.wordLength).fill('absent');
        const secretUsed = Array(this.wordLength).fill(false);

        // 1st pass: find exact matches (green)
        for (let i = 0; i < this.wordLength; i++) {
            if (guess[i] === secret[i]) {
                letterStatus[i] = 'correct';
                secretUsed[i] = true;
            }
        }

        // 2nd pass: find partial matches (yellow)
        for (let i = 0; i < this.wordLength; i++) {
            if (letterStatus[i] === 'correct') continue;
            for (let j = 0; j < this.wordLength; j++) {
                if (!secretUsed[j] && guess[i] === secret[j]) {
                    letterStatus[i] = 'present';
                    secretUsed[j] = true;
                    break;
                }
            }
        }

        // Apply colors to cells with a flip transition
        letterStatus.forEach((status, i) => {
            setTimeout(() => {
                cells[i].classList.add(status);
                this.updateKeyboardColors(guess[i], status, container);
            }, i * 150);
        });

        // Check Win/Loss states
        setTimeout(() => {
            this.isAnimating = false;
            if (guess === secret) {
                this.gameOver = true;
                msgEl.textContent = '🎉 You guessed it! Stay happy! 😊';
                msgEl.style.color = '#34c759';
                this.showResetButton(container);
            } else if (this.guesses.length >= this.maxGuesses) {
                this.gameOver = true;
                msgEl.textContent = `Word was: ${secret}. Try again! 🙂`;
                msgEl.style.color = '#ff3b30';
                this.showResetButton(container);
            } else {
                msgEl.textContent = 'Keep guessing! 😊';
                msgEl.style.color = '';
            }
        }, this.wordLength * 150);
    },

    updateKeyboardColors(letter, status, container) {
        const keyEl = container.querySelector(`[data-key="${letter}"]`);
        if (!keyEl) return;

        if (keyEl.classList.contains('correct')) return;
        if (keyEl.classList.contains('present') && status !== 'correct') return;

        keyEl.classList.remove('present', 'absent');
        keyEl.classList.add(status);
    },

    showResetButton(container) {
        const msgEl = container.querySelector('#wdMsg');
        const resetBtn = document.createElement('button');
        resetBtn.textContent = 'Play Again 🔄';
        resetBtn.style.cssText = 'padding: 4px 10px; background: var(--yellow-bright); border: none; border-radius: 6px; font-weight: 700; cursor: pointer; margin-left: 8px; font-size: 0.75rem;';
        resetBtn.addEventListener('click', () => {
            if (container.dataset.cleanup) {
                container.dataset.cleanup();
            }
            this.init(container);
        });
        msgEl.appendChild(resetBtn);
    }
};
