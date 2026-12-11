(function () {
  "use strict";

  const modal = document.querySelector("[data-minigame-modal]");
  if (!modal) {
    return;
  }

  const openButton = document.querySelector("[data-minigame-open]");
  const closeButton = modal.querySelector("[data-minigame-close]");
  const restartButton = modal.querySelector("[data-minigame-restart]");
  const canvas = modal.querySelector("[data-minigame-canvas]");
  const context = canvas.getContext("2d");
  const scoreValue = modal.querySelector("[data-minigame-score]");
  const highScoreValue = modal.querySelector("[data-minigame-high]");
  const milestoneBanner = modal.querySelector("[data-minigame-milestone]");
  const gameOverPanel = modal.querySelector("[data-minigame-over]");

  if (!context) {
    openButton.disabled = true;
    openButton.textContent = "Mini Game unavailable";
    return;
  }

  const width = canvas.width;
  const height = canvas.height;
  const player = { x: 92, y: 0, width: 28, height: 36, velocityY: 0, jumps: 0 };
  const gravity = 1550;
  const platforms = [];
  const collectibles = [];
  const particles = [];
  const backgroundParticles = Array.from({ length: 28 }, (_, index) => ({
    x: (index * 173 + 47) % width,
    y: (index * 97 + 31) % height,
    size: 1 + (index % 3) * 0.45,
    drift: 2 + (index % 5) * 0.65,
    phase: (index * 1.37) % (Math.PI * 2)
  }));
  const backgroundGlyphs = Array.from({ length: 11 }, (_, index) => ({
    x: (index * 137 + 83) % width,
    y: (index * 61 + 49) % (height - 80),
    value: index % 2 === 0 ? "0" : "1",
    phase: (index * 0.83) % (Math.PI * 2)
  }));
  let animationFrame = 0;
  let previousTime = 0;
  let worldDistance = 0;
  let bonusScore = 0;
  let highScore = 0;
  let running = false;
  let milestoneTimeout = 0;
  let gameElapsed = 0;
  let lastSpikeWorldDistance = -Infinity;
  let nextMilestone = 100;
  let runStartingHighScore = 0;
  let highScoreCelebrated = false;
  let celebrationStartedAt = 0;
  let celebrationColor = "#e898ac";
  const triggeredMilestones = new Set();

  const randomBetween = (minimum, maximum) => (
    minimum + Math.random() * (maximum - minimum)
  );

  const getScore = () => Math.floor(worldDistance / 11) + bonusScore;

  const setScore = () => {
    const score = getScore();
    scoreValue.textContent = String(score);
    if (score > highScore) {
      highScore = score;
      highScoreValue.textContent = String(highScore);
    }
  };

  const createPlatform = (x, y, platformWidth) => {
    const platform = {
      x,
      y,
      width: platformWidth,
      height: 18,
      spike: false
    };

    const platformWorldDistance = worldDistance + x;
    const score = getScore();
    const earlyGame = score < 300;
    const spikeSpacing = earlyGame ? 300 : 230;
    const spikeChance = earlyGame ? 0.32 : 0.46;
    const hasBreathingRoom = (
      platformWorldDistance - lastSpikeWorldDistance >= spikeSpacing
    );

    if (
      gameElapsed >= 2.5 &&
      platformWidth > 145 &&
      hasBreathingRoom &&
      Math.random() < spikeChance
    ) {
      platform.spike = true;
      platform.spikeX = x + platformWidth * randomBetween(0.53, 0.68);
      lastSpikeWorldDistance = platformWorldDistance;
    }

    platforms.push(platform);

    if (Math.random() < 0.82) {
      collectibles.push({
        x: x + platformWidth * randomBetween(0.28, 0.72),
        y: y - randomBetween(45, 72),
        value: Math.random() < 0.5 ? "0" : "1",
        collected: false,
        phase: Math.random() * Math.PI * 2
      });
    }
  };

  const generateAhead = () => {
    let last = platforms[platforms.length - 1];
    while (!last || last.x + last.width < width + 600) {
      const gap = randomBetween(78, 128);
      const platformWidth = randomBetween(135, 225);
      const nextY = Math.max(225, Math.min(365, last.y + randomBetween(-55, 55)));
      createPlatform(last.x + last.width + gap, nextY, platformWidth);
      last = platforms[platforms.length - 1];
    }
  };

  const resetGame = () => {
    platforms.length = 0;
    collectibles.length = 0;
    particles.length = 0;
    worldDistance = 0;
    bonusScore = 0;
    gameElapsed = 0;
    lastSpikeWorldDistance = -Infinity;
    nextMilestone = 100;
    triggeredMilestones.clear();
    runStartingHighScore = highScore;
    highScoreCelebrated = false;
    celebrationStartedAt = 0;
    celebrationColor = "#e898ac";
    player.y = 315;
    player.velocityY = 0;
    player.jumps = 0;
    gameOverPanel.hidden = true;
    milestoneBanner.hidden = true;
    createPlatform(-40, 360, 350);
    createPlatform(390, 335, 190);
    createPlatform(670, 300, 170);
    generateAhead();
    setScore();
  };

  const emitCollectionParticles = (x, y) => {
    for (let index = 0; index < 15; index += 1) {
      particles.push({
        x,
        y,
        velocityX: randomBetween(-95, 95),
        velocityY: randomBetween(-135, 35),
        life: randomBetween(0.35, 0.72),
        size: randomBetween(1.5, 4)
      });
    }
  };

  const emitMilestoneParticles = () => {
    for (let index = 0; index < 45; index += 1) {
      const angle = (Math.PI * 2 * index) / 48;
      const speed = randomBetween(70, 190);
      const colors = ["#e898ac", "#ffd166", "#ffffff"];
      particles.push({
        x: width / 2,
        y: height / 2,
        velocityX: Math.cos(angle) * speed,
        velocityY: Math.sin(angle) * speed,
        life: randomBetween(1.1, 1.75),
        size: randomBetween(2, 5),
        color: colors[index % colors.length]
      });
    }
  };

  const showCelebration = (message, color = "#e898ac") => {
    milestoneBanner.textContent = message;
    milestoneBanner.hidden = false;
    milestoneBanner.style.animation = "none";
    void milestoneBanner.offsetWidth;
    milestoneBanner.style.animation = "";
    celebrationStartedAt = performance.now();
    celebrationColor = color;
    canvas.classList.add("is-celebrating");
    window.clearTimeout(milestoneTimeout);
    milestoneTimeout = window.setTimeout(() => {
      milestoneBanner.hidden = true;
      canvas.classList.remove("is-celebrating");
      celebrationStartedAt = 0;
    }, 2000);
  };

  const showMilestone = (score) => {
    emitMilestoneParticles();
    showCelebration(`★ ${score} PTS MILESTONE! ★`, "#e898ac");
  };

  const showHighScoreCelebration = () => {
    for (let index = 0; index < 50; index += 1) {
      const angle = (Math.PI * 2 * index) / 50;
      const speed = randomBetween(90, 220);
      particles.push({
        x: width / 2,
        y: height / 2,
        velocityX: Math.cos(angle) * speed,
        velocityY: Math.sin(angle) * speed,
        life: randomBetween(1.25, 1.85),
        size: randomBetween(2.5, 5.5),
        color: index % 2 === 0 ? "#ffd166" : "#e898ac"
      });
    }
    showCelebration("👑 NEW HIGH SCORE! 👑", "#ffd166");
  };

  const checkMilestones = () => {
    const score = getScore();
    while (score >= nextMilestone) {
      if (!triggeredMilestones.has(nextMilestone)) {
        triggeredMilestones.add(nextMilestone);
        showMilestone(nextMilestone);
      }
      nextMilestone = nextMilestone === 100
        ? 500
        : nextMilestone === 500
          ? 1000
          : nextMilestone === 1000
            ? 2000
            : nextMilestone + 1000;
    }
    if (
      runStartingHighScore > 0 &&
      !highScoreCelebrated &&
      score > runStartingHighScore
    ) {
      highScoreCelebrated = true;
      showHighScoreCelebration();
    }
  };

  const jump = () => {
    if (!running || player.jumps >= 2) {
      return;
    }

    player.velocityY = player.jumps === 0 ? -555 : -500;
    player.jumps += 1;
  };

  const intersects = (one, two) => (
    one.x < two.x + two.width &&
    one.x + one.width > two.x &&
    one.y < two.y + two.height &&
    one.y + one.height > two.y
  );

  const endGame = () => {
    running = false;
    cancelAnimationFrame(animationFrame);
    gameOverPanel.hidden = false;
  };

  const update = (delta) => {
    gameElapsed += delta;
    const score = getScore();
    const speedProgress = Math.min(1, score / 700);
    const easedProgress = speedProgress * speedProgress * (3 - 2 * speedProgress);
    const speed = 210 + 95 * easedProgress;
    worldDistance += speed * delta;
    player.velocityY += gravity * delta;
    player.y += player.velocityY * delta;

    platforms.forEach((platform) => {
      platform.x -= speed * delta;
      if (platform.spike) {
        platform.spikeX -= speed * delta;
      }
    });
    collectibles.forEach((bit) => {
      bit.x -= speed * delta;
    });

    let landed = false;
    if (player.velocityY >= 0) {
      const previousBottom = player.y + player.height - player.velocityY * delta;
      platforms.forEach((platform) => {
        const playerBottom = player.y + player.height;
        const overlapsX = player.x + player.width > platform.x &&
          player.x < platform.x + platform.width;
        if (
          overlapsX &&
          previousBottom <= platform.y + 5 &&
          playerBottom >= platform.y &&
          playerBottom <= platform.y + platform.height + 18
        ) {
          player.y = platform.y - player.height;
          player.velocityY = 0;
          player.jumps = 0;
          landed = true;
        }
      });
    }

    if (!landed && player.y > height + 80) {
      endGame();
      return;
    }

    platforms.forEach((platform) => {
      if (!platform.spike) {
        return;
      }
      const spike = {
        x: platform.spikeX,
        y: platform.y - 24,
        width: 28,
        height: 24
      };
      if (intersects(player, spike)) {
        endGame();
      }
    });

    collectibles.forEach((bit) => {
      if (bit.collected) {
        return;
      }
      const bitBox = { x: bit.x - 10, y: bit.y - 12, width: 20, height: 24 };
      if (intersects(player, bitBox)) {
        bit.collected = true;
        bonusScore += 25;
        emitCollectionParticles(bit.x, bit.y);
      }
    });

    particles.forEach((particle) => {
      particle.x += particle.velocityX * delta;
      particle.y += particle.velocityY * delta;
      particle.velocityY += 210 * delta;
      particle.life -= delta;
    });

    while (particles.length && particles[0].life <= 0) {
      particles.shift();
    }
    for (let index = particles.length - 1; index >= 0; index -= 1) {
      if (particles[index].life <= 0) {
        particles.splice(index, 1);
      }
    }

    while (platforms.length && platforms[0].x + platforms[0].width < -80) {
      platforms.shift();
    }
    for (let index = collectibles.length - 1; index >= 0; index -= 1) {
      if (collectibles[index].x < -50 || collectibles[index].collected) {
        collectibles.splice(index, 1);
      }
    }

    generateAhead();
    setScore();
    checkMilestones();
  };

  const drawPlatform = (platform) => {
    context.save();
    context.shadowBlur = 14;
    context.shadowColor = "#e898ac";
    context.fillStyle = "#e898ac";
    context.fillRect(platform.x, platform.y, platform.width, platform.height);
    context.fillStyle = "#ffcfda";
    context.fillRect(platform.x, platform.y, platform.width, 2);
    context.restore();

    if (platform.spike) {
      context.save();
      context.fillStyle = "#c63f55";
      context.shadowBlur = 12;
      context.shadowColor = "#ff526d";
      context.beginPath();
      context.moveTo(platform.spikeX, platform.y);
      context.lineTo(platform.spikeX + 14, platform.y - 24);
      context.lineTo(platform.spikeX + 28, platform.y);
      context.closePath();
      context.fill();
      context.restore();
    }
  };

  const drawBackground = (time) => {
    const gradient = context.createRadialGradient(
      width / 2,
      height / 2,
      18,
      width / 2,
      height / 2,
      width * 0.72
    );
    gradient.addColorStop(0, "#1d0d13");
    gradient.addColorStop(1, "#0c0608");
    context.fillStyle = gradient;
    context.fillRect(0, 0, width, height);

    const gridSize = 56;
    const gridOffset = (worldDistance * 0.14) % gridSize;
    context.save();
    context.strokeStyle = "rgba(232, 152, 172, 0.06)";
    context.lineWidth = 1;
    context.beginPath();
    for (let x = -gridOffset; x <= width; x += gridSize) {
      context.moveTo(x, 0);
      context.lineTo(x, height);
    }
    for (let y = 0; y <= height; y += gridSize) {
      context.moveTo(0, y);
      context.lineTo(width, y);
    }
    context.stroke();
    context.restore();

    backgroundParticles.forEach((particle) => {
      const x = (
        particle.x - worldDistance * 0.025 + time * particle.drift * 0.002
      ) % width;
      const wrappedX = x < 0 ? x + width : x;
      const y = particle.y + Math.sin(time * 0.00035 + particle.phase) * 8;
      context.fillStyle = "rgba(232, 152, 172, 0.16)";
      context.beginPath();
      context.arc(wrappedX, y, particle.size, 0, Math.PI * 2);
      context.fill();
    });

    context.save();
    context.fillStyle = "rgba(232, 152, 172, 0.09)";
    context.font = "500 12px monospace";
    context.textAlign = "center";
    backgroundGlyphs.forEach((glyph) => {
      const x = (
        glyph.x - worldDistance * 0.07 + time * 0.004
      ) % width;
      const wrappedX = x < 0 ? x + width : x;
      const y = glyph.y + Math.sin(time * 0.00025 + glyph.phase) * 12;
      context.fillText(glyph.value, wrappedX, y);
    });
    context.restore();
  };

  const draw = (time) => {
    context.clearRect(0, 0, width, height);
    drawBackground(time);

    if (celebrationStartedAt > 0) {
      const elapsed = (performance.now() - celebrationStartedAt) / 2000;
      const opacity = Math.max(0, 1 - elapsed);
      const pulse = 0.35 + Math.sin(elapsed * Math.PI * 8) * 0.2;
      context.save();
      context.globalAlpha = Math.max(0, opacity * (0.55 + pulse));
      context.strokeStyle = celebrationColor;
      context.lineWidth = 3;
      context.shadowBlur = 28;
      context.shadowColor = celebrationColor;
      context.strokeRect(2, 2, width - 4, height - 4);
      context.restore();
    }

    platforms.forEach(drawPlatform);

    collectibles.forEach((bit) => {
      if (bit.collected) {
        return;
      }
      const bob = Math.sin(time * 0.004 + bit.phase) * 5;
      context.save();
      context.shadowBlur = 16;
      context.shadowColor = "#e898ac";
      context.fillStyle = "#f5bfd0";
      context.font = "700 22px monospace";
      context.textAlign = "center";
      context.fillText(bit.value, bit.x, bit.y + bob);
      context.restore();
    });

    particles.forEach((particle) => {
      context.save();
      context.globalAlpha = Math.max(0, particle.life * 1.4);
      context.fillStyle = particle.color || "#e898ac";
      context.shadowBlur = 10;
      context.shadowColor = particle.color || "#e898ac";
      context.fillRect(particle.x, particle.y, particle.size, particle.size);
      context.restore();
    });
    context.globalAlpha = 1;

    context.save();
    context.shadowBlur = 18;
    context.shadowColor = "#e898ac";
    context.fillStyle = "#f5bfd0";
    context.beginPath();
    context.roundRect(player.x, player.y, player.width, player.height, 6);
    context.fill();
    context.fillStyle = "#120a0d";
    context.fillRect(player.x + 17, player.y + 9, 4, 4);
    context.restore();
  };

  const loop = (time) => {
    if (!running) {
      return;
    }
    const delta = Math.min(0.032, (time - previousTime) / 1000 || 0);
    previousTime = time;
    update(delta);
    draw(time);
    if (running) {
      animationFrame = requestAnimationFrame(loop);
    }
  };

  const startGame = () => {
    cancelAnimationFrame(animationFrame);
    resetGame();
    running = true;
    previousTime = performance.now();
    animationFrame = requestAnimationFrame(loop);
  };

  const openModal = () => {
    modal.hidden = false;
    document.body.style.overflow = "hidden";
    closeButton.focus();
    startGame();
  };

  const closeModal = () => {
    running = false;
    cancelAnimationFrame(animationFrame);
    modal.hidden = true;
    document.body.style.overflow = "";
    openButton.focus();
  };

  openButton.addEventListener("click", openModal);
  closeButton.addEventListener("click", closeModal);
  restartButton.addEventListener("click", startGame);

  canvas.addEventListener("pointerdown", (event) => {
    event.preventDefault();
    jump();
  });

  document.addEventListener("keydown", (event) => {
    if (modal.hidden) {
      return;
    }
    if (event.key === "Escape") {
      closeModal();
      return;
    }
    if (event.key === " " || event.key === "ArrowUp") {
      event.preventDefault();
      jump();
    }
  });
})();
