'use strict';

const buttons = {
  A: "KeyA",
  D: "KeyD",
  W: "KeyW",
  SPACE: "Space",
  H: "KeyH"
};

const bossAttackType = {
  LASER: 'laser',
  ASTEROID: 'asteroid',
  FIRE: 'fire'
}

const pressed = {
  A: false,
  D: false,
  W: false,
  SPACE: false,
};

const jimmyObject = {
  x: 800,
  y: 640,
  isInJump: false,
  isJumpingUp: false,
  deltaJump: 0,
  baseLevel: 640,
  health: 30,
  coolDown: false,
  count: 0
};

const gunObject = {
  x: 90,
  y: 90,
  isLookingRight: true,
}

const bulletObject = {
  x: 0,
  y: 0,
  isInShot: false,
  isMovingRight: true
}

const bossObject = {
  x: 0,
  y: 0,
  health: 100,
}

const alienObject = {
  x: -200,
  y: 710,
  isSpawnedAtRight: false
}

const slimeObject = {
  x: -400,
  y: 710,
  isSpawnedAtRight: false,
  isBig: true
}

const heartBonusObject = {
  x: -900,
  y: 710,
  isSpawnedAtRight: false,
}

const shieldBonusObject = {
  x: -3800,
  y: 710,
  isSpawnedAtRight: false,
}

const asteroidRayObject = {
  x: -100,
  y: -100,
  height: 0
}

const BULLET_WIDTH = 60;
const BULLET_HEIGHT = 60;
const BULLET_SPEED = 5;

const JIMMY_WIDTH = 114;
const JIMMY_HEIGHT = 150;
const JIMMY_SPEED = 3;

const ALIEN_WIDTH = 114;
const ALIEN_HEIGHT = 155;
const ALIEN_SPEED = 3;

const SLIME_BIG_SPEED = 1;
const SLIME_BIG_WIDTH = 231;
const SLIME_BIG_HEIGHT = 155;
const SLIME_SMALL_HEIGHT = 40;
const SLIME_SMALL_WIDTH = 60;
const SLIME_SMALL_SPEED = 2;

const HEART_HEIGHT = 35;
const HEART_WIDTH = 31;
const SHIELD_HEIGHT = 35;
const SHIELD_WIDTH = 31;
const HEART_BONUS_SPEED = 3;
const SHIELD_BONUS_SPEED = 3;

const BOSS_HEIGHT = 600;
const BOSS_WIDTH = 282;
const BOSS_LASER_DELTA_X = 161;
const BOSS_LASER_DELTA_Y = 44;
const BOSS_FIRE_JUMP_HEIGHT = 280;
const BOSS_FIRE_JUMP_DURATION = 550;
const BOSS_FIRE_GLOW_DURATION = 750;

const ASTEROID_WIDTH = 200;
const ASTEROID_HEIGHT = 430;
const ASTEROID_FALL_SPEED = 8;

const JIMMY_SHIELD_COULDOWN = 3; //sec
const BONUS_SHIELD_COULDOWN = 7; //sec

let shieldTimeoutId;
let isBossFightActive = false;
let currentBossAttack = {
  startTime: 0,
  type: '',
  params: {},
  isStarted: false,
}

const jimmyElement = document.getElementById("jimmy");
const body = document.getElementsByTagName("body")[0];
const bulletElement = document.getElementById("bullet");
const gunElement = document.getElementById("gun");
const alienElement = document.getElementById("alien");
const hpContainerElement = document.getElementById("hpContainer");
const shieldElement = document.getElementById("shield");
const gameOverElement = document.getElementById("gameOver");
const slimeElement = document.getElementById("slime");
const shieldBonusElement = document.getElementById("shieldBonus");
const heartBonusElement = document.getElementById("heartBonus");
const bossElement = document.getElementById("boss");
const rayElement = document.getElementById("headRay");
const fireAttackGlowElement = document.getElementById("fireAttackGlow");
const countElement = document.getElementById("count");
const asteroidRayElement = document.getElementById("asteroidRay");

const dangerMarkElements = [
  document.getElementById("danger_mark_0"),
  document.getElementById("danger_mark_1"),
  document.getElementById("danger_mark_2"),
  document.getElementById("danger_mark_3"),
  document.getElementById("danger_mark_4"),
]

const asteroidsElements = [
  document.getElementById("asteroid_0"),
  document.getElementById("asteroid_1"),
  document.getElementById("asteroid_2"),
  document.getElementById("asteroid_3"),
  document.getElementById("asteroid_4"),
]

// interval to stop the game
let intervalTimer;

function setBaseLevels() {
  jimmyObject.baseLevel = window.innerHeight - 50 - JIMMY_HEIGHT;
  jimmyObject.y = jimmyObject.baseLevel;

  alienObject.y = window.innerHeight - 50 - ALIEN_HEIGHT;

  slimeObject.y = window.innerHeight - 50 - (slimeObject.isBig ? SLIME_BIG_HEIGHT : SLIME_SMALL_HEIGHT);

  heartBonusObject.y = window.innerHeight - 260 - HEART_HEIGHT;
  shieldBonusObject.y = window.innerHeight - 260 - SHIELD_HEIGHT;

  heartBonusElement.style.top = heartBonusObject.y + "px";
  shieldBonusElement.style.top = heartBonusObject.y + "px";
}

window.addEventListener("resize", setBaseLevels);

body.addEventListener("keydown", (event) => {
//  if (event.code == 'KeyS') {
//    clearInterval(intervalTimer)
//  }
  if (
    event.code !== buttons.A &&
    event.code !== buttons.D &&
    event.code !== buttons.W &&
    event.code !== buttons.SPACE &&
    event.code !== buttons.H
  ) {
    return;
  }

  if (event.code === buttons.A) {
    pressed.A = true;
  }

  if (event.code === buttons.D) {
    pressed.D = true;
  }

  if (event.code === buttons.W) {
    pressed.W = true;
  }

  if (event.code === buttons.SPACE) {
    makeShot();
  }

  if (event.code === buttons.H && event.shiftKey && event.altKey) {
    isBossFightActive = true
    spawnAlien();
    spawnSlime();
    spawnBoss();
  }
});

body.addEventListener("keyup", (event) => {
  if (
    event.code !== buttons.A &&
    event.code !== buttons.D &&
    event.code !== buttons.W &&
    event.code !== buttons.SPACE
  ) {
    return;
  }

  if (event.code === buttons.A) {
    pressed.A = false;
  }

  if (event.code === buttons.D) {
    pressed.D = false;
  }
});

function action() {
  if (isBossFightActive) {
 
  } else {
    moveAlien();
    moveSlime();
  }

  moveJimmy();
  moveBullet();
  moveGun();
  moveHeart();
  moveShield();
  checkJimmyHeartTouch();
  checkJimmyShieldTouch();
  checkAlienBulletHits();
  checkSlimeBulletHits();
  checkJimmyAlienHits();
  checkJimmySlimeHits();
  checkGameOver();
  renewCount();
  processAttacks();
}

//BOSS HERE BOSS HERE BOSS HERE BOSS HERE BOSS HERE BOSS HERE BOSS HERE BOSS HERE BOSS HERE BOSS HERE BOSS HERE BOSS HERE BOSS HERE

function spawnBoss() {
  bossObject.x = innerWidth - BOSS_WIDTH - 50;
  bossObject.y = innerHeight + BOSS_HEIGHT + 50;

  bossElement.style.left = bossObject.x + "px";
  bossElement.style.top = bossObject.y + "px";

  setTimeout(() => {
    bossElement.classList.add("animated");
    bossObject.y = innerHeight - BOSS_HEIGHT - 50;
    bossElement.style.top = bossObject.y + "px";
    //bossElement.classList.remove("animated");
    startAttack(6000)
  },0)
}

function startAttack(timeOut) {
  const attackPause = timeOut || randomIntFromInterval(500,1500);
  let now = new Date();
  currentBossAttack.startTime = now.getTime() + attackPause;
  const attackTypes = [/*bossAttackType.ASTEROID,*/ bossAttackType.FIRE,/* bossAttackType.LASER*/];
  currentBossAttack.type = attackTypes[randomIntFromInterval(0, attackTypes.length - 1)];
  console.log('lozhka', attackPause, currentBossAttack.type)
}

function processAttacks() {
  if (currentBossAttack.startTime === 0) {
    return;
  } 

  let now = new Date();

  if (currentBossAttack.startTime <= now.getTime()) {
     switch (currentBossAttack.type) {
      case bossAttackType.LASER:
        laserBeamAttack();
        break;

      case bossAttackType.ASTEROID:
        asteroidAttack();
        break;

      case bossAttackType.FIRE:
        fireAttack();
        break;

      default:
        break;
     }
  }
}

function fireAttack() {
  const now = Date.now();

  if (!currentBossAttack.isStarted) {
    currentBossAttack.isStarted = true;
    currentBossAttack.params = {
      startTime: now,
      isReturning: false,
      isLanded: false,
      glowStartTime: 0
    };
    bossElement.style.transition = `top ${BOSS_FIRE_JUMP_DURATION}ms ease-in-out`;
    bossObject.y = innerHeight - BOSS_HEIGHT - 50 - BOSS_FIRE_JUMP_HEIGHT;
    bossElement.style.top = bossObject.y + "px";
    return;
  }

  const elapsed = now - currentBossAttack.params.startTime;

  if (elapsed >= BOSS_FIRE_JUMP_DURATION && !currentBossAttack.params.isReturning) {
    currentBossAttack.params.isReturning = true;
    bossObject.y = innerHeight - BOSS_HEIGHT - 50;
    bossElement.style.top = bossObject.y + "px";
  }

  if (elapsed >= BOSS_FIRE_JUMP_DURATION * 2 && !currentBossAttack.params.isLanded) {
    currentBossAttack.params.isLanded = true;
    currentBossAttack.params.glowStartTime = now;
    fireAttackGlowElement.classList.remove("hidden");
  }

  if (!currentBossAttack.params.isLanded) {
    return;
  }

  if (!jimmyObject.isInJump && !jimmyObject.coolDown) {
    jimmyObject.health -= 10;
    updateHearts();
    addShield(JIMMY_SHIELD_COULDOWN);
  }

  if (now - currentBossAttack.params.glowStartTime >= BOSS_FIRE_GLOW_DURATION) {
    fireAttackGlowElement.classList.add("hidden");
    bossElement.style.transition = "";
    finishBossAttack();
  }
}

function laserBeamAttack() {
  // laserbeam attack starting
  if (!currentBossAttack.isStarted) {
    currentBossAttack.isStarted = true;
    currentBossAttack.params = {
      rayX: bossObject.x + BOSS_LASER_DELTA_X,
      rayY: bossObject.y + BOSS_LASER_DELTA_Y,
      degree: 0,
      isTheRayAttacking: false,
      rayWidth: 3,
      rayHeight: 3,
     }
     rayElement.style.left = currentBossAttack.params.rayX + "px";
     rayElement.style.top = currentBossAttack.params.rayY + "px";
    
    return;
  }

  //lowering the beam
  if (!currentBossAttack.params.isTheRayAttacking) {
    currentBossAttack.params.rayHeight += 10;
    rayElement.style.height = currentBossAttack.params.rayHeight + "px";
    if (currentBossAttack.params.rayHeight >= BOSS_HEIGHT - BOSS_LASER_DELTA_Y) {
      currentBossAttack.params.isTheRayAttacking = true;
    }
    return;
  }

  //rotating the beam
  currentBossAttack.params.degree += 1;
  rayElement.style.transform = 'rotate('+currentBossAttack.params.degree + 'deg)';

  currentBossAttack.params.rayHeight = calculateHypotenuse(BOSS_HEIGHT - BOSS_LASER_DELTA_Y, currentBossAttack.params.degree);
  rayElement.style.height = currentBossAttack.params.rayHeight + "px";

  const isJimmyHitByLaser = isJimmyHitByLaserBeam();

  if (isJimmyHitByLaser && !jimmyObject.coolDown) {
    jimmyObject.health -= 10;
    updateHearts();
    addShield(JIMMY_SHIELD_COULDOWN);
  }

  if (currentBossAttack.params.degree >= 55) {
    rayElement.style.left = "-200px";
    rayElement.style.top = "-200px";
    rayElement.style.transform = "rotate(0deg)";
    rayElement.style.height = "0px";

    finishBossAttack();
  }

}

function finishBossAttack() {
  currentBossAttack = {
    startTime: 0,
    type: '',
    params: {},
    isStarted: false,
  }

  startAttack();
}

function isJimmyHitByLaserBeam() {
  if (jimmyObject.x > currentBossAttack.params.rayX) {
    return false;
  }

  const laserEndBossHeadLength = calculateOpposite(BOSS_HEIGHT - BOSS_LASER_DELTA_Y, currentBossAttack.params.degree);
  const jimmyBossHeadLength = bossObject.x + BOSS_LASER_DELTA_X - jimmyObject.x - JIMMY_WIDTH;

  if (!jimmyObject.isInJump) {

    
    if (jimmyBossHeadLength <= laserEndBossHeadLength - 60) {//Jimmy hitbox correction
      return true;
      
    } else {
      return false;
    }
  }

  if (jimmyBossHeadLength >=  laserEndBossHeadLength) {
    return false;
  }

  //processing damage in jump
  const laserBeamAngle = 90 - currentBossAttack.params.degree;
  const laserEndX = currentBossAttack.params.rayX - laserEndBossHeadLength;
  const jimmyLowestKathetus = jimmyObject.x + JIMMY_WIDTH - laserEndX;
  const jimmyLaserAngle = calculateAngle(jimmyObject.deltaJump, jimmyLowestKathetus) + 13;//Jimmy hitbox correction
  
  return jimmyLaserAngle < laserBeamAngle;
}

function asteroidAttack() {
  // moving asteroid ray to boss head
  if (!currentBossAttack.params.isLaserAppeared) {
    currentBossAttack.params.isLaserAppeared = true;
    asteroidRayObject.y = bossObject.y + 39;
    asteroidRayObject.x = bossObject.x + 143;
    asteroidRayObject.height = 8;
    asteroidRayElement.style.left = asteroidRayObject.x + "px";
    asteroidRayElement.style.top = asteroidRayObject.y + "px";
    asteroidRayElement.style.height = asteroidRayObject.height + "px";
    return;
  }

  // grow the asteroid ray
  if (!currentBossAttack.params.isRayGrown) {
    asteroidRayObject.height += 5;
    asteroidRayObject.y -= 5;
    asteroidRayElement.style.height = asteroidRayObject.height + "px";
    asteroidRayElement.style.top = asteroidRayObject.y + "px";

    if (asteroidRayObject.y <= -20) {
      currentBossAttack.params.isRayGrown = true; 
    }
    return;
  }

  // starting the asteroids
  if (!currentBossAttack.params.isAsteroidInitialised) {
      currentBossAttack.params.asteroids = [];
      setTimeout(() => {initAsteroid(0)}, 1000);
      setTimeout(() => {initAsteroid(1)}, 2000);
      setTimeout(() => {initAsteroid(2)}, 3000);
      setTimeout(() => {initAsteroid(3)}, 4000);
      setTimeout(() => {initAsteroid(4)}, 5000);
      currentBossAttack.params.isAsteroidInitialised = true;
      return;
    }

  const asteroids = currentBossAttack.params.asteroids;
  asteroids.forEach((asteroid, index) => {
    if (!asteroid || asteroid.isLanded) {
      return;
    }

    asteroid.y = Math.min(asteroid.targetY, asteroid.y + ASTEROID_FALL_SPEED);
    asteroidsElements[index].style.left = asteroid.x + "px";
    asteroidsElements[index].style.top = asteroid.y + "px";

    const isJimmyHit = checkIntersections({
      x: jimmyObject.x,
      y: jimmyObject.y,
      width: JIMMY_WIDTH,
      height: JIMMY_HEIGHT
    }, {
      x: asteroid.x,
      y: asteroid.y,
      width: ASTEROID_WIDTH,
      height: ASTEROID_HEIGHT
    });

    if (isJimmyHit && !jimmyObject.coolDown) {
      jimmyObject.health -= 30;
      updateHearts();
      addShield(JIMMY_SHIELD_COULDOWN);
    }

    if (asteroid.y === asteroid.targetY) {
      asteroid.isLanded = true;
    }
  });

  if (currentBossAttack.params.isRayRetracting) {
    const retraction = Math.min(5, asteroidRayObject.height - 8);
    asteroidRayObject.height -= retraction;
    asteroidRayObject.y += retraction;
    asteroidRayElement.style.height = asteroidRayObject.height + "px";
    asteroidRayElement.style.top = asteroidRayObject.y + "px";

    if (asteroidRayObject.height <= 8) {
      asteroidRayElement.style.left = "-100px";
      asteroidRayElement.style.top = "-100px";
      asteroidRayElement.style.height = "0px";
      asteroidsElements.forEach((asteroidElement) => {
        asteroidElement.style.left = "-500px";
        asteroidElement.style.top = "-500px";
      });
      dangerMarkElements.forEach((markElement) => {
        markElement.style.left = "-500px";
        markElement.style.top = "-500px";
      });
      finishBossAttack();
    }
    return;
  }

  if (asteroids.length === asteroidsElements.length && asteroids.every((asteroid) => asteroid && asteroid.isLanded)) {
    currentBossAttack.params.isRayRetracting = true;
  }

}

function initAsteroid(index) {
  const x = jimmyObject.x + JIMMY_WIDTH / 2 - ASTEROID_WIDTH / 2;
  const markY = jimmyObject.baseLevel + JIMMY_HEIGHT - 50;

  currentBossAttack.params.asteroids[index] = {
    x,
    y: -ASTEROID_HEIGHT,
    targetY: markY + dangerMarkElements[index].offsetHeight / 2 - ASTEROID_HEIGHT,
    isLanded: false
  };  
  dangerMarkElements[index].style.top = markY + "px";
  dangerMarkElements[index].style.left = x + "px";
}


// TODO ADD BOSS DAMAGE
// TODO ADD A BOSS HEALTH BAR 

//LOCAL(asteroid)
  //TODO SHOOT AT JIMMYS X COORDS
  //TODO MAKE A DANGER MARKER
  //TODO REMOVE THE RED LASER FROM BOSS HEAD UP
//BOSS HERE BOSS HERE BOSS HERE BOSS HERE BOSS HERE BOSS HERE BOSS HERE BOSS HERE BOSS HERE BOSS HERE BOSS HERE BOSS HERE BOSS HERE

function moveHeart() {
  heartBonusObject.x += HEART_BONUS_SPEED

  if (heartBonusObject.x >= innerWidth + 500) {
    spawnHeart();
  }

  heartBonusElement.style.left = heartBonusObject.x + "px";
}

function spawnHeart() {
  heartBonusObject.x = randomIntFromInterval(-5000,-4000)
}

function moveShield() {
  shieldBonusObject.x += SHIELD_BONUS_SPEED

  if (shieldBonusObject.x >= innerWidth + 500) {
    spawnShield();
  }

  shieldBonusElement.style.left = shieldBonusObject.x + "px";
}

function spawnShield() {
  shieldBonusObject.x = randomIntFromInterval(-1200,-700)
}

function renewCount() {
  countElement.innerHTML= jimmyObject.count;
}

function moveAlien() {
  if (alienObject.isSpawnedAtRight) {
      alienObject.x -= ALIEN_SPEED;
  } else {
    alienObject.x += ALIEN_SPEED;
}

if (alienObject.x > window.innerWidth + 201 || alienObject.x < -201 - ALIEN_WIDTH) {
  spawnAlien();
}

alienElement.style.transform = alienObject.isSpawnedAtRight ? 'rotateY(180deg)' : 'rotateY(0deg)';

alienElement.style.left = alienObject.x + "px";
alienElement.style.top = alienObject.y + "px";
}

function moveSlime() {
  const difference = slimeObject.isBig ? SLIME_BIG_SPEED : SLIME_SMALL_SPEED;
  slimeObject.x = slimeObject.isSpawnedAtRight ? slimeObject.x - difference : slimeObject.x + difference;  

  if (slimeObject.x > window.innerWidth + 201 || slimeObject.x < -201 - SLIME_BIG_WIDTH) {
    spawnSlime();
  }

  slimeElement.style.transform = slimeObject.isSpawnedAtRight ? 'rotateY(180deg)' : 'rotateY(0deg)';

  slimeElement.style.left = slimeObject.x + "px";
  slimeElement.style.top = slimeObject.y + "px";
}

function makeShot() {
  if (bulletObject.isInShot) {
    return;
  }

  bulletObject.isInShot = true;
  bulletObject.isMovingRight = gunObject.isLookingRight;

  const bulletPlace = getBulletPlaceCoords();
  bulletObject.x = bulletPlace.x;
  bulletObject.y = bulletPlace.y;
}


function moveBullet() {
  if (bulletObject.isInShot) {
    bulletObject.x = bulletObject.isMovingRight ? bulletObject.x + BULLET_SPEED : bulletObject.x - BULLET_SPEED;
      
    if (bulletObject.x > window.innerWidth + BULLET_WIDTH || bulletObject.x < 0 - BULLET_WIDTH) {
      endShot();
    }

  } else {
    const bulletPlace = getBulletPlaceCoords();
    bulletObject.x = bulletPlace.x;
    bulletObject.y = bulletPlace.y;
  }

  bulletElement.style.left = bulletObject.x + "px";
  bulletElement.style.top = bulletObject.y + "px";
}

function endShot() {
  if (!bulletObject.isInShot) {
    return;
  }

  bulletObject.isInShot = false;

  const bulletPlace = getBulletPlaceCoords();
  bulletObject.x = bulletPlace.x;
  bulletObject.y = bulletPlace.y;
}

function moveJimmy() {
  if (pressed.A === true) {
    jimmyObject.x -= JIMMY_SPEED;
    gunObject.isLookingRight = false;
  }

  if (pressed.D === true) {
    jimmyObject.x += JIMMY_SPEED;
    gunObject.isLookingRight = true;
  }

  if (pressed.W === true) {
    jump();
  }
  
  if (jimmyObject.x < 0) {
    jimmyObject.x = 0;
  }

  if (jimmyObject.x > window.innerWidth - JIMMY_WIDTH) {
    jimmyObject.x = window.innerWidth - JIMMY_WIDTH;
  }

  jimmyElement.style.left = jimmyObject.x + "px";
  jimmyElement.style.top = jimmyObject.y + "px";
}

function moveGun() {
  if (gunObject.isLookingRight) {
    gunObject.x = 90;
    gunObject.y = 85;
    gunElement.style.transform = 'rotateY(0deg)';
  } else {
    gunObject.x = -55;
    gunObject.y = 85;
    gunElement.style.transform = 'rotateY(180deg)';
  }

  gunElement.style.left = gunObject.x + "px";
  gunElement.style.top = gunObject.y + "px";
}

function checkAlienBulletHits() {
  const isAlienHit = checkIntersections({
    x: alienObject.x,
    y: alienObject.y,
    height: ALIEN_HEIGHT,
    width: ALIEN_WIDTH
  },{
    x: bulletObject.x,
    y: bulletObject.y,
    height: BULLET_HEIGHT,
    width: BULLET_WIDTH
  });
  
  
  if (isAlienHit && bulletObject.isInShot) {
    jimmyObject.count += 1
    spawnAlien();
    endShot();
  }
}

function checkSlimeBulletHits() {
  const isSlimeHit = checkIntersections({
    x: slimeObject.x,
    y: slimeObject.y,
    height: SLIME_BIG_HEIGHT,
    width: SLIME_BIG_WIDTH
  },{
    x: bulletObject.x,
    y: bulletObject.y,
    height: BULLET_HEIGHT,
    width: BULLET_WIDTH
  });
  
  if (isSlimeHit && bulletObject.isInShot && slimeObject.isBig) {
    jimmyObject.count += 1
    slimeObject.isBig = false;
    slimeObject.y = slimeObject.y + SLIME_BIG_HEIGHT - SLIME_SMALL_HEIGHT;
    slimeObject.x = slimeObject.x + (SLIME_BIG_WIDTH - SLIME_SMALL_WIDTH) / 2;
    slimeElement.classList.add("small");
    endShot();
  }
}

function checkJimmyHeartTouch() {
  const isJimmyTouching = checkIntersections({
    x: jimmyObject.x,
    y: jimmyObject.y,
    height: JIMMY_HEIGHT,
    width: JIMMY_WIDTH
  },{
    x: heartBonusObject.x,
    y: heartBonusObject.y,
    height: HEART_HEIGHT,
    width: HEART_WIDTH
  });

  if (isJimmyTouching) {
    spawnHeart();
    jimmyObject.health += 10;
    updateHearts();
  }
}

function addShield(coolDownTimer) {
  jimmyObject.coolDown = true;
  shieldElement.classList.remove("hidden");

  if (shieldTimeoutId) {
    clearTimeout(shieldTimeoutId);
    shieldTimeoutId = null;
  }

  shieldTimeoutId = setTimeout( () => {
    jimmyObject.coolDown = false;
    shieldElement.classList.add("hidden");
    shieldTimeoutId = null;
  }, coolDownTimer*1000)
}

function checkJimmyShieldTouch() {
  const isJimmyTouching = checkIntersections({
    x: jimmyObject.x,
    y: jimmyObject.y,
    height: JIMMY_HEIGHT,
    width: JIMMY_WIDTH
  },{
    x: shieldBonusObject.x,
    y: shieldBonusObject.y,
    height: SHIELD_HEIGHT,
    width: SHIELD_WIDTH
  });

  if (isJimmyTouching) {
    spawnShield();
    addShield(BONUS_SHIELD_COULDOWN);
  }
}

function checkJimmyAlienHits() {
  const isJimmyHit = checkIntersections({
    x: jimmyObject.x,
    y: jimmyObject.y,
    height: JIMMY_HEIGHT,
    width: JIMMY_WIDTH
  },{
    x: alienObject.x,
    y: alienObject.y,
    height: ALIEN_HEIGHT,
    width: ALIEN_WIDTH
  });
  
  if (isJimmyHit && !jimmyObject.coolDown) {
    jimmyObject.health -= 10;
    updateHearts();
    addShield(JIMMY_SHIELD_COULDOWN);
  }
}

function checkJimmySlimeHits() {
  const isJimmyHit = checkIntersections({
    x: jimmyObject.x,
    y: jimmyObject.y,
    height: JIMMY_HEIGHT,
    width: JIMMY_WIDTH
  },{
    x: slimeObject.x,
    y: slimeObject.y,
    height: slimeObject.isBig ? SLIME_BIG_HEIGHT : SLIME_SMALL_HEIGHT,
    width: slimeObject.isBig ? SLIME_BIG_WIDTH : SLIME_SMALL_WIDTH
  });
  
  if (isJimmyHit && !jimmyObject.coolDown) {
    jimmyObject.health -= slimeObject.isBig ? 20 : 5;
    updateHearts();
    addShield(JIMMY_SHIELD_COULDOWN);
  }
}

function spawnSlime() {
  const isAtRight = randomIntFromInterval(0, 100) > 50;
  if (isAtRight) {
    slimeObject.x = window.innerWidth + 200;
  } else {
    slimeObject.x = -200 - SLIME_BIG_WIDTH;
  }
  
  slimeObject.isBig = true;
  slimeObject.isSpawnedAtRight = !!isAtRight;
  slimeElement.classList.remove("small");
  slimeObject.y = window.innerHeight - 50 - (slimeObject.isBig ? SLIME_BIG_HEIGHT : SLIME_SMALL_HEIGHT);
  moveSlime();
}

function spawnAlien() {
  const isAtRight = randomIntFromInterval(0, 100) > 50;

  if (isAtRight) {
    alienObject.x = window.innerWidth + 200;
  } else {
    alienObject.x = -200 - ALIEN_WIDTH;
  }
  alienObject.isSpawnedAtRight = !!isAtRight;
  moveAlien();
}

function getBulletPlaceCoords() {
  let x = 0;
  let y = 0;
  
  if (gunObject.isLookingRight) {
    x = jimmyObject.x + gunObject.x;
    y = jimmyObject.y + gunObject.y + 1;
  } else {
    x = jimmyObject.x + gunObject.x + 50;
    y = jimmyObject.y + gunObject.y;
  }

  return { x, y };
}

function checkIntersections(firstObject = {}, secondObject = {}) {
  const l1 = firstObject.x;
  const r1 = firstObject.x + firstObject.width;
  const l2 = secondObject.x;
  const r2 = secondObject.x + secondObject.width;

  const t1 = firstObject.y;
  const b1 = firstObject.y + firstObject.height;
  const t2 = secondObject.y;
  const b2 = secondObject.y + secondObject.height ;

  
  let isXintersected = false;

  if (
       l1 <= l2 && l2 <= r1
    || l1 <= r2 && r2 <= r1 
    || l1 >= l2 && r1 <= r2
    || l1 <= l2 && r1 >= r2
  ) {
    isXintersected = true;
  }
  
  let isYintersected = false; 
  
  if (
       t1 <= t2 && t2 <= b1
    || t1 <= b2 && b2 <= b1
    || t1 <= t2 && b1 >= b2
    || t2 <= t1 && b1 <= b2
  ) {
    isYintersected = true;
  }

  return isXintersected && isYintersected;
}



function jump() {
  const maxJumpHeight = 90;

  //starting jump
  if (!jimmyObject.isInJump) {
    jimmyObject.isInJump = true;
    jimmyObject.isJumpingUp = true;
  }

  //check max jump height
  if (jimmyObject.deltaJump >= maxJumpHeight) {
    jimmyObject.isJumpingUp = false;
  }
  
  //finish jump
  if (jimmyObject.deltaJump <= 0 && !jimmyObject.isJumpingUp) {
    jimmyObject.deltaJump = 0;
    jimmyObject.isInJump = false;
    jimmyObject.isJumpingUp = false;
    pressed.W = false;
  }

  if (jimmyObject.isJumpingUp) {
    jimmyObject.deltaJump += 2;
  } else {
    jimmyObject.deltaJump -= 2;
  }


  jimmyObject.y = jimmyObject.baseLevel - jimmyObject.deltaJump;
}

function updateHearts() {
  if (jimmyObject.health <= 0) {
    hpContainerElement.innerHTML = '';
    return;
  }

  const hearts = Math.floor(jimmyObject.health / 10);
  let html = '<div class="hp-heart"></div>'.repeat(hearts);
  
  if (jimmyObject.health % 10) {
    html += '<div class="hp-heart half-heart"></div>';
  }

  hpContainerElement.innerHTML = html;
}

function checkGameOver() {
  if (jimmyObject.health <= 0) {
    clearInterval(intervalTimer);
    gameOverElement.classList.remove('hidden');
    shieldElement.classList.add('hidden');
  }
}

function randomIntFromInterval(min, max) {
  return Math.floor(Math.random() * (max - min + 1) + min);
}

function calculateHypotenuse(kathetus, angleDegrees) {
  const angleRadians = angleDegrees * (Math.PI / 180);
  const hypotenuse = kathetus / Math.cos(angleRadians);
  
  return hypotenuse.toFixed(2);
}

function calculateOpposite(adjacent, angleDegrees) {
  // Переводим угол в радианы
  const angleRadians = angleDegrees * (Math.PI / 180);

  // Вычисляем противоположный катет
  const opposite = adjacent * Math.tan(angleRadians);

  return opposite;
}

function calculateAngle(opposite, adjacent) {
  // Ensure inputs are valid numbers
  if (typeof opposite !== 'number' || typeof adjacent !== 'number' || adjacent === 0) {
    throw new Error("Invalid input: opposite and adjacent must be numbers, and adjacent must not be zero.");
  }

  // Calculate the angle in radians
  const angleRadians = Math.atan(opposite / adjacent);

  // Convert radians to degrees
  const angleDegrees = angleRadians * (180 / Math.PI);

  return angleDegrees;
}

function repeatFunc() {
  intervalTimer = setInterval(action, 20);
}

setBaseLevels();
repeatFunc();
spawnAlien();
spawnSlime();
updateHearts();