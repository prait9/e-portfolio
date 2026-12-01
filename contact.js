const contactDialog = document.getElementById('contact-dialog');
const contactForm = document.getElementById('contact-form');
const contactStatus = document.getElementById('contact-status');
let contactOpener;
document.querySelectorAll('.contact-trigger').forEach(button => {
  button.addEventListener('click', () => {
    contactOpener = button;
    contactDialog.showModal();
    document.body.classList.add('dialog-open');
    document.querySelector('nav').classList.remove('open');
    document.querySelector('.menu').setAttribute('aria-expanded', 'false');
  });
});
contactDialog.querySelector('.dialog-close').addEventListener('click', () => contactDialog.close());
contactDialog.addEventListener('click', event => {
  const rect = contactDialog.getBoundingClientRect();
  if (event.target === contactDialog && (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom)) contactDialog.close();
});
contactDialog.addEventListener('close', () => {
  document.body.classList.remove('dialog-open');
  contactOpener?.focus();
});
contactForm.addEventListener('submit', async event => {
  event.preventDefault();
  if (!contactForm.reportValidity()) return;
  if (location.protocol === 'file:') {
    contactStatus.textContent = 'To submit the form, open the website through a local server or visit the hosted site. You can also email me directly using the address below.';
    contactStatus.dataset.state = 'error';
    return;
  }
  const button = contactForm.querySelector('[type="submit"]');
  if (button.disabled) return;
  button.disabled = true;
  button.textContent = 'Sending…';
  contactForm.setAttribute('aria-busy', 'true');
  contactStatus.textContent = '';
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 20000);
  try {
    const data = Object.fromEntries(new FormData(contactForm));
    data._replyto = data.email;
    const response = await fetch(contactForm.action, {
      method: 'POST',
      headers: {'Content-Type': 'application/json', 'Accept': 'application/json'},
      body: JSON.stringify(data),
      signal: controller.signal
    });
    const result = await response.json();
    if (!response.ok || !(result.success === true || result.success === 'true')) throw new Error('Submission rejected');
    contactStatus.dataset.state = 'success';
    contactStatus.textContent = 'Your message was accepted for delivery. Thanks for getting in touch!';
    contactForm.reset();
  } catch {
    contactStatus.dataset.state = 'error';
    contactStatus.textContent = 'Delivery could not be confirmed. Your message is still in the form. Try again or email me directly using the address below.';
  } finally {
    clearTimeout(timeout);
    button.disabled = false;
    button.textContent = 'Send message ↗';
    contactForm.removeAttribute('aria-busy');
  }
});
