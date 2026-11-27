/* =========================================================
   Student Skill Gap Analyzer - Script
   Sections: 1. Storage  2. Helpers  3. Calculations
             4. Rendering  5. Event handling  6. Start-up
   ========================================================= */

/* =========================================================
   1. STORAGE
   ========================================================= */

const STORAGE_KEY = 'skillGapAnalyzerData';
let state = null;          // all app data lives here
let editingRoleId = null;  // role currently open in the role editor

// Default skills, categories and roles loaded on first run
function getDefaultData() {
  const categories = [
    { id: 'c_prog', name: 'Programming' },
    { id: 'c_core', name: 'Core CS' },
    { id: 'c_data', name: 'Data' },
    { id: 'c_design', name: 'Design' },
    { id: 'c_soft', name: 'Soft Skills' }
  ];

  const skills = [
    { id: 's_html', name: 'HTML & CSS', categoryId: 'c_prog', tip: 'Build 3 responsive pages from scratch and practise Flexbox and Grid.' },
    { id: 's_js', name: 'JavaScript', categoryId: 'c_prog', tip: 'Study DOM, events and fetch; build a to-do app and a quiz app.' },
    { id: 's_python', name: 'Python', categoryId: 'c_prog', tip: 'Solve small problems daily; learn lists, dictionaries, functions and file handling.' },
    { id: 's_java', name: 'Java / OOP', categoryId: 'c_prog', tip: 'Revise classes, inheritance and interfaces; make a small console project.' },
    { id: 's_git', name: 'Git & GitHub', categoryId: 'c_prog', tip: 'Put all your projects on GitHub; learn commits, branches and pull requests.' },
    { id: 's_dsa', name: 'Data Structures & Algorithms', categoryId: 'c_core', tip: 'Practise arrays, linked lists, trees, sorting and searching problems regularly.' },
    { id: 's_dbms', name: 'DBMS', categoryId: 'c_core', tip: 'Learn normalization, joins and transactions; design a small database.' },
    { id: 's_os', name: 'Operating Systems', categoryId: 'c_core', tip: 'Revise processes, scheduling, memory management and deadlocks using previous papers.' },
    { id: 's_maths', name: 'Engineering Mathematics', categoryId: 'c_core', tip: 'Practise linear algebra, probability and calculus problems every week.' },
    { id: 's_sql', name: 'SQL', categoryId: 'c_data', tip: 'Write queries with JOIN, GROUP BY and subqueries on a sample dataset.' },
    { id: 's_excel', name: 'Excel / Spreadsheets', categoryId: 'c_data', tip: 'Learn formulas, pivot tables and charts; analyse a real dataset.' },
    { id: 's_stats', name: 'Statistics', categoryId: 'c_data', tip: 'Study mean, variance, distributions and hypothesis testing with examples.' },
    { id: 's_viz', name: 'Data Visualization', categoryId: 'c_data', tip: 'Make charts from real data and build one small dashboard project.' },
    { id: 's_ui', name: 'UI Design', categoryId: 'c_design', tip: 'Learn layout, typography and colour; redesign one screen of an existing app.' },
    { id: 's_proto', name: 'Wireframing & Prototyping', categoryId: 'c_design', tip: 'Make wireframes and a clickable prototype for a simple app idea.' },
    { id: 's_research', name: 'User Research', categoryId: 'c_design', tip: 'Interview 5 users about a problem and write a short findings summary.' },
    { id: 's_comm', name: 'Communication', categoryId: 'c_soft', tip: 'Present a topic to classmates; practise writing clear emails and reports.' },
    { id: 's_team', name: 'Teamwork', categoryId: 'c_soft', tip: 'Join a group project or club and take ownership of a task.' },
    { id: 's_problem', name: 'Problem Solving', categoryId: 'c_soft', tip: 'Solve puzzles and case problems; explain your reasoning step by step.' }
  ];

  const roles = [
    { id: 'r_web', name: 'Web Developer', req: { s_html: 4, s_js: 4, s_git: 3, s_dsa: 2, s_ui: 2, s_comm: 3, s_problem: 3 } },
    { id: 'r_data', name: 'Data Analyst', req: { s_sql: 4, s_excel: 4, s_stats: 4, s_viz: 4, s_python: 3, s_comm: 3, s_problem: 3 } },
    { id: 'r_swe', name: 'Software Engineer', req: { s_dsa: 4, s_java: 4, s_dbms: 3, s_os: 3, s_git: 3, s_problem: 4, s_team: 3 } },
    { id: 'r_mtech', name: 'Higher Studies – M.Tech', req: { s_maths: 4, s_dsa: 4, s_os: 3, s_dbms: 3, s_problem: 4, s_comm: 2 } },
    { id: 'r_uiux', name: 'UI/UX Designer', req: { s_ui: 4, s_proto: 4, s_research: 4, s_html: 2, s_comm: 4, s_team: 3 } }
  ];

  return {
    profile: { name: '', course: '', year: '', skills: {} },
    categories: categories,
    skills: skills,
    roles: roles,
    selectedRoleId: 'r_web',
    history: []
  };
}

function loadData() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    state = raw ? JSON.parse(raw) : getDefaultData();
  } catch (err) {
    state = getDefaultData();
  }
  saveData();
}

function saveData() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (err) {
    showMessage('Could not save data in this browser.', 'error');
  }
}

/* =========================================================
   2. HELPERS
   ========================================================= */

const $ = (id) => document.getElementById(id);

function makeId(prefix) {
  return prefix + '_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
}

// Escape text before putting it into HTML
function esc(text) {
  return String(text)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

function getSkill(id)    { return state.skills.find(s => s.id === id); }
function getCategory(id) { return state.categories.find(c => c.id === id); }
function getRole(id)     { return state.roles.find(r => r.id === id); }
function currentRole()   { return getRole(state.selectedRoleId); }
function levelOf(skillId) { return state.profile.skills[skillId] || 0; }

function formatDate(iso) {
  const d = new Date(iso);
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) +
         ' ' + d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
}

function nameExists(list, name, ignoreId) {
  const n = name.trim().toLowerCase();
  return list.some(item => item.name.toLowerCase() === n && item.id !== ignoreId);
}

let messageTimer = null;
function showMessage(text, type) {
  const box = $('message');
  box.textContent = text;
  box.className = 'message ' + (type || 'ok');
  clearTimeout(messageTimer);
  messageTimer = setTimeout(() => box.classList.add('hidden'), 3500);
}

// <option> tags for all skills grouped by category
function skillOptionsHTML() {
  return state.categories.map(cat => {
    const skills = state.skills.filter(s => s.categoryId === cat.id);
    if (!skills.length) return '';
    return `<optgroup label="${esc(cat.name)}">` +
      skills.map(s => `<option value="${s.id}">${esc(s.name)}</option>`).join('') +
      '</optgroup>';
  }).join('');
}

function levelOptionsHTML(selected) {
  let html = '';
  for (let i = 0; i <= 5; i++) {
    html += `<option value="${i}" ${i === selected ? 'selected' : ''}>${i}</option>`;
  }
  return html;
}

/* =========================================================
   3. CALCULATIONS
   ========================================================= */

function statusOf(gap) {
  if (gap === 0) return 'Met';
  if (gap <= 2) return 'Minor gap';
  return 'Major gap';
}

function statusClass(status) {
  return status === 'Met' ? 'met' : status === 'Minor gap' ? 'minor' : 'major';
}

// Compare profile levels (or given levels) with the role requirements
function calculateGaps(role, levels) {
  const getLevel = (id) => levels ? (levels[id] || 0) : levelOf(id);

  const rows = Object.keys(role.req)
    .filter(id => getSkill(id) && role.req[id] > 0)
    .map(id => {
      const required = role.req[id];
      const current = getLevel(id);
      const gap = Math.max(0, required - current);
      return { skillId: id, name: getSkill(id).name, current, required, gap, status: statusOf(gap) };
    });

  const sumRequired = rows.reduce((t, r) => t + r.required, 0);
  const sumMet = rows.reduce((t, r) => t + Math.min(r.current, r.required), 0);
  const readiness = sumRequired ? Math.round((sumMet / sumRequired) * 100) : 0;

  return { rows, readiness };
}

// Suggested actions for every skill that has a gap, biggest gap first
function buildRecommendations(role) {
  return calculateGaps(role).rows
    .filter(r => r.gap > 0)
    .sort((a, b) => b.gap - a.gap || a.name.localeCompare(b.name))
    .map(r => {
      const skill = getSkill(r.skillId);
      let course;
      if (r.gap >= 3) course = 'Start with a beginner-level course on the basics, then follow one guided project.';
      else if (r.gap === 2) course = 'Take an intermediate course or tutorial series and finish its practice exercises.';
      else course = 'Polish this skill with a small independent project or a mock test.';
      return {
        ...r,
        actions: [
          `Goal: move from level ${r.current} to level ${r.required}.`,
          skill.tip || `Study the fundamentals of ${skill.name} and apply them in a small project.`,
          course
        ]
      };
    });
}

/* =========================================================
   4. RENDERING
   ========================================================= */

function renderAll() {
  renderRoleSelect();
  renderDashboard();
  renderProfile();
  renderAssessment();
  renderGaps();
  renderRecommendations();
  renderProgress();
  renderReport();
  renderTaxonomy();
}

function noRoleHTML() {
  return '<div class="card"><p class="empty">No target role selected. Add or choose one in Self-Assessment or Skill Taxonomy.</p></div>';
}

function renderRoleSelect() {
  const sel = $('roleSelect');
  sel.innerHTML = state.roles.length
    ? state.roles.map(r => `<option value="${r.id}">${esc(r.name)}</option>`).join('')
    : '<option value="">No roles available</option>';
  if (currentRole()) sel.value = state.selectedRoleId;
}

/* ---------- Dashboard ---------- */
function renderDashboard() {
  const p = state.profile;
  const role = currentRole();
  const result = role ? calculateGaps(role) : { rows: [], readiness: 0 };
  const met = result.rows.filter(r => r.gap === 0).length;
  const major = result.rows.filter(r => r.status === 'Major gap').length;
  const last = state.history[state.history.length - 1];

  const topGaps = role ? buildRecommendations(role).slice(0, 3) : [];

  $('dashboardContent').innerHTML = `
    <div class="stat-grid">
      <div class="card"><div class="stat-label">Student</div>
        <div class="stat-value">${p.name ? esc(p.name) : '—'}</div>
        <div>${p.name ? esc(p.course) + ', ' + esc(p.year) : '<span class="empty">Create your profile first</span>'}</div></div>
      <div class="card"><div class="stat-label">Target role</div>
        <div class="stat-value" style="font-size:20px">${role ? esc(role.name) : '—'}</div></div>
      <div class="card"><div class="stat-label">Readiness</div>
        <div class="stat-value">${result.readiness}%</div>
        <div class="bar"><div class="bar-fill" style="width:${result.readiness}%"></div></div></div>
      <div class="card"><div class="stat-label">Skills met</div>
        <div class="stat-value">${met} / ${result.rows.length}</div>
        <div>${major} major gap(s)</div></div>
      <div class="card"><div class="stat-label">Assessments saved</div>
        <div class="stat-value">${state.history.length}</div>
        <div>${last ? 'Last: ' + formatDate(last.date) : '<span class="empty">None yet</span>'}</div></div>
    </div>
    <div class="card">
      <h3>Top gaps to work on</h3>
      ${topGaps.length
        ? '<ol>' + topGaps.map(g => `<li><strong>${esc(g.name)}</strong> — gap of ${g.gap} <span class="badge ${statusClass(g.status)}">${g.status}</span></li>`).join('') + '</ol>'
        : '<p class="empty">No gaps found, or no assessment done yet.</p>'}
    </div>`;
}

/* ---------- My Profile ---------- */
function renderProfile() {
  const p = state.profile;
  $('pName').value = p.name;
  $('pCourse').value = p.course;
  $('pYear').value = p.year;
  $('addSkillSelect').innerHTML = skillOptionsHTML();

  const ids = Object.keys(p.skills).filter(id => getSkill(id))
    .sort((a, b) => getSkill(a).name.localeCompare(getSkill(b).name));

  if (!ids.length) {
    $('profileSkills').innerHTML = '<p class="empty">No skills added yet.</p>';
    return;
  }

  $('profileSkills').innerHTML = `<div class="table-wrap"><table>
    <tr><th>Skill</th><th>Category</th><th>Level (0–5)</th><th></th></tr>
    ${ids.map(id => {
      const s = getSkill(id);
      const cat = getCategory(s.categoryId);
      return `<tr>
        <td>${esc(s.name)}</td>
        <td>${cat ? esc(cat.name) : '—'}</td>
        <td><select class="level-edit" data-skill="${id}">${levelOptionsHTML(p.skills[id])}</select></td>
        <td><button class="btn small danger" data-action="remove-skill" data-id="${id}">Delete</button></td>
      </tr>`;
    }).join('')}
  </table></div>`;
}

/* ---------- Self-Assessment ---------- */
function renderAssessment() {
  const role = currentRole();
  const box = $('assessmentForm');
  if (!role) { box.innerHTML = '<p class="empty">Please add a target role first.</p>'; return; }

  const ids = Object.keys(role.req).filter(id => getSkill(id) && role.req[id] > 0);
  if (!ids.length) { box.innerHTML = '<p class="empty">This role has no required skills. Edit it in Skill Taxonomy.</p>'; return; }

  box.innerHTML = ids.map(id => `
    <div class="assess-row">
      <div><strong>${esc(getSkill(id).name)}</strong><span class="req">Required level: ${role.req[id]}</span></div>
      <input type="range" min="0" max="5" step="1" value="${levelOf(id)}" class="assess-slider" data-skill="${id}">
      <div class="level-out" id="out_${id}">${levelOf(id)}</div>
    </div>`).join('');
}

/* ---------- Gap Analysis ---------- */
function gapTableHTML(rows) {
  return `<div class="table-wrap"><table>
    <tr><th>Skill</th><th>Current</th><th>Required</th><th>Gap</th><th>Status</th></tr>
    ${rows.map(r => `<tr>
      <td>${esc(r.name)}</td><td>${r.current}</td><td>${r.required}</td><td>${r.gap}</td>
      <td><span class="badge ${statusClass(r.status)}">${r.status}</span></td>
    </tr>`).join('')}
  </table></div>`;
}

function renderGaps() {
  const role = currentRole();
  if (!role) { $('gapContent').innerHTML = noRoleHTML(); return; }
  const { rows, readiness } = calculateGaps(role);

  $('gapContent').innerHTML = `
    <div class="card">
      <h3>${esc(role.name)}</h3>
      <div>Overall readiness: <strong>${readiness}%</strong></div>
      <div class="bar"><div class="bar-fill" style="width:${readiness}%"></div></div>
      <p class="hint">Readiness = sum of min(current, required) ÷ sum of required × 100</p>
    </div>
    <div class="card">
      ${rows.length ? gapTableHTML(rows) : '<p class="empty">This role has no required skills.</p>'}
      <p class="hint">
        <span class="badge met">Met</span> no gap &nbsp;
        <span class="badge minor">Minor gap</span> gap of 1–2 &nbsp;
        <span class="badge major">Major gap</span> gap of 3 or more
      </p>
    </div>`;
}

/* ---------- Recommendations ---------- */
function renderRecommendations() {
  const role = currentRole();
  if (!role) { $('recContent').innerHTML = noRoleHTML(); return; }
  const recs = buildRecommendations(role);

  if (!recs.length) {
    $('recContent').innerHTML = `<div class="card"><p>You meet every requirement for <strong>${esc(role.name)}</strong>. Keep practising!</p></div>`;
    return;
  }

  $('recContent').innerHTML =
    `<p class="hint">For <strong>${esc(role.name)}</strong>, sorted by biggest gap first.</p>` +
    recs.map(r => `
      <div class="card rec ${statusClass(r.status)}">
        <h3>${esc(r.name)} <span class="badge ${statusClass(r.status)}">Gap ${r.gap}</span></h3>
        <ul>${r.actions.map(a => `<li>${esc(a)}</li>`).join('')}</ul>
      </div>`).join('');
}

/* ---------- Progress ---------- */
function renderProgress() {
  const role = currentRole();
  const select = $('chartSelect');
  const previous = select.value;

  let options = '<option value="readiness">Readiness %</option>';
  if (role) {
    Object.keys(role.req).filter(id => getSkill(id) && role.req[id] > 0).forEach(id => {
      options += `<option value="${id}">${esc(getSkill(id).name)} level</option>`;
    });
  }
  select.innerHTML = options;
  if ([...select.options].some(o => o.value === previous)) select.value = previous;

  // History table
  if (!state.history.length) {
    $('historyTable').innerHTML = '<p class="empty">No assessments saved yet.</p>';
  } else {
    $('historyTable').innerHTML = `<div class="table-wrap"><table>
      <tr><th>Date</th><th>Role</th><th>Readiness</th><th></th></tr>
      ${state.history.slice().reverse().map(h => `<tr>
        <td>${formatDate(h.date)}</td><td>${esc(h.roleName)}</td><td>${h.readiness}%</td>
        <td><button class="btn small danger" data-action="delete-history" data-id="${h.id}">Delete</button></td>
      </tr>`).join('')}
    </table></div>`;
  }

  drawProgressChart();
}

function drawProgressChart() {
  const role = currentRole();
  const choice = $('chartSelect').value;
  const entries = role ? state.history.filter(h => h.roleId === role.id) : [];

  let points, maxY;
  if (choice === 'readiness') {
    points = entries.map(h => ({ date: h.date, value: h.readiness }));
    maxY = 100;
  } else {
    points = entries.map(h => ({ date: h.date, value: h.levels[choice] || 0 }));
    maxY = 5;
  }

  $('chartNote').textContent = role
    ? `Showing ${entries.length} assessment(s) for ${role.name}.`
    : 'Select a target role to see progress.';

  drawLineChart($('chart'), points, maxY);
}

// Simple line chart on <canvas>
function drawLineChart(canvas, points, maxY) {
  const width = canvas.clientWidth;
  if (!width) return; // section hidden, draw later
  canvas.width = width;
  canvas.height = 280;

  const ctx = canvas.getContext('2d');
  const css = getComputedStyle(document.documentElement);
  const ink = css.getPropertyValue('--ink').trim();
  const accent = css.getPropertyValue('--accent').trim();
  const muted = css.getPropertyValue('--muted').trim();

  const pad = { left: 44, right: 20, top: 20, bottom: 40 };
  const plotW = width - pad.left - pad.right;
  const plotH = canvas.height - pad.top - pad.bottom;

  ctx.clearRect(0, 0, width, canvas.height);
  ctx.font = '12px Segoe UI, Tahoma, sans-serif';

  // Grid and Y labels
  for (let i = 0; i <= 5; i++) {
    const value = (maxY / 5) * i;
    const y = pad.top + plotH - (value / maxY) * plotH;
    ctx.strokeStyle = '#ddd5c4';
    ctx.beginPath(); ctx.moveTo(pad.left, y); ctx.lineTo(width - pad.right, y); ctx.stroke();
    ctx.fillStyle = muted;
    ctx.textAlign = 'right';
    ctx.fillText(Math.round(value), pad.left - 8, y + 4);
  }

  // Axes
  ctx.strokeStyle = ink;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(pad.left, pad.top);
  ctx.lineTo(pad.left, pad.top + plotH);
  ctx.lineTo(width - pad.right, pad.top + plotH);
  ctx.stroke();

  if (!points.length) {
    ctx.fillStyle = muted;
    ctx.textAlign = 'center';
    ctx.fillText('No assessments yet for this role', pad.left + plotW / 2, pad.top + plotH / 2);
    return;
  }

  const xOf = (i) => points.length === 1 ? pad.left + plotW / 2 : pad.left + (plotW / (points.length - 1)) * i;
  const yOf = (v) => pad.top + plotH - (v / maxY) * plotH;

  // Line
  ctx.strokeStyle = accent;
  ctx.lineWidth = 3;
  ctx.beginPath();
  points.forEach((p, i) => (i === 0 ? ctx.moveTo(xOf(i), yOf(p.value)) : ctx.lineTo(xOf(i), yOf(p.value))));
  ctx.stroke();

  // Dots, values and date labels
  const labelEvery = Math.ceil(points.length / Math.max(1, Math.floor(plotW / 70)));
  points.forEach((p, i) => {
    const x = xOf(i), y = yOf(p.value);
    ctx.fillStyle = ink;
    ctx.beginPath(); ctx.arc(x, y, 5, 0, Math.PI * 2); ctx.fill();
    ctx.textAlign = 'center';
    ctx.fillText(p.value, x, y - 10);
    if (i % labelEvery === 0) {
      const d = new Date(p.date);
      ctx.fillStyle = muted;
      ctx.fillText(d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }), x, pad.top + plotH + 18);
    }
  });
}

/* ---------- Report ---------- */
function renderReport() {
  const role = currentRole();
  const p = state.profile;
  if (!role) { $('reportContent').innerHTML = '<p class="empty">Select a target role to generate a report.</p>'; return; }

  const { rows, readiness } = calculateGaps(role);
  const recs = buildRecommendations(role);

  $('reportContent').innerHTML = `
    <div class="report-head">
      <h2>Skill Gap Report</h2>
      <div class="hint">Generated on ${formatDate(new Date().toISOString())}</div>
    </div>
    <dl>
      <dt>Student name</dt><dd>${p.name ? esc(p.name) : '—'}</dd>
      <dt>Course / Branch</dt><dd>${p.course ? esc(p.course) : '—'}</dd>
      <dt>Year</dt><dd>${p.year ? esc(p.year) : '—'}</dd>
      <dt>Target role</dt><dd>${esc(role.name)}</dd>
      <dt>Readiness</dt><dd><strong>${readiness}%</strong></dd>
    </dl>
    <h3>Skill-by-skill comparison</h3>
    ${rows.length ? gapTableHTML(rows) : '<p class="empty">No required skills.</p>'}
    <h3>Recommendations</h3>
    ${recs.length
      ? '<ol>' + recs.map(r => `<li><strong>${esc(r.name)}</strong> (gap ${r.gap}): ${r.actions.map(esc).join(' ')}</li>`).join('') + '</ol>'
      : '<p>All requirements met.</p>'}`;
}

/* ---------- Skill Taxonomy ---------- */
function renderTaxonomy() {
  // Category dropdown in "add skill" form
  $('newSkillCategory').innerHTML = state.categories.length
    ? state.categories.map(c => `<option value="${c.id}">${esc(c.name)}</option>`).join('')
    : '<option value="">Add a category first</option>';

  // Categories
  $('categoryList').innerHTML = state.categories.length
    ? state.categories.map(c => {
        const count = state.skills.filter(s => s.categoryId === c.id).length;
        return `<div class="list-row">
          <div>${esc(c.name)} <small>${count} skill(s)</small></div>
          <div class="actions">
            <button class="btn small" data-action="rename-category" data-id="${c.id}">Rename</button>
            <button class="btn small danger" data-action="delete-category" data-id="${c.id}">Delete</button>
          </div></div>`;
      }).join('')
    : '<p class="empty">No categories.</p>';

  // Skills grouped by category
  $('skillList').innerHTML = state.categories.map(c => {
    const skills = state.skills.filter(s => s.categoryId === c.id);
    if (!skills.length) return '';
    return `<h4 class="group-title">${esc(c.name)}</h4>` + skills.map(s => `
      <div class="list-row">
        <div>${esc(s.name)} <small>${esc(s.tip || 'No tip added')}</small></div>
        <div class="actions">
          <button class="btn small" data-action="edit-skill" data-id="${s.id}">Edit</button>
          <button class="btn small danger" data-action="delete-skill" data-id="${s.id}">Delete</button>
        </div></div>`).join('');
  }).join('') || '<p class="empty">No skills.</p>';

  // Roles
  $('roleList').innerHTML = state.roles.length
    ? state.roles.map(r => {
        const count = Object.values(r.req).filter(v => v > 0).length;
        return `<div class="list-row">
          <div>${esc(r.name)} <small>${count} required skill(s)</small></div>
          <div class="actions">
            <button class="btn small" data-action="edit-role" data-id="${r.id}">Edit Levels</button>
            <button class="btn small" data-action="rename-role" data-id="${r.id}">Rename</button>
            <button class="btn small danger" data-action="delete-role" data-id="${r.id}">Delete</button>
          </div></div>`;
      }).join('')
    : '<p class="empty">No roles.</p>';

  renderRoleEditor();
}

function renderRoleEditor() {
  const role = getRole(editingRoleId);
  if (!role) { $('roleEditor').innerHTML = ''; editingRoleId = null; return; }

  const groups = state.categories.map(c => {
    const skills = state.skills.filter(s => s.categoryId === c.id);
    if (!skills.length) return '';
    return `<h4 class="group-title">${esc(c.name)}</h4><div class="req-grid">` +
      skills.map(s => `<label>${esc(s.name)}
        <select class="req-select" data-skill="${s.id}">${levelOptionsHTML(role.req[s.id] || 0)}</select></label>`).join('') +
      '</div>';
  }).join('');

  $('roleEditor').innerHTML = `
    <div class="card editor">
      <h3>Required levels: ${esc(role.name)}</h3>
      <p class="hint">Set 0 for skills this role does not need.</p>
      ${groups}
      <button class="btn primary" data-action="save-role-levels">Save Levels</button>
      <button class="btn" data-action="close-role-editor">Close</button>
    </div>`;
}

/* =========================================================
   5. EVENT HANDLING
   ========================================================= */

/* ---------- Navigation ---------- */
function showSection(id) {
  document.querySelectorAll('.section').forEach(s => s.classList.toggle('active', s.id === id));
  document.querySelectorAll('.nav-btn').forEach(b => b.classList.toggle('active', b.dataset.section === id));
  if (id === 'progress') drawProgressChart(); // canvas needs to be visible to size correctly
  if (id === 'reports') renderReport();
  window.scrollTo(0, 0);
}

$('nav').addEventListener('click', (e) => {
  const btn = e.target.closest('.nav-btn');
  if (btn) showSection(btn.dataset.section);
});

/* ---------- Profile ---------- */
$('profileForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const name = $('pName').value.trim();
  const course = $('pCourse').value.trim();
  const year = $('pYear').value;

  if (!name || !course || !year) { showMessage('Please fill in name, course/branch and year.', 'error'); return; }
  if (!/^[A-Za-z .'-]+$/.test(name)) { showMessage('Name should contain letters only.', 'error'); return; }

  Object.assign(state.profile, { name, course, year });
  saveData();
  renderAll();
  showMessage('Profile saved.');
});

$('addSkillForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const id = $('addSkillSelect').value;
  const level = parseInt($('addSkillLevel').value, 10);
  if (!getSkill(id)) { showMessage('Please choose a skill.', 'error'); return; }

  const existed = id in state.profile.skills;
  state.profile.skills[id] = level;
  saveData();
  renderAll();
  showMessage(existed ? 'Skill level updated.' : 'Skill added to profile.');
});

/* ---------- Self-Assessment ---------- */
$('saveAssessment').addEventListener('click', () => {
  const role = currentRole();
  if (!state.profile.name) { showMessage('Please create your profile (My Profile) before saving an assessment.', 'error'); return; }
  if (!role) { showMessage('Please select a target role.', 'error'); return; }

  const sliders = document.querySelectorAll('.assess-slider');
  if (!sliders.length) { showMessage('This role has no skills to assess.', 'error'); return; }

  sliders.forEach(sl => { state.profile.skills[sl.dataset.skill] = parseInt(sl.value, 10); });

  const levels = {};
  Object.keys(role.req).forEach(id => { levels[id] = levelOf(id); });
  const { readiness } = calculateGaps(role);

  state.history.push({
    id: makeId('h'),
    date: new Date().toISOString(),
    roleId: role.id,
    roleName: role.name,
    readiness: readiness,
    levels: levels
  });

  saveData();
  renderAll();
  showMessage(`Assessment saved. Readiness for ${role.name}: ${readiness}%.`);
});

/* ---------- Change events (dropdowns, sliders) ---------- */
document.addEventListener('change', (e) => {
  const t = e.target;

  if (t.id === 'roleSelect') {
    state.selectedRoleId = t.value;
    saveData();
    renderAll();
  } else if (t.classList.contains('level-edit')) {
    state.profile.skills[t.dataset.skill] = parseInt(t.value, 10);
    saveData();
    renderAll();
    showMessage('Skill level updated.');
  } else if (t.id === 'chartSelect') {
    drawProgressChart();
  }
});

document.addEventListener('input', (e) => {
  if (e.target.classList.contains('assess-slider')) {
    $('out_' + e.target.dataset.skill).textContent = e.target.value;
  }
});

/* ---------- Taxonomy forms ---------- */
$('addCategoryForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const name = $('newCategoryName').value.trim();
  if (!name) { showMessage('Please enter a category name.', 'error'); return; }
  if (nameExists(state.categories, name)) { showMessage('That category already exists.', 'error'); return; }

  state.categories.push({ id: makeId('c'), name });
  $('newCategoryName').value = '';
  saveData();
  renderAll();
  showMessage('Category added.');
});

$('addSkillTaxForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const name = $('newSkillName').value.trim();
  const categoryId = $('newSkillCategory').value;
  const tip = $('newSkillTip').value.trim();

  if (!name) { showMessage('Please enter a skill name.', 'error'); return; }
  if (!getCategory(categoryId)) { showMessage('Please add or choose a category first.', 'error'); return; }
  if (nameExists(state.skills, name)) { showMessage('That skill already exists.', 'error'); return; }

  state.skills.push({ id: makeId('s'), name, categoryId, tip });
  $('newSkillName').value = '';
  $('newSkillTip').value = '';
  saveData();
  renderAll();
  showMessage('Skill added.');
});

$('addRoleForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const name = $('newRoleName').value.trim();
  if (!name) { showMessage('Please enter a role name.', 'error'); return; }
  if (nameExists(state.roles, name)) { showMessage('That role already exists.', 'error'); return; }

  const role = { id: makeId('r'), name, req: {} };
  state.roles.push(role);
  if (!currentRole()) state.selectedRoleId = role.id;
  editingRoleId = role.id;
  $('newRoleName').value = '';
  saveData();
  renderAll();
  showMessage('Role added. Now set its required skill levels below.');
});

/* ---------- Data changes used by buttons ---------- */
function deleteSkill(id) {
  state.skills = state.skills.filter(s => s.id !== id);
  delete state.profile.skills[id];
  state.roles.forEach(r => { delete r.req[id]; });
}

function askName(label, current, list, ignoreId) {
  const input = prompt(label, current);
  if (input === null) return null;          // cancelled
  const name = input.trim();
  if (!name) { showMessage('Name cannot be empty.', 'error'); return null; }
  if (nameExists(list, name, ignoreId)) { showMessage('That name already exists.', 'error'); return null; }
  return name;
}

/* ---------- All buttons with data-action ---------- */
document.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-action]');
  if (!btn) return;
  const id = btn.dataset.id;

  switch (btn.dataset.action) {

    case 'remove-skill':
      delete state.profile.skills[id];
      showMessage('Skill removed from profile.');
      break;

    case 'rename-category': {
      const cat = getCategory(id);
      const name = askName('Rename category:', cat.name, state.categories, id);
      if (!name) return;
      cat.name = name;
      showMessage('Category renamed.');
      break;
    }

    case 'delete-category': {
      const cat = getCategory(id);
      const skills = state.skills.filter(s => s.categoryId === id);
      if (!confirm(`Delete "${cat.name}" and its ${skills.length} skill(s)?`)) return;
      skills.forEach(s => deleteSkill(s.id));
      state.categories = state.categories.filter(c => c.id !== id);
      showMessage('Category deleted.');
      break;
    }

    case 'edit-skill': {
      const skill = getSkill(id);
      const name = askName('Skill name:', skill.name, state.skills, id);
      if (!name) return;
      const tip = prompt('Improvement tip for this skill:', skill.tip || '');
      skill.name = name;
      if (tip !== null) skill.tip = tip.trim();
      showMessage('Skill updated.');
      break;
    }

    case 'delete-skill': {
      const skill = getSkill(id);
      if (!confirm(`Delete skill "${skill.name}"? It will be removed from roles and your profile.`)) return;
      deleteSkill(id);
      showMessage('Skill deleted.');
      break;
    }

    case 'edit-role':
      editingRoleId = id;
      renderRoleEditor();
      $('roleEditor').scrollIntoView({ behavior: 'smooth' });
      return;

    case 'close-role-editor':
      editingRoleId = null;
      renderRoleEditor();
      return;

    case 'save-role-levels': {
      const role = getRole(editingRoleId);
      const req = {};
      document.querySelectorAll('.req-select').forEach(sel => {
        const v = parseInt(sel.value, 10);
        if (v > 0) req[sel.dataset.skill] = v;
      });
      if (!Object.keys(req).length) { showMessage('Set at least one skill above level 0.', 'error'); return; }
      role.req = req;
      editingRoleId = null;
      showMessage('Role requirements saved.');
      break;
    }

    case 'rename-role': {
      const role = getRole(id);
      const name = askName('Rename role:', role.name, state.roles, id);
      if (!name) return;
      role.name = name;
      showMessage('Role renamed.');
      break;
    }

    case 'delete-role': {
      const role = getRole(id);
      if (!confirm(`Delete role "${role.name}"?`)) return;
      state.roles = state.roles.filter(r => r.id !== id);
      if (state.selectedRoleId === id) state.selectedRoleId = state.roles.length ? state.roles[0].id : null;
      if (editingRoleId === id) editingRoleId = null;
      showMessage('Role deleted.');
      break;
    }

    case 'delete-history':
      state.history = state.history.filter(h => h.id !== id);
      showMessage('Assessment deleted from history.');
      break;

    case 'clear-history':
      if (!state.history.length) { showMessage('History is already empty.', 'error'); return; }
      if (!confirm('Delete all saved assessments?')) return;
      state.history = [];
      showMessage('History cleared.');
      break;

    case 'reset-defaults':
      if (!confirm('Reset everything to defaults? Your profile and history will be erased.')) return;
      state = getDefaultData();
      editingRoleId = null;
      showMessage('Reset to defaults.');
      break;

    default:
      return;
  }

  saveData();
  renderAll();
});

/* ---------- Print ---------- */
$('printBtn').addEventListener('click', () => {
  renderReport();
  window.print();
});

/* Redraw chart when window size changes */
window.addEventListener('resize', () => {
  if ($('progress').classList.contains('active')) drawProgressChart();
});

/* =========================================================
   6. START-UP
   ========================================================= */
loadData();
renderAll();