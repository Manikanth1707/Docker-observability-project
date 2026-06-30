/* Porsche 911 — Full-Stack Experience */

const state = {
  parts: [],
  specs: [],
  builds: [],
  activePart: null,
  selectedColor: 'GT Silver Metallic'
};

// ─── Tab Navigation ───
const tabs = document.querySelectorAll('.nav-tab');
const panels = document.querySelectorAll('.tab-panel');
const transition = document.getElementById('tabTransition');

tabs.forEach(tab => {
  tab.addEventListener('click', () => switchTab(tab.dataset.tab));
});

document.querySelectorAll('[data-goto]').forEach(btn => {
  btn.addEventListener('click', () => switchTab(btn.dataset.goto));
});

function switchTab(tabId) {
  if (document.querySelector(`.nav-tab[data-tab="${tabId}"]`)?.classList.contains('active')) return;

  transition.classList.add('active');
  setTimeout(() => transition.classList.remove('active'), 600);

  tabs.forEach(t => t.classList.toggle('active', t.dataset.tab === tabId));
  panels.forEach(p => p.classList.toggle('active', p.id === `panel-${tabId}`));

  window.scrollTo({ top: 0, behavior: 'smooth' });
  observeReveals();

  if (tabId === 'anatomy' && state.parts.length === 0) loadParts();
  if (tabId === 'garage') loadBuilds();
}

// ─── Scroll Reveal ───
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      if (entry.target.querySelector('[data-count]')) animateCounters(entry.target);
    }
  });
}, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });

function observeReveals() {
  document.querySelectorAll('.reveal, .reveal-left, .reveal-right').forEach(el => {
    revealObserver.observe(el);
  });
}

observeReveals();

// ─── Parallax Hero ───
const heroBg = document.getElementById('heroBg');
const hero = document.getElementById('hero');

window.addEventListener('scroll', () => {
  if (!hero) return;
  const rect = hero.getBoundingClientRect();
  if (rect.bottom > 0) {
    const offset = window.scrollY * 0.4;
    heroBg.style.transform = `translateY(${offset}px) scale(1.1)`;
  }

  document.querySelectorAll('.parallax-layer').forEach(layer => {
    const speed = parseFloat(layer.dataset.speed) || 0.3;
    const y = window.scrollY * speed;
    layer.style.transform = `translateY(${y}px)`;
  });
});

// ─── Nav hide on scroll down ───
let lastScroll = 0;
const nav = document.getElementById('mainNav');

window.addEventListener('scroll', () => {
  const current = window.scrollY;
  if (current > lastScroll && current > 200) nav.classList.add('hidden');
  else nav.classList.remove('hidden');
  lastScroll = current;
});

// ─── Cursor glow ───
const cursorGlow = document.getElementById('cursorGlow');
document.addEventListener('mousemove', (e) => {
  cursorGlow.style.left = e.clientX + 'px';
  cursorGlow.style.top = e.clientY + 'px';
});

// ─── Counter animation ───
function animateCounters(container) {
  container.querySelectorAll('[data-count]').forEach(el => {
    if (el.dataset.animated) return;
    el.dataset.animated = 'true';
    const target = parseInt(el.dataset.count);
    const duration = 2000;
    const start = performance.now();

    function tick(now) {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.floor(eased * target);
      if (progress < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  });
}

// ─── API: Parts ───
async function loadParts() {
  try {
    const res = await fetch('/api/parts');
    const json = await res.json();
    state.parts = json.data;
    renderHotspots();
    renderPartsGrid();
  } catch (err) {
    console.error('Failed to load parts:', err);
  }
}

function renderHotspots() {
  const container = document.getElementById('hotspots');
  container.innerHTML = '';
  state.parts.forEach((part, i) => {
    const dot = document.createElement('div');
    dot.className = 'hotspot';
    dot.style.left = part.hotspot.x + '%';
    dot.style.top = part.hotspot.y + '%';
    dot.title = part.name;
    dot.addEventListener('click', () => selectPart(part, i));
    container.appendChild(dot);
  });
}

function renderPartsGrid() {
  const grid = document.getElementById('partsGrid');
  grid.innerHTML = state.parts.map((part, i) => `
    <div class="part-card" data-index="${i}">
      <div class="card-category">${part.category}</div>
      <h4>${part.name}</h4>
      <p>${part.description.substring(0, 80)}...</p>
    </div>
  `).join('');

  grid.querySelectorAll('.part-card').forEach(card => {
    card.addEventListener('click', () => {
      selectPart(state.parts[card.dataset.index], parseInt(card.dataset.index));
    });
  });
}

function selectPart(part, index) {
  state.activePart = part;
  document.querySelectorAll('.hotspot').forEach((h, i) => h.classList.toggle('active', i === index));
  document.querySelectorAll('.part-card').forEach((c, i) => c.classList.toggle('active', i === index));

  document.getElementById('partDetailContent').innerHTML = `
    <div class="part-active">
      <div class="part-category">${part.category}</div>
      <h3>${part.name}</h3>
      <p>${part.description}</p>
      <div class="part-meta">
        <div class="part-meta-item"><span>Material</span><strong>${part.material}</strong></div>
        <div class="part-meta-item"><span>Weight</span><strong>${part.weight}</strong></div>
      </div>
    </div>
  `;
}

// ─── API: Specs ───
async function loadSpecs() {
  try {
    const res = await fetch('/api/specs');
    const json = await res.json();
    state.specs = json.data;
    renderSpecs();
  } catch (err) {
    console.error('Failed to load specs:', err);
  }
}

function renderSpecs() {
  const grid = document.getElementById('specsGrid');
  grid.innerHTML = state.specs.map(spec => `
    <div class="spec-card reveal">
      <div class="spec-value">${spec.value}<span class="spec-unit">${spec.unit}</span></div>
      <span class="spec-label">${spec.label}</span>
    </div>
  `).join('');
  observeReveals();
}

// ─── API: Builds (Garage) ───
async function loadBuilds() {
  try {
    const res = await fetch('/api/builds');
    const json = await res.json();
    state.builds = json.data;
    renderBuilds();
  } catch (err) {
    console.error('Failed to load builds:', err);
  }
}

function renderBuilds() {
  const container = document.getElementById('buildsContainer');
  document.getElementById('buildCount').textContent = state.builds.length;

  if (state.builds.length === 0) {
    container.innerHTML = '<p class="empty-builds">No builds yet — configure yours above.</p>';
    return;
  }

  container.innerHTML = state.builds.map(build => `
    <div class="build-card">
      <h4>${build.name}'s 911</h4>
      <div class="build-meta">${build.package} · ${build.color}</div>
      ${build.notes ? `<div class="build-notes">${build.notes}</div>` : ''}
      <div class="build-time">${new Date(build.createdAt).toLocaleString()}</div>
    </div>
  `).join('');
}

// Color picker
document.querySelectorAll('.color-swatch').forEach(swatch => {
  swatch.addEventListener('click', () => {
    document.querySelectorAll('.color-swatch').forEach(s => s.classList.remove('active'));
    swatch.classList.add('active');
    document.getElementById('colorInput').value = swatch.dataset.color;
    state.selectedColor = swatch.dataset.color;
  });
});

// Build form submit
document.getElementById('buildForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const form = new FormData(e.target);
  const payload = {
    name: form.get('name'),
    color: form.get('color'),
    package: form.get('package'),
    notes: form.get('notes')
  };

  try {
    const res = await fetch('/api/builds', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const json = await res.json();
    if (json.success) {
      showToast('🏁 Build saved to your garage!');
      e.target.reset();
      document.getElementById('colorInput').value = 'GT Silver Metallic';
      document.querySelectorAll('.color-swatch').forEach(s => s.classList.remove('active'));
      document.querySelector('.color-swatch[data-color="GT Silver Metallic"]').classList.add('active');
      loadBuilds();
    }
  } catch (err) {
    showToast('Failed to save build');
  }
});

// ─── Toast ───
function showToast(msg) {
  const toast = document.getElementById('toast');
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 3000);
}

// ─── Health check ───
async function checkHealth() {
  try {
    const res = await fetch('/health');
    const json = await res.json();
    const el = document.getElementById('systemStatus');
    if (json.status === 'healthy') {
      el.textContent = 'System Online';
      document.querySelector('.status-dot').style.background = '#22c55e';
    } else {
      el.textContent = 'DB Connecting...';
      document.querySelector('.status-dot').style.background = '#eab308';
    }
  } catch {
    document.getElementById('systemStatus').textContent = 'Offline';
    document.querySelector('.status-dot').style.background = '#ef4444';
  }
}

// ─── Gallery horizontal scroll on wheel ───
const galleryTrack = document.getElementById('galleryTrack');
if (galleryTrack) {
  galleryTrack.addEventListener('wheel', (e) => {
    if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
      e.preventDefault();
      galleryTrack.scrollLeft += e.deltaY;
    }
  }, { passive: false });
}

// ─── Init ───
checkHealth();
loadSpecs();
setInterval(checkHealth, 30000);