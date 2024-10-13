// 1. VARIABLE DECLARATIONS

// 1.1. PAGE ELEMENTS

const canvas = document.querySelector('.canvas');
const ctx = canvas.getContext('2d');

const modal = document.querySelector('.modal-wrapper');
const modalText = document.querySelector('.modal-text');
const enterName = document.querySelector('.enter-name');
const nameInput = document.querySelector('.name-input');
const tryAgainButton = document.querySelector('.try-again');
const pauseModal = document.querySelector('.pause');
const startModal = document.querySelector('.start');
const resultsTable = document.querySelector('.results-table');

// 1.2. PADDLE

const paddleWidth = 60;
const paddleHeight = 10;
let paddleX = (canvas.width - paddleWidth) / 2;

let isLeftPressed = false;
let isRightPressed = false;

// 1.3. BALL

const ballRadius = 10;
let x = canvas.width / 2;
let y = canvas.height - paddleHeight - ballRadius;

let ballSpeed = 5;
let sinA = (2) ** (1 / 2) / 2;
let cosA = (2) ** (1 / 2) / 2;
let dx = ballSpeed * sinA;
let dy = -ballSpeed * cosA;

// 1.4. BRICKS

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

// 1.5. SERVICE VARIABLES

let score = 0;

let scoreFactor = 1;

let deletedBricks = 0;

let lives = 3;

let isPaused = false;

let onGame = false;

// 1.6. SCORE TABLE FORMATION

const maxTableSize = 10;

if (localStorage.length === 0) {
    for (i = 0; i < maxTableSize; i++) {
        localStorage.setItem(i, `---;0`);
    }
}

let structuredTable = [];

let isRecord = false;

// zero iteration
let itemData = localStorage.getItem(localStorage.key(0)).split(';');
let playersName = itemData[0];
let playersScore = Number(itemData[1]);
structuredTable.push({ id: localStorage.key(0), name: playersName, score: playersScore});

// other iterations
for (let i = 1; i < localStorage.length; i++) {
    let localId = localStorage.key(i);

    itemData = localStorage.getItem(localId).split(';');
    playersName = itemData[0];
    playersScore = Number(itemData[1]);

    let j = 0;
    while (playersScore < structuredTable[j].score) {
        j++;
        if (j >= structuredTable.length) {
            break;
        }
    }

    let helpArray = [];

    for (let k = 0; k <= j - 1; k++) {
        helpArray.push(structuredTable[k].id);
    }

    helpArray.push(localId);

    for (let k = j; k < structuredTable.length; k++) {
        helpArray.push(structuredTable[k].id);
    }

    structuredTable = [];

    for (let l = 0; l < helpArray.length; l++) {
        const itemId = helpArray[l];
        const itemName = localStorage.getItem(itemId).split(';')[0];
        const itemScore = Number(localStorage.getItem(itemId).split(';')[1]);

        structuredTable.push({ id: itemId, name: itemName, score: itemScore});
    }
}

for (let i = 0; i < structuredTable.length; i++) {
    const tableItem = document.createElement('div');
    tableItem.classList.add('table-item');
    tableItem.innerHTML = `<span class="item-name" title="${structuredTable[i].name}">${structuredTable[i].name}</span> <span>${structuredTable[i].score}</span>`;
    resultsTable.append(tableItem);
}

// 2. FUNCTIONS

// 2.1. DRAW FUNCTIONS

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

const drawBricks = () => {
    for (let col = 0; col < brickColumns; col++) {
        for (let row = 0; row < brickRows; row++) {
            if (bricks[col][row].status === 1) {
                ctx.beginPath();
                ctx.rect(bricks[col][row].x, bricks[col][row].y, brickWidth, brickHeight);
                ctx.fillStyle = '#000';
                ctx.fill();
                ctx.closePath();
            }
        }
    }
}

const drawScore = () => {
    ctx.font = 'bold 16px Arial';
    ctx.fillStyle = '#000';
    ctx.fillText('Score: ' + score, 8, 20);
}

const drawLives = () => {
    ctx.font = 'bold 16px Arial';
    ctx.fillStyle = '#000';
    ctx.fillText('Lives: ' + lives, 430, 20);
}

const blinking = () => {
    ctx.clearRect(0, 20, canvas.width, canvas.height - 20);
    ctx.clearRect(400, 0, 100, 20);
    setTimeout(() => {
        drawBall();
        drawPaddle();
        drawBricks();
        drawLives();
    }, 500);
}

const draw = () => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    drawPaddle();
    drawBall();
    drawBricks();
    drawScore();
    drawLives();

    if (x + dx - ballRadius < 0 || x + dx + ballRadius > canvas.width) {
        dx = -dx;
    }

    if (y + dy - ballRadius < 0) {
        dy = -dy;
    } 
    
    if (x > paddleX && x < paddleX + paddleWidth && y + dy + ballRadius > canvas.height - paddleHeight) {
        dy = -dy;

        scoreFactor = 1;
    }

    if (y + dy + ballRadius > canvas.height) {
        lives--;

        isPaused = true;
        let onBlink = setInterval(blinking, 1000);
        setTimeout(() => {
            clearInterval(onBlink);
            isPaused = false;

            if (lives <= 0) {
                drawLives();
    
                isPaused = true;
                modalText.innerHTML = `Your score: ${score}`;
                modal.classList.remove('disabled');
    
                isRecord = false;
    
                if (localStorage.length < maxTableSize) {
                    isRecord = true;
                } else {
                    for (i = 0; i < structuredTable.length; i++) {
                        if (score > structuredTable[i].score) {
                            isRecord = true;
                        }
                    }
                }
    
                if (isRecord) {
                    enterName.classList.remove('disabled');
    
                    if (nameInput.value === '') {
                        tryAgainButton.disabled = true;
                    }
                }

            } else {
                x = canvas.width / 2;
                y = canvas.height - paddleHeight - ballRadius;
                sinA = (2) ** (1 / 2) / 2;
                cosA = (2) ** (1 / 2) / 2;
                dx = ballSpeed * sinA;
                dy = -ballSpeed * cosA;
    
                paddleX = (canvas.width - paddleWidth) / 2;

                scoreFactor = 1;

                setTimeout(draw, 1000);
            }
        }, 3000);

        if (isPaused) {
            return 0;
        }
    }

    paddleContact();
    collisionDetection();

    x += dx;
    y += dy;

    if (isLeftPressed && paddleX > 0) {
        paddleX -= 5;
    } else if (isRightPressed && paddleX < canvas.width - paddleWidth) {
        paddleX += 5;
    }
    
    if (!isPaused) {
        requestAnimationFrame(draw);
    }
}

// 2.2. COLLISION FUNCTIONS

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
            sinA = (Math.abs(x - contactX)) / ballRadius;
            cosA = (1 - sinA ** 2) ** (1 / 2);

            dx = -ballSpeed * sinA;
            dy = -ballSpeed * cosA;

            scoreFactor = 1;
        }
    }
}

const collisionDetection = () => {
    for (let col = 0; col < brickColumns; col++) {
        for (let row = 0; row < brickRows; row++) {
            const brick = bricks[col][row];

            if (brick.status === 1) {
                if (
                    (brick.x < x + ballRadius) && 
                    (brick.x + brickWidth > x - ballRadius) &&
                    (brick.y < y + ballRadius) &&
                    (brick.y + brickHeight > y - ballRadius)
            ) {
                    let contactX;
                    
                    if (x < brick.x) {
                        contactX = brick.x;
                    } else if (x > brick.x + brickWidth) {
                        contactX = brick.x + brickWidth;
                    } else {
                        contactX = x;
                    }
    
                    let contactY;
                    
                    if (y < brick.y) {
                        contactY = brick.y;
                    } else if (y > brick.y + brickHeight) {
                        contactY = brick.y + brickHeight;
                    } else {
                        contactY = y;
                    }
    
                    if (contactX === x) {
                        dy = -dy;
                    } else if (contactY == y) {
                        dx = -dx;
                    } else {
                        sinA = (Math.abs(x - contactX)) / ballRadius;
                        cosA = (1 - sinA ** 2) ** (1 / 2);
    
                        dx = -ballSpeed * sinA;
                        dy = -ballSpeed * cosA;
                    }
    
                    brick.status = 0;

                    score = score + 10 * scoreFactor;
                    deletedBricks++;
                    scoreFactor++;

                    ballSpeed *= 1.01;
                    dx *= 1.01;
                    dy *= 1.01;

                    if (deletedBricks % (brickRows * brickColumns) === 0) {
                        for (let col = 0; col < brickColumns; col++) {
                            for (let row = 0; row < brickRows; row++) {
                                bricks[col][row].status = 1;
                            }
                        }
                        x = canvas.width / 2;
                        y = canvas.height - paddleHeight - ballRadius;

                        sinA = (2) ** (1 / 2) / 2;
                        cosA = (2) ** (1 / 2) / 2;
                        dx = ballSpeed * sinA;
                        dy = -ballSpeed * cosA;

                        scoreFactor = 1;
                    }
                }
            }
        }
    }
}

// 2.3. HANDLER FUNCTIONS

const keyDownHandler = (e) => {
    if (e.keyCode === 37 || e.keyCode === 65) {
        isLeftPressed = true;
    } else if (e.keyCode === 39 || e.keyCode === 68) {
        isRightPressed = true;
    }

    if (e.keyCode === 80 && onGame) {
        if (!isPaused) {
            isPaused = true;
            pauseModal.classList.remove('disabled');
        } else {
            isPaused = false
            pauseModal.classList.add('disabled');
            draw();
        }
    }

    if (e.keyCode === 83 && !onGame) {
        startModal.classList.add('disabled');
        onGame = true;
        draw();
    }
}

const keyUpHandler = (e) => {
    if (e.keyCode === 37 || e.keyCode === 65) {
        isLeftPressed = false;
    } else if (e.keyCode === 39 || e.keyCode === 68) {
        isRightPressed = false;
    }
}

nameInput.oninput = (e) => {
    if (e.data !== ';') {
        if (nameInput.value === '') {
            tryAgainButton.disabled = true;
        } else {
            tryAgainButton.disabled = false;
        }
    }
}

// 2.4. SERVICE FUNCTIONS

const reload = () => {
    if (isRecord) {
        const name = nameInput.value;
        
        if (localStorage.length < maxTableSize) {
            let i = 0;

            while (!(localStorage.getItem(`${i}`) === null)) {
                i++;
            }

            localStorage.setItem(i, `${name};${score}`);
        } else {
            let isInTable = false;

            for (let i = 0; i < structuredTable.length; i++) {
                if (structuredTable[i].name === name && structuredTable[i].score === score) {
                    isInTable = true;
                }
            }

            if (!isInTable) {
                const leastId = structuredTable[structuredTable.length - 1].id;
                localStorage.removeItem(leastId);
                localStorage.setItem(leastId, `${name};${score}`);
            }
        }
    }

    isPaused = false;
    modal.classList.add('disabled');

    document.location.reload();
    clearInterval(interval);
}

document.addEventListener('keydown', keyDownHandler);
document.addEventListener('keyup', keyUpHandler);
tryAgainButton.addEventListener('click', reload);

drawPaddle();
drawBall();
drawBricks();