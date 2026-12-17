/* Core interactions work independently of motion enhancement. */
const list = document.querySelector('#service-list');
const rows = [...list.querySelectorAll('.service')];
const filters = [...document.querySelectorAll('[data-filter]')];
function filterServices(category, instant = false) {
  if (window.SiteMotion) return SiteMotion.filter(category, instant);
  filters.forEach(button => {
    const active = button.dataset.filter === category;
    button.classList.toggle('active', active);
    button.setAttribute('aria-pressed', String(active));
  });
  rows.forEach(row => { row.hidden = category !== 'all' && row.dataset.category !== category; });
  return Promise.resolve();
}
filters.forEach(button => {
  button.setAttribute('aria-pressed', String(button.classList.contains('active')));
  button.addEventListener('click', () => filterServices(button.dataset.filter));
});
list.addEventListener('click', event => {
  const link = event.target.closest('.choose');
  if (link) {
    service.value = link.closest('.service').querySelector('h3').textContent;
    service.dispatchEvent(new Event('change'));
  }
});
function openService(id, { behavior = 'auto' } = {}) {
  const details = document.getElementById(id);
  if (!details?.classList.contains('service')) return false;
  // Instant filtering/opening avoids competing layout and anchor animations.
  filterServices('all', true);
  if (window.SiteMotion) SiteMotion.open(details);
  else details.open = true;
  requestAnimationFrame(() => details.scrollIntoView({ behavior, block: 'start' }));
  return true;
}
window.SiteServices = { openService };
function revealHash() {
  openService(location.hash.slice(1));
}
addEventListener('hashchange', revealHash);
addEventListener('popstate', revealHash);
revealHash();

const inquiryForm = document.querySelector('#inquiry-form');
const submitButton = inquiryForm.querySelector('button[type="submit"]');
const submitLabel = submitButton.querySelector('.submit-label');
const formStatus = document.querySelector('#form-status');
const service = inquiryForm.elements.service;
const goal = inquiryForm.elements.goal;
const {choices,examples} = JSON.parse(document.getElementById('brief-data').textContent);
const query = new URLSearchParams(location.search);
const example = Object.hasOwn(examples,query.get('example')) ? examples[query.get('example')] : null;
const offer = Object.hasOwn(choices,query.get('service')) ? choices[query.get('service')] : '';
const chat = document.querySelector('.direct-contact .chat');
const genericChat = chat.href;
function updateChat() {
  const url = new URL(genericChat);
  if (service.selectedIndex > 0) {
    const topic = service.value==='Agency partnership'?'a potential development partnership with your team':service.value+' for my business';
    url.searchParams.set('text',"Hello Dropdown Digital, I'd like to discuss "+topic+".");
  }
  chat.href=url.href;
}
if (!service.selectedIndex && (example || offer)) service.value=example?.[1] || offer;
if (!goal.value && example) goal.value="I'm interested in building something similar to the "+example[0]+" experience for my business.";
updateChat();
service.addEventListener('change',()=>{
  updateChat();
  window.studioEvent?.('select_service',{service:service.selectedIndex});
});
inquiryForm.addEventListener('focusin',()=>window.studioEvent?.('start_inquiry'),{once:true});
inquiryForm.addEventListener('input',event=>{
  const field=event.target;
  field.setCustomValidity('');
  if (field.required && !field.value.trim()) field.setCustomValidity('Please complete this field.');
  if (field.type==='email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(field.value)) field.setCustomValidity('Enter a complete email address.');
  field.setAttribute('aria-invalid',String(!field.validity.valid));
});
let submitting = false;
let submissionId = '';
submitButton.disabled = false;
inquiryForm.addEventListener('submit', async event => {
  event.preventDefault();
  if (submitting || !inquiryForm.reportValidity()) return;
  if (!/^https?:$/.test(location.protocol)) {
    formStatus.textContent = 'Please open the website to send your inquiry. This downloaded preview cannot submit it.';
    return;
  }
  submitting = true;
  submitButton.disabled = true;
  submitLabel.textContent = 'Sending…';
  inquiryForm.setAttribute('aria-busy', 'true');
  formStatus.textContent = 'Sending your inquiry…';
  formStatus.dataset.state = 'pending';
  submissionId ||= globalThis.crypto?.randomUUID?.() || '';
  const payload = {...Object.fromEntries(new FormData(inquiryForm)), submissionId,
    project:example?.[0]||'', source:document.referrer.startsWith(location.origin+'/') ? new URL(document.referrer).pathname : '/',
    campaign:window.studioCampaign || ''};
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 30000);
  try {
    const response = await fetch('/api/inquiry', {
      method: 'POST', headers: {'Content-Type': 'application/json'},
      body: JSON.stringify(payload), signal: controller.signal
    });
    const result = await response.json();
    if (!response.ok || result.ok !== true) {
      formStatus.textContent = typeof result.message === 'string' ? result.message : 'We couldn’t confirm your inquiry was saved. Please try again.';
      formStatus.dataset.state = 'error';
      return;
    }
    formStatus.textContent = 'Thank you. Your inquiry has been received. We’ll contact you using the details you provided.';
    formStatus.dataset.state = 'success';
    window.studioEvent?.('generate_lead',{service:service.selectedIndex},submissionId);
    inquiryForm.reset();
    updateChat();
    submissionId = '';
    window.SiteMotion?.enter(formStatus, 0, 4);
  } catch {
    formStatus.textContent = 'We couldn’t confirm your inquiry was saved. Your entries are still here. Please check your connection and try again.';
    formStatus.dataset.state = 'error';
  } finally {
    clearTimeout(timeout);
    submitting = false;
    submitButton.disabled = false;
    submitLabel.textContent = 'Send inquiry';
    inquiryForm.removeAttribute('aria-busy');
  }
});
