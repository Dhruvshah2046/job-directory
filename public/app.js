const $ = id => document.getElementById(id);
const fields = ['cause', 'city', 'jobType'];
let page = 1;
let requestNumber = 0;

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}
function icon(name) {
  const node = element('span', 'material', name);
  node.setAttribute('aria-hidden', 'true');
  return node;
}
function meta(job) {
  const row = element('div', 'meta');
  for (const [symbol, value] of [['location_on', job.city], ['schedule', job.jobType], ['payments', job.salary]]) {
    if (!value) continue;
    const item = element('span');
    item.append(icon(symbol), document.createTextNode(value));
    row.append(item);
  }
  return row;
}
function card(job) {
  const article = element('article', 'card');
  const initials = job.organization.split(/\s+/).slice(0, 2).map(word => word[0]).join('').toUpperCase();
  const body = element('div', 'card-body');
  const title = element('h3');
  const link = element('a', '', job.title);
  link.href = '/jobs/' + encodeURIComponent(job._id);
  title.append(link);
  const tags = element('div', 'tags');
  tags.append(element('span', 'tag', job.cause));
  body.append(element('div', 'org', job.organization), title, meta(job), tags);
  article.append(element('div', 'avatar', initials), body);
  return article;
}
async function getJSON(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error('Request failed');
  return response.json();
}
async function loadFilters() {
  const data = await getJSON('/api/jobs/filters');
  for (const [field, values] of [['cause', data.causes], ['city', data.cities], ['jobType', data.jobTypes]]) {
    for (const value of values) $(field).add(new Option(value, value));
  }
}
function pagination(pages) {
  const nav = $('pagination');
  nav.replaceChildren();
  if (pages <= 1) return;
  const button = (label, target, disabled, current = false) => {
    const node = element('button', 'page', label);
    node.disabled = disabled;
    if (current) node.setAttribute('aria-current', 'page');
    node.addEventListener('click', () => { page = target; loadJobs(); });
    nav.append(node);
  };
  button('Previous', page - 1, page <= 1);
  for (let i = 1; i <= pages; i++) button(String(i), i, false, i === page);
  button('Next', page + 1, page >= pages);
}
async function loadJobs() {
  $('reset').disabled = !fields.some(field => $(field).value);
  const request = ++requestNumber;
  const params = new URLSearchParams({ page, limit: 6 });
  for (const field of fields) if ($(field).value) params.set(field, $(field).value);
  $('cards').replaceChildren(element('p', 'notice', 'Loading jobs…'));
  $('pagination').replaceChildren();
  $('count').textContent = '';
  try {
    const data = await getJSON('/api/jobs?' + params);
    if (request !== requestNumber) return;
    $('count').textContent = data.total + (data.total === 1 ? ' position' : ' positions');
    $('cards').replaceChildren(...(data.jobs.length ? data.jobs.map(card) : [element('p', 'notice', 'No jobs match these filters.')]));
    pagination(data.pages);
  } catch {
    if (request === requestNumber) $('cards').replaceChildren(element('p', 'notice', 'Could not load jobs. Please refresh to try again.'));
  }
}
async function showDetails(id) {
  $('hero').hidden = true;
  $('directory').hidden = true;
  const details = $('details');
  details.hidden = false;
  details.append(element('p', 'notice', 'Loading job…'));
  try {
    const job = await getJSON('/api/jobs/' + encodeURIComponent(id));
    const back = element('a', '', '← Back to job directory');
    back.href = '/';
    const panel = element('article', 'detail-panel');
    panel.append(element('div', 'eyebrow', job.cause.toUpperCase()), element('h1', '', job.title),
      element('p', 'org', job.organization), meta(job), element('h2', '', 'About the role'),
      element('p', '', job.description), element('h2', '', 'Responsibilities'));
    const list = element('ul');
    for (const responsibility of job.responsibilities) list.append(element('li', '', responsibility));
    panel.append(list, element('h2', '', 'About the organization'), element('p', '', job.organizationInfo));
    const actions = element('div', 'actions');
    const apply = element('a', 'action primary', 'Apply Now');
    apply.href = '/apply/' + encodeURIComponent(job._id);
    const share = element('button', 'action', 'Share');
    share.addEventListener('click', async () => {
      try {
        if (navigator.share) await navigator.share({ title: job.title, url: location.href });
        else { await navigator.clipboard.writeText(location.href); share.textContent = 'Link copied'; }
      } catch { share.textContent = 'Share unavailable'; }
    });
    actions.append(apply, share);
    panel.append(actions);
    details.replaceChildren(back, panel);
    document.title = job.title + ' | HireNGO';
  } catch {
    const back = element('a', '', '← Back to job directory');
    back.href = '/';
    details.replaceChildren(back, element('p', 'notice', 'Job not found or unavailable.'));
  }
}

async function showApplication(id) {
  $('hero').hidden = true;
  $('directory').hidden = true;
  $('application').hidden = false;
  $('applyForm').hidden = true;
  try {
    const job = await getJSON('/api/jobs/' + encodeURIComponent(id));
    $('backToJob').href = '/jobs/' + job._id;
    $('applyRole').textContent = job.title + ' - ' + job.organization;
    document.title = 'Apply | HireNGO';
    $('applyForm').hidden = false;
    $('applyForm').addEventListener('submit', event => {
      event.preventDefault();
      $('applyForm').hidden = true;
      $('confirmation').hidden = false;
    });
  } catch {
    $('applyRole').textContent = 'Job not found or unavailable.';
  }
}

const applicationMatch = location.pathname.match(/^\/apply\/([^/]+)\/?$/);
const match = location.pathname.match(/^\/jobs\/([^/]+)\/?$/);
if (applicationMatch) showApplication(applicationMatch[1]);
else if (match) showDetails(match[1]);
else {
  for (const field of fields) $(field).addEventListener('change', () => { page = 1; loadJobs(); });
  $('reset').addEventListener('click', () => {
    for (const field of fields) $(field).value = '';
    page = 1;
    loadJobs();
  });
  loadFilters().catch(() => {});
  loadJobs();
}
