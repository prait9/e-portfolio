// Navigation, current year, and local portrait preview.
(() => {
  const menu = document.querySelector('.menu');
  const navigation = document.getElementById('navigation');

  function closeMenu() {
    navigation.classList.remove('open');
    menu.setAttribute('aria-expanded', 'false');
  }

  menu.addEventListener('click', () => {
    const open = navigation.classList.toggle('open');
    menu.setAttribute('aria-expanded', String(open));
  });

  navigation.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', closeMenu);
  });

  document.getElementById('year').textContent = new Date().getFullYear();

  const projectPreview = document.getElementById('project-preview');
  const projectTitle = document.getElementById('project-title');
  const projectArt = projectPreview.querySelector('.project-preview-art');
  const projectLinks = projectPreview.querySelectorAll('[data-project-link]');
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let projectAnimation;

  document.querySelectorAll('.project-card').forEach(card => {
    card.addEventListener('click', () => {
      const source = card.getBoundingClientRect();
      projectTitle.textContent = card.getAttribute('aria-label');
      projectArt.replaceChildren(card.querySelector('.project-cover').cloneNode(true));
      projectLinks.forEach(link => {
        const url = card.dataset[link.dataset.projectLink];
        if (url) {
          link.href = url;
          link.removeAttribute('aria-disabled');
        } else {
          link.removeAttribute('href');
          link.setAttribute('aria-disabled', 'true');
        }
      });

      projectPreview.showModal();
      projectAnimation?.cancel();
      if (reduceMotion.matches) return;

      const target = projectPreview.getBoundingClientRect();
      // Start the preview at the card's center and grow into the dialog.
      const x = source.left + source.width / 2 - target.left - target.width / 2;
      const y = source.top + source.height / 2 - target.top - target.height / 2;
      projectAnimation = projectPreview.animate([
        { transform: `translate(${x}px, ${y}px) scale(${source.width / target.width}, ${source.height / target.height})` },
        { transform: 'none' }
      ], { duration: 360, easing: 'cubic-bezier(.2,.8,.2,1)' });
    });
  });

  projectPreview.addEventListener('click', event => {
    if (event.target !== projectPreview) return;
    const bounds = projectPreview.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right ||
        event.clientY < bounds.top || event.clientY > bounds.bottom) {
      projectPreview.close();
    }
  });

  const photoInput = document.getElementById('photo-input');
  const portrait = document.querySelector('.portrait');
  let photoUrl;

  document.getElementById('choose-photo').addEventListener('click', () => {
    photoInput.click();
  });

  photoInput.addEventListener('change', () => {
    const file = photoInput.files[0];
    if (!file || !file.type.startsWith('image/')) return;

    if (photoUrl) URL.revokeObjectURL(photoUrl);
    photoUrl = URL.createObjectURL(file);

    let image = portrait.querySelector('img');
    if (!image) {
      image = document.createElement('img');
      image.alt = 'Portrait of Prait Kirilo';
      portrait.appendChild(image);
    }

    image.src = photoUrl;
    image.title = 'Photo preview. To keep the photo on the site, add it to the website files.';
  });

  const sectionObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      navigation.querySelectorAll('a').forEach(link => {
        link.classList.toggle('active', link.hash === `#${entry.target.id}`);
      });
    });
  }, { rootMargin: '-15% 0px -60% 0px' });

  document.querySelectorAll('main > section[id], footer').forEach(section => {
    sectionObserver.observe(section);
  });
})();
