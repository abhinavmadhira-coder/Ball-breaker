const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

let ballRadius = 10;
let x, y, dx, dy;
let paddleHeight = 10, paddleWidth = 75, paddleX;
let rightPressed = false, leftPressed = false;
let brickRowCount = 3, brickColumnCount = 5, brickWidth = 75, brickHeight = 20, brickPadding = 10, brickOffsetTop = 30, brickOffsetLeft = 30;
let bricks = [];
let score = 0, lives = 3;
let paused = false;
let currentTheme = "classic";

function init() {
  x = canvas.width/2;
  y = canvas.height-30;
  dx = 2; dy = -2;
  paddleX = (canvas.width-paddleWidth)/2;
  score = 0; lives = 3;
  bricks = [];
  for(let c=0; c<brickColumnCount; c++) {
    bricks[c] = [];
    for(let r=0; r<brickRowCount; r++) {
      bricks[c][r] = { x:0, y:0, status:1 };
    }
  }
}

document.addEventListener("keydown", keyDownHandler);
document.addEventListener("keyup", keyUpHandler);

function keyDownHandler(e) {
  if(e.keyCode == 39) rightPressed = true;
  else if(e.keyCode == 37) leftPressed = true;
  else if(e.keyCode == 80) togglePause();
}

function keyUpHandler(e) {
  if(e.keyCode == 39) rightPressed = false;
  else if(e.keyCode == 37) leftPressed = false;
}

function collisionDetection() {
  for(let c=0; c<brickColumnCount; c++) {
    for(let r=0; r<brickRowCount; r++) {
      let b = bricks[c][r];
      if(b.status == 1) {
        if(x > b.x && x < b.x+brickWidth && y > b.y && y < b.y+brickHeight) {
          dy = -dy;
          b.status = 0;
          score++;
          document.getElementById("score").textContent = "Score: " + score;
          if(score == brickRowCount*brickColumnCount) {
            alert("YOU WIN!");
            let playerName = prompt("Enter your name:");
            updateLeaderboard(score, playerName || "Player");
            resetGame();
          }
        }
      }
    }
  }
}

function drawBall() {
  ctx.beginPath();
  ctx.arc(x, y, ballRadius, 0, Math.PI*2);
  ctx.fillStyle = currentTheme==="neon"?"cyan":currentTheme==="dark"?"white":"#0095DD";
  ctx.fill();
  ctx.closePath();
}

function drawPaddle() {
  ctx.beginPath();
  ctx.rect(paddleX, canvas.height-paddleHeight, paddleWidth, paddleHeight);
  ctx.fillStyle = currentTheme==="neon"?"magenta":currentTheme==="dark"?"gray":"#0095DD";
  ctx.fill();
  ctx.closePath();
}

function drawBricks() {
  for(let c=0; c<brickColumnCount; c++) {
    for(let r=0; r<brickRowCount; r++) {
      if(bricks[c][r].status == 1) {
        let brickX = (c*(brickWidth+brickPadding))+brickOffsetLeft;
        let brickY = (r*(brickHeight+brickPadding))+brickOffsetTop;
        bricks[c][r].x = brickX;
        bricks[c][r].y = brickY;
        ctx.beginPath();
        ctx.rect(brickX, brickY, brickWidth, brickHeight);
        ctx.fillStyle = currentTheme==="neon"?"lime":currentTheme==="dark"?"#555":"#0095DD";
        ctx.fill();
        ctx.closePath();
      }
    }
  }
}

function draw() {
  if(paused) return;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  drawBricks();
  drawBall();
  drawPaddle();
  collisionDetection();

  if(x+dx > canvas.width-ballRadius || x+dx < ballRadius) dx = -dx;
  if(y+dy < ballRadius) dy = -dy;
  else if(y+dy > canvas.height-ballRadius) {
    if(x > paddleX && x < paddleX+paddleWidth) {
      dy = -dy;
    } else {
      lives--;
      document.getElementById("lives").textContent = "Lives: " + lives;
      if(!lives) {
        alert("GAME OVER");
        let playerName = prompt("Enter your name:");
        updateLeaderboard(score, playerName || "Player");
        resetGame();
      } else {
        x = canvas.width/2; y = canvas.height-30; dx = 2; dy = -2;
        paddleX = (canvas.width-paddleWidth)/2;
      }
    }
  }

  if(rightPressed && paddleX < canvas.width-paddleWidth) paddleX += 7;
  else if(leftPressed && paddleX > 0) paddleX -= 7;

  x += dx; y += dy;
}

function resetGame() {
  init();
}

function togglePause() {
  paused = !paused;
}

function changeTheme() {
  currentTheme = document.getElementById("theme").value;
}

function updateLeaderboard(score, name) {
  let leaderboard = JSON.parse(localStorage.getItem("breakoutLeaderboard")) || [];
  leaderboard.push({name, score});
  leaderboard.sort((a,b) => b.score - a.score);
  leaderboard = leaderboard.slice(0,5);
  localStorage.setItem("breakoutLeaderboard", JSON.stringify(leaderboard));

  let list = document.getElementById("leaderboard");
  list.innerHTML = "";
  leaderboard.forEach(entry => {
    let li = document.createElement("li");
    li.textContent = `${entry.name}: ${entry.score}`;
    list.appendChild(li);
  });
}

init();
setInterval(draw, 10);
updateLeaderboard(0,"");
