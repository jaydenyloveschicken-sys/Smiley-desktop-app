// Smiley Dictionary App Module for Smiley OS

window.SmileyApps.dictionary = {
    database: {
        smile: {
            word: "Smile :)",
            definition: "A curve that sets everything straight. A magical facial expression requiring zero electricity that boosts everyone's signal.",
            emoji: "😊 ✨ 💖"
        },
        code: {
            word: "Code 💻",
            definition: "The beautiful science of writing commands to build happy widgets, apps, and platforms. Highly reactive to caffeine.",
            emoji: "💻 ⚡️ ⚙️ 😎"
        },
        bug: {
            word: "Bug 🐛",
            definition: "An undocumented feature that just wanted a hug. Once located, it can be gently guided out of the codebase with a smile.",
            emoji: "🐛 🔍 🛠️ 😋"
        },
        antigravity: {
            word: "Antigravity 🚀",
            definition: "A state of supreme happiness where your code compiles on the first try, your styling looks perfect, and you float right off your chair.",
            emoji: "🚀 🎈 🛸 🌌 :D"
        },
        monday: {
            word: "Monday 🗓️",
            definition: "A wonderful fresh start to the week, sitting exactly 6 days away from Sunday. The best day to write clean code.",
            emoji: "🗓️ ☕️ 💪 🌟"
        },
        friday: {
            word: "Friday 🎉",
            definition: "The official launch day of weekend vibes! A glorious day where smiles are abundant and deployments are checked twice.",
            emoji: "🎉 🍕 🕺 😎"
        },
        coffee: {
            word: "Coffee ☕️",
            definition: "A delicious dark nectar that converts sleepy developer frowns into fast-paced compilation smiles.",
            emoji: "☕️ 🔥 🧠 🚀"
        },
        happy: {
            word: "Happy 😊",
            definition: "The default operating system settings for humans. Highly compatible with debugging success and sunshine.",
            emoji: "☀️ 🌈 🎈 😁"
        },
        sad: {
            word: "Sad 😢",
            definition: "A temporary system crash. Easily resolved by closing your computer, taking a walk, or reading a funny joke.",
            emoji: "🔋 🧘‍♂️ 🌳 🫂"
        },
        keyboard: {
            word: "Keyboard ⌨️",
            definition: "A launchpad of 100+ tiny buttons used for sending emojis, smiles, and instructions to computers.",
            emoji: "⌨️ ✍️ 🚀 👾"
        }
    },

    init(container) {
        container.innerHTML = `
            <style>
                .dict-container {
                    padding: 1.25rem;
                    display: flex;
                    flex-direction: column;
                    gap: 1rem;
                    height: 100%;
                }
                .dict-search-box {
                    display: flex;
                    gap: 0.5rem;
                }
                .dict-input {
                    flex-grow: 1;
                    padding: 0.75rem 1rem;
                    border: 1px solid var(--window-border);
                    border-radius: 12px;
                    background: rgba(255, 255, 255, 0.4);
                    font-family: inherit;
                    font-size: 0.9rem;
                    outline: none;
                    transition: border-color 0.2s, background 0.2s;
                }
                .dict-input:focus {
                    border-color: var(--yellow-bright);
                    background: rgba(255, 255, 255, 0.8);
                }
                .dict-btn {
                    padding: 0 1.25rem;
                    background: var(--yellow-bright);
                    color: var(--text-primary);
                    border: none;
                    border-radius: 12px;
                    font-weight: 700;
                    cursor: pointer;
                    transition: background 0.2s, transform 0.1s;
                }
                .dict-btn:hover {
                    background: var(--yellow-muted);
                }
                .dict-btn:active {
                    transform: scale(0.95);
                }
                .dict-result {
                    flex-grow: 1;
                    background: rgba(255, 255, 255, 0.3);
                    border: 1px solid rgba(255, 255, 255, 0.2);
                    border-radius: 16px;
                    padding: 1.5rem;
                    overflow-y: auto;
                    display: flex;
                    flex-direction: column;
                    gap: 0.75rem;
                    animation: fadeIn 0.3s ease;
                }
                .dict-result-word {
                    font-family: 'Outfit', sans-serif;
                    font-size: 1.4rem;
                    font-weight: 800;
                    color: var(--yellow-dark);
                }
                .dict-result-def {
                    font-size: 0.95rem;
                    line-height: 1.5;
                    color: var(--text-primary);
                }
                .dict-result-emoji {
                    font-size: 1.5rem;
                    margin-top: auto;
                    padding-top: 1rem;
                    border-top: 1px dashed rgba(0, 0, 0, 0.05);
                }
                .dict-suggestions {
                    display: flex;
                    flex-wrap: wrap;
                    gap: 0.4rem;
                    margin-top: 0.2rem;
                }
                .dict-tag {
                    font-size: 0.75rem;
                    font-weight: 600;
                    background: rgba(0, 0, 0, 0.05);
                    padding: 4px 8px;
                    border-radius: 6px;
                    cursor: pointer;
                    transition: background 0.2s;
                }
                .dict-tag:hover {
                    background: rgba(255, 214, 10, 0.3);
                }
                @keyframes fadeIn {
                    from { opacity: 0; transform: translateY(10px); }
                    to { opacity: 1; transform: translateY(0); }
                }
            </style>
            
            <div class="dict-container">
                <div class="dict-search-box">
                    <input type="text" class="dict-input" placeholder="Type a word... (e.g. bug, code, happy)" id="dictInput">
                    <button class="dict-btn" id="dictBtn">Search</button>
                </div>
                
                <div style="font-size: 0.75rem; color: var(--text-muted); font-weight: 600;">RECOMMENDED SEARCHES:</div>
                <div class="dict-suggestions" id="dictSuggestions">
                    <!-- Loaded dynamically -->
                </div>
                
                <div class="dict-result" id="dictResult">
                    <div style="margin: auto; text-align: center; color: var(--text-muted);">
                        <span style="font-size: 2.5rem; display: block; margin-bottom: 0.5rem;">📖</span>
                        Type a word or click a suggestion above to search the GrinDictionary!
                    </div>
                </div>
            </div>
        `;

        this.renderSuggestions(container);
        this.bindEvents(container);
    },

    renderSuggestions(container) {
        const suggestionBox = container.querySelector('#dictSuggestions');
        Object.keys(this.database).forEach(key => {
            const tag = document.createElement('span');
            tag.className = 'dict-tag';
            tag.textContent = key;
            suggestionBox.appendChild(tag);
        });
    },

    bindEvents(container) {
        const input = container.querySelector('#dictInput');
        const btn = container.querySelector('#dictBtn');
        const result = container.querySelector('#dictResult');
        const suggestions = container.querySelector('#dictSuggestions');

        const doSearch = () => {
            const query = input.value.trim().toLowerCase();
            if (this.database[query]) {
                const data = this.database[query];
                result.innerHTML = `
                    <div class="dict-result-word">${data.word}</div>
                    <div class="dict-result-def">${data.definition}</div>
                    <div class="dict-result-emoji">${data.emoji}</div>
                `;
            } else {
                result.innerHTML = `
                    <div style="margin: auto; text-align: center; color: var(--text-muted);">
                        <span style="font-size: 2.5rem; display: block; margin-bottom: 0.5rem;">🤔</span>
                        "<b>${input.value}</b>" isn't in our dictionary yet!
                        <div style="font-size: 0.8rem; margin-top: 0.5rem;">We'll cluck with the chickens to write a happy definition soon!</div>
                    </div>
                `;
            }
        };

        btn.addEventListener('click', doSearch);
        input.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') doSearch();
        });

        suggestions.addEventListener('click', (e) => {
            if (e.target.classList.contains('dict-tag')) {
                input.value = e.target.textContent;
                doSearch();
            }
        });
    }
};
