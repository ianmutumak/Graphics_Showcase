const canvas = document.getElementById('graphicsCanvas');
const ctx = canvas.getContext('2d');

// ==========================================
// --- APPLICATION STAGE ---
// ==========================================
// This stage processes game logic, handles user interaction, 
// checks win conditions, and updates animation timers over time.

let board = [
    ['', '', ''],
    ['', '', ''],
    ['', '', '']
];
let currentPlayer = 'X';
let gameOver = false;
let winLine = null;
let animationTime = 0;

// Cell dimensions
const cellSize = canvas.width / 3;

// Handle Input for Application Stage
canvas.addEventListener('click', (e) => {
    if (gameOver) {
        resetGame();
        return;
    }

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const col = Math.floor(x / cellSize);
    const row = Math.floor(y / cellSize);

    if (board[row][col] === '') {
        board[row][col] = currentPlayer;
        checkWin();
        if (!gameOver) {
            currentPlayer = currentPlayer === 'X' ? 'O' : 'X';
        }
    }
});

function resetGame() {
    board = [['', '', ''], ['', '', ''], ['', '', '']];
    currentPlayer = 'X';
    gameOver = false;
    winLine = null;
}

function checkWin() {
    // Check rows & cols
    for (let i = 0; i < 3; i++) {
        if (board[i][0] && board[i][0] === board[i][1] && board[i][0] === board[i][2]) {
            gameOver = true;
            winLine = { start: [0, i], end: [2, i] };
            return;
        }
        if (board[0][i] && board[0][i] === board[1][i] && board[0][i] === board[2][i]) {
            gameOver = true;
            winLine = { start: [i, 0], end: [i, 2] };
            return;
        }
    }
    // Diagonals
    if (board[0][0] && board[0][0] === board[1][1] && board[0][0] === board[2][2]) {
        gameOver = true;
        winLine = { start: [0, 0], end: [2, 2] };
        return;
    }
    if (board[0][2] && board[0][2] === board[1][1] && board[0][2] === board[2][0]) {
        gameOver = true;
        winLine = { start: [2, 0], end: [0, 2] };
        return;
    }
    
    // Check draw
    if (board.flat().every(cell => cell !== '')) {
        gameOver = true;
        winLine = null; // Draw
    }
}

function update() {
    // Application Stage: Update Loop
    animationTime += 0.05;
}

function drawGrid() {
    // ==========================================
    // --- RASTERIZATION STAGE ---
    // ==========================================
    // Drawing the background grid lines directly to pixels
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    
    ctx.beginPath();
    ctx.moveTo(cellSize, 40); ctx.lineTo(cellSize, canvas.height - 40);
    ctx.moveTo(cellSize * 2, 40); ctx.lineTo(cellSize * 2, canvas.height - 40);
    ctx.moveTo(40, cellSize); ctx.lineTo(canvas.width - 40, cellSize);
    ctx.moveTo(40, cellSize * 2); ctx.lineTo(canvas.width - 40, cellSize * 2);
    ctx.stroke();
    ctx.closePath();
}

function drawX() {
    // Rasterization: Defining paths and applying glowing styles
    ctx.strokeStyle = '#ff007f'; // Neon Pink
    ctx.shadowColor = '#ff007f';
    ctx.shadowBlur = 20;
    ctx.lineWidth = 15;

    const offset = cellSize * 0.25;
    ctx.beginPath();
    ctx.moveTo(-offset, -offset);
    ctx.lineTo(offset, offset);
    ctx.moveTo(offset, -offset);
    ctx.lineTo(-offset, offset);
    ctx.stroke();
    ctx.closePath();
}

function drawO() {
    // Rasterization: Defining circular path and styles
    ctx.strokeStyle = '#00f0ff'; // Neon Cyan
    ctx.shadowColor = '#00f0ff';
    ctx.shadowBlur = 20;
    ctx.lineWidth = 15;

    const radius = cellSize * 0.28;
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.closePath();
}

function draw() {
    // Clear canvas for next frame
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    drawGrid();

    // Iterate through board array to draw pieces
    for (let row = 0; row < 3; row++) {
        for (let col = 0; col < 3; col++) {
            const cell = board[row][col];
            if (cell) {
                // ==========================================
                // --- GEOMETRY STAGE ---
                // ==========================================
                // Translating local coordinate system to the center of each cell.
                // We also apply scaling and subtle rotation based on application logic 
                // to add breathing animations to the shapes.
                ctx.save();
                
                // 1. Translation mapping
                ctx.translate(col * cellSize + cellSize / 2, row * cellSize + cellSize / 2);
                
                // 2. Scaling mapping (breathing effect)
                const scale = 1 + Math.sin(animationTime * 2 + row + col) * 0.03;
                ctx.scale(scale, scale);

                if (cell === 'X') {
                    // 3. Rotation mapping (subtle sway for X)
                    ctx.rotate(Math.sin(animationTime) * 0.05);
                    drawX(); // Rasterize X
                } else if (cell === 'O') {
                    drawO(); // Rasterize O
                }

                // Revert geometry transformations for the next iteration
                ctx.restore(); 
            }
        }
    }

    // Draw Winning Line
    if (gameOver && winLine) {
        ctx.save();
        
        // Geometry & Rasterization for the strike-through win line
        ctx.strokeStyle = '#ffffff';
        ctx.shadowColor = '#ffffff';
        ctx.shadowBlur = 30;
        ctx.lineWidth = 10;
        
        ctx.beginPath();
        const startX = winLine.start[0] * cellSize + cellSize / 2;
        const startY = winLine.start[1] * cellSize + cellSize / 2;
        const endX = winLine.end[0] * cellSize + cellSize / 2;
        const endY = winLine.end[1] * cellSize + cellSize / 2;
        
        ctx.moveTo(startX, startY);
        ctx.lineTo(endX, endY);
        ctx.stroke();
        ctx.closePath();
        
        ctx.restore();
    }
}

function loop() {
    update();
    draw();
    requestAnimationFrame(loop);
}

// Start rendering loop
loop();
