// Smiley Minesweeper App Module for Smiley OS

window.SmileyApps.minesweeper = {
    gridSize: 9,
    mineCount: 10,
    board: [],
    mines: [],
    gameOver: false,
    cellsRevealed: 0,
    isFlaggingMode: false,

    init(container) {
        container.innerHTML = `
            <style>
                .ms-container {
                    padding: 1rem;
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    justify-content: center;
                    height: 100%;
                    gap: 0.8rem;
                }
                .ms-header {
                    display: flex;
                    justify-content: space-between;
                    width: 100%;
                    max-width: 270px;
                    background: rgba(255, 255, 255, 0.4);
                    border: 1px solid var(--window-border);
                    padding: 0.6rem 1rem;
                    border-radius: 12px;
                    font-size: 0.85rem;
                    font-weight: 700;
                }
                .ms-board {
                    display: grid;
                    grid-template-columns: repeat(9, 30px);
                    grid-template-rows: repeat(9, 30px);
                    gap: 2px;
                    background: rgba(0, 0, 0, 0.05);
                    padding: 4px;
                    border-radius: 10px;
                    border: 1px solid var(--window-border);
                }
                .ms-cell {
                    width: 30px;
                    height: 30px;
                    background: #fffdf0;
                    border-radius: 4px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-size: 0.95rem;
                    font-weight: 800;
                    cursor: pointer;
                    box-shadow: inset 0 -2px 0 rgba(0,0,0,0.1);
                    transition: background var(--speed-fast) ease, transform 0.1s ease;
                }
                .ms-cell:hover:not(.revealed):not(.flagged) {
                    background: #fff6bf;
                    transform: scale(1.05);
                }
                .ms-cell.revealed {
                    background: rgba(255, 255, 255, 0.2);
                    box-shadow: none;
                    cursor: default;
                }
                .ms-cell.flagged {
                    color: #ff3b30;
                }
                .ms-cell.mine {
                    background: #ffdbdb;
                }
                /* Number colors */
                .n-1 { color: #007aff; }
                .n-2 { color: #34c759; }
                .n-3 { color: #ff9500; }
                .n-4 { color: #af52de; }
                .n-5 { color: #ff2d55; }
                .n-6 { color: #5856d6; }
                .n-7, .n-8 { color: #000; }

                .ms-controls {
                    display: flex;
                    gap: 0.5rem;
                    width: 100%;
                    max-width: 270px;
                }
                .ms-btn {
                    flex-grow: 1;
                    padding: 8px;
                    background: var(--yellow-bright);
                    color: var(--text-primary);
                    border: none;
                    border-radius: 8px;
                    font-weight: 700;
                    cursor: pointer;
                    font-size: 0.8rem;
                    transition: background 0.2s, transform 0.1s;
                }
                .ms-btn:hover {
                    background: var(--yellow-muted);
                }
                .ms-btn:active {
                    transform: scale(0.96);
                }
                .ms-btn.active-mode {
                    background: #34c759;
                    color: white;
                }
                .ms-msg {
                    font-size: 0.85rem;
                    font-weight: 600;
                    text-align: center;
                    height: 20px;
                }
            </style>
            
            <div class="ms-container">
                <div class="ms-header">
                    <div>❤️ Hearts: <span id="ms-mines-left">10</span></div>
                    <div id="ms-face" style="cursor: pointer; font-size: 1.2rem;">🙂</div>
                    <div>⏱️ Time: <span id="ms-timer">0</span></div>
                </div>
                
                <div class="ms-board" id="msBoard"></div>
                
                <div class="ms-msg" id="msMsg">Keep clicking to make them smile!</div>
                
                <div class="ms-controls">
                    <button class="ms-btn" id="msFlagToggle">⛏️ Dig Mode</button>
                    <button class="ms-btn" id="msReset">Reset</button>
                </div>
            </div>
        `;

        this.startNewGame(container);
        this.bindEvents(container);
    },

    startNewGame(container) {
        this.board = Array(this.gridSize).fill(null).map(() => Array(this.gridSize).fill(null).map(() => ({
            isMine: false,
            isRevealed: false,
            isFlagged: false,
            neighborMines: 0
        })));
        this.gameOver = false;
        this.cellsRevealed = 0;
        this.isFlaggingMode = false;
        
        // Reset timer
        if (this.timerInterval) clearInterval(this.timerInterval);
        this.timer = 0;
        container.querySelector('#ms-timer').textContent = '0';
        this.timerStarted = false;

        // Reset UI mode buttons
        const flagBtn = container.querySelector('#msFlagToggle');
        flagBtn.textContent = '⛏️ Dig Mode';
        flagBtn.classList.remove('active-mode');

        container.querySelector('#ms-mines-left').textContent = this.mineCount;
        container.querySelector('#ms-face').textContent = '🙂';
        container.querySelector('#msMsg').textContent = 'Keep clicking to make them smile!';
        container.querySelector('#msMsg').style.color = '';

        // Generate Board HTML
        const boardEl = container.querySelector('#msBoard');
        boardEl.innerHTML = '';
        
        for (let r = 0; r < this.gridSize; r++) {
            for (let c = 0; c < this.gridSize; c++) {
                const cellEl = document.createElement('div');
                cellEl.className = 'ms-cell';
                cellEl.dataset.row = r;
                cellEl.dataset.col = c;
                boardEl.appendChild(cellEl);
            }
        }

        // Place Mines
        let minesPlaced = 0;
        while (minesPlaced < this.mineCount) {
            const r = Math.floor(Math.random() * this.gridSize);
            const c = Math.floor(Math.random() * this.gridSize);
            if (!this.board[r][c].isMine) {
                this.board[r][c].isMine = true;
                minesPlaced++;
            }
        }

        // Calculate Neighbor Counts
        for (let r = 0; r < this.gridSize; r++) {
            for (let c = 0; c < this.gridSize; c++) {
                if (this.board[r][c].isMine) continue;
                let count = 0;
                for (let dr = -1; dr <= 1; dr++) {
                    for (let dc = -1; dc <= 1; dc++) {
                        const nr = r + dr;
                        const nc = c + dc;
                        if (nr >= 0 && nr < this.gridSize && nc >= 0 && nc < this.gridSize) {
                            if (this.board[nr][nc].isMine) count++;
                        }
                    }
                }
                this.board[r][c].neighborMines = count;
            }
        }
    },

    bindEvents(container) {
        const boardEl = container.querySelector('#msBoard');
        const flagBtn = container.querySelector('#msFlagToggle');
        const resetBtn = container.querySelector('#msReset');
        const faceEl = container.querySelector('#ms-face');

        // Left Click Handler (and tap)
        boardEl.addEventListener('click', (e) => {
            const cell = e.target;
            if (!cell.classList.contains('ms-cell') || this.gameOver) return;

            const r = parseInt(cell.dataset.row, 10);
            const c = parseInt(cell.dataset.col, 10);

            if (this.isFlaggingMode) {
                this.toggleFlag(r, c, cell, container);
            } else {
                this.revealCell(r, c, cell, container);
            }
        });

        // Right Click Handler (Flagging)
        boardEl.addEventListener('contextmenu', (e) => {
            e.preventDefault();
            const cell = e.target;
            if (!cell.classList.contains('ms-cell') || this.gameOver) return;

            const r = parseInt(cell.dataset.row, 10);
            const c = parseInt(cell.dataset.col, 10);
            
            this.toggleFlag(r, c, cell, container);
        });

        // Flag Mode Toggle
        flagBtn.addEventListener('click', () => {
            this.isFlaggingMode = !this.isFlaggingMode;
            if (this.isFlaggingMode) {
                flagBtn.textContent = '❤️ Heart Mode';
                flagBtn.classList.add('active-mode');
            } else {
                flagBtn.textContent = '⛏️ Dig Mode';
                flagBtn.classList.remove('active-mode');
            }
        });

        // Reset game on smiley face or reset button click
        resetBtn.addEventListener('click', () => this.startNewGame(container));
        faceEl.addEventListener('click', () => this.startNewGame(container));
    },

    toggleFlag(r, c, cellEl, container) {
        const cell = this.board[r][c];
        if (cell.isRevealed) return;

        cell.isFlagged = !cell.isFlagged;
        const minesLeftEl = container.querySelector('#ms-mines-left');
        let currentMinesCount = parseInt(minesLeftEl.textContent, 10);

        if (cell.isFlagged) {
            cellEl.classList.add('flagged');
            cellEl.textContent = '❤️';
            minesLeftEl.textContent = currentMinesCount - 1;
        } else {
            cellEl.classList.remove('flagged');
            cellEl.textContent = '';
            minesLeftEl.textContent = currentMinesCount + 1;
        }
    },

    revealCell(r, c, cellEl, container) {
        const cell = this.board[r][c];
        if (cell.isRevealed || cell.isFlagged) return;

        // Start timer on first reveal
        if (!this.timerStarted) {
            this.timerStarted = true;
            this.timerInterval = setInterval(() => {
                this.timer++;
                container.querySelector('#ms-timer').textContent = this.timer;
            }, 1000);
        }

        cell.isRevealed = true;
        cellEl.classList.add('revealed');

        if (cell.isMine) {
            this.triggerGameOver(false, container);
            return;
        }

        this.cellsRevealed++;

        // Select a random happy smiley to show
        const happySmileys = ['😊', '😎', '😸', '😄', '🥰', '🌟', '🍀'];
        const randomSmile = happySmileys[Math.floor(Math.random() * happySmileys.length)];

        if (cell.neighborMines > 0) {
            cellEl.textContent = cell.neighborMines;
            cellEl.classList.add(`n-${cell.neighborMines}`);
        } else {
            cellEl.textContent = randomSmile;
            cellEl.style.fontSize = '0.75rem';
            
            // Auto reveal neighboring empty cells
            for (let dr = -1; dr <= 1; dr++) {
                for (let dc = -1; dc <= 1; dc++) {
                    const nr = r + dr;
                    const nc = c + dc;
                    if (nr >= 0 && nr < this.gridSize && nc >= 0 && nc < this.gridSize) {
                        const neighborCellEl = container.querySelector(`[data-row="${nr}"][data-col="${nc}"]`);
                        this.revealCell(nr, nc, neighborCellEl, container);
                    }
                }
            }
        }

        // Check Win Condition
        const totalNonMines = (this.gridSize * this.gridSize) - this.mineCount;
        if (this.cellsRevealed >= totalNonMines) {
            this.triggerGameOver(true, container);
        }
    },

    triggerGameOver(isWin, container) {
        this.gameOver = true;
        clearInterval(this.timerInterval);

        const faceEl = container.querySelector('#ms-face');
        const msgEl = container.querySelector('#msMsg');

        // Reveal all mines (sad faces)
        for (let r = 0; r < this.gridSize; r++) {
            for (let c = 0; c < this.gridSize; c++) {
                const cell = this.board[r][c];
                const cellEl = container.querySelector(`[data-row="${r}"][data-col="${c}"]`);
                
                if (cell.isMine) {
                    cellEl.classList.add('revealed', 'mine');
                    if (isWin) {
                        cellEl.textContent = '❤️'; // Win covers sad faces with hearts!
                    } else {
                        // Select a sad face
                        const sadFaces = ['😢', '😭', '🥺', '💔', '😿'];
                        cellEl.textContent = cell.isFlagged ? '❤️' : sadFaces[Math.floor(Math.random() * sadFaces.length)];
                    }
                }
            }
        }

        if (isWin) {
            faceEl.textContent = '😎';
            msgEl.textContent = '🎉 Victory! The whole board is happy!';
            msgEl.style.color = '#34c759';
        } else {
            faceEl.textContent = '🥺';
            msgEl.textContent = 'Oh no! A sad face popped up. Try again!';
            msgEl.style.color = '#ff3b30';
        }
    }
};
