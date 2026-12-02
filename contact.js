const contactDialog = document.getElementById('contact-dialog');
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
