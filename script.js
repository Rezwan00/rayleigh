// =========================
// CUSTOM CURSOR
// =========================
const cursor = document.getElementById("cursor");
const ring = document.getElementById("cursor-ring");

let mx = 0;
let my = 0;
let rx = 0;
let ry = 0;

document.addEventListener("mousemove", (event) => {
  mx = event.clientX;
  my = event.clientY;
});

function animateCursor() {
  if (!cursor || !ring) return;

  cursor.style.transform = `translate(${mx - 6}px, ${my - 6}px)`;

  rx += (mx - rx) * 0.12;
  ry += (my - ry) * 0.12;

  ring.style.transform = `translate(${rx - 18}px, ${ry - 18}px)`;

  requestAnimationFrame(animateCursor);
}

animateCursor();

// =========================
// SCROLL REVEAL
// =========================
const revealElements = document.querySelectorAll(".reveal");

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry, index) => {
      if (entry.isIntersecting) {
        entry.target.style.transitionDelay = `${index * 0.05}s`;
        entry.target.classList.add("visible");
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.12 }
);

revealElements.forEach((element) => revealObserver.observe(element));

// =========================
// LIVE ORDER BOOK ANIMATION
// =========================
function formatNumber(value) {
  return value.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

function animateOrderBook() {
  const rows = document.querySelectorAll("#ob .ob-row");

  rows.forEach((row) => {
    const bar = row.querySelector(".bar");
    const priceElement = row.querySelector(".price");

    if (!bar || !priceElement) return;

    const newWidth = `${Math.floor(Math.random() * 70 + 10)}%`;
    bar.style.width = newWidth;

    const basePrice = parseFloat(priceElement.textContent.replace(",", ""));
    const delta = (Math.random() - 0.5) * 2;

    priceElement.textContent = formatNumber(basePrice + delta);
  });

  const mid = document.querySelector(".ob-mid");

  if (mid) {
    const value = 67455 + (Math.random() - 0.5) * 5;
    const percentage = (Math.random() * 0.8 + 0.1).toFixed(2);

    mid.innerHTML = `${formatNumber(value)} <span>▲ +${percentage}%</span>`;
  }
}

setInterval(animateOrderBook, 800);

// =========================
// MOBILE HAMBURGER
// =========================
const hamburger = document.querySelector(".hamburger");

if (hamburger) {
  hamburger.addEventListener("click", () => {
    hamburger.classList.toggle("open");
  });
}

// ── RAYLEIGH CANVAS ──
  const canvas = document.getElementById('rayleighCanvas');
  const ctx = canvas.getContext('2d');
  const slider = document.getElementById('sepSlider');
 
  function resize() {
    canvas.width = canvas.offsetWidth * window.devicePixelRatio;
    canvas.height = 260 * window.devicePixelRatio;
    ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
    draw(parseInt(slider.value));
  }
 
  function gaussian(x, mu, sigma) {
    return Math.exp(-0.5 * Math.pow((x - mu) / sigma, 2));
  }
 
  function draw(sepPct) {
    const W = canvas.offsetWidth;
    const H = 260;
    ctx.clearRect(0, 0, W, H);
 
    const separation = 20 + sepPct * 1.4; // pixels between peaks
    const sigma = 38;
    const cx = W / 2;
    const mu1 = cx - separation / 2;
    const mu2 = cx + separation / 2;
    const amplitude = H * 0.72;
    const baseline = H * 0.88;
 
    // grid lines
    ctx.strokeStyle = 'rgba(255,204,0,0.05)';
    ctx.lineWidth = 1;
    for (let i = 1; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(0, baseline - (amplitude * i / 4));
      ctx.lineTo(W, baseline - (amplitude * i / 4));
      ctx.stroke();
    }
 
    // x axis
    ctx.strokeStyle = 'rgba(255,204,0,0.18)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(20, baseline);
    ctx.lineTo(W - 20, baseline);
    ctx.stroke();
 
    // individual signals A & B (red, thin)
    ['#ff6b6b', '#ff9b9b'].forEach((col, idx) => {
      const mu = idx === 0 ? mu1 : mu2;
      ctx.beginPath();
      ctx.strokeStyle = col;
      ctx.globalAlpha = 0.55;
      ctx.lineWidth = 1.5;
      for (let x = 20; x < W - 20; x++) {
        const y = baseline - amplitude * gaussian(x, mu, sigma);
        if (x === 20) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.globalAlpha = 1;
    });
 
    // standard (blurred) = sum of both, muted gray
    ctx.beginPath();
    ctx.strokeStyle = 'rgba(142,160,181,0.45)';
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 4]);
    for (let x = 20; x < W - 20; x++) {
      const y = baseline - amplitude * Math.min(1, gaussian(x, mu1, sigma) + gaussian(x, mu2, sigma));
      if (x === 20) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.setLineDash([]);
 
    // DHFT resolved — shows the dip between peaks when separation is high enough
    const resolved = sepPct > 40;
    ctx.beginPath();
    ctx.strokeStyle = '#ffcc00';
    ctx.lineWidth = 2.5;
    ctx.shadowColor = 'rgba(255,204,0,0.3)';
    ctx.shadowBlur = 8;
    for (let x = 20; x < W - 20; x++) {
      let y;
      if (resolved) {
        // show two distinct peaks with dip
        const combined = gaussian(x, mu1, sigma * 0.82) + gaussian(x, mu2, sigma * 0.82);
        y = baseline - amplitude * Math.min(1, combined);
      } else {
        // slightly sharper than standard but still merged
        const combined = gaussian(x, mu1, sigma * 0.9) + gaussian(x, mu2, sigma * 0.9);
        y = baseline - amplitude * Math.min(1, combined * 0.96);
      }
      if (x === 20) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.shadowBlur = 0;
 
    // labels
    ctx.font = '500 10px DM Mono, monospace';
    ctx.letterSpacing = '0.1em';
 
    // peak A label
    ctx.fillStyle = 'rgba(255,107,107,0.7)';
    ctx.fillText('SIG A', mu1 - 18, baseline - amplitude * gaussian(mu1, mu1, sigma) - 10);
 
    // peak B label
    ctx.fillStyle = 'rgba(255,155,155,0.7)';
    ctx.fillText('SIG B', mu2 - 18, baseline - amplitude * gaussian(mu2, mu2, sigma) - 10);
 
    // resolution status
    const statusText = resolved ? '✓  RESOLVED' : '  UNRESOLVED';
    const statusColor = resolved ? '#ffcc00' : '#8ea0b5';
    ctx.fillStyle = statusColor;
    ctx.font = '500 10px DM Mono, monospace';
    ctx.fillText(statusText, W - 110, 22);
 
    // Rayleigh limit line
    if (Math.abs(sepPct - 40) < 12) {
      ctx.strokeStyle = 'rgba(255,204,0,0.4)';
      ctx.lineWidth = 1;
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      ctx.moveTo(cx, baseline - amplitude * 0.1);
      ctx.lineTo(cx, 8);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = 'rgba(255,204,0,0.6)';
      ctx.font = '10px DM Mono, monospace';
      ctx.fillText('Rayleigh limit', cx + 6, 18);
    }
  }
 
  slider.addEventListener('input', () => draw(parseInt(slider.value)));
  window.addEventListener('resize', resize);
  resize();
 
  // ── ANIMATE BARS ON SCROLL ──
  function animateBars() {
    const targets = {
      'bar-std-clarity': 28,
      'bar-std-fill': 35,
      'bar-std-res': 22,
      'bar-dhft-clarity': 94,
      'bar-dhft-fill': 97,
      'bar-dhft-res': 96,
    };
    Object.entries(targets).forEach(([id, pct]) => {
      const el = document.getElementById(id);
      if (el) el.style.width = pct + '%';
    });
  }
 
  // ── SCROLL REVEAL ──
  const revealEls = document.querySelectorAll('.reveal');
  const obs = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        if (entry.target.querySelector('.exec-bar-fill')) animateBars();
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });
  revealEls.forEach(el => obs.observe(el));