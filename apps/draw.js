// SmileDraw (Wallpaper Maker) App Module for Smiley OS

window.SmileyApps.draw = {
    color: "#ffd60a", // Default gold-yellow
    brushSize: 8,
    isDrawing: false,
    activeStamp: null, // If set, clicking stamps an emoji instead of drawing

    init(container) {
        container.innerHTML = `
            <style>
                .draw-container {
                    display: flex;
                    flex-direction: column;
                    height: 100%;
                    background: #fffdf0;
                }
                
                /* Toolbar */
                .draw-toolbar {
                    display: flex;
                    flex-wrap: wrap;
                    gap: 0.6rem;
                    padding: 0.6rem;
                    background: rgba(255, 253, 240, 0.9);
                    border-bottom: 1px solid var(--window-border);
                    align-items: center;
                }
                
                /* Color Swatches */
                .draw-colors {
                    display: flex;
                    gap: 4px;
                }
                .draw-color-swatch {
                    width: 24px;
                    height: 24px;
                    border-radius: 50%;
                    border: 2px solid rgba(0,0,0,0.1);
                    cursor: pointer;
                    transition: transform 0.1s;
                }
                .draw-color-swatch:hover {
                    transform: scale(1.15);
                }
                .draw-color-swatch.selected {
                    border-color: #000;
                    transform: scale(1.1);
                }
                
                /* Brush size and tool selectors */
                .draw-tools-group {
                    display: flex;
                    align-items: center;
                    gap: 0.4rem;
                    font-size: 0.8rem;
                    font-weight: 600;
                }
                
                .draw-slider {
                    width: 70px;
                    accent-color: var(--yellow-dark);
                }
                
                .draw-btn {
                    padding: 4px 10px;
                    background: rgba(0,0,0,0.05);
                    border: 1px solid rgba(0,0,0,0.1);
                    border-radius: 8px;
                    font-size: 0.75rem;
                    font-weight: 700;
                    cursor: pointer;
                    transition: all 0.15s ease;
                    display: flex;
                    align-items: center;
                    gap: 4px;
                }
                .draw-btn:hover {
                    background: var(--yellow-bright);
                }
                .draw-btn:active {
                    transform: scale(0.96);
                }
                .draw-btn.active-tool {
                    background: var(--yellow-bright);
                    border-color: var(--yellow-dark);
                }
                
                /* Canvas Area */
                .draw-canvas-wrapper {
                    flex-grow: 1;
                    position: relative;
                    background: white;
                    overflow: hidden;
                    box-shadow: inset 0 0 10px rgba(0,0,0,0.05);
                }
                
                canvas {
                    display: block;
                    width: 100%;
                    height: 100%;
                    cursor: crosshair;
                }
            </style>
            
            <div class="draw-container">
                <div class="draw-toolbar">
                    <!-- Colors -->
                    <div class="draw-colors" id="drawColors">
                        <div class="draw-color-swatch selected" style="background-color: #ffd60a;" data-color="#ffd60a" title="Happy Gold"></div>
                        <div class="draw-color-swatch" style="background-color: #ff3b30;" data-color="#ff3b30" title="Heart Red"></div>
                        <div class="draw-color-swatch" style="background-color: #34c759;" data-color="#34c759" title="Clover Green"></div>
                        <div class="draw-color-swatch" style="background-color: #007aff;" data-color="#007aff" title="Sky Blue"></div>
                        <div class="draw-color-swatch" style="background-color: #af52de;" data-color="#af52de" title="Smile Purple"></div>
                        <div class="draw-color-swatch" style="background-color: #1c1c1e;" data-color="#1c1c1e" title="Ink Black"></div>
                    </div>
                    
                    <!-- Brush Size -->
                    <div class="draw-tools-group">
                        <span>Size:</span>
                        <input type="range" class="draw-slider" id="drawSize" min="2" max="30" value="8">
                    </div>
                    
                    <!-- Stamps -->
                    <div class="draw-tools-group">
                        <span>Stamps:</span>
                        <button class="draw-btn" data-stamp=":)">:)</button>
                        <button class="draw-btn" data-stamp="❤️">❤️</button>
                        <button class="draw-btn" data-stamp="🐔">🐔</button>
                        <button class="draw-btn" data-stamp="🌟">🌟</button>
                    </div>
                    
                    <!-- Canvas Operations -->
                    <div style="margin-left: auto; display: flex; gap: 0.4rem;">
                        <button class="draw-btn" id="drawClear" style="background: #ff5f56; color: white; border: none;">Clear</button>
                        <button class="draw-btn" id="drawSave" style="background: #27c93f; color: white; border: none;">Save</button>
                        <button class="draw-btn active-tool" id="drawSetWp" style="background: var(--yellow-bright); border-color: var(--yellow-dark);">Set Wallpaper 🖼️</button>
                    </div>
                </div>
                
                <div class="draw-canvas-wrapper">
                    <canvas id="smileCanvas"></canvas>
                </div>
            </div>
        `;

        this.initCanvas(container);
    },

    initCanvas(container) {
        const canvas = container.querySelector('#smileCanvas');
        const ctx = canvas.getContext('2d');
        
        // Handle responsive canvas sizing on render
        setTimeout(() => {
            const rect = canvas.parentElement.getBoundingClientRect();
            canvas.width = rect.width;
            canvas.height = rect.height;
            
            // Set canvas background to white initially
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
        }, 50);

        this.bindEvents(container, canvas, ctx);
    },

    bindEvents(container, canvas, ctx) {
        const drawColors = container.querySelector('#drawColors');
        const drawSize = container.querySelector('#drawSize');
        const clearBtn = container.querySelector('#drawClear');
        const saveBtn = container.querySelector('#drawSave');
        const setWpBtn = container.querySelector('#drawSetWp');
        const stampBtns = container.querySelectorAll('[data-stamp]');

        let lastX = 0;
        let lastY = 0;

        // Color Selection
        drawColors.addEventListener('click', (e) => {
            const swatch = e.target;
            if (swatch.classList.contains('draw-color-swatch')) {
                drawColors.querySelectorAll('.draw-color-swatch').forEach(s => s.classList.remove('selected'));
                swatch.classList.add('selected');
                this.color = swatch.dataset.color;
                
                // Unselect stamp tool if color is selected
                this.activeStamp = null;
                stampBtns.forEach(btn => btn.classList.remove('active-tool'));
            }
        });

        // Brush Size Slider
        drawSize.addEventListener('input', (e) => {
            this.brushSize = parseInt(e.target.value, 10);
        });

        // Stamp Buttons Selection
        stampBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                if (btn.classList.contains('active-tool')) {
                    btn.classList.remove('active-tool');
                    this.activeStamp = null;
                } else {
                    stampBtns.forEach(b => b.classList.remove('active-tool'));
                    btn.classList.add('active-tool');
                    this.activeStamp = btn.dataset.stamp;
                }
            });
        });

        // Drawing Event Listeners
        const getMousePos = (e) => {
            const rect = canvas.getBoundingClientRect();
            return {
                x: (e.clientX - rect.left),
                y: (e.clientY - rect.top)
            };
        };

        const startDrawing = (e) => {
            this.isDrawing = true;
            const pos = getMousePos(e);
            lastX = pos.x;
            lastY = pos.y;

            if (this.activeStamp) {
                this.drawStamp(pos.x, pos.y, ctx);
                this.isDrawing = false; // Don't drag draw stamps
            }
        };

        const draw = (e) => {
            if (!this.isDrawing) return;
            const pos = getMousePos(e);
            
            ctx.beginPath();
            ctx.moveTo(lastX, lastY);
            ctx.lineTo(pos.x, pos.y);
            ctx.strokeStyle = this.color;
            ctx.lineWidth = this.brushSize;
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';
            ctx.stroke();

            lastX = pos.x;
            lastY = pos.y;
        };

        const stopDrawing = () => {
            this.isDrawing = false;
        };

        canvas.addEventListener('mousedown', startDrawing);
        canvas.addEventListener('mousemove', draw);
        canvas.addEventListener('mouseup', stopDrawing);
        canvas.addEventListener('mouseleave', stopDrawing);

        // Touch event support for trackpads/touchscreen macs
        canvas.addEventListener('touchstart', (e) => {
            if (e.touches.length === 1) startDrawing(e.touches[0]);
        });
        canvas.addEventListener('touchmove', (e) => {
            if (e.touches.length === 1) draw(e.touches[0]);
        });
        canvas.addEventListener('touchend', stopDrawing);

        // Clear Canvas
        clearBtn.addEventListener('click', () => {
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
        });

        // Download Image File
        saveBtn.addEventListener('click', () => {
            const dataUrl = canvas.toDataURL('image/png');
            const link = document.createElement('a');
            link.download = 'smiley-wallpaper.png';
            link.href = dataUrl;
            link.click();
        });

        // Set as Desktop Wallpaper
        setWpBtn.addEventListener('click', () => {
            const dataUrl = canvas.toDataURL('image/png');
            
            // Remove any background-color presets on body
            document.body.className = '';
            
            // Apply canvas output image directly to background
            document.body.style.backgroundImage = `url(${dataUrl})`;
            
            // Give alert feedback
            const origText = setWpBtn.textContent;
            setWpBtn.textContent = 'Set! 😍';
            setWpBtn.style.background = '#34c759';
            setWpBtn.style.color = '#fff';
            
            setTimeout(() => {
                setWpBtn.textContent = origText;
                setWpBtn.style.background = '';
                setWpBtn.style.color = '';
            }, 1500);
        });
    },

    drawStamp(x, y, ctx) {
        ctx.save();
        ctx.translate(x, y);
        
        // Setup font size relative to brush size
        const fontSize = this.brushSize * 4;
        ctx.font = `${fontSize}px 'Outfit', sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        
        if (this.activeStamp === ':)') {
            ctx.fillStyle = '#ffd60a'; // Smiley yellow
            ctx.fillText('😊', 0, 0);
        } else {
            ctx.fillText(this.activeStamp, 0, 0);
        }
        
        ctx.restore();
    }
};
