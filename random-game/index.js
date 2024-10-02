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
    ctx.fillStyle = '#000';
    ctx.fill();
    ctx.closePath();
}

const draw = () => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    drawPaddle();
    drawBall();

    if (x + dx - ballRadius < 0 || x + dx + ballRadius > canvas.width) {
        dx = -dx;
    }

    if (y + dy - ballRadius < 0 || y + dy + ballRadius > canvas.height) {
        dy = -dy;
    }

    x += dx;
    y += dy;

    if (isLeftPressed && paddleX > 0) {
        paddleX -= 5;
    } else if (isRightPressed && paddleX < canvas.width - paddleWidth) {
        paddleX += 5;
    }

    requestAnimationFrame(draw);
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