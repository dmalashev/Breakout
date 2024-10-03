const canvas = document.querySelector('.canvas');
const ctx = canvas.getContext('2d');

const paddleWidth = 60;
const paddleHeight = 10;
let paddleX = (canvas.width - paddleWidth) / 2;

const ballRadius = 10;
let x = canvas.width / 2;
let y = canvas.height - paddleHeight - ballRadius;

let dx = 2;
let dy = -2;

let isLeftPressed = false;
let isRightPressed = false;

const brickRows = 5;
const brickColumns = 5;
const brickWidth = 80;
const brickHeight = 20;
const brickGap = 10;
const brickOffsetLeft = 30;
const brickOffsetTop = 30;
let bricks = [];
for (let col = 0; col < brickColumns; col++) {
    bricks[col] = [];
    for (let row = 0; row < brickRows; row++) {
        const brickX = col * (brickWidth + brickGap) + brickOffsetLeft;
        const brickY = row * (brickHeight + brickGap) + brickOffsetTop;

        bricks[col][row] = { x: brickX, y: brickY, status: 1 }
    }
}


const drawPaddle = () => {
    ctx.beginPath();
    ctx.rect(paddleX, canvas.height - paddleHeight, paddleWidth, paddleHeight);
    ctx.fillStyle = '#000';
    ctx.fill();
    ctx.closePath();
}

const drawBall = () => {
    ctx.beginPath();
    ctx.arc(x, y, ballRadius, 0, Math.PI * 2);
    ctx.fillStyle = '#00f';
    ctx.fill();
    ctx.closePath();
}

const drawBricks = () => {
    for (let col = 0; col < brickColumns; col++) {
        for (let row = 0; row < brickRows; row++) {
            ctx.beginPath();
            ctx.rect(bricks[col][row].x, bricks[col][row].y, brickWidth, brickHeight);
            ctx.fillStyle = '#000';
            ctx.fill();
            ctx.closePath();
        }
    }
}

const draw = () => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    drawPaddle();
    drawBall();
    drawBricks();

    if (x + dx - ballRadius < 0 || x + dx + ballRadius > canvas.width) {
        dx = -dx;
    }

    if (y + dy - ballRadius < 0) {
        dy = -dy;
    } 
    
    if (x > paddleX && x < paddleX + paddleWidth && y + dy + ballRadius > canvas.height - paddleHeight) {
        dy = -dy;
    }

    if (y + dy + ballRadius > canvas.height) {
        alert('GAME OVER!');
        document.location.reload();
        clearInterval(interval);
    }

    paddleContact();

    x += dx;
    y += dy;

    if (isLeftPressed && paddleX > 0) {
        paddleX -= 5;
    } else if (isRightPressed && paddleX < canvas.width - paddleWidth) {
        paddleX += 5;
    }

    requestAnimationFrame(draw);
}

const paddleContact = () => {
    if ((paddleX < x + ballRadius) && (paddleX + paddleWidth > x - ballRadius)) {
        let contactX;
        if (x < paddleX) {
            contactX = paddleX;
        } else if (x > paddleX + paddleWidth) {
            contactX = paddleX + paddleWidth;
        } else {
            contactX = x;
        }
        const contactY = y + (ballRadius ** 2 - (contactX - x) ** 2) ** (1 / 2);


        if (contactY + dy > canvas.height - paddleHeight) {
            const sinA = (Math.abs(x - contactX)) / ballRadius;
            const cosA = (1 - sinA ** 2) ** (1 / 2);

            dx = -dx * sinA;
            dy = -dy * cosA;
        }
    }
}

const keyDownHandler = (e) => {
    if (e.keyCode === 37 || e.keyCode === 65) {
        isLeftPressed = true;
    } else if (e.keyCode === 39 || e.keyCode === 68) {
        isRightPressed = true;
    }
}

const keyUpHandler = (e) => {
    if (e.keyCode === 37 || e.keyCode === 65) {
        isLeftPressed = false;
    } else if (e.keyCode === 39 || e.keyCode === 68) {
        isRightPressed = false;
    }
}

document.addEventListener('keydown', keyDownHandler);
document.addEventListener('keyup', keyUpHandler);

draw();