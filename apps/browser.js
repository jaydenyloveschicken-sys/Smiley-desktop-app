// Smiley Browser App Module for Smiley OS

window.SmileyApps.browser = {
    history: [],
    historyIndex: -1,

    init(container) {
        container.innerHTML = `
            <style>
                .br-container {
                    display: flex;
                    flex-direction: column;
                    height: 100%;
                    background: #ffffff;
                }
                /* Browser Address Bar & controls */
                .br-nav {
                    display: flex;
                    align-items: center;
                    gap: 0.5rem;
                    padding: 0.6rem;
                    background: rgba(255, 253, 240, 0.9);
                    border-bottom: 1px solid var(--window-border);
                }
                .br-nav-btn {
                    width: 28px;
                    height: 28px;
                    border: none;
                    background: rgba(0,0,0,0.05);
                    border-radius: 6px;
                    cursor: pointer;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-size: 0.8rem;
                    transition: background 0.2s;
                }
                .br-nav-btn:hover {
                    background: var(--yellow-bright);
                }
                .br-address-bar {
                    flex-grow: 1;
                    padding: 4px 10px;
                    border: 1px solid var(--window-border);
                    border-radius: 8px;
                    background: white;
                    font-size: 0.82rem;
                    font-family: inherit;
                    outline: none;
                }
                .br-address-bar:focus {
                    border-color: var(--yellow-muted);
                }
                
                /* Browser Viewport */
                .br-viewport {
                    flex-grow: 1;
                    overflow: auto;
                    padding: 1.5rem;
                    color: var(--text-primary);
                    position: relative;
                }
                
                /* GrinSearch Homepage Styles */
                .gs-logo {
                    font-family: 'Outfit', sans-serif;
                    font-size: 2.5rem;
                    font-weight: 900;
                    text-align: center;
                    margin-top: 2rem;
                    margin-bottom: 1.5rem;
                    background: linear-gradient(135deg, var(--yellow-dark) 0%, var(--yellow-bright) 100%);
                    -webkit-background-clip: text;
                    -webkit-text-fill-color: transparent;
                }
                .gs-search-wrapper {
                    max-width: 450px;
                    margin: 0 auto;
                    display: flex;
                    gap: 0.5rem;
                    box-shadow: var(--shadow-sm);
                    border-radius: 20px;
                    overflow: hidden;
                    border: 1px solid var(--window-border);
                }
                .gs-input {
                    flex-grow: 1;
                    border: none;
                    padding: 0.75rem 1.25rem;
                    outline: none;
                    font-size: 0.9rem;
                }
                .gs-btn {
                    padding: 0 1.25rem;
                    background: var(--yellow-bright);
                    border: none;
                    font-weight: 700;
                    cursor: pointer;
                }
                .gs-btn:hover {
                    background: var(--yellow-muted);
                }
                
                /* Search Results */
                .gs-results {
                    max-width: 550px;
                    margin: 1.5rem auto 0;
                    display: flex;
                    flex-direction: column;
                    gap: 1.25rem;
                }
                .gs-result-item {
                    border-bottom: 1px solid rgba(0, 0, 0, 0.05);
                    padding-bottom: 0.8rem;
                }
                .gs-result-title {
                    font-size: 1.05rem;
                    font-weight: 600;
                    color: #0071e3;
                    text-decoration: none;
                    cursor: pointer;
                }
                .gs-result-title:hover {
                    text-decoration: underline;
                }
                .gs-result-url {
                    font-size: 0.75rem;
                    color: #34c759;
                    margin: 0.1rem 0;
                }
                .gs-result-snippet {
                    font-size: 0.85rem;
                    color: var(--text-muted);
                    line-height: 1.4;
                }
                
                /* Page layouts (redirection) */
                .br-page-header {
                    font-family: 'Outfit', sans-serif;
                    font-size: 1.8rem;
                    font-weight: 800;
                    margin-bottom: 1rem;
                    border-bottom: 1px solid rgba(0,0,0,0.1);
                    padding-bottom: 0.5rem;
                }
            </style>
            
            <div class="br-container">
                <div class="br-nav">
                    <button class="br-nav-btn" id="brBack" title="Back">◀</button>
                    <button class="br-nav-btn" id="brForward" title="Forward">▶</button>
                    <button class="br-nav-btn" id="brRefresh" title="Refresh">↻</button>
                    <input type="text" class="br-address-bar" id="brAddress" value="grinsearch.com">
                </div>
                
                <div class="br-viewport" id="brViewport">
                    <!-- Dynamic page rendering -->
                </div>
            </div>
        `;

        this.history = ["grinsearch.com"];
        this.historyIndex = 0;

        this.navigate(container, "grinsearch.com", false);
        this.bindEvents(container);
    },

    bindEvents(container) {
        const addressBar = container.querySelector('#brAddress');
        const backBtn = container.querySelector('#brBack');
        const forwardBtn = container.querySelector('#brForward');
        const refreshBtn = container.querySelector('#brRefresh');

        // Address bar input (Enter)
        addressBar.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                let url = addressBar.value.trim().toLowerCase();
                if (url) {
                    this.navigate(container, url);
                }
            }
        });

        // Navigation controls
        backBtn.addEventListener('click', () => {
            if (this.historyIndex > 0) {
                this.historyIndex--;
                addressBar.value = this.history[this.historyIndex];
                this.navigate(container, this.history[this.historyIndex], false);
            }
        });

        forwardBtn.addEventListener('click', () => {
            if (this.historyIndex < this.history.length - 1) {
                this.historyIndex++;
                addressBar.value = this.history[this.historyIndex];
                this.navigate(container, this.history[this.historyIndex], false);
            }
        });

        refreshBtn.addEventListener('click', () => {
            this.navigate(container, this.history[this.historyIndex], false);
        });
    },

    navigate(container, url, pushHistory = true) {
        const viewport = container.querySelector('#brViewport');
        const addressBar = container.querySelector('#brAddress');
        
        addressBar.value = url;
        if (pushHistory) {
            // Cut forward history if we were in the middle
            this.history = this.history.slice(0, this.historyIndex + 1);
            this.history.push(url);
            this.historyIndex = this.history.length - 1;
        }

        // Router
        if (url.includes('grinsearch.com') || url === '') {
            this.renderGrinSearch(container);
        } else if (url.includes('youtube.com') || url.includes('grintube')) {
            this.renderGrinTube(viewport);
        } else if (url.includes('facebook.com') || url.includes('twitter.com') || url.includes('smilebook')) {
            this.renderSmileBook(viewport);
        } else {
            // General Redirect Screen
            this.renderRedirectPage(viewport, url);
        }
    },

    renderGrinSearch(container, searchQuery = "") {
        const viewport = container.querySelector('#brViewport');
        
        viewport.innerHTML = `
            <div class="gs-logo">GrinSearch :)</div>
            <div class="gs-search-wrapper">
                <input type="text" class="gs-input" placeholder="Search for smiles..." id="gsInput" value="${searchQuery}">
                <button class="gs-btn" id="gsBtn">Search</button>
            </div>
            <div class="gs-results" id="gsResults">
                <!-- Search results will show here -->
            </div>
        `;

        const gsInput = viewport.querySelector('#gsInput');
        const gsBtn = viewport.querySelector('#gsBtn');
        
        const executeSearch = () => {
            const query = gsInput.value.trim().toLowerCase();
            this.renderSearchResults(viewport, query);
        };

        gsBtn.addEventListener('click', executeSearch);
        gsInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') executeSearch();
        });

        if (searchQuery) {
            executeSearch();
        }
    },

    renderSearchResults(viewport, query) {
        const resultsBox = viewport.querySelector('#gsResults');
        if (!query) {
            resultsBox.innerHTML = '';
            return;
        }

        // Mock database
        const database = {
            cats: [
                { title: "Happy Cat Videos - SmileTube", url: "https://grintube.com/cats", desc: "Watch 10 hours of happy cats purring, playing with yellow yarn, and giving high fives to chickens. 100% mood booster!" },
                { title: "Do Cats Smile? - GrinScience", url: "https://grinscience.org/cat-smiles", desc: "Scientific proof that cats smile with their eyes. Read about the feline slow blink and how to trigger mutual happiness." }
            ],
            weather: [
                { title: "SmileyOS Weather Center", url: "https://weather.smileyos.net", desc: "Global Forecast: 100% chance of sun and positive energy. Highs of 98°F of pure joy. Warning: High contagion levels of grinning." }
            ],
            news: [
                { title: "SmileOS Daily News: Kindness Spreads!", url: "https://smilenews.com/main", desc: "Breaking: Today, 8 billion people shared a smile! The stock market of happiness hits record-breaking highs. Kindness index is booming." }
            ],
            games: [
                { title: "Smiley Minesweeper - Play Now!", url: "minesweeper", desc: "Ditch the bomb explosions and place Safety Hearts on sad faces instead. Play Minesweeper directly on SmileyOS!" },
                { title: "SmileWordle - Happy Wordle", url: "wordle", desc: "Test your word intelligence with 5-letter happy words like GLOWS, SHINE, and SMILE. Share your score today." }
            ]
        };

        const matchingResults = database[query];
        
        if (matchingResults) {
            resultsBox.innerHTML = matchingResults.map(r => `
                <div class="gs-result-item">
                    <a class="gs-result-title" data-nav="${r.url}">${r.title}</a>
                    <div class="gs-result-url">${r.url}</div>
                    <div class="gs-result-snippet">${r.desc}</div>
                </div>
            `).join('');

            // Bind click handlers to navigate
            resultsBox.querySelectorAll('.gs-result-title').forEach(link => {
                link.addEventListener('click', (e) => {
                    const dest = link.dataset.nav;
                    if (dest === 'minesweeper' || dest === 'wordle') {
                        // Launch actual app
                        if (window.Desktop) window.Desktop.launchApp(dest);
                    } else {
                        this.navigate(viewport.closest('.br-container'), dest);
                    }
                });
            });
        } else {
            resultsBox.innerHTML = `
                <div style="text-align: center; color: var(--text-muted); padding: 2rem;">
                    <span style="font-size: 2rem; display: block; margin-bottom: 0.5rem;">🔍</span>
                    No unhappy pages found for "<b>${query}</b>".
                    <div style="font-size: 0.8rem; margin-top: 0.4rem;">Try searching: <b>cats</b>, <b>weather</b>, <b>news</b>, or <b>games</b>!</div>
                </div>
            `;
        }
    },

    renderGrinTube(viewport) {
        viewport.innerHTML = `
            <div class="br-page-header" style="color: #ff3b30;">📺 GrinTube</div>
            <div style="display: flex; flex-direction: column; gap: 1rem;">
                <div style="aspect-ratio: 16/9; background: #ffebeb; border: 2px dashed #ff3b30; border-radius: 12px; display: flex; flex-direction: column; align-items: center; justify-content: center; color: #ff3b30;">
                    <span style="font-size: 3rem; margin-bottom: 0.5rem;">🐣</span>
                    <span style="font-weight: 700;">Streaming: Happy Chickens Clucking</span>
                    <span style="font-size: 0.8rem; opacity: 0.8;">Live • 1.2M watching</span>
                </div>
                <div style="font-weight: 700; font-size: 1.1rem;">Chicken Clicker Official Soundtrack (10 Hours)</div>
                <div style="font-size: 0.85rem; color: var(--text-muted);">Uploaded by jaydenyloveschicken-sys • 150K views</div>
            </div>
        `;
    },

    renderSmileBook(viewport) {
        viewport.innerHTML = `
            <div class="br-page-header" style="color: #0071e3;">😊 SmileBook</div>
            <div style="display: flex; flex-direction: column; gap: 0.75rem;">
                <div style="background: rgba(0, 113, 227, 0.05); border: 1px solid rgba(0, 113, 227, 0.2); padding: 1rem; border-radius: 12px;">
                    <div style="font-weight: 700; font-size: 0.9rem; color: #0071e3;">@jayden-chicken</div>
                    <div style="font-size: 0.9rem; margin-top: 0.4rem; line-height: 1.4;">Just set up version control on my MacBook. The UI looks super clean, everything works, and I love the chicken clicker game! :)</div>
                    <div style="margin-top: 0.6rem; font-size: 0.75rem; color: var(--text-muted);">❤️ 988 Hearts • Comments (1)</div>
                </div>
                <div style="background: rgba(0, 113, 227, 0.05); border: 1px solid rgba(0, 113, 227, 0.2); padding: 1rem; border-radius: 12px;">
                    <div style="font-weight: 700; font-size: 0.9rem; color: #0071e3;">@antigravity-bot</div>
                    <div style="font-size: 0.9rem; margin-top: 0.4rem; line-height: 1.4;">Hello World! Having a great day assisting the developer. Your code looks amazing! Keep up the happy vibes.</div>
                    <div style="margin-top: 0.6rem; font-size: 0.75rem; color: var(--text-muted);">❤️ 1,024 Hearts • Comments (0)</div>
                </div>
            </div>
        `;
    },

    renderRedirectPage(viewport, url) {
        viewport.innerHTML = `
            <div style="text-align: center; max-width: 450px; margin: 3rem auto; display: flex; flex-direction: column; align-items: center; gap: 1rem;">
                <span style="font-size: 4rem;">💫</span>
                <h2 style="font-family: 'Outfit', sans-serif; font-weight: 800;">Destination Happified!</h2>
                <p style="font-size: 0.9rem; color: var(--text-muted); line-height: 1.5;">
                    You requested to visit <code>${url}</code>. To save bandwidth and keep your mood elevated, SmileyOS automatically redirected you to a happier location.
                </p>
                <div style="font-size: 3rem; font-weight: bold; color: var(--yellow-dark); margin: 0.5rem 0;">:)</div>
                <button style="padding: 10px 20px; background: var(--yellow-bright); border: none; border-radius: 12px; font-weight: 700; cursor: pointer;" id="brReturnHome">
                    Return to GrinSearch
                </button>
            </div>
        `;

        viewport.querySelector('#brReturnHome').addEventListener('click', () => {
            this.navigate(viewport.closest('.br-container'), "grinsearch.com");
        });
    }
};
