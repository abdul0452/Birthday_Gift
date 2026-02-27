// =============================================
// BIRTHDAY GIFT - GAMEBOY RETRO UI
// Clean, single-pass JavaScript
// =============================================

let currentScreen = 'loading';
let tetrisGame = null;
let gameScore = 0;
let gameLevel = 1;
let gameLines = 0;
let typewriterInterval = null;
let isTyping = false;
let currentPhotoIndex = 0;

// =============================================
// INIT
// =============================================
document.addEventListener('DOMContentLoaded', () => {
    simulateLoading();
    initializeTetris();
    setupModalListeners();
});

// =============================================
// SCREEN TRANSITIONS
// =============================================
window.showScreen = function (screenName) {
    // Pause tetris when leaving
    if (currentScreen === 'tetris' && tetrisGame?.gameRunning) {
        tetrisGame.gamePaused = true;
    }

    const current = document.querySelector('.screen.active');
    const target = document.getElementById(screenName + '-screen');
    if (!target) return;

    const doSwitch = () => {
        if (current) current.classList.remove('active', 'fade-out');
        target.classList.add('active');
        currentScreen = screenName;

        switch (screenName) {
            case 'message': setTimeout(startTypewriter, 300); break;
            case 'gallery': setTimeout(initializeGallery, 100); break;
            case 'music': setTimeout(initializeMusicPlayer, 100); break;
            case 'tetris':
                setTimeout(() => {
                    if (!tetrisGame) return;
                    if (!tetrisGame.gameRunning) {
                        startTetrisGame();
                    } else {
                        tetrisGame.gamePaused = false;
                        tetrisGame.lastTime = performance.now();
                        tetrisGameLoop();
                    }
                }, 100);
                break;
        }
    };

    if (current && current !== target) {
        current.classList.add('fade-out');
        setTimeout(doSwitch, 280);
    } else {
        doSwitch();
    }
};

// =============================================
// LOADING
// =============================================
function simulateLoading() {
    const fill = document.getElementById('progress-fill');
    const percent = document.getElementById('progress-percent');
    const status = document.getElementById('loading-status-text');

    const messages = [
        'INITIALIZING SYSTEM...',
        'LOADING MEMORY BANK...',
        'CHECKING CARTRIDGE...',
        'ESTABLISHING CONNECTION...',
        'PREPARING SURPRISE...',
        'ALMOST READY...',
        'SYSTEM READY!'
    ];

    let progress = 0;
    let msgIdx = 0;

    const interval = setInterval(() => {
        progress += Math.random() * 8 + 3;
        if (progress > 100) progress = 100;

        if (fill) fill.style.width = progress + '%';
        if (percent) percent.textContent = Math.floor(progress) + '%';

        const newIdx = Math.floor((progress / 100) * (messages.length - 1));
        if (newIdx !== msgIdx && newIdx < messages.length) {
            msgIdx = newIdx;
            if (status) {
                status.style.opacity = '0';
                setTimeout(() => { status.textContent = messages[msgIdx]; status.style.opacity = '1'; }, 200);
            }
        }

        if (progress >= 100) {
            clearInterval(interval);
            setTimeout(() => showScreen('main'), 800);
        }
    }, 180);
}

// =============================================
// MESSAGE TYPEWRITER
// =============================================
window.startTypewriter = function () {
    const el = document.getElementById('message-content');
    if (!el) return;

    if (typewriterInterval) clearInterval(typewriterInterval);

    const message = `Hi,\n\nHappy Birthday!\n\nSemoga ortumu panjang umur, kakakmu sehat selalu, rezeki ngalir terus, hidup penuh berkah, dijauhkan dari masalah, dan didekatkan dengan keberuntungan.\n\nPokoknya doa terbaik untuk tetanggamu 💐`;

    el.innerHTML = '';
    let i = 0;
    isTyping = true;

    typewriterInterval = setInterval(() => {
        if (i < message.length) {
            el.innerHTML += message[i] === '\n' ? '<br>' : message[i];
            i++;
            el.scrollTop = el.scrollHeight;
        } else {
            clearInterval(typewriterInterval);
            isTyping = false;
        }
    }, 50);
};

window.skipTypewriter = function () {
    if (!isTyping) return;
    clearInterval(typewriterInterval);
    const el = document.getElementById('message-content');
    if (el) {
        el.innerHTML = `Hi,<br><br>Happy Birthday!<br><br>Semoga ortumu panjang umur, kakakmu sehat selalu, rezeki ngalir terus, hidup penuh berkah, dijauhkan dari masalah, dan didekatkan dengan keberuntungan.<br><br>Pokoknya doa terbaik untuk tetanggamu 💐`;
    }
    isTyping = false;
};

// =============================================
// GALLERY / PHOTOBOX
// =============================================
function initializeGallery() {
    const el = document.getElementById('gallery-content');
    if (!el) return;

    el.innerHTML = `
        <div class="photobox-header">
            <div class="photobox-dot red"></div>
            <span class="photobox-title">PHOTOBOX</span>
            <div class="photobox-dot green"></div>
        </div>
        <div class="photobox-progress" id="photobox-progress">READY TO PRINT</div>
        <div class="photo-display" id="photo-display">
            <div class="photo-placeholder">Press MULAI CETAK to start photo session</div>
        </div>
        <div class="photobox-controls">
            <button class="photo-btn" id="start-photo-btn" onclick="startPhotoShow()">MULAI CETAK</button>
        </div>
    `;
}

window.startPhotoShow = function () {
    const btn = document.getElementById('start-photo-btn');
    const display = document.getElementById('photo-display');
    const progress = document.getElementById('photobox-progress');
    if (!btn || !display || !progress) return;

    const photos = Array.from({ length: 8 }, (_, i) => ({
        image: `images/photo${i + 1}.jpg`,
        text: 'Happy Birthday 🥳🥳🥳'
    }));

    btn.textContent = 'MENCETAK...';
    btn.disabled = true;
    btn.onclick = null;
    progress.textContent = 'INITIALIZING CAMERA...';

    let framesHTML = '';
    for (let i = 0; i < photos.length; i++) {
        framesHTML += `<div class="photo-frame" id="frame-${i}"><div class="photo-content">READY</div></div>`;
    }

    display.innerHTML = `
        <div class="photo-strip">
            <div class="photo-strip-header">PHOTOSTRIP SESSION</div>
            <div class="photo-frames-container">${framesHTML}</div>
            <div class="photo-strip-footer">💕 BIRTHDAY MEMORIES 💕</div>
        </div>
    `;

    currentPhotoIndex = 0;
    let countdown = 3;
    progress.textContent = `GET READY... ${countdown}`;

    const timer = setInterval(() => {
        countdown--;
        if (countdown > 0) {
            progress.textContent = `GET READY... ${countdown}`;
        } else {
            clearInterval(timer);
            progress.textContent = 'SMILE! 📸';
            capturePhotos(photos);
        }
    }, 1000);
};

function capturePhotos(photos) {
    const progress = document.getElementById('photobox-progress');
    const btn = document.getElementById('start-photo-btn');

    const timer = setInterval(() => {
        if (currentPhotoIndex >= photos.length) {
            clearInterval(timer);
            if (progress) progress.textContent = '🎉 PHOTO STRIP COMPLETE! 🎉';
            if (btn) {
                btn.textContent = 'CETAK LAGI';
                btn.disabled = false;
                btn.onclick = resetGallery;
            }
            return;
        }

        const frame = document.getElementById(`frame-${currentPhotoIndex}`);
        if (frame) {
            if (progress) progress.textContent = '✨ FLASH! ✨';
            setTimeout(() => {
                const p = photos[currentPhotoIndex];
                frame.classList.add('filled');
                frame.innerHTML = `
                    <img src="${p.image}" class="photo-image" alt="${p.text}"
                         onerror="this.src='https://via.placeholder.com/220x110/ff6b9d/ffffff?text=Photo+${currentPhotoIndex + 1}'">
                    <div class="photo-overlay"><div class="photo-content">${p.text}</div></div>
                `;
                if (progress) progress.textContent = `CAPTURED ${currentPhotoIndex + 1}/${photos.length}`;
                currentPhotoIndex++;
            }, 300);
        } else {
            currentPhotoIndex++;
        }
    }, 1500);
}

function resetGallery() {
    currentPhotoIndex = 0;
    initializeGallery();
}

// =============================================
// MUSIC PLAYER
// =============================================
function initializeMusicPlayer() {
    const el = document.getElementById('music-content');
    if (!el) return;

    const playlists = [
        { id: '2LRwfuGemepTkAaqv38BeP', name: 'Happy Birthday' },
        { id: '7l17n1355cPt14myva89We', name: 'Mood Booster' },
        { id: '6WaEqsIHbEYG1DIhIpvYoY', name: 'calm vibes 🌻🍃🌊' },
        { id: '4cThCHGglwgL2XfwqXinzX', name: 'naikin mood🎧🩶' }
    ];

    const btns = playlists.map(p =>
        `<button class="playlist-btn" onclick="loadPlaylist('${p.id}', this)">▶ ${p.name}</button>`
    ).join('');

    el.innerHTML = `
        <div class="spotify-container">
            <div class="spotify-logo">♪ SPOTIFY PLAYER</div>
            <div class="spotify-embed-container">
                <iframe id="spotify-iframe" style="border-radius:8px"
                    src="https://open.spotify.com/embed/playlist/2LRwfuGemepTkAaqv38BeP?utm_source=generator"
                    width="100%" height="152" frameBorder="0" allowfullscreen
                    allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                    loading="lazy"></iframe>
            </div>
            <div class="now-playing" id="now-playing">🎵 Now Playing: Happy Birthday</div>
            <div class="playlist-buttons">${btns}</div>
        </div>
    `;

    setTimeout(() => {
        const first = document.querySelector('.playlist-btn');
        if (first) first.classList.add('active');
    }, 100);
}

window.loadPlaylist = function (id, btn) {
    const iframe = document.getElementById('spotify-iframe');
    const np = document.getElementById('now-playing');
    if (!iframe) return;

    document.querySelectorAll('.playlist-btn').forEach(b => b.classList.remove('active'));
    if (btn) btn.classList.add('active');

    iframe.src = `https://open.spotify.com/embed/playlist/${id}?utm_source=generator`;

    const name = btn ? btn.textContent.replace('▶ ', '') : 'Playlist';
    if (np) np.innerHTML = `🎵 Now Playing: ${name}`;
};

// =============================================
// TETRIS
// =============================================
function initializeTetris() {
    const canvas = document.getElementById('tetris-canvas');
    if (!canvas) return;

    canvas.width = 240;
    canvas.height = 400;

    tetrisGame = {
        canvas,
        ctx: canvas.getContext('2d'),
        board: createBoard(10, 20),
        currentPiece: null,
        gameRunning: false,
        gamePaused: false,
        gameOver: false,
        dropTime: 0,
        lastTime: 0,
        dropInterval: 500,
        blockW: 24,
        blockH: 20,
        cols: 10,
        rows: 20,
        animFrame: null
    };

    gameScore = gameLevel = 1;
    gameLines = 0;
    updateStats();
    drawBoard();
    setupTetrisControls();
}

function setupTetrisControls() {
    const ids = ['left-btn', 'right-btn', 'rotate-btn', 'down-btn', 'drop-btn', 'pause-btn'];
    ids.forEach(id => {
        const old = document.getElementById(id);
        if (!old) return;
        const fresh = old.cloneNode(true);
        old.replaceWith(fresh);
    });

    const guard = () => currentScreen === 'tetris' && tetrisGame?.gameRunning && !tetrisGame.gamePaused;

    const btn = id => document.getElementById(id);

    btn('left-btn')?.addEventListener('click', () => { if (guard()) { moveLeft(); btnFeedback(btn('left-btn')); } });
    btn('right-btn')?.addEventListener('click', () => { if (guard()) { moveRight(); btnFeedback(btn('right-btn')); } });
    btn('rotate-btn')?.addEventListener('click', () => { if (guard()) { rotate(); btnFeedback(btn('rotate-btn')); } });
    btn('down-btn')?.addEventListener('click', () => { if (guard()) { moveDown(); btnFeedback(btn('down-btn')); } });
    btn('drop-btn')?.addEventListener('click', () => { if (guard()) { hardDrop(); btnFeedback(btn('drop-btn')); } });
    btn('pause-btn')?.addEventListener('click', () => { if (currentScreen === 'tetris' && tetrisGame?.gameRunning) togglePause(); });

    document.removeEventListener('keydown', handleKey);
    document.addEventListener('keydown', handleKey);
}

function btnFeedback(el) {
    if (!el) return;
    el.style.transform = 'translateY(4px) scale(0.97)';
    el.style.filter = 'brightness(0.85)';
    setTimeout(() => { el.style.transform = ''; el.style.filter = ''; }, 100);
}

function handleKey(e) {
    if (currentScreen !== 'tetris' || !tetrisGame?.gameRunning || tetrisGame.gamePaused) return;
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) e.preventDefault();
    switch (e.key) {
        case 'ArrowLeft': moveLeft(); break;
        case 'ArrowRight': moveRight(); break;
        case 'ArrowUp': rotate(); break;
        case 'ArrowDown': moveDown(); break;
        case ' ': hardDrop(); break;
    }
}

function togglePause() {
    tetrisGame.gamePaused = !tetrisGame.gamePaused;
    const pb = document.getElementById('pause-btn');
    if (pb) {
        if (tetrisGame.gamePaused) {
            pb.innerHTML = '<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><polygon points="5 3 19 12 5 21 5 3"/></svg><span>RESUME</span>';
            pb.classList.add('is-paused');
        } else {
            pb.innerHTML = '<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg><span>PAUSE</span>';
            pb.classList.remove('is-paused');
            tetrisGame.lastTime = performance.now();
            tetrisGameLoop();
        }
    }
    drawBoard();
}

function createBoard(cols, rows) {
    return Array.from({ length: rows }, () => new Array(cols).fill(0));
}

const PIECES = [
    { shape: [[1, 1, 1, 1]], type: 1 },
    { shape: [[2, 2], [2, 2]], type: 2 },
    { shape: [[0, 3, 0], [3, 3, 3]], type: 3 },
    { shape: [[0, 4, 4], [4, 4, 0]], type: 4 },
    { shape: [[5, 5, 0], [0, 5, 5]], type: 5 },
    { shape: [[6, 0, 0], [6, 6, 6]], type: 6 },
    { shape: [[0, 0, 7], [7, 7, 7]], type: 7 }
];

const COLORS = { 1: '#00ffff', 2: '#ffff00', 3: '#ff00ff', 4: '#00ff00', 5: '#ff0000', 6: '#4444ff', 7: '#ff8800' };

function spawnPiece() {
    const p = PIECES[Math.floor(Math.random() * PIECES.length)];
    return {
        shape: JSON.parse(JSON.stringify(p.shape)),
        type: p.type,
        x: Math.floor((tetrisGame.cols - p.shape[0].length) / 2),
        y: 0
    };
}

function startTetrisGame() {
    if (!tetrisGame) return;
    tetrisGame.gameRunning = true;
    tetrisGame.gamePaused = false;
    tetrisGame.gameOver = false;
    tetrisGame.board = createBoard(tetrisGame.cols, tetrisGame.rows);
    tetrisGame.currentPiece = spawnPiece();
    tetrisGame.dropInterval = 500;
    tetrisGame.dropTime = 0;
    tetrisGame.lastTime = performance.now();

    gameScore = 0; gameLevel = 1; gameLines = 0;
    updateStats();

    const pb = document.getElementById('pause-btn');
    if (pb) {
        pb.innerHTML = '<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg><span>PAUSE</span>';
        pb.classList.remove('is-paused');
    }

    if (tetrisGame.animFrame) cancelAnimationFrame(tetrisGame.animFrame);
    drawBoard();
    tetrisGameLoop();
}

function tetrisGameLoop(time = 0) {
    if (!tetrisGame?.gameRunning || tetrisGame.gamePaused) return;

    const delta = time - tetrisGame.lastTime;
    tetrisGame.dropTime += delta;

    if (tetrisGame.dropTime > tetrisGame.dropInterval) {
        moveDown();
        tetrisGame.dropTime = 0;
    }

    tetrisGame.lastTime = time;
    drawBoard();
    tetrisGame.animFrame = requestAnimationFrame(tetrisGameLoop);
}

function collision() {
    const { board, currentPiece: p, cols, rows } = tetrisGame;
    for (let y = 0; y < p.shape.length; y++) {
        for (let x = 0; x < p.shape[y].length; x++) {
            if (!p.shape[y][x]) continue;
            const nx = p.x + x, ny = p.y + y;
            if (nx < 0 || nx >= cols || ny >= rows) return true;
            if (ny >= 0 && board[ny][nx]) return true;
        }
    }
    return false;
}

function merge() {
    const { board, currentPiece: p, cols, rows } = tetrisGame;
    p.shape.forEach((row, y) => row.forEach((v, x) => {
        if (!v) return;
        const ny = p.y + y, nx = p.x + x;
        if (ny >= 0 && ny < rows && nx >= 0 && nx < cols) board[ny][nx] = p.type;
    }));
}

function clearLines() {
    let cleared = 0;
    for (let y = tetrisGame.rows - 1; y >= 0; y--) {
        if (tetrisGame.board[y].every(c => c)) {
            tetrisGame.board.splice(y, 1);
            tetrisGame.board.unshift(new Array(tetrisGame.cols).fill(0));
            cleared++;
            y++;
        }
    }
    if (cleared) {
        gameLines += cleared;
        gameScore += cleared * 100 * gameLevel;
        gameLevel = Math.floor(gameLines / 10) + 1;
        tetrisGame.dropInterval = Math.max(80, 500 - (gameLevel - 1) * 30);
        updateStats();
    }
}

function moveLeft() { tetrisGame.currentPiece.x--; if (collision()) tetrisGame.currentPiece.x++; drawBoard(); }
function moveRight() { tetrisGame.currentPiece.x++; if (collision()) tetrisGame.currentPiece.x--; drawBoard(); }

function moveDown() {
    tetrisGame.currentPiece.y++;
    if (collision()) {
        tetrisGame.currentPiece.y--;
        merge();
        clearLines();
        tetrisGame.currentPiece = spawnPiece();
        if (collision()) endGame();
    }
    drawBoard();
}

function rotate() {
    const p = tetrisGame.currentPiece;
    const rotated = p.shape[0].map((_, i) => p.shape.map(r => r[i]).reverse());
    const prev = p.shape;
    p.shape = rotated;
    if (collision()) {
        p.x--; if (collision()) { p.x += 2; if (collision()) { p.x--; p.shape = prev; } }
    }
    drawBoard();
}

function hardDrop() {
    while (!collision()) tetrisGame.currentPiece.y++;
    tetrisGame.currentPiece.y--;
    merge(); clearLines();
    tetrisGame.currentPiece = spawnPiece();
    if (collision()) endGame();
    drawBoard();
}

function endGame() {
    tetrisGame.gameRunning = false;
    tetrisGame.gameOver = true;
    if (tetrisGame.animFrame) cancelAnimationFrame(tetrisGame.animFrame);

    const fs = document.getElementById('final-score');
    if (fs) fs.textContent = gameScore;
    const modal = document.getElementById('game-over-modal');
    if (modal) modal.classList.add('active');
}

function updateStats() {
    const s = document.getElementById('score');
    const l = document.getElementById('level');
    const n = document.getElementById('lines');
    if (s) s.textContent = gameScore;
    if (l) l.textContent = gameLevel;
    if (n) n.textContent = gameLines;
}

// Drawing
function drawBoard() {
    if (!tetrisGame) return;
    const { ctx, canvas, board, blockW, blockH, cols, rows, gamePaused } = tetrisGame;

    // Background
    ctx.fillStyle = '#0f380f';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Grid lines
    ctx.strokeStyle = '#1a4a1a';
    ctx.lineWidth = 1;
    for (let x = 0; x <= cols; x++) {
        ctx.beginPath(); ctx.moveTo(x * blockW, 0); ctx.lineTo(x * blockW, canvas.height); ctx.stroke();
    }
    for (let y = 0; y <= rows; y++) {
        ctx.beginPath(); ctx.moveTo(0, y * blockH); ctx.lineTo(canvas.width, y * blockH); ctx.stroke();
    }

    // Placed blocks
    board.forEach((row, y) => row.forEach((v, x) => {
        if (v) drawBlock(x, y, COLORS[v]);
    }));

    // Current piece
    if (tetrisGame.currentPiece && tetrisGame.gameRunning && !tetrisGame.gameOver) {
        const p = tetrisGame.currentPiece;
        p.shape.forEach((row, y) => row.forEach((v, x) => {
            if (v) drawBlock(p.x + x, p.y + y, COLORS[p.type]);
        }));
    }

    // Border
    ctx.strokeStyle = '#00ffff';
    ctx.lineWidth = 3;
    ctx.strokeRect(1, 1, canvas.width - 2, canvas.height - 2);

    // Pause overlay
    if (gamePaused) {
        ctx.fillStyle = 'rgba(0,0,0,.55)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = '#00ffff';
        ctx.font = 'bold 14px "Press Start 2P", monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('PAUSED', canvas.width / 2, canvas.height / 2);
    }
}

function drawBlock(x, y, color) {
    const { ctx, blockW, blockH } = tetrisGame;
    const pad = 2;
    const bx = x * blockW + pad;
    const by = y * blockH + pad;
    const bw = blockW - pad * 2;
    const bh = blockH - pad * 2;

    ctx.fillStyle = color;
    ctx.fillRect(bx, by, bw, bh);

    ctx.fillStyle = 'rgba(255,255,255,.3)';
    ctx.fillRect(bx, by, bw, 3);
    ctx.fillRect(bx, by, 3, bh);

    ctx.fillStyle = 'rgba(0,0,0,.3)';
    ctx.fillRect(bx, by + bh - 3, bw, 3);
    ctx.fillRect(bx + bw - 3, by, 3, bh);
}

window.restartTetris = function () {
    document.getElementById('game-over-modal')?.classList.remove('active');
    document.getElementById('final-message-modal')?.classList.remove('active');
    if (tetrisGame) startTetrisGame();
};

// =============================================
// MODALS
// =============================================
function setupModalListeners() {
    document.getElementById('confirm-btn')?.addEventListener('click', () => {
        document.getElementById('game-over-modal')?.classList.remove('active');
        document.getElementById('final-message-modal')?.classList.add('active');
    });

    document.getElementById('ok-btn')?.addEventListener('click', () => {
        document.getElementById('final-message-modal')?.classList.remove('active');
        showScreen('main');
    });
}

// =============================================
// START BUTTON
// =============================================
window.startBirthdayMessage = function () {
    showScreen('message');
};

// Cleanup
window.addEventListener('beforeunload', () => {
    if (tetrisGame?.animFrame) cancelAnimationFrame(tetrisGame.animFrame);
});