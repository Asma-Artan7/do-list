/* ============================================================
   TASKFLOW — MAAMULKA HAWLAHA
   JavaScript oo dhamaystiran — Soomaali
   ============================================================ */

/* ==========================================================
   1. XOGTA & KAYDINTA (State & Storage)
   ========================================================== */
const STORAGE_KEY = 'taskflow-tasks';
const THEME_KEY = 'taskflow-theme';

let hawlaha = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];

const xaalad = {
  shaandhayn: 'all',
  aragtida: 'all',
  raadin: '',
  hawlLaBeddelay: null
};

function kaydi() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(hawlaha));
}

/* ==========================================================
   2. QALABKA FUDUD (Helpers)
   ========================================================== */

function muujiOgeysiis(fariin, icon = 'fa-check-circle') {
  const toast = document.getElementById('toast');
  if (!toast) return;
  toast.querySelector('i').className = `fas ${icon}`;
  toast.querySelector('span').textContent = fariin;
  toast.classList.add('show');
  clearTimeout(toast._t);
  toast._t = setTimeout(() => toast.classList.remove('show'), 2500);
}

function qaabeeTaariikh(taariikh) {
  if (!taariikh) return null;
  const d = new Date(taariikh);
  return d.toLocaleDateString('so-SO', {
    day: 'numeric', month: 'long', year: 'numeric'
  });
}

function waaDhaaftay(taariikh) {
  if (!taariikh) return false;
  return new Date(taariikh) < new Date(new Date().toDateString());
}

function nadiifiHTML(qoraan) {
  const div = document.createElement('div');
  div.textContent = qoraan;
  return div.innerHTML;
}

const magacaMudnaanta = {
  high: 'Sare',
  medium: 'Dhexdhexaad',
  low: 'Hoose'
};

/* ==========================================================
   3. SOO BANDHIG (Render)
   ========================================================== */
function sooBandhig() {
  let natiijo = [...hawlaha];

  if (xaalad.aragtida === 'pending')   natiijo = natiijo.filter(h => !h.completed);
  if (xaalad.aragtida === 'completed') natiijo = natiijo.filter(h => h.completed);
  if (xaalad.aragtida === 'high')      natiijo = natiijo.filter(h => h.priority === 'high' && !h.completed);

  if (xaalad.shaandhayn === 'pending')   natiijo = natiijo.filter(h => !h.completed);
  if (xaalad.shaandhayn === 'completed') natiijo = natiijo.filter(h => h.completed);

  if (xaalad.raadin) {
    const q = xaalad.raadin.toLowerCase();
    natiijo = natiijo.filter(h =>
      h.title.toLowerCase().includes(q) ||
      h.category.toLowerCase().includes(q)
    );
  }

  const kalaSaree = { high: 0, medium: 1, low: 2 };
  natiijo.sort((a, b) => {
    if (a.completed !== b.completed) return a.completed ? 1 : -1;
    if (kalaSaree[a.priority] !== kalaSaree[b.priority])
      return kalaSaree[a.priority] - kalaSaree[b.priority];
    return (a.dueDate || '9999') < (b.dueDate || '9999') ? -1 : 1;
  });

  const liiska = document.getElementById('taskList');
  const madhan = document.getElementById('emptyState');

  if (natiijo.length === 0) {
    liiska.innerHTML = '';
    madhan.classList.add('show');
  } else {
    madhan.classList.remove('show');
    liiska.innerHTML = natiijo.map(hawl => sooBandhigHawl(hawl)).join('');
  }

  cusboonaysiiTiraKoobka();
}

function sooBandhigHawl(hawl) {
  const waaDhammaaday = hawl.completed;
  const dhaaftay = waaDhaaftay(hawl.dueDate) && !waaDhammaaday;

  return `
    <div class="task-item priority-${hawl.priority} ${waaDhammaaday ? 'completed' : ''}" data-id="${hawl.id}">
      <button class="task-checkbox" onclick="beddelXaalad(${hawl.id})" aria-label="Toggle">
        ${waaDhammaaday ? '<i class="fas fa-check"></i>' : ''}
      </button>
      <div class="task-content">
        <div class="task-title">${nadiifiHTML(hawl.title)}</div>
        <div class="task-meta">
          <span class="category-tag">${nadiifiHTML(hawl.category)}</span>
          <span class="priority-tag ${hawl.priority}">${magacaMudnaanta[hawl.priority]}</span>
          ${hawl.dueDate
            ? `<span><i class="fas fa-calendar"></i> ${qaabeeTaariikh(hawl.dueDate)}${dhaaftay ? ' ⚠️' : ''}</span>`
            : ''}
        </div>
      </div>
      <div class="task-actions">
        <button class="task-btn edit" onclick="furBeddelka(${hawl.id})" title="Beddel">
          <i class="fas fa-pen"></i>
        </button>
        <button class="task-btn delete" onclick="tirtirHawl(${hawl.id})" title="Tirtir">
          <i class="fas fa-trash"></i>
        </button>
      </div>
    </div>
  `;
}

function cusboonaysiiTiraKoobka() {
  const guud = hawlaha.length;
  const dhammaaday = hawlaha.filter(h => h.completed).length;
  const harsan = guud - dhammaaday;
  const sare = hawlaha.filter(h => h.priority === 'high' && !h.completed).length;

  document.getElementById('statTotal').textContent = guud;
  document.getElementById('statCompleted').textContent = dhammaaday;
  document.getElementById('statPending').textContent = harsan;
  document.getElementById('statHigh').textContent = sare;

  document.getElementById('badge-all').textContent = guud;
  document.getElementById('badge-pending').textContent = harsan;
  document.getElementById('badge-completed').textContent = dhammaaday;
  document.getElementById('badge-high').textContent = sare;
}

/* ==========================================================
   4. HAWLGALLADA (CRUD)
   ========================================================== */
function kuDarHawl() {
  const cinwaan = document.getElementById('taskTitle').value.trim();
  if (!cinwaan) {
    muujiOgeysiis('⚠️ Geli cinwaanka hawsha!', 'fa-exclamation-triangle');
    return;
  }

  hawlaha.push({
    id: Date.now(),
    title: cinwaan,
    category: document.getElementById('taskCategory').value,
    priority: document.getElementById('taskPriority').value,
    dueDate: document.getElementById('taskDueDate').value,
    completed: false,
    createdAt: new Date().toISOString()
  });

  kaydi();
  sooBandhig();
  muujiOgeysiis('✅ Hawl cusub lagu daray!');

  document.getElementById('taskTitle').value = '';
  document.getElementById('taskDueDate').value = '';
  document.getElementById('addTaskBox').classList.remove('show');
}

function beddelXaalad(id) {
  const hawl = hawlaha.find(h => h.id === id);
  if (!hawl) return;

  hawl.completed = !hawl.completed;
  kaydi();
  sooBandhig();
  muujiOgeysiis(
    hawl.completed ? '🎉 Hawl la dhammeeyay!' : '↩️ Hawl la soo celiyay',
    hawl.completed ? 'fa-check-circle' : 'fa-undo'
  );
}

function tirtirHawl(id) {
  if (!confirm('Ma hubtaa inaad tirtirto hawshan?')) return;
  hawlaha = hawlaha.filter(h => h.id !== id);
  kaydi();
  sooBandhig();
  muujiOgeysiis('🗑️ Hawl la tirtiray', 'fa-trash');
}

/* ==========================================================
   5. BEDDELKA (Edit Modal)
   ========================================================== */
function furBeddelka(id) {
  const hawl = hawlaha.find(h => h.id === id);
  if (!hawl) return;

  xaalad.hawlLaBeddelay = id;
  document.getElementById('editTitle').value = hawl.title;
  document.getElementById('editCategory').value = hawl.category;
  document.getElementById('editPriority').value = hawl.priority;
  document.getElementById('editDueDate').value = hawl.dueDate || '';
  document.getElementById('editModal').classList.add('show');
}

function kaydiBeddelka() {
  const hawl = hawlaha.find(h => h.id === xaalad.hawlLaBeddelay);
  if (!hawl) return;

  const cinwaan = document.getElementById('editTitle').value.trim();
  if (!cinwaan) {
    muujiOgeysiis('⚠️ Cinwaanku ma madhnaan karo!', 'fa-exclamation-triangle');
    return;
  }

  hawl.title    = cinwaan;
  hawl.category = document.getElementById('editCategory').value;
  hawl.priority = document.getElementById('editPriority').value;
  hawl.dueDate  = document.getElementById('editDueDate').value;

  kaydi();
  sooBandhig();
  xirModalBeddelka();
  muujiOgeysiis('✏️ Hawl la cusboonaysiiyay', 'fa-pen');
}

function xirModalBeddelka() {
  document.getElementById('editModal').classList.remove('show');
  xaalad.hawlLaBeddelay = null;
}

/* ==========================================================
   6. DHACDOOYINKA (Event Listeners)
   ========================================================== */
function dhigDhacdooyinka() {
  document.getElementById('addTaskBtn').addEventListener('click', kuDarHawl);

  document.getElementById('taskTitle').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') kuDarHawl();
  });

  document.getElementById('newTaskBtn').addEventListener('click', () => {
    const box = document.getElementById('addTaskBox');
    box.classList.toggle('show');
    if (box.classList.contains('show')) {
      document.getElementById('taskTitle').focus();
    }
  });

  document.getElementById('searchInput').addEventListener('input', (e) => {
    xaalad.raadin = e.target.value;
    sooBandhig();
  });

  document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      xaalad.shaandhayn = btn.dataset.filter;
      sooBandhig();
    });
  });

  document.querySelectorAll('.nav-item').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.nav-item').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      xaalad.aragtida = btn.dataset.view;

      const cinwaannada = {
        all:       ['Shaqada Guud', 'Maamul hawlahaaga maalinlaha ah'],
        pending:   ['Hawlaha Harsan', 'Hawlaha aan weli la dhammeeyn'],
        completed: ['Hawlaha La Dhammeeyay', 'Hawlaha la dhammeeyay'],
        high:      ['Mudnaanta Sare', 'Hawlaha degdegga ah']
      };

      document.getElementById('viewTitle').textContent = cinwaannada[xaalad.aragtida][0];
      document.getElementById('viewSubtitle').textContent = cinwaannada[xaalad.aragtida][1];

      document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
      document.querySelector('.filter-btn[data-filter="all"]').classList.add('active');
      xaalad.shaandhayn = 'all';

      sooBandhig();
      xirSidebar();
    });
  });

  document.getElementById('saveEdit').addEventListener('click', kaydiBeddelka);
  document.getElementById('cancelEdit').addEventListener('click', xirModalBeddelka);
  document.getElementById('editModal').addEventListener('click', (e) => {
    if (e.target.id === 'editModal') xirModalBeddelka();
  });

  document.getElementById('hamburger').addEventListener('click', () => {
    document.getElementById('sidebar').classList.add('open');
    document.getElementById('sidebarOverlay').classList.add('show');
  });

  document.getElementById('sidebarOverlay').addEventListener('click', xirSidebar);
}

/* ==========================================================
   7. SIDEBAR MOBILE
   ========================================================== */
function xirSidebar() {
  document.getElementById('sidebar').classList.remove('open');
  document.getElementById('sidebarOverlay').classList.remove('show');
}

/* ==========================================================
   8. HABKA MUGDIGA (Dark Mode)
   ========================================================== */
function codsoMuuqaalka(muuqaal) {
  const mugdi = muuqaal === 'dark';
  document.body.classList.toggle('dark', mugdi);
  document.getElementById('themeToggle').querySelector('i').className =
    mugdi ? 'fas fa-sun' : 'fas fa-moon';
  localStorage.setItem(THEME_KEY, muuqaal);
}

function bilowMuuqaalka() {
  const kaydsan = localStorage.getItem(THEME_KEY) || 'light';
  codsoMuuqaalka(kaydsan);

  document.getElementById('themeToggle').addEventListener('click', () => {
    const cusub = document.body.classList.contains('dark') ? 'light' : 'dark';
    codsoMuuqaalka(cusub);
    muujiOgeysiis(
      cusub === 'dark' ? '🌙 Habka Mugdiga' : '☀️ Habka Iftiinka',
      cusub === 'dark' ? 'fa-moon' : 'fa-sun'
    );
  });
}

/* ==========================================================
   9. BILOWGA (Init)
   ========================================================== */
function bilow() {
  bilowMuuqaalka();
  dhigDhacdooyinka();
  sooBandhig();
}

document.addEventListener('DOMContentLoaded', bilow);

/* ==========================================================
   10. FURITAANNADA CAALAMKA (Global — loo isticmaalo HTML)
   ========================================================== */
window.beddelXaalad = beddelXaalad;
window.furBeddelka = furBeddelka;
window.tirtirHawl = tirtirHawl;