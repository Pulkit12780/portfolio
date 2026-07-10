document.getElementById('year').textContent = new Date().getFullYear();

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const hasFinePointer = window.matchMedia('(pointer: fine)').matches;

// Mobile nav toggle
const navToggle = document.getElementById('navToggle');
const navLinks = document.getElementById('navLinks');
if (navToggle) {
  navToggle.addEventListener('click', () => {
    const isOpen = navLinks.classList.toggle('is-open');
    navToggle.setAttribute('aria-expanded', String(isOpen));
  });
  navLinks.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      navLinks.classList.remove('is-open');
      navToggle.setAttribute('aria-expanded', 'false');
    });
  });
}

// Scroll reveal
const revealEls = document.querySelectorAll('.reveal');
if (prefersReducedMotion) {
  revealEls.forEach((el) => el.classList.add('is-in'));
} else {
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1, rootMargin: '0px 0px -30px 0px' }
  );
  revealEls.forEach((el) => revealObserver.observe(el));

  // Safety net: a throttled/backgrounded tab can delay IntersectionObserver
  // callbacks indefinitely, which would otherwise leave content invisible.
  setTimeout(() => {
    revealEls.forEach((el) => el.classList.add('is-in'));
  }, 2000);
}

// Count-up stats
const statEls = document.querySelectorAll('.stat-value[data-count-to]');
const countObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const target = parseFloat(el.dataset.countTo);
      const prefix = el.dataset.prefix || '';
      const suffix = el.dataset.suffix || '';
      const duration = 900;
      const start = performance.now();

      function tick(now) {
        const progress = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        const value = Math.round(target * eased);
        el.textContent = `${prefix}${value}${suffix}`;
        if (progress < 1) requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
      countObserver.unobserve(el);
    });
  },
  { threshold: 0.5 }
);
statEls.forEach((el) => countObserver.observe(el));

// Live IST clock
const timeEl = document.getElementById('localTime');
if (timeEl) {
  function updateClock() {
    const formatted = new Intl.DateTimeFormat('en-IN', {
      timeZone: 'Asia/Kolkata',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    }).format(new Date());
    timeEl.textContent = `${formatted} IST`;
  }
  updateClock();
  setInterval(updateClock, 30000);
}

// Custom cursor dot (fine-pointer devices only)
const cursorDot = document.getElementById('cursorDot');
if (cursorDot && hasFinePointer) {
  let cx = 0, cy = 0, tx = 0, ty = 0;
  window.addEventListener('mousemove', (e) => {
    tx = e.clientX;
    ty = e.clientY;
    cursorDot.classList.add('is-active');
  });
  function follow() {
    cx += (tx - cx) * 0.25;
    cy += (ty - cy) * 0.25;
    cursorDot.style.transform = `translate(${cx}px, ${cy}px) translate(-50%, -50%)`;
    requestAnimationFrame(follow);
  }
  follow();
  document.querySelectorAll('a, button, .project-card').forEach((el) => {
    el.addEventListener('mouseenter', () => cursorDot.classList.add('is-hover'));
    el.addEventListener('mouseleave', () => cursorDot.classList.remove('is-hover'));
  });
}

// Tilt effect on hero photo
const tiltPhoto = document.getElementById('tiltPhoto');
if (tiltPhoto && hasFinePointer && !prefersReducedMotion) {
  const polaroid = tiltPhoto.querySelector('.polaroid');
  tiltPhoto.addEventListener('mousemove', (e) => {
    const rect = tiltPhoto.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    polaroid.style.transform = `rotate(${px * 10}deg) translate(${px * 6}px, ${py * 6}px)`;
  });
  tiltPhoto.addEventListener('mouseleave', () => {
    polaroid.style.transform = 'rotate(4deg)';
  });
}

// Ambient particle field
const canvas = document.getElementById('fx');
if (canvas && !prefersReducedMotion) {
  const ctx = canvas.getContext('2d');
  let particles = [];
  let width, height;

  function resize() {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
  }

  function makeParticles() {
    const count = Math.round((width * height) / 22000);
    particles = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: Math.random() * 1.4 + 0.4,
      vy: Math.random() * 0.08 + 0.02,
      o: Math.random() * 0.5 + 0.15,
    }));
  }

  resize();
  makeParticles();
  window.addEventListener('resize', () => {
    resize();
    makeParticles();
  });

  function draw() {
    ctx.clearRect(0, 0, width, height);
    particles.forEach((p) => {
      p.y -= p.vy;
      if (p.y < -5) p.y = height + 5;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(244, 239, 228, ${p.o})`;
      ctx.fill();
    });
    requestAnimationFrame(draw);
  }
  draw();
}
