/* =========================================================
   GRAVITY FLIP RUNNER  (vertical / portrait edition)
   Climb upward forever. Gravity pulls you sideways onto the
   LEFT or RIGHT wall. Tap to flip walls and dodge the spikes.
   Pure HTML5 Canvas + JavaScript — no libraries.
   ========================================================= */

(() => {
  "use strict";

  // ---------- Canvas setup ----------
  const canvas = document.getElementById("game");
  const ctx = canvas.getContext("2d");

  let W = 0, H = 0, DPR = 1;

  function resize() {
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.getBoundingClientRect();
    W = rect.width;
    H = rect.height;
    canvas.width = Math.round(W * DPR);
    canvas.height = Math.round(H * DPR);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);

    // Sideways gravity scaled to the gap between walls, so a flip always
    // takes about the same time no matter the screen width.
    GRAVITY = Math.max(2200, (W - WALL * 2 - PW) * 8);

    if (player) {
      player.y = H * PLAYER_Y;
      if (state !== STATE.PLAY) {
        player.gDir = -1;
        player.x = WALL;
        makeStars();
      } else if (player.grounded) {
        player.x = player.gDir === -1 ? WALL : W - WALL - PW;
      }
    }
  }
  window.addEventListener("resize", resize);

  // ---------- DOM ----------
  const scoreEl = document.getElementById("score");
  const bestEl = document.getElementById("best");
  const finalScoreEl = document.getElementById("final-score");
  const finalBestEl = document.getElementById("final-best");
  const newBestEl = document.getElementById("new-best");

  const startScreen = document.getElementById("start-screen");
  const overScreen = document.getElementById("over-screen");
  const pauseScreen = document.getElementById("pause-screen");

  document.getElementById("start-btn").addEventListener("click", startGame);
  document.getElementById("retry-btn").addEventListener("click", startGame);
  document.getElementById("resume-btn").addEventListener("click", togglePause);

  // ---------- Game constants ----------
  const WALL = 44;            // thickness of the left / right neon walls
  const PW = 34, PH = 34;     // player size
  const PLAYER_Y = 0.70;      // player's fixed vertical position (fraction of H)
  const SPIKE_DEPTH = 40;     // how far a spike juts out from its wall
  let GRAVITY = 2600;         // sideways px / s^2 — set per width in resize()
  const START_SPEED = 300;    // scroll px / s
  const MAX_SPEED = 640;
  const ACCEL = 6;            // scroll speed gained per second
  const KICK = 120;           // little push when you flip off a wall

  const STATE = { START: 0, PLAY: 1, PAUSE: 2, OVER: 3 };

  // ---------- Best score (persisted) ----------
  let best = Number(localStorage.getItem("gfr_best") || 0);
  bestEl.textContent = best;

  // ---------- Game state ----------
  let state = STATE.START;
  let player, obstacles, orbs, particles, stars;
  let speed, distance, score, orbScore, sinceSpawn, nextGap, shake, lastTime;

  function reset() {
    player = {
      x: WALL,
      y: H * PLAYER_Y,
      vx: 0,
      gDir: -1,        // -1 = stuck to LEFT wall, 1 = stuck to RIGHT wall
      grounded: true,
      trail: [],
    };
    obstacles = [];
    orbs = [];
    particles = [];
    speed = START_SPEED;
    distance = 0;
    score = 0;
    orbScore = 0;
    sinceSpawn = 0;
    nextGap = 260;    // runway before the first spike
    shake = 0;
    makeStars();
  }

  // ---------- Starfield background ----------
  function makeStars() {
    stars = [];
    const n = 60;
    for (let i = 0; i < n; i++) {
      stars.push({
        x: WALL + Math.random() * (W - WALL * 2),
        y: Math.random() * H,
        r: Math.random() * 1.8 + 0.4,
        z: Math.random() * 0.7 + 0.3, // parallax depth
      });
    }
  }

  // ---------- Obstacle spawning ----------
  function spawnObstacle() {
    const t = (speed - START_SPEED) / (MAX_SPEED - START_SPEED); // 0..1 difficulty
    const onRight = Math.random() < 0.5;
    const count = Math.random() < 0.35 + t * 0.3 ? 2 : 1;
    const len = 42 + Math.random() * 16;

    for (let i = 0; i < count; i++) {
      obstacles.push({
        y: -len - i * (len + 6),   // stacked just above the top edge
        len,
        right: onRight,
      });
    }

    // Collectible orb in the middle lane — grab it while flipping across
    if (Math.random() < 0.6) {
      orbs.push({ x: W / 2 + (Math.random() - 0.5) * 40, y: -40, r: 11, got: false, pulse: Math.random() * 6 });
    }

    // Gap (vertical) before the next spawn — tighter as you speed up
    nextGap = 240 + Math.random() * 150 - t * 60;
  }

  // ---------- Particles ----------
  function burst(x, y, color, count, spread) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = Math.random() * spread;
      particles.push({
        x, y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp,
        life: 1,
        color,
        size: Math.random() * 3 + 1.5,
      });
    }
  }

  // ---------- Input ----------
  function flip() {
    if (state !== STATE.PLAY) return;
    player.gDir *= -1;
    player.grounded = false;
    player.vx = player.gDir * KICK;
    burst(player.x + PW / 2, player.y + PH / 2, "#00f0ff", 10, 160);
    sfx("flip");
  }

  function onKey(e) {
    if (e.code === "Space" || e.code === "ArrowUp" || e.code === "KeyW" ||
        e.code === "ArrowLeft" || e.code === "ArrowRight") {
      e.preventDefault();
      if (state === STATE.START || state === STATE.OVER) startGame();
      else flip();
    } else if (e.code === "KeyP" || e.code === "Escape") {
      togglePause();
    } else if (e.code === "KeyM") {
      muted = !muted;
    }
  }
  window.addEventListener("keydown", onKey);

  function onPointer(e) {
    if (e.target.closest(".btn")) return;
    if (state === STATE.PLAY) {
      e.preventDefault();
      flip();
    }
  }
  canvas.addEventListener("pointerdown", onPointer);

  // ---------- Sound (Web Audio, no files) ----------
  let audioCtx = null;
  let muted = false;
  function sfx(type) {
    if (muted) return;
    try {
      if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const o = audioCtx.createOscillator();
      const g = audioCtx.createGain();
      o.connect(g); g.connect(audioCtx.destination);
      const now = audioCtx.currentTime;
      if (type === "flip") { o.type = "square"; o.frequency.setValueAtTime(520, now); o.frequency.exponentialRampToValueAtTime(760, now + 0.08); g.gain.setValueAtTime(0.05, now); }
      else if (type === "score") { o.type = "triangle"; o.frequency.setValueAtTime(880, now); o.frequency.exponentialRampToValueAtTime(1320, now + 0.1); g.gain.setValueAtTime(0.06, now); }
      else if (type === "die") { o.type = "sawtooth"; o.frequency.setValueAtTime(320, now); o.frequency.exponentialRampToValueAtTime(70, now + 0.4); g.gain.setValueAtTime(0.08, now); }
      g.gain.exponentialRampToValueAtTime(0.0001, now + (type === "die" ? 0.4 : 0.12));
      o.start(now);
      o.stop(now + (type === "die" ? 0.42 : 0.14));
    } catch (_) { /* audio not available — ignore */ }
  }

  // ---------- Flow ----------
  function startGame() {
    resize();
    reset();
    state = STATE.PLAY;
    startScreen.classList.add("hidden");
    overScreen.classList.add("hidden");
    pauseScreen.classList.add("hidden");
    lastTime = performance.now();
    requestAnimationFrame(loop);
  }

  function togglePause() {
    if (state === STATE.PLAY) {
      state = STATE.PAUSE;
      pauseScreen.classList.remove("hidden");
    } else if (state === STATE.PAUSE) {
      state = STATE.PLAY;
      pauseScreen.classList.add("hidden");
      lastTime = performance.now();
      requestAnimationFrame(loop);
    }
  }

  function gameOver() {
    state = STATE.OVER;
    shake = 16;
    sfx("die");
    burst(player.x + PW / 2, player.y + PH / 2, "#ff2e97", 40, 340);
    const newRecord = score > best;
    if (newRecord) {
      best = score;
      localStorage.setItem("gfr_best", String(best));
      bestEl.textContent = best;
    }
    finalScoreEl.textContent = score;
    finalBestEl.textContent = best;
    newBestEl.classList.toggle("hidden", !newRecord);
    setTimeout(() => overScreen.classList.remove("hidden"), 350);
  }

  // ---------- Collision helper ----------
  function hit(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  }

  // ---------- Update ----------
  function update(dt) {
    speed = Math.min(MAX_SPEED, speed + ACCEL * dt);
    const dy = speed * dt;       // how far the world scrolls down this frame
    distance += dy;

    score = Math.floor(distance / 12) + orbScore;
    scoreEl.textContent = score;

    // Player sideways physics (vertical position stays fixed)
    player.vx += GRAVITY * player.gDir * dt;
    player.x += player.vx * dt;

    const leftX = WALL;
    const rightX = W - WALL - PW;
    if (player.gDir === -1 && player.x <= leftX) {
      player.x = leftX; player.vx = 0; player.grounded = true;
    } else if (player.gDir === 1 && player.x >= rightX) {
      player.x = rightX; player.vx = 0; player.grounded = true;
    }

    // Trail
    player.trail.unshift({ x: player.x + PW / 2, y: player.y + PH / 2 });
    if (player.trail.length > 12) player.trail.pop();

    // Spawn obstacles as the world scrolls
    sinceSpawn += dy;
    while (sinceSpawn >= nextGap) {
      sinceSpawn -= nextGap;
      spawnObstacle();
    }

    const pBox = { x: player.x, y: player.y, w: PW, h: PH };

    // Move & check spikes
    for (const o of obstacles) {
      o.y += dy;
      const pad = 6;
      const box = o.right
        ? { x: W - WALL - SPIKE_DEPTH, y: o.y + pad, w: SPIKE_DEPTH, h: o.len - pad * 2 }
        : { x: WALL, y: o.y + pad, w: SPIKE_DEPTH, h: o.len - pad * 2 };
      if (hit(pBox, box)) { gameOver(); return; }
    }
    obstacles = obstacles.filter((o) => o.y < H + 20);

    // Orbs
    for (const orb of orbs) {
      orb.y += dy;
      orb.pulse += dt * 6;
      if (!orb.got) {
        const cx = player.x + PW / 2, cy = player.y + PH / 2;
        if (Math.hypot(cx - orb.x, cy - orb.y) < orb.r + PW / 2) {
          orb.got = true;
          orbScore += 5;
          burst(orb.x, orb.y, "#ffd23f", 16, 200);
          sfx("score");
        }
      }
    }
    orbs = orbs.filter((o) => !o.got && o.y < H + 20);

    // Particles
    for (const p of particles) {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= 0.92;
      p.vy *= 0.92;
      p.life -= dt * 1.8;
    }
    particles = particles.filter((p) => p.life > 0);

    // Stars parallax (scroll downward)
    for (const s of stars) {
      s.y += dy * s.z * 0.5;
      if (s.y > H) { s.y = 0; s.x = WALL + Math.random() * (W - WALL * 2); }
    }

    if (shake > 0) shake -= dt * 40;
  }

  // ---------- Render ----------
  function draw() {
    ctx.clearRect(0, 0, W, H);

    ctx.save();
    if (shake > 0) ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);

    // Stars
    for (const s of stars) {
      ctx.globalAlpha = 0.3 + s.z * 0.5;
      ctx.fillStyle = "#5ff8ff";
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Left & right neon walls
    drawWall(0, WALL, "#00f0ff");                 // left  = cyan
    drawWall(W - WALL, W, "#ff2e97");             // right = pink

    // Orbs
    for (const orb of orbs) {
      const r = orb.r + Math.sin(orb.pulse) * 2;
      ctx.save();
      ctx.shadowColor = "#ffd23f";
      ctx.shadowBlur = 18;
      ctx.fillStyle = "#ffd23f";
      ctx.beginPath();
      ctx.arc(orb.x, orb.y, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,0.85)";
      ctx.beginPath();
      ctx.arc(orb.x - r * 0.3, orb.y - r * 0.3, r * 0.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Spikes (triangles jutting inward from a wall)
    for (const o of obstacles) {
      ctx.save();
      ctx.shadowColor = o.right ? "#ff2e97" : "#00f0ff";
      ctx.shadowBlur = 14;
      ctx.fillStyle = o.right ? "#ff2e97" : "#00f0ff";
      ctx.beginPath();
      if (o.right) {
        const base = W - WALL;
        ctx.moveTo(base, o.y);
        ctx.lineTo(base, o.y + o.len);
        ctx.lineTo(base - SPIKE_DEPTH, o.y + o.len / 2);
      } else {
        const base = WALL;
        ctx.moveTo(base, o.y);
        ctx.lineTo(base, o.y + o.len);
        ctx.lineTo(base + SPIKE_DEPTH, o.y + o.len / 2);
      }
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    // Player trail
    for (let i = player.trail.length - 1; i >= 0; i--) {
      const tp = player.trail[i];
      ctx.globalAlpha = (1 - i / player.trail.length) * 0.4;
      ctx.fillStyle = "#00f0ff";
      const s = PW * (1 - i / player.trail.length) * 0.5;
      ctx.fillRect(tp.x - s / 2, tp.y - s / 2, s, s);
    }
    ctx.globalAlpha = 1;

    // Player
    ctx.save();
    ctx.translate(player.x + PW / 2, player.y + PH / 2);
    ctx.shadowColor = "#00f0ff";
    ctx.shadowBlur = 20;
    const grad = ctx.createLinearGradient(-PW / 2, -PH / 2, PW / 2, PH / 2);
    grad.addColorStop(0, "#8ffcff");
    grad.addColorStop(1, "#00a8ff");
    ctx.fillStyle = grad;
    roundRect(ctx, -PW / 2, -PH / 2, PW, PH, 8);
    ctx.fill();
    // eyes look toward the centre (the way you're about to fly)
    ctx.shadowBlur = 0;
    ctx.fillStyle = "#0a0a16";
    const ex = player.gDir === -1 ? 2 : -7;   // toward centre
    ctx.fillRect(ex, -7, 5, 6);
    ctx.fillRect(ex, 2, 5, 6);
    ctx.restore();

    // Particles
    for (const p of particles) {
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    ctx.restore();
  }

  function drawWall(x0, x1, color) {
    const w = x1 - x0;
    const g = ctx.createLinearGradient(x0, 0, x1, 0);
    const soft = color === "#00f0ff" ? "rgba(0,240,255,0.35)" : "rgba(255,46,151,0.35)";
    if (color === "#00f0ff") { g.addColorStop(0, soft); g.addColorStop(1, "rgba(10,10,22,0.05)"); }
    else { g.addColorStop(0, "rgba(10,10,22,0.05)"); g.addColorStop(1, soft); }
    ctx.fillStyle = g;
    ctx.fillRect(x0, 0, w, H);
    // bright inner edge
    ctx.strokeStyle = color;
    ctx.lineWidth = 3;
    ctx.shadowColor = color;
    ctx.shadowBlur = 16;
    const edge = color === "#00f0ff" ? x1 : x0;
    ctx.beginPath();
    ctx.moveTo(edge, 0);
    ctx.lineTo(edge, H);
    ctx.stroke();
    ctx.shadowBlur = 0;
  }

  function roundRect(c, x, y, w, h, r) {
    c.beginPath();
    c.moveTo(x + r, y);
    c.arcTo(x + w, y, x + w, y + h, r);
    c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r);
    c.arcTo(x, y, x + w, y, r);
    c.closePath();
  }

  // ---------- Main loop ----------
  function loop(now) {
    if (state !== STATE.PLAY) { draw(); return; }
    let dt = (now - lastTime) / 1000;
    lastTime = now;
    if (dt > 0.05) dt = 0.05; // clamp big gaps (tab switch)

    update(dt);
    if (state === STATE.PLAY) draw();
    requestAnimationFrame(loop);
  }

  // ---------- Boot ----------
  resize();
  reset();
  (function idle() {
    if (state === STATE.START) {
      draw();
      requestAnimationFrame(idle);
    }
  })();
})();
