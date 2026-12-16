let owners = [
  { owner: 'Aizat, Khairul', email: 'khairul.aizat@intel.com' },
  { owner: 'Baharuddin, Aliyah', email: 'aliyah.baharuddin@intel.com' },
  { owner: 'Hanasi, Nur Ameera Zulaikha', email: 'nur.ameera.zulaikha.hanasi@intel.com' },
  { owner: 'Hii, Mee Soon', email: 'mee.soon.hii@intel.com' },
  { owner: 'Ibrahim, Muhammad Syazwan', email: 'muhammad.syazwan.ibrahim@intel.com' },
  { owner: 'Leong, Jimn Cheng', email: 'jimn.cheng.leong@intel.com' },
  { owner: 'Mustafa, Nur Raihan', email: 'nur.raihan.mustafa@intel.com' },
  { owner: 'Norazman, Nurul Nurain', email: 'nurul.nurain.norazman@intel.com' },
  { owner: 'Ooi, Kai Zheng', email: 'kai.zheng.ooi@intel.com' },
  { owner: 'Rajaveloo, Pavitra', email: 'pavitra.rajaveloo@intel.com' },
  { owner: 'Salim, Izzati Syazwani', email: 'izzati.syazwani.salim@intel.com' },
  { owner: 'Soo, Tze Chuan', email: 'tze.chuan.soo@intel.com' },
  { owner: 'Suan, Ngiap Kim', email: 'ngiap.kim.suan@intel.com' },
  { owner: 'Tan, Chong Thai', email: 'chong.thai.tan@intel.com' },
  { owner: 'Wan Mohd Shaifulddin, Muhammad Fadhil Hakimi', email: 'muhammad.fadhil.hakimi.wan.mohd.shaifulddin@intel.com' }
];

const SUPERUSER_EMAIL = 'ngiap.kim.suan@intel.com';
const ownerStorageKey = 'rpe-ai-adoption-owners';
const storedOwners = JSON.parse(localStorage.getItem(ownerStorageKey) || '[]');
if (storedOwners.length) owners = storedOwners;

let signedInOwner = null;
let signedInEmail = '';

const questions = [
  ['L1','Q1','Are you aware of approved AI tools, policies, and responsible-use guidelines?','Training records or policy acknowledgement'],
  ['L1','Q2','Can you identify AI use cases relevant to your role or project?','Examples of supported use cases'],
  ['L1','Q3','Have you used AI to ask questions, understand information, or explore solutions?','Chat history or recurring usage examples'],
  ['L1','Q4','Do you understand what data may or may not be shared with AI tools?','Approved-tool and data-handling knowledge'],
  ['L2','Q5','Have you created prompts to solve work problems or complete a task?','Prompt examples or before/after outputs'],
  ['L2','Q6','Do you repeat AI use for low-risk or non-production tasks?','Regular experimentation in a use case'],
  ['L2','Q7','Do you improve prompts based on output quality or factual accuracy?','Prompt iterations and quality checks'],
  ['L2','Q8','Have you documented useful prompts or experiment outcomes?','Prompt library or lessons learned'],
  ['L3','Q9','Is AI or automation integrated into a repeatable project workflow?','Dashboard, report, script or automated process'],
  ['L3','Q10','Do you maintain a dashboard, automated report, or automated script?','Recurring refresh and project deliverable'],
  ['L3','Q11','Do you monitor usage, quality, or time saved for the solution?','Adoption, accuracy or cycle-time metrics'],
  ['L3','Q12','Does the workflow follow approved tools, data controls, and governance?','Data classification or access controls'],
  ['L4','Q13','Have you created a reusable AI agent, skill, template, or workflow?','Reusable agent, skill or script module'],
  ['L4','Q14','Is the solution reused by more than one person or project?','Shared access or cross-project adoption'],
  ['L4','Q15','Has the solution reduced manual effort or cycle time across the team?','Quantified team-level value'],
  ['L4','Q16','Is the solution standardized with ownership, support, versioning, and monitoring?','Release process or support path'],
  ['L5','Q17','Is AI embedded in the team operating model or decision-making process?','Standard process or decision support'],
  ['L5','Q18','Do you operate autonomous or semi-autonomous workflows with human oversight?','Agent orchestration and exception review'],
  ['L5','Q19','Has AI delivered measurable strategic business impact at scale?','Cost, productivity or quality impact'],
  ['L5','Q20','Do you continuously improve AI solutions through governance and innovation reviews?','Lifecycle reviews and improvement backlog']
];

const levelNames = { L1:'Exploring', L2:'Experimenting', L3:'Operationalizing', L4:'Scaling', L5:'Transforming' };
const levelColors = { L1:'#8d98a8', L2:'#4d86ca', L3:'#43a27e', L4:'#d59a27', L5:'#7354a8' };
const levelProfiles = {
  L1: { ai:'Answers questions, summarizes information, and helps users explore ideas.', differentiator:'AI awareness and responsible-use understanding.', engineer:'Learns approved tools and identifies suitable use cases.' },
  L2: { ai:'Creates prompts and tests AI against personal or low-risk engineering tasks.', differentiator:'Individual experimentation and prompt quality improvement.', engineer:'Runs pilots, compares outputs, and documents useful patterns.' },
  L3: { ai:'Automates repeatable reports, dashboards, exports, and workflows.', differentiator:'Governed, reliable, recurring business delivery.', engineer:'Operationalizes a solution and measures quality and time saved.' },
  L4: { ai:'Uses reusable agents, skills, templates, and shared automation across teams.', differentiator:'Cross-project reuse, scaling, monitoring, and ownership.', engineer:'Builds scalable solutions and enables other engineers.' },
  L5: { ai:'Embeds AI in strategy, operations, decision support, and autonomous workflows.', differentiator:'Enterprise impact, continuous improvement, and strategic transformation.', engineer:'Leads AI operating models and measurable business outcomes.' }
};

const defaultResponses = () => questions.map(() => 'No');
const storageKey = 'rpe-ai-adoption-assessments';
let assessments = JSON.parse(localStorage.getItem(storageKey) || '[]');

const projectStorageKey = 'rpe-ai-adoption-projects';
let projectRecords = JSON.parse(localStorage.getItem(projectStorageKey) || '[]');

if (!projectRecords.length) {
  projectRecords = [
    { id: generateId(), owner: 'Suan, Ngiap Kim', name: 'RPE PHI Management', url: '', description: 'Management reporting and forecasting support for RPE PHI data.', howToUse: 'Select the required report, filter parameters, and refresh the dashboard.', limitations: 'Dependent on source report availability and approved access.', humanSteps: 'Review inputs and validate outputs before distribution.', roi: 'Faster recurring management reporting.' },
    { id: generateId(), owner: 'Tan, Chong Thai', name: 'RPE Dashboard', url: '', description: 'Dashboard for RPE project and engineering insights.', howToUse: 'Open the dashboard and filter by required project or period.', limitations: 'Requires source data refresh and approved access.', humanSteps: 'Check source completeness and interpret exceptions.', roi: 'Reduced manual reporting effort.' },
    { id: generateId(), owner: 'Soo, Tze Chuan', name: 'UBE & IUFF Export', url: '', description: 'Automated export workflow for UBE and IUFF data.', howToUse: 'Enter required parameters and run the export.', limitations: 'Source data scope and account permissions apply.', humanSteps: 'Confirm output scope and review exceptions.', roi: 'Targeted export can be completed in approximately 30 seconds.' },
    { id: generateId(), owner: 'Leong, Jimn Cheng', name: 'BS Dashboard', url: '', description: 'Business-summary dashboard for recurring project reporting.', howToUse: 'Refresh data and review the dashboard views.', limitations: 'Data latency and source availability may affect freshness.', humanSteps: 'Validate figures and add management interpretation.', roi: 'Automated recurring status reporting.' },
    { id: generateId(), owner: 'Mustafa, Nur Raihan', name: 'PPVm RV Status Update', url: '', description: 'Status-update and tracking project for PPVm RV work.', howToUse: 'Refresh or update status inputs and review exceptions.', limitations: 'Requires accurate source status data.', humanSteps: 'Verify exceptional items with the responsible team.', roi: 'Improved status visibility and update cycle.' },
    { id: generateId(), owner: 'Norazman, Nurul Nurain', name: 'CARV DEDC & Reject Unit Tracker', url: '', description: 'Tracks CARV DEDC activity and reject units.', howToUse: 'Update or refresh source data and review tracker views.', limitations: 'Dependent on source unit and reject data quality.', humanSteps: 'Investigate outliers and confirm disposition.', roi: 'Faster reject-unit tracking and follow-up.' },
    { id: generateId(), owner: 'Baharuddin, Aliyah', name: 'BI TP Comparison', url: '', description: 'Comparison report for TP BI analysis.', howToUse: 'Select comparison periods and review variance views.', limitations: 'Only reflects available and reconciled source periods.', humanSteps: 'Validate variances and explain business impact.', roi: 'Reduced manual comparison analysis.' },
    { id: generateId(), owner: 'Ooi, Kai Zheng', name: 'BI HDBI Memory vs Stress-Time Dashboard', url: '', description: 'Compares HDBI memory behavior with stress time.', howToUse: 'Filter test parameters and review trend comparisons.', limitations: 'Requires complete HDBI test datasets.', humanSteps: 'Review anomalies and correlate with test context.', roi: 'Faster performance comparison.' },
    { id: generateId(), owner: 'Ooi, Kai Zheng', name: 'BI HDBI Performance Report', url: '', description: 'Standardized HDBI performance report.', howToUse: 'Refresh source data and export or review the report.', limitations: 'Source freshness and test coverage can affect results.', humanSteps: 'Review performance exceptions before distribution.', roi: 'Repeatable performance reporting.' },
    { id: generateId(), owner: 'Ooi, Kai Zheng', name: '6274 EQA DPM Summary', url: '', description: 'DPM summary report for 6274 EQA activities.', howToUse: 'Refresh data, filter product or period, and review DPM views.', limitations: 'Dependent on EQA data completeness and refresh timing.', humanSteps: 'Validate summary totals and explain significant movements.', roi: 'Improved DPM visibility and reporting speed.' }
  ];
  localStorage.setItem(projectStorageKey, JSON.stringify(projectRecords));
}

function derivedLevel(responses) {
  const groups = [[0,4],[4,8],[8,12],[12,16],[16,20]];
  let achieved = 'Not rated';
  groups.forEach((range, index) => {
    let score = 0;
    for (let i = range[0]; i < range[1]; i++) {
      score += responses[i] === 'Yes' ? 2 : responses[i] === 'Partial' ? 1 : 0;
    }
    if (score >= 6) achieved = `L${index + 1}`;
  });
  return achieved;
}

function finalLevel(entry) { return entry.override || derivedLevel(entry.responses); }

function latestByOwner(owner) {
  const matches = assessments.filter(a => a.owner === owner).sort((a,b) => {
    const aTime = a.savedAt ? new Date(a.savedAt).getTime() : new Date(`${a.month}-01`).getTime();
    const bTime = b.savedAt ? new Date(b.savedAt).getTime() : new Date(`${b.month}-01`).getTime();
    return bTime - aTime;
  });
  return matches[0] || null;
}

function paintOverview() {
  const entries = owners.map(x => latestByOwner(x.owner)).filter(Boolean);
  const levels = entries.map(finalLevel);
  const counts = ['L1','L2','L3','L4','L5'].map(l => levels.filter(x => x === l).length);
  const rated = levels.filter(l => l !== 'Not rated');
  const avg = rated.length ? Math.round(rated.reduce((sum,l) => sum + Number(l.slice(1)),0) / rated.length) : 3;
  const avgLevel = `L${Math.max(1, Math.min(5, avg))}`;

  document.getElementById('overallLevel').textContent = avgLevel;
  document.getElementById('overallLabel').textContent = levelNames[avgLevel];
  document.getElementById('assessedCount').textContent = rated.length;
  const latestEntry = assessments.filter(a => a.savedAt).sort((a,b) => new Date(b.savedAt)-new Date(a.savedAt))[0] || assessments[0];
  document.getElementById('latestMonth').textContent = latestEntry ? formatAssessmentDate(latestEntry.savedAt || latestEntry.month) : 'Not submitted';
  document.getElementById('latestAssessmentUser').textContent = latestEntry ? `Latest submission by ${latestEntry.owner}` : 'Across all owners';

  const table = document.getElementById('ownerTable');
  table.innerHTML = '';
  owners.forEach(item => {
    const entry = latestByOwner(item.owner);
    const level = entry ? finalLevel(entry) : 'Not rated';
    const projectCount = projectRecords.filter(p => p.owner === item.owner).length;
    const tr = document.createElement('tr');
    tr.className = 'owner-row';
    tr.innerHTML = `<td><button class="owner-link" data-owner="${encodeURIComponent(item.owner)}"><strong>${item.owner}</strong></button></td><td><a class="email-link" href="mailto:${item.email}">${item.email}</a></td><td><span class="project-count">${projectCount}</span> project${projectCount === 1 ? '' : 's'}</td><td>${entry ? formatAssessmentDate(entry.savedAt || entry.month) : 'Not submitted'}</td><td><span class="level-badge" style="background:${levelColors[level] || '#dfe5ee'};color:${level === 'L4' ? '#4a3a10' : 'white'}">${level}</span></td><td><span class="status-badge">${entry ? 'Ready for review' : 'Needs evidence'}</span></td>`;
    tr.querySelector('.owner-link').addEventListener('click', () => openOwnerProjects(item.owner));
    table.appendChild(tr);
  });

  paintLadder(avgLevel);
  paintPie(counts);
  paintReadiness(levels);
}

function paintLadder(avgLevel) {
  const ladder = document.getElementById('ladder');
  ladder.innerHTML = '';
  ['L1','L2','L3','L4','L5'].forEach(level => {
    const step = document.createElement('div');
    step.className = `ladder-step ${level === avgLevel ? 'active' : ''}`;
    step.dataset.level = level;
    const profile = levelProfiles[level];
    step.innerHTML = `<div class="ladder-copy"><strong>${level} · ${levelNames[level]}</strong><small><b>What AI does:</b> ${profile.ai}</small><small><b>Key differentiator:</b> ${profile.differentiator}</small><small><b>Engineer role:</b> ${profile.engineer}</small></div>`;
    ladder.appendChild(step);
  });
}

function paintPie(counts) {
  const canvas = document.getElementById('pieChart');
  const ctx = canvas.getContext('2d');
  const dpr = window.devicePixelRatio || 1;
  const width = canvas.clientWidth || 320;
  const height = canvas.clientHeight || 240;
  canvas.width = width * dpr; canvas.height = height * dpr; ctx.scale(dpr,dpr);
  ctx.clearRect(0,0,width,height);
  const total = counts.reduce((a,b) => a+b,0);
  if (!total) return;
  const cx = width/2, cy = height/2, r = Math.min(width,height)*0.34;
  let start = -Math.PI/2;
  counts.forEach((count,i) => {
    if (!count) return;
    const angle = count/total*Math.PI*2;
    ctx.beginPath(); ctx.moveTo(cx,cy); ctx.arc(cx,cy,r,start,start+angle); ctx.closePath(); ctx.fillStyle=levelColors[`L${i+1}`]; ctx.fill(); start += angle;
  });
  ctx.beginPath(); ctx.arc(cx,cy,r*.48,0,Math.PI*2); ctx.fillStyle='#fff'; ctx.fill();
  ctx.fillStyle='#17243b'; ctx.font='800 20px Aptos'; ctx.textAlign='center'; ctx.fillText(total,cx,cy+3); ctx.font='10px Aptos'; ctx.fillStyle='#8792a4'; ctx.fillText('OWNERS',cx,cy+18);

  const legend = document.getElementById('chartLegend');
  legend.innerHTML = counts.map((count,i) => {
    const level = `L${i+1}`;
    return `<div class="legend-row"><i class="legend-dot" style="background:${levelColors[level]}"></i><div class="legend-level"><strong>${level}</strong><span>${levelNames[level]}</span></div><b>${count}</b></div>`;
  }).join('');
}

function paintReadiness(levels) {
  const container = document.getElementById('readinessFocus');
  const l3 = levels.filter(l => l === 'L3').length;
  const l4 = levels.filter(l => l === 'L4').length;
  container.innerHTML = `<div class="readiness-item"><strong>Scale proven solutions</strong><span>${l3} owner${l3===1?'':'s'} are operationalizing repeatable work. Identify reusable dashboards and scripts for cross-project adoption.</span></div><div class="readiness-item"><strong>Build reusable capability</strong><span>${l4} owner${l4===1?'':'s'} has reached scaling. Convert successful prompts into skills, agents, and governed templates.</span></div><div class="readiness-item"><strong>Measure value per questionnaire</strong><span>Capture effort saved, quality improvement, cycle-time reduction, and governance evidence in each review.</span></div>`;
}

function formatAssessmentDate(value) {
  if (!value) return 'Not submitted';
  let date;
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) date = new Date(`${value}T00:00:00`);
  else if (/^\d{4}-\d{2}$/.test(value)) date = new Date(`${value}-01T00:00:00`);
  else date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Not submitted';
  return date.toLocaleDateString('en-US', { month:'short', day:'numeric', year:'numeric' });
}

function monthLabel(value) { return formatAssessmentDate(value); }

function populateAssessmentOwners() { /* Owner identity is selected from the Intel email login. */ }

function loadSignedOwner() {
  const targetOwner = isSuperuser()
    ? owners.find(owner => owner.email.toLowerCase() === (document.getElementById('assessmentOwnerSelect')?.value || '').toLowerCase()) || signedInOwner
    : signedInOwner;

  if (!targetOwner) {
    document.getElementById('projectInput').value = 'Not available';
    document.getElementById('assessmentOwnerTitle').textContent = 'Assessment unavailable';
    document.getElementById('saveAssessment').disabled = true;
    document.getElementById('saveAssessment').textContent = 'Team owner account required';
    saveDraftResponses(defaultResponses());
    renderQuestionSelections();
    updateDerivedBadge(defaultResponses());
    return;
  }

  document.getElementById('saveAssessment').disabled = false;
  document.getElementById('saveAssessment').textContent = 'Save assessment questionnaire';
  document.getElementById('overrideSelect').disabled = !isSuperuser();
  const projectCount = projectRecords.filter(p => p.owner === targetOwner.owner).length;
  document.getElementById('projectInput').value = `${projectCount} project${projectCount === 1 ? '' : 's'}`;
  document.getElementById('assessmentOwnerTitle').textContent = targetOwner.owner;
  document.getElementById('signedOwnerInput').value = isSuperuser() ? targetOwner.owner : signedInOwner.owner;
  document.getElementById('signedEmailInput').value = isSuperuser() ? targetOwner.email : signedInEmail;

  const existing = latestByOwner(targetOwner.owner);
  const responses = existing ? [...existing.responses] : defaultResponses();
  saveDraftResponses(responses);
  if (existing) {
    document.getElementById('assessmentMonth').value = /^\d{4}-\d{2}$/.test(existing.month) ? `${existing.month}-01` : existing.month;
    document.getElementById('overrideSelect').value = existing.override || '';
    document.getElementById('confidenceSelect').value = existing.confidence || 'Medium';
    document.getElementById('evidenceInput').value = existing.evidence || '';
  } else {
    setMonthDefault();
    document.getElementById('overrideSelect').value = '';
    document.getElementById('confidenceSelect').value = 'Medium';
    document.getElementById('evidenceInput').value = '';
  }
  renderQuestionSelections();
  updateDerivedBadge(responses);
}

function renderQuestionList() {
  const list = document.getElementById('questionList');
  list.innerHTML = '';
  questions.forEach((q,i) => {
    const row=document.createElement('div'); row.className='question-row';
    row.innerHTML = `<div class="question-code">${q[1]}</div><div class="question-text"><strong>${q[2]}</strong><span>${q[0]} · Evidence: ${q[3]}</span></div><div class="response-options"></div>`;
    const options=row.querySelector('.response-options');
    ['No','Partial','Yes'].forEach(value => {
      const label=document.createElement('label'); label.dataset.value=value; label.textContent=value;
      label.addEventListener('click', () => {
        const current=loadDraftResponses(); current[i]=value; saveDraftResponses(current); renderQuestionSelections(); updateDerivedBadge(current);
      });
      options.appendChild(label);
    });
    list.appendChild(row);
  });
  renderQuestionSelections();
}

function loadDraftResponses() {
  const raw=sessionStorage.getItem('rpe-draft-responses');
  return raw ? JSON.parse(raw) : defaultResponses();
}
function saveDraftResponses(responses) { sessionStorage.setItem('rpe-draft-responses',JSON.stringify(responses)); }
function renderQuestionSelections() {
  const responses=loadDraftResponses();
  document.queryAll = undefined;
  document.querySelectorAll('.response-options label').forEach((label,index) => {
    const rowIndex=Math.floor((Array.from(document.querySelectorAll('.response-options')).flatMap((x,i) => Array.from(x.children).map(()=>i)).findIndex(()=>false)));
  });
  document.querySelectorAll('.question-row').forEach((row,i) => {
    row.querySelectorAll('label').forEach(label => label.classList.toggle('selected',label.dataset.value===responses[i]));
  });
}
function updateDerivedBadge(responses) { document.getElementById('derivedLevel').textContent=derivedLevel(responses); }

function loadSelectedOwner() { /* Replaced by loadSignedOwner(). */ }

function populateQuestionnaire() {
  const table=document.getElementById('questionnaireTable');
  table.innerHTML=questions.map(q=>`<tr><td>${q[0]} · ${levelNames[q[0]]}</td><td>${q[1]}</td><td>${q[2]}</td><td>${q[3]}</td></tr>`).join('');
}

function setMonthDefault() {
  const now = new Date();
  document.getElementById('assessmentMonth').value = [now.getFullYear(), String(now.getMonth()+1).padStart(2,'0'), String(now.getDate()).padStart(2,'0')].join('-');
}

function saveAssessment() {
  const targetOwner = isSuperuser()
    ? owners.find(owner => owner.email.toLowerCase() === (document.getElementById('assessmentOwnerSelect')?.value || '').toLowerCase())
    : signedInOwner;
  if (!targetOwner) {
    showToast('Select a valid owner');
    return;
  }
  if (!isSuperuser() && targetOwner.email.toLowerCase() !== signedInEmail) {
    showToast('You can only submit your own questionnaire');
    return;
  }

  const responses = [...loadDraftResponses()];
  const level = document.getElementById('overrideSelect').value || derivedLevel(responses);
  const entry = {
    submissionId: generateId(),
    month: document.getElementById('assessmentMonth').value,
    owner: targetOwner.owner,
    ownerEmail: targetOwner.email,
    submittedBy: signedInEmail,
    project: '',
    worksheet: 'RPE PG NEO',
    responses,
    override: isSuperuser() ? document.getElementById('overrideSelect').value : '',
    confidence: document.getElementById('confidenceSelect').value,
    evidence: document.getElementById('evidenceInput').value,
    savedAt: new Date().toISOString()
  };

  assessments.push(entry);
  localStorage.setItem(storageKey, JSON.stringify(assessments));
  addHistory('Assessment', 'Questionnaire submitted', `${targetOwner.owner}; ${level}; ${entry.month}; submission ${entry.submissionId}`);
  paintOverview();
  showToast('Assessment questionnaire saved');
}

function showToast(text) {
  const toast=document.getElementById('toast'); toast.textContent=text; toast.classList.add('show'); setTimeout(()=>toast.classList.remove('show'),2200);
}

function exportCsv() {
  const header=['Questionnaire Date','Owner','Project','Derived Level','Final Level','Confidence','Evidence','Responses'];
  const rows=assessments.map(a=>[a.month,a.owner,a.project,derivedLevel(a.responses),finalLevel(a),a.confidence,a.evidence,a.responses.join('|')]);
  const csv=[header,...rows].map(row=>row.map(v=>`"${String(v||'').replaceAll('"','""')}"`).join(',')).join('\n');
  const blob=new Blob([csv],{type:'text/csv;charset=utf-8'}); const url=URL.createObjectURL(blob); const link=document.createElement('a'); link.href=url; link.download='RPE_AI_Adoption_Assessments.csv'; link.click(); URL.revokeObjectURL(url);
}

function navigate(page) {
  document.querySelectorAll('.page').forEach(p=>p.classList.remove('active')); document.querySelectorAll('.nav-item').forEach(n=>n.classList.remove('active'));
  document.getElementById(`${page}Page`).classList.add('active'); document.querySelector(`.nav-item[data-page="${page}"]`).classList.add('active');
  const titles={overview:['TEAM PERFORMANCE','AI Adoption Overview'],assessment:['ASSESSMENT QUESTIONNAIRE','Project owner questionnaire'],questionnaire:['ASSESSMENT FRAME','AI Adoption Questionnaire'],history:['ACTIVITY AUDIT','Dashboard history'],instructions:['QUICK START','How to use this dashboard']};
  document.getElementById('pageEyebrow').textContent=titles[page][0]; document.getElementById('pageTitle').textContent=titles[page][1];
}

document.querySelectorAll('.nav-item').forEach(button=>button.addEventListener('click',()=>navigate(button.dataset.page)));
document.querySelectorAll('[data-go]').forEach(button=>button.addEventListener('click',()=>navigate(button.dataset.go)));
document.getElementById('saveAssessment').addEventListener('click',saveAssessment);
const exportButton = document.getElementById('exportBtn');
if (exportButton) exportButton.addEventListener('click',exportCsv);

let activeProjectOwner = '';
let editingProjectId = null;

function openOwnerProjects(owner) {
  activeProjectOwner = owner;
  const item = owners.find(x => x.owner === owner);
  document.getElementById('projectModalTitle').textContent = `${owner} — ${item ? item.email : ''}`;
  document.getElementById('showAddProject').hidden = !isSuperuser() && signedInOwner?.owner !== owner;
  document.getElementById('projectForm').classList.add('hidden');
  document.getElementById('projectDetailList').classList.remove('hidden');
  renderProjectDetails(owner);
  const modal = document.getElementById('projectModal');
  modal.classList.add('open'); modal.setAttribute('aria-hidden','false');
}

function renderProjectDetails(owner) {
  const list = document.getElementById('projectDetailList');
  const projects = projectRecords.filter(p => p.owner === owner);
  if (!projects.length) {
    list.innerHTML = '<div class="empty-projects"><strong>No projects recorded</strong><span>Add the first project to begin tracking this owner’s adoption evidence.</span></div>';
    return;
  }
  list.innerHTML = projects.map(project => `
    <article class="project-card">
      <div class="project-card-header">
        <div><h3>${escapeHtml(project.name)}</h3>${project.url ? `<a href="${escapeAttribute(project.url)}" target="_blank" rel="noopener">Open project ↗</a>` : '<span class="muted-link">No project URL</span>'}</div>
        ${canManageOwner(owner) ? `<div class="project-card-actions"><button class="project-edit" data-project-id="${project.id}">Edit</button><button class="project-delete" data-project-id="${project.id}">Delete</button></div>` : ''}
      </div>
      <dl>
        <div><dt>Description</dt><dd>${escapeHtml(project.description || 'Not provided')}</dd></div>
        <div><dt>How to use</dt><dd>${escapeHtml(project.howToUse || 'Not provided')}</dd></div>
        <div><dt>Limitations</dt><dd>${escapeHtml(project.limitations || 'Not provided')}</dd></div>
        <div><dt>Human steps / factors</dt><dd>${escapeHtml(project.humanSteps || 'Not provided')}</dd></div>
        <div><dt>ROI / value</dt><dd>${escapeHtml(project.roi || 'Not provided')}</dd></div>
      </dl>
    </article>
  `).join('');

  list.querySelectorAll('.project-edit').forEach(button => button.addEventListener('click', () => editProject(button.dataset.projectId)));
  list.querySelectorAll('.project-delete').forEach(button => button.addEventListener('click', () => deleteProject(button.dataset.projectId)));
}

function escapeHtml(value) {
  return String(value).replace(/[&<>'"]/g, char => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', "'":'&#39;', '"':'&quot;' })[char]);
}

function escapeAttribute(value) {
  return escapeHtml(value).replace(/`/g,'&#96;');
}

function closeProjectModal() {
  const modal = document.getElementById('projectModal');
  hideProjectForm();
  modal.classList.remove('open');
  modal.setAttribute('aria-hidden', 'true');
}

function showProjectForm() {
  const isEditing = Boolean(editingProjectId);
  if (!isEditing) {
    document.getElementById('projectForm').reset();
    document.querySelector('#projectForm button[type="submit"]').textContent = 'Save project';
  } else {
    document.querySelector('#projectForm button[type="submit"]').textContent = 'Save changes';
  }
  document.getElementById('projectDetailList').classList.add('hidden');
  document.getElementById('projectForm').classList.remove('hidden');
  document.getElementById('projectName').focus();
}

function hideProjectForm() {
  editingProjectId = null;
  document.querySelector('#projectForm button[type="submit"]').textContent = 'Save project';
  document.getElementById('projectForm').classList.add('hidden');
  document.getElementById('projectDetailList').classList.remove('hidden');
}

function saveProject(event) {
  event.preventDefault();
  if (!canManageOwner(activeProjectOwner)) {
    showToast('You can only manage projects owned by your account');
    return;
  }
  const values = {
    name: document.getElementById('projectName').value.trim(),
    url: document.getElementById('projectUrl').value.trim(),
    description: document.getElementById('projectDescription').value.trim(),
    howToUse: document.getElementById('projectHowToUse').value.trim(),
    limitations: document.getElementById('projectLimitations').value.trim(),
    humanSteps: document.getElementById('projectHumanSteps').value.trim(),
    roi: document.getElementById('projectRoi').value.trim()
  };
  if (!values.name) return;

  if (editingProjectId) {
    const project = projectRecords.find(p => p.id === editingProjectId);
    if (project) {
      Object.assign(project, values);
      showToast('Project updated');
      addHistory('Project', 'Project updated', `${project.owner}: ${project.name}`);
    } else {
      showToast('Project not found');
    }
  } else {
    projectRecords.push({ id: generateId(), owner: activeProjectOwner, ...values });
    showToast('Project saved');
    addHistory('Project', 'Project added', `${activeProjectOwner}: ${values.name}`);
  }
  localStorage.setItem(projectStorageKey, JSON.stringify(projectRecords));
  renderProjectDetails(activeProjectOwner);
  hideProjectForm();
  paintOverview();
}

function editProject(id) {
  const project = projectRecords.find(p => p.id === id);
  if (!project || !canManageOwner(project.owner)) return;
  editingProjectId = id;
  document.getElementById('projectName').value = project.name || '';
  document.getElementById('projectUrl').value = project.url || '';
  document.getElementById('projectDescription').value = project.description || '';
  document.getElementById('projectHowToUse').value = project.howToUse || '';
  document.getElementById('projectLimitations').value = project.limitations || '';
  document.getElementById('projectHumanSteps').value = project.humanSteps || '';
  document.getElementById('projectRoi').value = project.roi || '';
  showProjectForm();
}

function deleteProject(id) {
  const project = projectRecords.find(p => p.id === id);
  if (!project || !canManageOwner(project.owner)) return;
  if (!confirm(`Delete project "${project.name}"?`)) return;
  projectRecords = projectRecords.filter(p => p.id !== id);
  localStorage.setItem(projectStorageKey, JSON.stringify(projectRecords));
  renderProjectDetails(activeProjectOwner);
  paintOverview();
  showToast('Project deleted');
  addHistory('Project', 'Project deleted', `${project.owner}: ${project.name}`);
}

function resolveManualLogin() {
  const email = (localStorage.getItem('rpe-manual-email') || '').trim().toLowerCase();
  signedInEmail = email;
  signedInOwner = owners.find(owner => owner.email.toLowerCase() === email) || null;

  const loginModal = document.getElementById('loginModal');
  if (!isValidIntelEmail(email)) {
    loginModal.classList.remove('hidden');
    loginModal.style.display = 'grid';
    loginModal.setAttribute('aria-hidden', 'false');
    return;
  }

  loginModal.classList.add('hidden');
  loginModal.style.display = 'none';
  loginModal.setAttribute('aria-hidden', 'true');

  const identity = document.getElementById('signedIdentity');
  if (signedInOwner) identity.innerHTML = `<i></i>${escapeHtml(signedInOwner.owner)} · Email verified`;
  else identity.innerHTML = '<i></i>Intel account · Email verified';

  document.getElementById('signedOwnerInput').value = signedInOwner?.owner || 'Verified Intel account';
  document.getElementById('signedEmailInput').value = signedInEmail;

  if (isSuperuser()) {
    document.getElementById('manageOwnersBtn').hidden = false;
    document.getElementById('assessmentOwnerControl').hidden = false;
    document.getElementById('clearHistoryBtn').hidden = false;
    populateAssessmentOwnerSelect();
  } else {
    document.getElementById('manageOwnersBtn').hidden = true;
    document.getElementById('assessmentOwnerControl').hidden = true;
    document.getElementById('clearHistoryBtn').hidden = true;
  }
  loadSignedOwner();
}

function isValidIntelEmail(email) {
  return /^[^\s@]+@intel\.com$/i.test(email.trim());
}

function handleManualLogin(event) {
  event.preventDefault();
  const email = document.getElementById('loginEmail').value.trim().toLowerCase();
  const error = document.getElementById('loginError');
  if (!isValidIntelEmail(email)) {
    error.textContent = 'Enter a valid Intel email address ending with @intel.com.';
    return;
  }
  localStorage.setItem('rpe-manual-email', email);
  sessionStorage.setItem('rpe-manual-email', email);
  error.textContent = '';
  resolveManualLogin();
  addHistory('Login', 'Signed in', `Intel email ${email}`);
  paintOverview();
}

function logoutManualLogin() {
  addHistory('Login', 'Signed out', `Intel email ${signedInEmail || 'unknown'}`);
  localStorage.removeItem('rpe-manual-email');
  sessionStorage.removeItem('rpe-manual-email');
  signedInEmail = '';
  signedInOwner = null;
  document.getElementById('loginEmail').value = '';
  document.getElementById('loginError').textContent = '';
  resolveManualLogin();
}

function generateId() {
  if (window.crypto && typeof window.crypto.randomUUID === 'function') {
    return window.crypto.randomUUID();
  }
  return `project-${Date.now()}-${Math.random().toString(36).slice(2,10)}`;
}

function closeOwnerModal() {
  const modal = document.getElementById('ownerModal');
  modal.classList.remove('open');
  modal.setAttribute('aria-hidden', 'true');
}

function openOwnerModal() {
  if (!isSuperuser()) return;
  renderOwnerManager();
  const modal = document.getElementById('ownerModal');
  modal.classList.add('open');
  modal.setAttribute('aria-hidden', 'false');
}

function renderOwnerManager() {
  const list = document.getElementById('ownerManagerList');
  list.innerHTML = owners.map(owner => `
    <div class="owner-manager-row">
      <strong>${escapeHtml(owner.owner)}</strong>
      <span>${escapeHtml(owner.email)}</span>
      <div class="owner-manager-actions">
        <button type="button" class="owner-edit" data-owner-email="${escapeAttribute(owner.email)}">Edit</button>
        ${owner.email.toLowerCase() === SUPERUSER_EMAIL ? '' : '<button type="button" class="owner-delete" data-owner-email="' + escapeAttribute(owner.email) + '">Delete</button>'}
      </div>
    </div>
  `).join('');

  list.querySelectorAll('.owner-edit').forEach(button => button.addEventListener('click', () => editOwner(button.dataset.ownerEmail)));
  list.querySelectorAll('.owner-delete').forEach(button => button.addEventListener('click', () => deleteOwner(button.dataset.ownerEmail)));
}

function editOwner(email) {
  const owner = owners.find(item => item.email.toLowerCase() === email.toLowerCase());
  if (!owner) return;
  document.getElementById('editingOwnerEmail').value = owner.email;
  document.getElementById('ownerNameInput').value = owner.owner;
  document.getElementById('ownerEmailInput').value = owner.email;
  document.getElementById('saveOwnerBtn').textContent = 'Save user';
}

function deleteOwner(email) {
  if (!isSuperuser() || email.toLowerCase() === SUPERUSER_EMAIL) return;
  if (!confirm(`Remove ${email} from the owner roster?`)) return;
  owners = owners.filter(owner => owner.email.toLowerCase() !== email.toLowerCase());
  localStorage.setItem(ownerStorageKey, JSON.stringify(owners));
  renderOwnerManager();
  populateAssessmentOwnerSelect();
  paintOverview();
  showToast('User removed');
  addHistory('User', 'User removed', `${email}`);
}

function saveOwner(event) {
  event.preventDefault();
  if (!isSuperuser()) return;
  const name = document.getElementById('ownerNameInput').value.trim();
  const email = document.getElementById('ownerEmailInput').value.trim().toLowerCase();
  const originalEmail = document.getElementById('editingOwnerEmail').value;
  if (!name || !isValidIntelEmail(email)) return;

  if (originalEmail) {
    const owner = owners.find(item => item.email.toLowerCase() === originalEmail.toLowerCase());
    if (owner) {
      owner.owner = name;
      owner.email = email;
    }
  } else if (!owners.some(owner => owner.email.toLowerCase() === email)) {
    owners.push({ owner:name, email });
  }

  localStorage.setItem(ownerStorageKey, JSON.stringify(owners));
  document.getElementById('ownerForm').reset();
  document.getElementById('editingOwnerEmail').value = '';
  document.getElementById('saveOwnerBtn').textContent = 'Add user';
  renderOwnerManager();
  populateAssessmentOwnerSelect();
  paintOverview();
  showToast(originalEmail ? 'User updated' : 'User added');
  addHistory('User', originalEmail ? 'User updated' : 'User added', `${name} <${email}>`);
}

function populateAssessmentOwnerSelect() {
  const select = document.getElementById('assessmentOwnerSelect');
  if (!select) return;
  const previous = select.value;
  select.innerHTML = owners.map(owner => `<option value="${escapeAttribute(owner.email)}">${escapeHtml(owner.owner)}</option>`).join('');
  if (previous && owners.some(owner => owner.email === previous)) select.value = previous;
}

const historyStorageKey = 'rpe-ai-adoption-history';
let activityHistory = JSON.parse(localStorage.getItem(historyStorageKey) || '[]').slice(0, 100);
localStorage.setItem(historyStorageKey, JSON.stringify(activityHistory));

function addHistory(category, action, details) {
  const userEmail = signedInEmail || 'Not signed in';
  const userName = signedInOwner?.owner || userEmail;
  activityHistory.unshift({
    timestamp: new Date().toISOString(),
    user: `${userName} <${userEmail}>`,
    category,
    action,
    details: details || ''
  });
  activityHistory = activityHistory.slice(0,100);
  localStorage.setItem(historyStorageKey, JSON.stringify(activityHistory));
  renderHistory();
}

function formatHistoryTime(timestamp) {
  const date = new Date(timestamp);
  if (Number.isNaN(date.getTime())) return timestamp;
  return date.toLocaleString('en-US', { year:'numeric', month:'short', day:'2-digit', hour:'2-digit', minute:'2-digit', second:'2-digit' });
}

function renderHistory() {
  const body = document.getElementById('historyTableBody');
  const summary = document.getElementById('historySummary');
  if (!body) return;

  const latestEvents = activityHistory.slice(0, 100);
  if (!latestEvents.length) {
    body.innerHTML = '<tr><td colspan="5" class="history-empty">No activity recorded yet.</td></tr>';
  } else {
    body.innerHTML = latestEvents.map(item => `
      <tr>
        <td>${escapeHtml(formatHistoryTime(item.timestamp))}</td>
        <td>${escapeHtml(item.user)}</td>
        <td><span class="history-category">${escapeHtml(item.category)}</span></td>
        <td>${escapeHtml(item.action)}</td>
        <td>${escapeHtml(item.details)}</td>
      </tr>
    `).join('');
  }
  if (summary) summary.textContent = `${latestEvents.length} of latest 100 activity events`;

  const submissionBody = document.getElementById('submissionHistoryBody');
  const submissionSummary = document.getElementById('submissionHistorySummary');
  if (!submissionBody) return;
  const submissions = assessments
    .filter(item => item.submissionId)
    .sort((a,b) => new Date(b.savedAt) - new Date(a.savedAt))
    .slice(0,100);

  if (!submissions.length) {
    submissionBody.innerHTML = '<tr><td colspan="5" class="history-empty">No questionnaires have been submitted yet.</td></tr>';
  } else {
    submissionBody.innerHTML = submissions.map(submission => {
      const level = submission.override || derivedLevel(submission.responses || []);
      const answers = questions.map((question,index) => `<li><strong>${escapeHtml(question[1])} · ${escapeHtml(question[0])}:</strong> ${escapeHtml(question[2])}<span>${escapeHtml((submission.responses || [])[index] || 'No')}</span></li>`).join('');
      const evidence = submission.evidence ? `<p><strong>Evidence / next-level actions:</strong> ${escapeHtml(submission.evidence)}</p>` : '';
      return `<tr>
        <td>${escapeHtml(formatHistoryTime(submission.savedAt))}</td>
        <td>${escapeHtml(submission.owner)}</td>
        <td>${escapeHtml(submission.submittedBy || submission.ownerEmail || '')}</td>
        <td><span class="level-badge" style="background:${levelColors[level] || '#dfe5ee'}">${escapeHtml(level)}</span></td>
        <td><details class="submission-answers"><summary>View saved answers</summary><ol>${answers}</ol>${evidence}</details></td>
      </tr>`;
    }).join('');
  }
  if (submissionSummary) submissionSummary.textContent = `${submissions.length} of latest 100 questionnaire submissions`;
}

document.getElementById('loginForm').addEventListener('submit', handleManualLogin);
document.getElementById('logoutBtn').addEventListener('click', logoutManualLogin);
document.getElementById('saveAssessment').addEventListener('click', saveAssessment);
document.getElementById('exportBtn')?.addEventListener('click', exportCsv);
document.getElementById('closeProjectModal').addEventListener('click', closeProjectModal);
document.getElementById('projectModal').addEventListener('click', event => {
  if (event.target.id === 'projectModal') closeProjectModal();
});
document.getElementById('manageOwnersBtn').addEventListener('click', openOwnerModal);
document.getElementById('closeOwnerModal').addEventListener('click', closeOwnerModal);
document.getElementById('ownerModal').addEventListener('click', event => {
  if (event.target.id === 'ownerModal') closeOwnerModal();
});
document.getElementById('ownerForm').addEventListener('submit', saveOwner);
document.getElementById('assessmentOwnerSelect').addEventListener('change', loadSignedOwner);
document.getElementById('showAddProject').addEventListener('click', showProjectForm);
document.getElementById('cancelAddProject').addEventListener('click', hideProjectForm);
document.getElementById('projectForm').addEventListener('submit', saveProject);
document.getElementById('clearHistoryBtn')?.addEventListener('click', clearActivityHistory);
document.addEventListener('keydown', event => {
  if (event.key === 'Escape') {
    closeProjectModal();
    closeOwnerModal();
  }
});

populateAssessmentOwnerSelect();
setMonthDefault();
renderQuestionList();
populateQuestionnaire();
resolveManualLogin();
paintOverview();
renderHistory();

function isSuperuser() {
  return signedInEmail.toLowerCase() === SUPERUSER_EMAIL;
}

function canManageOwner(owner) {
  return isSuperuser() || signedInOwner?.owner === owner;
}

function clearActivityHistory() {
  if (!isSuperuser()) return;
  if (!confirm('Clear the activity event log? Saved questionnaire submissions will remain in the archive.')) return;
  activityHistory = [];
  localStorage.setItem(historyStorageKey, JSON.stringify(activityHistory));
  renderHistory();
  showToast('Activity history cleared; questionnaire submissions retained');
}

function isLegacySeededAssessment(item) {
  const oldPrefill = Array.isArray(item.responses)
    && item.responses.length === 20
    && item.responses.slice(0, 12).every(answer => answer === 'Yes')
    && item.responses.slice(12).every(answer => answer === 'No');
  return !item.submissionId
    && !item.submittedBy
    && item.project === ''
    && item.worksheet === 'RPE PG NEO'
    && item.month === '2026-12'
    && oldPrefill;
}

const realAssessmentRecords = assessments.filter(item => !isLegacySeededAssessment(item));
if (realAssessmentRecords.length !== assessments.length) {
  assessments = realAssessmentRecords;
  localStorage.setItem(storageKey, JSON.stringify(assessments));
}
