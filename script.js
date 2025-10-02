// Simple in-memory & localStorage demo for FixGaff MVP
const JOBS_KEY = 'fixgaff_jobs_v1';
let jobs = JSON.parse(localStorage.getItem(JOBS_KEY) || '[]');

// Elements
const jobList = document.getElementById('jobList');
const btnCreateJob = document.getElementById('btnCreateJob');
const modal = document.getElementById('modal');
const closeModal = document.getElementById('closeModal');
const saveJobBtn = document.getElementById('saveJob');
const jobTitle = document.getElementById('jobTitle');
const jobDesc = document.getElementById('jobDesc');
const jobCategory = document.getElementById('jobCategory');
const jobPrice = document.getElementById('jobPrice');

const filterCategory = document.getElementById('filterCategory');
const searchInput = document.getElementById('search');

function saveJobs(){
  localStorage.setItem(JOBS_KEY, JSON.stringify(jobs));
}
function renderJobs(){
  const cat = filterCategory.value;
  const q = searchInput.value.trim().toLowerCase();
  jobList.innerHTML = '';
  const show = jobs.filter(j => {
    if(cat !== 'all' && j.category !== cat) return false;
    if(q && !(j.title.toLowerCase().includes(q) || j.desc.toLowerCase().includes(q))) return false;
    return true;
  });
  if(show.length === 0) jobList.innerHTML = `<p class="small-muted">No jobs yet</p>`;
  show.forEach(j => jobList.appendChild(jobCard(j)));
}
function jobCard(j){
  const el = document.createElement('div');
  el.className = 'job-card';
  const info = document.createElement('div');
  info.className = 'job-info';
  info.innerHTML = `<h3>${j.title}</h3><p class="small-muted">${j.desc}</p><small>${j.category} • £${j.price}</small>`;
  const meta = document.createElement('div');
  meta.className = 'job-meta';
  const status = document.createElement('div');
  status.className = 'status';
  status.textContent = j.status || 'open';
  meta.appendChild(status);

  // Buttons area
  const actions = document.createElement('div');
  actions.style.display = 'flex';
  actions.style.gap = '8px';
  // If open -> show "Make Offer" (simulate worker) and "Take" button
  if(j.status === 'open'){
    const take = document.createElement('button');
    take.className = 'btn btn-primary';
    take.textContent = 'Take Job';
    take.onclick = () => {
      // Simulate worker taking job, set proposed price
      const offered = prompt('Offer a price (£):', j.price);
      if(!offered) return;
      j.offer = Number(offered);
      j.worker = { name: 'Worker Joe', id: 'worker-1' }; // in MVP single sample worker
      j.status = 'pending';
      saveJobs(); renderJobs();
    };
    actions.appendChild(take);
  } else if (j.status === 'pending'){
    // show accept/reject for client
    const accept = document.createElement('button');
    accept.className = 'btn btn-primary';
    accept.textContent = 'Accept Offer';
    accept.onclick = () => {
      j.status = 'in_progress';
      // create a fake escrow value
      j.escrow = Math.round((j.offer || j.price) * 100) / 100;
      saveJobs(); renderJobs();
    };
    const reject = document.createElement('button');
    reject.className = 'btn btn-ghost';
    reject.textContent = 'Reject';
    reject.onclick = () => {
      j.status = 'open';
      delete j.offer; delete j.worker;
      saveJobs(); renderJobs();
    };
    actions.appendChild(accept); actions.appendChild(reject);
  } else if (j.status === 'in_progress'){
    const done = document.createElement('button');
    done.className = 'btn btn-primary';
    done.textContent = 'Mark Completed';
    done.onclick = () => {
      j.status = 'completed';
      j.completedAt = new Date().toISOString();
      saveJobs(); renderJobs();
    };
    actions.appendChild(done);
  } else if (j.status === 'completed'){
    const rate = document.createElement('button');
    rate.className = 'btn btn-primary';
    rate.textContent = 'Rate Worker';
    rate.onclick = () => {
      const r = prompt('Rate worker (1-5):');
      if(!r) return;
      j.rating = Number(r);
      j.review = prompt('Add a short review:') || '';
      // in real app, here we would release escrow to worker minus commission
      j.released = true;
      saveJobs(); renderJobs();
      alert('Thank you! Payment would be released to worker (simulated).');
    };
    actions.appendChild(rate);
  }

  meta.appendChild(actions);

  el.appendChild(info);
  el.appendChild(meta);
  return el;
}

// Modal controls
btnCreateJob.onclick = () => modal.classList.remove('hidden');
closeModal.onclick = () => modal.classList.add('hidden');
saveJobBtn.onclick = () => {
  const title = jobTitle.value.trim();
  const desc = jobDesc.value.trim();
  const category = jobCategory.value;
  const price = Number(jobPrice.value) || 0;
  if(!title || !desc){ alert('Please fill title and description'); return; }
  const newJob = {
    id: 'job_' + Date.now(),
    title, desc, category, price, status: 'open', postedAt: new Date().toISOString()
  };
  jobs.unshift(newJob);
  saveJobs();
  jobTitle.value='';jobDesc.value='';jobPrice.value='';
  modal.classList.add('hidden');
  renderJobs();
};

// Filters
filterCategory.onchange = renderJobs;
searchInput.oninput = renderJobs;

// Initialize demo data if first time
if(jobs.length === 0){
  jobs = [
    { id:'j1', title:'Fix leaky sink', desc:'Kitchen sink leaking when turn tap', category:'plumbing', price:60, status:'open' },
    { id:'j2', title:'Paint living room', desc:'2 coats, 20 sq m', category:'painting', price:150, status:'open' }
  ];
  saveJobs();
}
renderJobs();
