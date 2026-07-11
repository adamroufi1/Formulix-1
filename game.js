// ==========================================
// FORMULIX 1 - F1 RACING GAME
// adamroufi1 games
// ==========================================

// Game Variables
let canvas = document.getElementById('gameCanvas');
let ctx = canvas.getContext('2d');
let gameRunning = false;
let gameStarted = false;

// Game Constants
const TRACK_CENTER_X = canvas.width / 2;
const TRACK_CENTER_Y = canvas.height / 2;
const TRACK_RADIUS = 150;
const TRACK_WIDTH = 80;
const TOTAL_LAPS = 3;
const FINISH_LINE_ANGLE = 0;
const FINISH_LINE_WIDTH = 30;

// Player Car
const playerCar = {
    x: TRACK_CENTER_X,
    y: TRACK_CENTER_Y - TRACK_RADIUS + 50,
    angle: Math.PI / 2,
    speed: 0,
    maxSpeed: 8,
    acceleration: 0.3,
    friction: 0.95,
    size: 15,
    width: 12,
    height: 18,
    laps: 0,
    lastLapCheckAngle: 0,
    crossedFinishLine: false,
    name: 'JOUEUR',
    color: '#ffff00'
};

// AI Cars
const aiCars = [
    {
        x: TRACK_CENTER_X - 50,
        y: TRACK_CENTER_Y - TRACK_RADIUS + 50,
        angle: Math.PI / 2,
        speed: 0,
        maxSpeed: 6.5,
        acceleration: 0.25,
        friction: 0.95,
        size: 15,
        width: 12,
        height: 18,
        laps: 0,
        lastLapCheckAngle: 0,
        crossedFinishLine: false,
        name: 'LECLERC',
        color: '#ff0000',
        aiSpeed: 6.5,
        targetAngle: 0
    },
    {
        x: TRACK_CENTER_X + 50,
        y: TRACK_CENTER_Y - TRACK_RADIUS + 50,
        angle: Math.PI / 2,
        speed: 0,
        maxSpeed: 6.2,
        acceleration: 0.24,
        friction: 0.95,
        size: 15,
        width: 12,
        height: 18,
        laps: 0,
        lastLapCheckAngle: 0,
        crossedFinishLine: false,
        name: 'VERSTAPPEN',
        color: '#0066ff',
        aiSpeed: 6.2,
        targetAngle: 0
    },
    {
        x: TRACK_CENTER_X,
        y: TRACK_CENTER_Y - TRACK_RADIUS + 100,
        angle: Math.PI / 2,
        speed: 0,
        maxSpeed: 6.0,
        acceleration: 0.23,
        friction: 0.95,
        size: 15,
        width: 12,
        height: 18,
        laps: 0,
        lastLapCheckAngle: 0,
        crossedFinishLine: false,
        name: 'HAMILTON',
        color: '#00ff00',
        aiSpeed: 6.0,
        targetAngle: 0
    }
];

// Input Handler
const keys = {};
window.addEventListener('keydown', (e) => {
    keys[e.key] = true;
});

window.addEventListener('keyup', (e) => {
    keys[e.key] = false;
});

// Start Game Function
function startGame() {
    document.getElementById('startScreen').classList.add('hidden');
    gameRunning = true;
    gameStarted = true;
    gameLoop();
}

// Update Player Input
function updatePlayerInput() {
    if (keys['ArrowUp']) {
        playerCar.speed = Math.min(playerCar.speed + playerCar.acceleration, playerCar.maxSpeed);
    } else if (keys['ArrowDown']) {
        playerCar.speed = Math.max(playerCar.speed - playerCar.acceleration * 1.5, -playerCar.maxSpeed / 2);
    } else {
        playerCar.speed *= playerCar.friction;
    }

    if (keys['ArrowLeft']) {
        playerCar.angle -= 0.1;
    }
    if (keys['ArrowRight']) {
        playerCar.angle += 0.1;
    }
}

// Update AI Cars
function updateAICars() {
    aiCars.forEach(car => {
        // Simple AI: Follow the track
        let targetSpeed = car.aiSpeed;
        car.speed = Math.min(car.speed + car.acceleration, targetSpeed);
        car.angle += 0.08; // Follow circular track

        // Update position
        updateCarPosition(car);
        checkLapCompletion(car);
    });
}

// Update Car Position
function updateCarPosition(car) {
    car.x += Math.cos(car.angle) * car.speed;
    car.y += Math.sin(car.angle) * car.speed;

    // Keep cars on track (simple boundary check)
    let distFromCenter = Math.hypot(car.x - TRACK_CENTER_X, car.y - TRACK_CENTER_Y);
    
    if (distFromCenter > TRACK_RADIUS + TRACK_WIDTH / 2) {
        // Push car back inside track
        let angle = Math.atan2(car.y - TRACK_CENTER_Y, car.x - TRACK_CENTER_X);
        car.x = TRACK_CENTER_X + Math.cos(angle) * (TRACK_RADIUS + TRACK_WIDTH / 2 - 5);
        car.y = TRACK_CENTER_Y + Math.sin(angle) * (TRACK_RADIUS + TRACK_WIDTH / 2 - 5);
        car.speed *= 0.7; // Slow down on collision
    }

    if (distFromCenter < TRACK_RADIUS - TRACK_WIDTH / 2) {
        // Push car back inside track
        let angle = Math.atan2(car.y - TRACK_CENTER_Y, car.x - TRACK_CENTER_X);
        car.x = TRACK_CENTER_X + Math.cos(angle) * (TRACK_RADIUS - TRACK_WIDTH / 2 + 5);
        car.y = TRACK_CENTER_Y + Math.sin(angle) * (TRACK_RADIUS - TRACK_WIDTH / 2 + 5);
        car.speed *= 0.7; // Slow down on collision
    }
}

// Check Lap Completion
function checkLapCompletion(car) {
    let carAngle = Math.atan2(car.y - TRACK_CENTER_Y, car.x - TRACK_CENTER_X);
    
    // Normalize angles to 0-2π
    carAngle = (carAngle + Math.PI * 2) % (Math.PI * 2);
    let lastAngle = (car.lastLapCheckAngle + Math.PI * 2) % (Math.PI * 2);
    
    // Check if crossed finish line (angle wrapping around 0)
    if (lastAngle > Math.PI && carAngle < Math.PI) {
        car.laps++;
    }
    
    car.lastLapCheckAngle = carAngle;
}

// Draw Track
function drawTrack() {
    // Outer circle (grass)
    ctx.fillStyle = '#2d5016';
    ctx.beginPath();
    ctx.arc(TRACK_CENTER_X, TRACK_CENTER_Y, TRACK_RADIUS + TRACK_WIDTH / 2 + 20, 0, Math.PI * 2);
    ctx.fill();

    // Track road
    ctx.fillStyle = '#333333';
    ctx.beginPath();
    ctx.arc(TRACK_CENTER_X, TRACK_CENTER_Y, TRACK_RADIUS + TRACK_WIDTH / 2, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#222222';
    ctx.beginPath();
    ctx.arc(TRACK_CENTER_X, TRACK_CENTER_Y, TRACK_RADIUS - TRACK_WIDTH / 2, 0, Math.PI * 2);
    ctx.fill();

    // Track border (white dashed lines)
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.setLineDash([10, 10]);
    
    ctx.beginPath();
    ctx.arc(TRACK_CENTER_X, TRACK_CENTER_Y, TRACK_RADIUS, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    // Finish line
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(
        TRACK_CENTER_X - FINISH_LINE_WIDTH / 2,
        TRACK_CENTER_Y - TRACK_RADIUS + 5,
        FINISH_LINE_WIDTH,
        15
    );
    
    // Checkered finish line
    for (let i = 0; i < 4; i++) {
        ctx.fillStyle = i % 2 === 0 ? '#000000' : '#ffffff';
        ctx.fillRect(
            TRACK_CENTER_X - FINISH_LINE_WIDTH / 2 + (i * FINISH_LINE_WIDTH / 4),
            TRACK_CENTER_Y - TRACK_RADIUS + 5,
            FINISH_LINE_WIDTH / 4,
            15
        );
    }
}

// Draw Car
function drawCar(car) {
    ctx.save();
    ctx.translate(car.x, car.y);
    ctx.rotate(car.angle - Math.PI / 2);

    // Car body
    ctx.fillStyle = car.color;
    ctx.fillRect(-car.width / 2, -car.height / 2, car.width, car.height);

    // Car border
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 2;
    ctx.strokeRect(-car.width / 2, -car.height / 2, car.width, car.height);

    // Windows
    ctx.fillStyle = '#87ceeb';
    ctx.fillRect(-car.width / 2 + 2, -car.height / 2 + 2, car.width - 4, car.height / 3 - 1);

    ctx.restore();
}

// Draw Stats
function drawStats() {
    // Update HTML stats
    document.getElementById('speed').textContent = Math.round(playerCar.speed * 10) + ' km/h';
    document.getElementById('laps').textContent = playerCar.laps + '/' + TOTAL_LAPS;
    
    // Calculate position
    let position = 1;
    aiCars.forEach(car => {
        if (car.laps > playerCar.laps || (car.laps === playerCar.laps && 
            Math.hypot(car.x - TRACK_CENTER_X, car.y - TRACK_CENTER_Y) > 
            Math.hypot(playerCar.x - TRACK_CENTER_X, playerCar.y - TRACK_CENTER_Y))) {
            position++;
        }
    });
    document.getElementById('position').textContent = position + '/4';
}

// Update Leaderboard
function updateLeaderboard() {
    let allCars = [playerCar, ...aiCars].sort((a, b) => {
        if (a.laps !== b.laps) return b.laps - a.laps;
        return Math.hypot(b.x - TRACK_CENTER_X, b.y - TRACK_CENTER_Y) - 
               Math.hypot(a.x - TRACK_CENTER_X, a.y - TRACK_CENTER_Y);
    });

    let leaderboardHTML = '';
    allCars.forEach((car, index) => {
        leaderboardHTML += `
            <div class="leaderboard-item">
                <div class="leaderboard-position">${index === 0 ? '🥇 1er' : index === 1 ? '🥈 2e' : index === 2 ? '🥉 3e' : '4e'}</div>
                <div class="leaderboard-name">${car.name}</div>
                <div class="leaderboard-laps">Tours: ${car.laps}/${TOTAL_LAPS}</div>
            </div>
        `;
    });
    document.getElementById('leaderboard').innerHTML = leaderboardHTML;
}

// Check Game Over
function checkGameOver() {
    if (playerCar.laps >= TOTAL_LAPS && gameRunning) {
        gameRunning = false;
        let position = 1;
        aiCars.forEach(car => {
            if (car.laps > playerCar.laps) position++;
        });

        if (position === 1) {
            showGameOver('🏆 VICTOIRE! 🏆', 'Vous avez remporté la course!\nFélicitations champion!');
        } else {
            showGameOver('Course Terminée', `Vous avez terminé à la position ${position}/4.\nBonne chance la prochaine fois!`);
        }
    }
}

// Show Game Over Modal
function showGameOver(title, message) {
    document.getElementById('modalTitle').textContent = title;
    document.getElementById('modalMessage').textContent = message;
    document.getElementById('gameOverModal').classList.remove('hidden');
}

// Update Timer
let startTime = Date.now();
function updateTimer() {
    if (gameStarted) {
        let elapsed = Math.floor((Date.now() - startTime) / 1000);
        let minutes = Math.floor(elapsed / 60);
        let seconds = elapsed % 60;
        document.getElementById('timer').textContent = 
            String(minutes).padStart(2, '0') + ':' + String(seconds).padStart(2, '0');
    }
}

// Main Game Loop
function gameLoop() {
    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw background
    ctx.fillStyle = '#87ceeb';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw track
    drawTrack();

    if (gameRunning) {
        // Update player
        updatePlayerInput();
        updateCarPosition(playerCar);
        checkLapCompletion(playerCar);

        // Update AI
        updateAICars();

        // Update stats
        drawStats();
        updateLeaderboard();
        updateTimer();

        // Check game over
        checkGameOver();
    }

    // Draw all cars
    drawCar(playerCar);
    aiCars.forEach(car => drawCar(car));

    // Continue loop
    requestAnimationFrame(gameLoop);
}

// Initialize game
window.addEventListener('load', () => {
    // Show start screen initially
});
