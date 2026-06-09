// Smiley OS Draggable Window Manager

const Desktop = {
    activeWindow: null,
    windows: {}, // Map of appId -> Window object
    nextZIndex: 10,
    
    init() {
        // Initialize desktop icon and dock listeners
        document.querySelectorAll('.desktop-icon').forEach(icon => {
            icon.addEventListener('click', (e) => {
                const appId = icon.id.replace('icon-', '');
                this.launchApp(appId);
            });
        });

        document.querySelectorAll('.dock-item').forEach(item => {
            item.addEventListener('click', (e) => {
                const appId = item.dataset.app;
                this.launchApp(appId);
            });
        });
        
        // Listen for clicks on the desktop to unfocus windows
        document.getElementById('desktop').addEventListener('click', (e) => {
            if (e.target === document.getElementById('desktop')) {
                this.unfocusAll();
            }
        });
    },

    launchApp(appId) {
        // Get app configuration
        const appConfig = this.getAppConfig(appId);
        if (!appConfig) return;

        // If window already exists, restore or focus it
        if (this.windows[appId]) {
            const winEl = this.windows[appId].element;
            if (winEl.classList.contains('minimized')) {
                winEl.classList.remove('minimized');
            }
            this.focusWindow(appId);
            return;
        }

        // Otherwise, create a new window
        this.createWindow(appId, appConfig);
    },

    getAppConfig(appId) {
        const configs = {
            browser: { title: "GrinBrowser", icon: "🌐", width: 700, height: 500 },
            minesweeper: { title: "Minesweeper", icon: "💣", width: 380, height: 490 },
            wordle: { title: "SmileWordle", icon: "🔠", width: 420, height: 560 },
            dictionary: { title: "GrinDictionary", icon: "📖", width: 400, height: 450 },
            wallpapers: { title: "Wallpapers", icon: "🎨", width: 500, height: 360 },
            ai: { title: "SmileAI", icon: "🤖", width: 420, height: 500 },
            draw: { title: "SmileDraw", icon: "🖌️", width: 550, height: 480 }
        };
        return configs[appId];
    },

    createWindow(appId, config) {
        // Create elements
        const win = document.createElement('div');
        win.className = 'window';
        win.id = `window-${appId}`;
        win.style.width = `${config.width}px`;
        win.style.height = `${config.height}px`;
        
        // Center the window on the screen with minor offset
        const offset = (Object.keys(this.windows).length * 25) % 150;
        win.style.top = `${100 + offset}px`;
        win.style.left = `${Math.max(50, (window.innerWidth - config.width) / 2 + offset)}px`;
        
        win.innerHTML = `
            <div class="window-titlebar">
                <div class="window-controls">
                    <button class="window-control-btn btn-close" title="Close">×</button>
                    <button class="window-control-btn btn-minimize" title="Minimize">−</button>
                    <button class="window-control-btn btn-maximize" title="Maximize">┼</button>
                </div>
                <div class="window-title">
                    <span>${config.icon}</span>
                    <span>${config.title}</span>
                </div>
                <div style="width: 50px;"></div> <!-- Spacer for balancing title alignment -->
            </div>
            <div class="window-body" id="body-${appId}"></div>
        `;

        document.getElementById('screen-wrapper').appendChild(win);
        
        // Register in window list
        this.windows[appId] = {
            element: win,
            config: config
        };

        // Update Dock Dot Indicator
        const dockItem = document.getElementById(`dock-${appId}`);
        if (dockItem) dockItem.classList.add('open');

        // Initialize App UI and Logic
        const bodyEl = document.getElementById(`body-${appId}`);
        if (window.SmileyApps && window.SmileyApps[appId]) {
            window.SmileyApps[appId].init(bodyEl);
        } else {
            bodyEl.innerHTML = `<div style="padding: 2rem; text-align: center; color: var(--text-muted)">App code loading...</div>`;
        }

        // Setup Handlers
        this.setupWindowEvents(appId, win);
        this.focusWindow(appId);
    },

    setupWindowEvents(appId, win) {
        const titlebar = win.querySelector('.window-titlebar');
        const closeBtn = win.querySelector('.btn-close');
        const minBtn = win.querySelector('.btn-minimize');
        const maxBtn = win.querySelector('.btn-maximize');

        // Dragging logic
        let isDragging = false;
        let startX, startY, startLeft, startTop;

        titlebar.addEventListener('mousedown', (e) => {
            if (e.target.classList.contains('window-control-btn')) return;
            this.focusWindow(appId);
            
            if (win.classList.contains('maximized')) return;

            isDragging = true;
            startX = e.clientX;
            startY = e.clientY;
            startLeft = parseInt(win.style.left, 10) || 0;
            startTop = parseInt(win.style.top, 10) || 0;

            document.addEventListener('mousemove', onMouseMove);
            document.addEventListener('mouseup', onMouseUp);
            e.preventDefault();
        });

        const onMouseMove = (e) => {
            if (!isDragging) return;
            const dx = e.clientX - startX;
            const dy = e.clientY - startY;
            
            // Constrain top border under menu-bar (28px)
            let newTop = startTop + dy;
            if (newTop < 28) newTop = 28;
            
            win.style.left = `${startLeft + dx}px`;
            win.style.top = `${newTop}px`;
        };

        const onMouseUp = () => {
            isDragging = false;
            document.removeEventListener('mousemove', onMouseMove);
            document.removeEventListener('mouseup', onMouseUp);
        };

        // Window controls
        closeBtn.addEventListener('click', () => this.closeWindow(appId));
        minBtn.addEventListener('click', () => this.minimizeWindow(appId));
        maxBtn.addEventListener('click', () => this.maximizeWindow(appId));

        // Click to focus
        win.addEventListener('mousedown', () => {
            this.focusWindow(appId);
        });
    },

    focusWindow(appId) {
        const win = this.windows[appId];
        if (!win) return;

        // Unfocus current active
        if (this.activeWindow && this.activeWindow !== appId) {
            const currentActive = this.windows[this.activeWindow];
            if (currentActive) currentActive.element.classList.remove('active');
        }

        // Focus new
        win.element.classList.remove('minimized');
        win.element.classList.add('active');
        win.element.style.zIndex = ++this.nextZIndex;
        this.activeWindow = appId;
    },

    unfocusAll() {
        if (this.activeWindow) {
            const activeWin = this.windows[this.activeWindow];
            if (activeWin) activeWin.element.classList.remove('active');
            this.activeWindow = null;
        }
    },

    closeWindow(appId) {
        const win = this.windows[appId];
        if (!win) return;

        // Animate close
        win.element.style.transform = 'scale(0.8)';
        win.element.style.opacity = '0';
        
        setTimeout(() => {
            // Call clean-up hook for the app if defined
            const bodyEl = document.getElementById(`body-${appId}`);
            if (bodyEl && bodyEl.dataset.cleanup) {
                try {
                    bodyEl.dataset.cleanup();
                } catch (e) {
                    console.error("Error running app cleanup:", e);
                }
            }

            win.element.remove();
            delete this.windows[appId];
            
            // Update dock
            const dockItem = document.getElementById(`dock-${appId}`);
            if (dockItem) dockItem.classList.remove('open');
            
            if (this.activeWindow === appId) {
                this.activeWindow = null;
            }
        }, 150);
    },

    minimizeWindow(appId) {
        const win = this.windows[appId];
        if (!win) return;

        win.element.classList.add('minimized');
        win.element.classList.remove('active');
        
        if (this.activeWindow === appId) {
            this.activeWindow = null;
        }
    },

    maximizeWindow(appId) {
        const win = this.windows[appId];
        if (!win) return;

        win.element.classList.toggle('maximized');
        this.focusWindow(appId);
    }
};

// Global app registry namespace
window.SmileyApps = {};

// Initialize on DOM load
window.addEventListener('DOMContentLoaded', () => {
    Desktop.init();
});
