// SmileAI App Module for Smiley OS

window.SmileyApps.ai = {
    responses: {
        hello: "Hello there! :) I'm SmileAI, your cheerful virtual assistant. How can I brighten your day?",
        hi: "Hi friend! :) Hope your day is filled with happy code and lots of smiles!",
        hey: "Hey! :) Ready to build some happiness on SmileyOS today?",
        
        minesweeper: "In <b>Minesweeper</b>, your goal is to find all the hidden sad faces and cover them with safety hearts (❤️) by right-clicking. Dig carefully to reveal happy smileys! :D",
        sadface: "In <b>Minesweeper</b>, your goal is to find all the hidden sad faces and cover them with safety hearts (❤️) by right-clicking. Dig carefully to reveal happy smileys! :D",
        sad: "In <b>Minesweeper</b>, your goal is to find all the hidden sad faces and cover them with safety hearts (❤️) by right-clicking. Dig carefully to reveal happy smileys! :D",
        
        wordle: "<b>SmileWordle</b> is a 5-letter word game with 100% happy words like SMILE, SUNNY, and HAPPY. Guess letters and look for green/yellow smileys! You've got 6 tries. :)",
        smilewordle: "<b>SmileWordle</b> is a 5-letter word game with 100% happy words like SMILE, SUNNY, and HAPPY. Guess letters and look for green/yellow smileys! You've got 6 tries. :)",
        
        browser: "<b>GrinBrowser</b> is your mock web portal! Search for 'cats', 'weather', or 'news' to get customized happy answers, or type in links to 'happify' them. :D",
        grinbrowser: "<b>GrinBrowser</b> is your mock web portal! Search for 'cats', 'weather', or 'news' to get customized happy answers, or type in links to 'happify' them. :D",
        search: "<b>GrinBrowser</b> is your mock web portal! Search for 'cats', 'weather', or 'news' to get customized happy answers, or type in links to 'happify' them. :D",
        
        dictionary: "<b>GrinDictionary</b> is a happy lexicon. Look up tech words like 'bug', 'code', or 'antigravity' to read funny, clucking definitions and get custom smileys! :)",
        grindictionary: "<b>GrinDictionary</b> is a happy lexicon. Look up tech words like 'bug', 'code', or 'antigravity' to read funny, clucking definitions and get custom smileys! :)",
        
        wallpapers: "Clicking different choices in the <b>Wallpapers</b> app switches your desktop background smoothly between bright gradients, sunny dot patterns, and glowing dark themes! :)",
        background: "Clicking different choices in the <b>Wallpapers</b> app switches your desktop background smoothly between bright gradients, sunny dot patterns, and glowing dark themes! :)",
        wallpaper: "Clicking different choices in the <b>Wallpapers</b> app switches your desktop background smoothly between bright gradients, sunny dot patterns, and glowing dark themes! :)",
        
        help: "I can tell you all about the apps on SmileyOS! Ask me about <i>Minesweeper</i>, <i>Wordle</i>, <i>Browser</i>, <i>Dictionary</i>, or <i>Wallpapers</i>! :)",
        "what can you do": "I can tell you all about the apps on SmileyOS! Ask me about <i>Minesweeper</i>, <i>Wordle</i>, <i>Browser</i>, <i>Dictionary</i>, or <i>Wallpapers</i>! :)",
        
        creator: "SmileyOS was created by the legendary developer <b>jayden-chicken</b>! Cluck cluck! 🐔",
        jayden: "SmileyOS was created by the legendary developer <b>jayden-chicken</b>! Cluck cluck! 🐔",
        chicken: "Did someone say chicken? Cluck! 🐔 We love chickens and coding here!",
        
        antigravity: "<b>Antigravity</b> is that amazing feeling of floating on cloud nine when your code compiles successfully and your styling looks perfect! :D"
    },

    init(container) {
        container.innerHTML = `
            <style>
                .ai-container {
                    display: flex;
                    flex-direction: column;
                    height: 100%;
                    background: #ffffff;
                }
                .ai-header {
                    padding: 0.6rem 1rem;
                    background: rgba(255, 253, 240, 0.9);
                    border-bottom: 1px solid var(--window-border);
                    display: flex;
                    align-items: center;
                    gap: 8px;
                    font-size: 0.85rem;
                    font-weight: 700;
                    color: var(--yellow-dark);
                }
                .ai-chat-log {
                    flex-grow: 1;
                    padding: 1rem;
                    overflow-y: auto;
                    display: flex;
                    flex-direction: column;
                    gap: 0.8rem;
                }
                .ai-msg {
                    max-width: 80%;
                    padding: 0.7rem 1rem;
                    border-radius: 16px;
                    font-size: 0.85rem;
                    line-height: 1.4;
                    animation: bubblePop 0.2s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards;
                }
                .ai-msg.user {
                    align-self: flex-end;
                    background: var(--yellow-bright);
                    color: var(--text-primary);
                    border-bottom-right-radius: 4px;
                    box-shadow: var(--shadow-sm);
                }
                .ai-msg.bot {
                    align-self: flex-start;
                    background: rgba(0, 0, 0, 0.05);
                    color: var(--text-primary);
                    border-bottom-left-radius: 4px;
                }
                .ai-msg.typing {
                    color: var(--text-muted);
                    font-style: italic;
                }
                .ai-input-bar {
                    display: flex;
                    padding: 0.6rem;
                    border-top: 1px solid rgba(0,0,0,0.05);
                    gap: 0.5rem;
                    background: rgba(255, 255, 255, 0.8);
                }
                .ai-input {
                    flex-grow: 1;
                    padding: 0.6rem 1rem;
                    border: 1px solid var(--window-border);
                    border-radius: 12px;
                    font-family: inherit;
                    font-size: 0.85rem;
                    outline: none;
                }
                .ai-input:focus {
                    border-color: var(--yellow-muted);
                }
                .ai-send-btn {
                    padding: 0 1.2rem;
                    background: var(--yellow-bright);
                    border: none;
                    border-radius: 12px;
                    font-weight: 700;
                    cursor: pointer;
                    transition: background 0.2s;
                }
                .ai-send-btn:hover {
                    background: var(--yellow-muted);
                }
                @keyframes bubblePop {
                    from { transform: scale(0.85) translateY(10px); opacity: 0; }
                    to { transform: scale(1) translateY(0); opacity: 1; }
                }
            </style>
            
            <div class="ai-container">
                <div class="ai-header">
                    <span>🤖</span>
                    <span>SmileAI Assistant</span>
                </div>
                
                <div class="ai-chat-log" id="aiChatLog">
                    <div class="ai-msg bot">Hello! :) I'm SmileAI. I can help answer questions about the apps and widgets in SmileyOS. What would you like to know?</div>
                </div>
                
                <div class="ai-input-bar">
                    <input type="text" class="ai-input" placeholder="Ask a question... (e.g. How do I play wordle?)" id="aiInput">
                    <button class="ai-send-btn" id="aiSendBtn">Send</button>
                </div>
            </div>
        `;

        this.bindEvents(container);
    },

    bindEvents(container) {
        const input = container.querySelector('#aiInput');
        const sendBtn = container.querySelector('#aiSendBtn');
        const chatLog = container.querySelector('#aiChatLog');

        const sendMessage = () => {
            const text = input.value.trim();
            if (!text) return;

            // Render User bubble
            this.addBubble(chatLog, text, 'user');
            input.value = '';

            // Render Typing indicator bubble
            const typingBubble = this.addBubble(chatLog, 'SmileAI is typing...', 'bot typing');

            // Find match
            const cleanedText = text.toLowerCase().replace(/[?.,!]/g, "").trim();
            
            // Match keywords
            let response = "We are updating servers :) sorry";
            
            const wordsInText = cleanedText.split(/\s+/);
            
            // Look for matching response key in words
            for (const key of Object.keys(this.responses)) {
                if (cleanedText.includes(key) || wordsInText.includes(key)) {
                    response = this.responses[key];
                    break;
                }
            }

            // Simulate delayed AI processing
            setTimeout(() => {
                typingBubble.remove();
                this.addBubble(chatLog, response, 'bot');
            }, 600);
        };

        sendBtn.addEventListener('click', sendMessage);
        input.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') sendMessage();
        });
    },

    addBubble(chatLog, text, sender) {
        const bubble = document.createElement('div');
        bubble.className = `ai-msg ${sender}`;
        bubble.innerHTML = text;
        chatLog.appendChild(bubble);
        chatLog.scrollTop = chatLog.scrollHeight;
        return bubble;
    }
};
