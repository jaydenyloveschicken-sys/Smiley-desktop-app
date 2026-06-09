// Wallpapers App Module for Smiley OS

window.SmileyApps.wallpapers = {
    init(container) {
        container.innerHTML = `
            <style>
                .wp-app-container {
                    padding: 1.25rem;
                    height: 100%;
                    display: flex;
                    flex-direction: column;
                    gap: 1rem;
                }
                .wp-grid {
                    display: grid;
                    grid-template-columns: repeat(2, 1fr);
                    gap: 1rem;
                    flex-grow: 1;
                }
                .wp-item {
                    border: 2px solid rgba(0, 0, 0, 0.05);
                    border-radius: 12px;
                    cursor: pointer;
                    height: 100px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    transition: transform 0.2s, border-color 0.2s, box-shadow 0.2s;
                    position: relative;
                    overflow: hidden;
                }
                .wp-item:hover {
                    transform: scale(1.03);
                    box-shadow: var(--shadow-sm);
                }
                .wp-item.selected {
                    border-color: var(--yellow-bright);
                    box-shadow: 0 0 12px rgba(255, 214, 10, 0.4);
                }
                .wp-item-label {
                    background: rgba(0, 0, 0, 0.6);
                    color: white;
                    padding: 4px 8px;
                    border-radius: 6px;
                    font-size: 0.75rem;
                    font-weight: 600;
                    backdrop-filter: blur(4px);
                }
                .wp-active-badge {
                    position: absolute;
                    top: 6px;
                    right: 6px;
                    background: var(--yellow-bright);
                    color: var(--text-primary);
                    width: 18px;
                    height: 18px;
                    border-radius: 50%;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-size: 0.65rem;
                    font-weight: 800;
                    opacity: 0;
                    transform: scale(0.5);
                    transition: all 0.2s ease;
                }
                .wp-item.selected .wp-active-badge {
                    opacity: 1;
                    transform: scale(1);
                }
            </style>
            
            <div class="wp-app-container">
                <div style="font-size: 0.85rem; color: var(--text-muted); font-weight: 500;">
                    Choose a backdrop that fits your happy mood:
                </div>
                <div class="wp-grid">
                    <div class="wp-item wp-sunny-glow" data-wp="wp-sunny-glow">
                        <span class="wp-item-label">Sunny Glow</span>
                        <div class="wp-active-badge">✓</div>
                    </div>
                    <div class="wp-item wp-happy-pattern" data-wp="wp-happy-pattern">
                        <span class="wp-item-label">Happy Dots</span>
                        <div class="wp-active-badge">✓</div>
                    </div>
                    <div class="wp-item wp-dark-smiley" data-wp="wp-dark-smiley">
                        <span class="wp-item-label" style="background: rgba(255,255,255,0.1); color: var(--text-inverse);">Dark Smiley</span>
                        <div class="wp-active-badge">✓</div>
                    </div>
                    <div class="wp-item wp-neon-grin" data-wp="wp-neon-grin">
                        <span class="wp-item-label" style="background: rgba(255,255,255,0.1); color: var(--text-inverse);">Neon Grin</span>
                        <div class="wp-active-badge">✓</div>
                    </div>
                </div>
            </div>
        `;

        this.bindEvents(container);
    },

    bindEvents(container) {
        const bodyEl = document.body;
        const items = container.querySelectorAll('.wp-item');

        // Highlight current background selection
        const currentWp = Array.from(bodyEl.classList).find(cls => cls.startsWith('wp-'));
        if (currentWp) {
            const currentItem = container.querySelector(`[data-wp="${currentWp}"]`);
            if (currentItem) currentItem.classList.add('selected');
        }

        items.forEach(item => {
            item.addEventListener('click', () => {
                // Remove selected class from others
                items.forEach(i => i.classList.remove('selected'));
                item.classList.add('selected');

                // Switch wallpaper classes on body
                const newWp = item.dataset.wp;
                bodyEl.className = newWp;
            });
        });
    }
};
