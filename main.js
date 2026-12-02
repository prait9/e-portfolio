// Navigation, project previews, skills orbit, and current year.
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
  const projectDescription = document.getElementById('project-description');
  const projectArt = projectPreview.querySelector('.project-preview-art');
  const projectLinks = projectPreview.querySelectorAll('[data-project-link]');
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let projectAnimation;

  document.querySelectorAll('.project-card').forEach(card => {
    card.addEventListener('click', () => {
      const source = card.getBoundingClientRect();
      projectTitle.textContent = card.getAttribute('aria-label');
      const isRoblox = card.hasAttribute('data-roblox-project');
      projectDescription.textContent = card.dataset.description || '';
      projectDescription.hidden = !projectDescription.textContent;
      projectArt.replaceChildren(card.querySelector('.project-cover').cloneNode(true));
      projectLinks.forEach(link => {
        const kind = link.dataset.projectLink;
        const url = card.dataset[kind];
        if (kind === 'live') {
          link.textContent = isRoblox ? 'Play on Roblox' : 'Live project';
        }
        link.hidden = isRoblox && !url;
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

  function createOrbitFrames(anchors, home, width, height) {
    const nextSlot = slot => (slot + 1) % anchors.length;
    const destination = home.slice(1).concat(home[0]);
    const gap = 1;

    function overlapInterval(start, end, clearance) {
      if (start === end) return Math.abs(start) < clearance ? [0, 1] : [1, 0];
      const first = (-clearance - start) / (end - start);
      const last = (clearance - start) / (end - start);
      return [Math.max(0, Math.min(first, last)), Math.min(1, Math.max(first, last))];
    }

    function pathsOverlap(start, end, otherStart, otherEnd) {
      const x = overlapInterval(start.x - otherStart.x, end.x - otherEnd.x, width + gap);
      const y = overlapInterval(start.y - otherStart.y, end.y - otherEnd.y, height + gap);
      return Math.max(x[0], y[0]) < Math.min(x[1], y[1]);
    }

    // Slide into open slots in waves, letting neighboring boxes join when their paths are clear.
    const poses = [home];
    let current = home;
    while (current.some((slot, index) => slot !== destination[index])) {
      const next = [...current];
      let added;
      do {
        added = false;
        current.forEach((slot, index) => {
          if (slot === destination[index] || next[index] !== slot) return;
          const target = nextSlot(slot);
          if (next.includes(target)) return;
          if (current.some((other, neighbor) => neighbor !== index &&
            pathsOverlap(anchors[slot], anchors[target], anchors[other], anchors[next[neighbor]]))) return;
          next[index] = target;
          added = true;
        });
      } while (added);

      if (next.every((slot, index) => slot === current[index])) return null;
      poses.push(next);
      current = next;
    }

    const order = home.flatMap((_, index) => poses.slice(0, -1).map(phase => phase[index]));
    order.push(order[0]);
    return order.map(slot => ({
      transform: `translate(${anchors[slot].x}px, ${anchors[slot].y}px)`,
      easing: 'ease-in-out'
    }));
  }

function setUpSkillsOrbit() {
    const grid = document.querySelector('#skills .skills-logo-grid');
    const slots = Array.from(grid.children);
    const home = slots.flatMap((slot, index) => slot.classList.contains('skill-logo') ? [index] : []);
    const tiles = home.map(index => slots[index]);
    const duration = 60000;
    let animations = [];

    function layOutOrbit() {
      const time = (animations[0]?.currentTime || 0) % duration;
      animations.forEach(animation => animation.cancel());
      animations = [];
      grid.classList.remove('skills-orbit-running');
      if (reduceMotion.matches || !grid.offsetWidth) return;

      const anchors = slots.map(slot => {
        const { left, top } = getComputedStyle(slot);
        return { x: parseFloat(left), y: parseFloat(top) };
      });
      const { width, height } = tiles[0].getBoundingClientRect();
      const frames = createOrbitFrames(anchors, home, width, height);
      if (!frames) return;

      grid.classList.add('skills-orbit-running');
      animations = tiles.map((tile, index) => {
        const animation = tile.animate(frames, {
          duration,
          delay: -index * duration / tiles.length,
          iterations: Infinity,
          fill: 'both'
        });
        animation.currentTime = time;
        return animation;
      });
    }

    reduceMotion.addEventListener('change', layOutOrbit);
    new ResizeObserver(layOutOrbit).observe(grid);
  }

  setUpSkillsOrbit();

})();
