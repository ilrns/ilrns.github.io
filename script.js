(() => {
  'use strict';

  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- 开屏动画 ---------- */
  const loader = document.getElementById('loader');
  let loaderGone = false;
  const hideLoader = () => {
    if (loaderGone) return;
    loaderGone = true;
    loader.classList.add('is-hidden');
    setTimeout(() => loader.remove(), 900);
  };
  window.addEventListener('load', () => setTimeout(hideLoader, reduce ? 0 : 650));
  setTimeout(hideLoader, 2400);

  /* ---------- 标题逐字弹入 ---------- */
  const title = document.getElementById('title');
  const chars = [...title.textContent.trim()];
  title.textContent = '';
  chars.forEach((ch, i) => {
    const span = document.createElement('span');
    span.className = 'ch';
    span.textContent = ch === ' ' ? '\u00A0' : ch;
    span.style.animationDelay = (reduce ? 0 : 0.5 + i * 0.05).toFixed(2) + 's';
    title.appendChild(span);
  });

  /* ---------- 头像跟手倾斜 ---------- */
  const wrap = document.getElementById('avatarWrap');
  if (!reduce) {
    window.addEventListener('pointermove', (e) => {
      const nx = (e.clientX / innerWidth) * 2 - 1;
      const ny = (e.clientY / innerHeight) * 2 - 1;
      wrap.style.setProperty('--ty', (nx * 9).toFixed(2) + 'deg');
      wrap.style.setProperty('--tx', (-ny * 8).toFixed(2) + 'deg');
    }, { passive: true });
  }

  /* ---------- 提示气泡 ---------- */
  const toast = document.getElementById('toast');
  let toastTimer;
  const showToast = (msg) => {
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 1600);
  };

  /* ---------- 点击头像 Q 弹 ---------- */
  const avatar = document.querySelector('.avatar');
  wrap.addEventListener('pointerdown', () => {
    avatar.classList.remove('pop');
    void avatar.offsetWidth;
    avatar.classList.add('pop');
    setTimeout(() => avatar.classList.remove('pop'), 650);
  });

  /* ---------- 复制邮箱 ---------- */
  const mailBtn = document.querySelector('.btn-mail');
  mailBtn.addEventListener('click', () => {
    const addr = mailBtn.dataset.email;
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(addr).then(() => showToast('邮箱已复制 ♡')).catch(() => {});
    }
  });

  /* ---------- 按钮磁吸 ---------- */
  document.querySelectorAll('.btn').forEach((btn) => {
    btn.addEventListener('pointermove', (e) => {
      if (reduce) return;
      const r = btn.getBoundingClientRect();
      btn.style.setProperty('--mx', ((e.clientX - r.left - r.width / 2) * 0.16).toFixed(1) + 'px');
      btn.style.setProperty('--my', ((e.clientY - r.top - r.height / 2) * 0.2).toFixed(1) + 'px');
    });
    btn.addEventListener('pointerleave', () => {
      btn.style.setProperty('--mx', '0px');
      btn.style.setProperty('--my', '0px');
    });
  });

  /* ---------- 粒子特效 ---------- */
  const canvas = document.getElementById('fx');
  const ctx = canvas.getContext('2d');
  const DPR = Math.min(devicePixelRatio || 1, 2);
  const COLORS = ['#ff8fc4', '#ffb3d5', '#c9a7ff', '#8fe6cc', '#ffd98e'];
  const rand = (a, b) => a + Math.random() * (b - a);
  const pick = () => COLORS[(Math.random() * COLORS.length) | 0];

  let W = 0;
  let H = 0;
  const ambient = [];
  const sparks = [];

  function resize() {
    W = innerWidth;
    H = innerHeight;
    canvas.width = W * DPR;
    canvas.height = H * DPR;
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    initAmbient();
  }

  function makeAmbient(spread) {
    const r = Math.random();
    return {
      type: r < 0.55 ? 'heart' : r < 0.85 ? 'star' : 'dot',
      x: rand(0, W),
      y: spread ? rand(0, H) : H + 24,
      size: rand(5, 13),
      vy: rand(8, 26),
      drift: rand(0, Math.PI * 2),
      driftSpeed: rand(0.3, 0.8),
      driftAmp: rand(8, 26),
      rot: rand(-0.6, 0.6),
      vrot: rand(-0.35, 0.35),
      color: pick(),
      alpha: rand(0.25, 0.6)
    };
  }

  function initAmbient() {
    ambient.length = 0;
    if (reduce) return;
    const count = Math.round(Math.min(30, Math.max(12, W / 60)));
    for (let i = 0; i < count; i++) ambient.push(makeAmbient(true));
  }

  function spawnTrail(x, y) {
    sparks.push({
      x,
      y,
      vx: rand(-14, 14),
      vy: rand(-26, -6),
      size: rand(3.5, 7.5),
      rot: rand(-1, 1),
      vrot: rand(-2, 2),
      color: pick(),
      life: 0,
      ttl: rand(0.45, 0.8),
      type: Math.random() < 0.5 ? 'star' : 'dot',
      gravity: rand(-10, 30)
    });
  }

  function spawnBurst(x, y, n, power) {
    for (let i = 0; i < n; i++) {
      const a = rand(0, Math.PI * 2);
      const sp = rand(60, power);
      sparks.push({
        x,
        y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp - rand(40, 120),
        size: rand(6, 15),
        rot: rand(-1, 1),
        vrot: rand(-4, 4),
        color: pick(),
        life: 0,
        ttl: rand(0.7, 1.3),
        type: Math.random() < 0.7 ? 'heart' : 'star',
        gravity: rand(240, 420)
      });
    }
  }

  function heartPath(s) {
    const k = s / 16;
    ctx.beginPath();
    for (let t = 0; t <= Math.PI * 2 + 0.01; t += 0.22) {
      const hx = 16 * Math.pow(Math.sin(t), 3) * k;
      const hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * k;
      if (t === 0) ctx.moveTo(hx, hy);
      else ctx.lineTo(hx, hy);
    }
    ctx.closePath();
  }

  function starPath(s) {
    ctx.beginPath();
    ctx.moveTo(0, -s);
    ctx.quadraticCurveTo(s * 0.16, -s * 0.16, s, 0);
    ctx.quadraticCurveTo(s * 0.16, s * 0.16, 0, s);
    ctx.quadraticCurveTo(-s * 0.16, s * 0.16, -s, 0);
    ctx.quadraticCurveTo(-s * 0.16, -s * 0.16, 0, -s);
    ctx.closePath();
  }

  function drawParticle(x, y, p, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = p.color;
    ctx.translate(x, y);
    ctx.rotate(p.rot);
    if (p.type === 'heart') {
      heartPath(p.size);
    } else if (p.type === 'star') {
      starPath(p.size * 0.9);
    } else {
      ctx.beginPath();
      ctx.arc(0, 0, p.size * 0.36, 0, Math.PI * 2);
    }
    ctx.fill();
    ctx.restore();
  }

  let last = performance.now();

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    ctx.clearRect(0, 0, W, H);

    for (const p of ambient) {
      p.drift += p.driftSpeed * dt;
      p.y -= p.vy * dt;
      p.rot += p.vrot * dt;
      if (p.y < -30) Object.assign(p, makeAmbient(false));
      drawParticle(p.x + Math.sin(p.drift) * p.driftAmp, p.y, p, p.alpha);
    }

    for (let i = sparks.length - 1; i >= 0; i--) {
      const p = sparks[i];
      p.life += dt;
      if (p.life >= p.ttl) {
        sparks.splice(i, 1);
        continue;
      }
      p.vy += p.gravity * dt;
      p.vx *= 1 - 2.2 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rot += p.vrot * dt;
      drawParticle(p.x, p.y, p, Math.min(1, (1 - p.life / p.ttl) * 1.6));
    }

    requestAnimationFrame(frame);
  }

  /* ---------- 交互触发 ---------- */
  let lastTrail = 0;
  window.addEventListener('pointerdown', (e) => {
    if (reduce) return;
    spawnBurst(e.clientX, e.clientY, e.target.closest('.avatar-wrap') ? 22 : 9, e.target.closest('.avatar-wrap') ? 260 : 190);
  }, { passive: true });

  window.addEventListener('pointermove', (e) => {
    if (reduce) return;
    const now = performance.now();
    if (now - lastTrail > 55) {
      lastTrail = now;
      spawnTrail(e.clientX, e.clientY);
    }
  }, { passive: true });

  window.addEventListener('resize', resize);

  resize();
  if (!reduce) {
    requestAnimationFrame((t) => {
      last = t;
      frame(t);
      setTimeout(() => {
        const r = wrap.getBoundingClientRect();
        spawnBurst(r.left + r.width / 2, r.top + r.height * 0.3, 14, 200);
      }, 1400);
    });
  }
})();
