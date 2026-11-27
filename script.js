/* ============================================================
   SCORPIUS Fractal Wall — script.js
   ============================================================ */

/* ---------- DATOS EDITABLES ---------- */

const MEMBERS = [
  { name: 'Nyx Prime',   role: 'Fundador · Comandante' },
  { name: 'Kepler-9',    role: 'Oficial de Guerra' },
  { name: 'Vex Auren',   role: 'Ministra de Economía' },
  { name: 'Orion Blaze', role: 'Explorador Jefe' },
  { name: 'Lyra Nova',   role: 'Ingeniera de Defensa' },
  { name: 'Drax Kael',   role: 'Defensor Titular' },
  { name: 'Cassiopeia',  role: 'Diplomática' },
  { name: 'Rigel X',     role: 'Táctico de Flota' },
  { name: 'Serqet',      role: 'Maestra de Espionaje' },
  { name: 'Altair',      role: 'Recolector' },
  { name: 'Nova-7',      role: 'Piloto de Asalto' },
  { name: 'Zephyr',      role: 'Logística' }
];

const NEWS = [
  {
    date: 'Hace 2 días',
    title: 'Operación Muro Fractal completada',
    text: 'La alianza repelió una ofensiva coordinada sin pérdidas de flota. Gracias a todos los comandantes por la respuesta inmediata.'
  },
  {
    date: 'Hace 1 semana',
    title: 'Nuevo pacto de no agresión',
    text: 'Hemos firmado un acuerdo con la alianza Andrómeda. Recordad respetar los pactos: nuestra palabra es nuestro mejor escudo.'
  },
  {
    date: 'Hace 2 semanas',
    title: 'Tres nuevos comandantes en el enjambre',
    text: 'Damos la bienvenida a Nova-7, Zephyr y Serqet. El muro crece y se fortalece con cada nueva pieza del fractal.'
  },
  {
    date: 'Hace 3 semanas',
    title: 'Récord de producción de deuterio',
    text: 'La alianza alcanzó un nuevo récord de producción conjunta. Recordad: compartir recursos es compartir fuerza.'
  }
];

/* ---------- UTILIDADES ---------- */

const $  = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

/* ---------- 1. FONDO ESTELAR ANIMADO ---------- */

(() => {
  const canvas = $('#stars');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const DPR = Math.min(window.devicePixelRatio || 1, 2);
  const PALETTE = ['255,255,255', '168,85,247', '34,230,255', '255,45,149'];

  let W = 0, H = 0, stars = [];

  function makeStar() {
    return {
      x: Math.random() * W,
      y: Math.random() * H,
      r: Math.random() * 1.3 + 0.3,
      vy: Math.random() * 0.25 + 0.03,
      tw: Math.random() * Math.PI * 2,
      ts: Math.random() * 0.03 + 0.004,
      c: PALETTE[Math.floor(Math.random() * PALETTE.length)]
    };
  }

  function resize() {
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = W * DPR;
    canvas.height = H * DPR;
    canvas.style.width = W + 'px';
    canvas.style.height = H + 'px';
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    const count = Math.min(260, Math.floor((W * H) / 8000));
    stars = Array.from({ length: count }, makeStar);
  }

  function loop() {
    ctx.clearRect(0, 0, W, H);
    for (const s of stars) {
      s.y += s.vy;
      s.tw += s.ts;
      if (s.y - s.r > H) {
        s.y = -s.r;
        s.x = Math.random() * W;
      }
      const alpha = 0.3 + Math.abs(Math.sin(s.tw)) * 0.7;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${s.c},${alpha})`;
      ctx.fill();
    }
    requestAnimationFrame(loop);
  }

  window.addEventListener('resize', resize);
  resize();
  loop();
})();

/* ---------- 2. MENÚ MÓVIL ---------- */

(() => {
  const toggle = $('#navToggle');
  const links = $('#navLinks');
  if (!toggle || !links) return;

  toggle.addEventListener('click', () => {
    const open = links.classList.toggle('open');
    toggle.textContent = open ? '✕' : '☰';
  });

  $$('#navLinks a').forEach(a => {
    a.addEventListener('click', () => {
      links.classList.remove('open');
      toggle.textContent = '☰';
    });
  });
})();

/* ---------- 3. APARICIÓN AL HACER SCROLL ---------- */

(() => {
  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  $$('.reveal').forEach(el => io.observe(el));
})();

/* ---------- 4. CONTADORES ANIMADOS ---------- */

(() => {
  const statsSection = $('#stats');
  if (!statsSection) return;

  function animate(el) {
    const target = Number(el.dataset.target) || 0;
    const duration = 1800;
    const start = performance.now();
    const fmt = n => n.toLocaleString('es-ES');

    function step(now) {
      const p = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = fmt(Math.floor(target * eased));
      if (p < 1) {
        requestAnimationFrame(step);
      } else {
        el.textContent = fmt(target);
      }
    }
    requestAnimationFrame(step);
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        $$('.stat-num').forEach(animate);
        observer.disconnect();
      }
    });
  }, { threshold: 0.3 });

  observer.observe(statsSection);
})();

/* ---------- 5. RENDERIZAR MIEMBROS ---------- */

(() => {
  const grid = $('#membersGrid');
  if (!grid) return;

  grid.innerHTML = MEMBERS.map(m => `
    <article class="member">
      <div class="avatar" aria-hidden="true">${m.name.charAt(0).toUpperCase()}</div>
      <div>
        <h3 class="member-name">${m.name}</h3>
        <p class="member-role">${m.role}</p>
      </div>
    </article>
  `).join('');
})();

/* ---------- 6. RENDERIZAR COMUNICADOS ---------- */

(() => {
  const list = $('#newsList');
  if (!list) return;

  list.innerHTML = NEWS.map(n => `
    <article class="news-item">
      <span class="news-date">${n.date}</span>
      <h3 class="news-title">${n.title}</h3>
      <p class="news-text">${n.text}</p>
    </article>
  `).join('');
})();

/* ---------- 7. DETALLES ---------- */

(() => {
  const year = $('#year');
  if (year) year.textContent = new Date().getFullYear();

  // Botón de contacto: personaliza aquí el enlace real
  const joinBtn = $('#joinBtn');
  if (joinBtn) {
    joinBtn.addEventListener('click', (e) => {
      e.preventDefault();
      // 👉 Cambia este texto por tu enlace real (Discord, foro, perfil del juego…)
      alert('¡Bienvenido, comandante! Busca "SCORPIUS Fractal Wall" en XNova Revolution o contacta con Nyx Prime para unirte al enjambre.');
    });
  }
})();