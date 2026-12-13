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

  function setUpProjectPreviews() {
    const projectPreview = document.getElementById('project-preview');
    if (!projectPreview) return;

    const projectTitle = document.getElementById('project-title');
    const projectDescription = document.getElementById('project-description');
    const projectGameplay = document.getElementById('project-gameplay');
    const projectArt = projectPreview.querySelector('.project-preview-art');
    const projectDetails = projectPreview.querySelector('.project-details');
    const projectLinks = projectPreview.querySelectorAll('[data-project-link]');
    const projectActions = projectPreview.querySelector('.project-links');
    const githubLink = projectPreview.querySelector('.project-github-link');
    const playButton = projectPreview.querySelector('.project-play');
    const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
    let projectAnimation;

    document.querySelectorAll('.project-card').forEach(card => {
      card.addEventListener('click', () => {
        const source = card.getBoundingClientRect();
        const title = card.getAttribute('aria-label');
        projectPreview.setAttribute('aria-label', title);
        const isRoblox = card.hasAttribute('data-roblox-project');
        projectDescription.textContent = card.dataset.description || '';
        projectDescription.hidden = !projectDescription.textContent;
        projectGameplay.textContent = card.dataset.gameplay || '';
        projectGameplay.hidden = !projectGameplay.textContent;
        const details = document.getElementById(card.dataset.details || '');
        projectDetails.replaceChildren();
        if (details) projectDetails.append(details.content.cloneNode(true));
        projectDetails.hidden = !details;
        const previewCover = card.querySelector('.project-cover').cloneNode(true);
        projectTitle.hidden = Boolean(previewCover.querySelector('.project-cover-title'));
        projectTitle.textContent = projectTitle.hidden ? '' : title;
        projectArt.replaceChildren(previewCover);
        playButton.hidden = !isRoblox || Boolean(card.dataset.live);
        if (isRoblox) {
          projectActions.append(githubLink);
        } else {
          projectTitle.before(githubLink);
        }
        projectLinks.forEach(link => {
          const kind = link.dataset.projectLink;
          const url = card.dataset[kind];
          if (kind === 'live') {
            link.textContent = isRoblox ? 'Play on Roblox' : 'Website';
            link.classList.toggle('project-play', isRoblox);
          }
          link.hidden = !url && (kind !== 'live' || isRoblox || !projectDescription.hidden || !projectDetails.hidden);
          if (url) {
            link.href = url;
            link.removeAttribute('aria-disabled');
          } else {
            link.removeAttribute('href');
            link.setAttribute('aria-disabled', 'true');
          }
        });

        projectPreview.showModal();
        projectPreview.scrollTop = 0;
        projectAnimation?.cancel();
        if (reduceMotion.matches) return;

        const target = projectPreview.getBoundingClientRect();
        // Start the preview at the card's center and grow into the dialog.
        const x = source.left + source.width / 2 - target.left - target.width / 2;
        const y = source.top + source.height / 2 - target.top - target.height / 2;
        const scaleX = source.width / target.width;
        const scaleY = previewCover.querySelector('img') ? scaleX : source.height / target.height;
        projectAnimation = projectPreview.animate([
          { transform: `translate(${x}px, ${y}px) scale(${scaleX}, ${scaleY})` },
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
  }

  setUpProjectPreviews();

  const sectionLinks = Array.from(navigation.querySelectorAll('a[href^="#"]'));
  if (sectionLinks.length) {
    const sectionObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        sectionLinks.forEach(link => {
          link.classList.toggle('active', link.hash === '#' + entry.target.id);
        });
      });
    }, { rootMargin: '-15% 0px -60% 0px' });

    document.querySelectorAll('main > section[id]').forEach(section => {
      sectionObserver.observe(section);
    });
  }


  function createWideOrbitPoints(width, height, cardWidth, cardHeight) {
    const halfWidth = (width - cardWidth) / 2 - 7;
    const halfHeight = (height - cardHeight) / 2 - 8;
    const samples = 240;
    return Array.from({ length: samples }, (_, index) => {
      const angle = Math.PI / 2 + 2 * Math.PI * index / samples;
      return [
        width / 2 + halfWidth * Math.sin(angle),
        height / 2 + halfHeight * Math.sin(2 * angle),
        index === samples / 4 || index === 3 * samples / 4
      ];
    });
  }


  function createCompactOrbitPoints(width, height, cardWidth, cardHeight, vertical) {
    const along = vertical ? height : width;
    const across = vertical ? width : height;
    const tileAlong = vertical ? cardHeight : cardWidth;
    const tileAcross = vertical ? cardWidth : cardHeight;
    const outer = tileAlong / 2 + 6;
    const inner = along / 2 - tileAlong / 2 - 12;
    const otherInner = along - inner;
    const top = tileAcross / 2 + 6;
    const bottom = across - top;
    const waist = tileAcross * .72;
    const upperWaist = across / 2 - waist;
    const lowerWaist = across / 2 + waist;
    if (inner <= outer || upperWaist <= top) return null;
    const corners = [
      [outer,top], [inner,top], [inner,upperWaist], [otherInner,lowerWaist],
      [otherInner,bottom], [along-outer,bottom], [along-outer,top], [otherInner,top],
      [otherInner,upperWaist], [inner,lowerWaist], [inner,bottom], [outer,bottom]
    ];
    const inward = (corner, anchor) => corner.map((value, axis) => {
      const delta = anchor[axis] - value;
      const radius = axis ? tileAcross : tileAlong;
      return value + Math.sign(delta) * Math.min(radius, Math.abs(delta) * .46);
    });
    return corners.flatMap((corner, index) => {
      const start = inward(corner, corners[(index + corners.length - 1) % corners.length]);
      const end = inward(corner, corners[(index + 1) % corners.length]);
      const arc = Array.from({ length: 17 }, (_, step) => {
        const t = step / 16;
        const u = 1 - t;
        const bend = axis => u * u * start[axis] + 2 * t * u * corner[axis] + t * t * end[axis];
        return vertical ? [bend(1), bend(0)] : [bend(0), bend(1)];
      });
      if (index === 2 || index === 8) arc.push([width / 2, height / 2, true]);
      return arc;
    });
  }

  function createOrbitPath(width, height, cardWidth, cardHeight, vertical, count) {
    const wide = !vertical && width >= 1280;
    const points = wide
      ? createWideOrbitPoints(width, height, cardWidth, cardHeight)
      : createCompactOrbitPoints(width, height, cardWidth, cardHeight, vertical);
    if (!points) return null;
    points.push(points[0]);

    let distance = 0;
    const track = points.flatMap((point, index) => {
      if (!index) return [{ x: point[0], y: point[1], distance: 0 }];
      const previous = points[index - 1];
      const length = Math.hypot(point[0] - previous[0], point[1] - previous[1]);
      const steps = Math.ceil(length / 6);
      return Array.from({ length: steps }, (_, step) => {
        const t = (step + 1) / steps;
        distance += length / steps;
        return {
          x: previous[0] + (point[0] - previous[0]) * t,
          y: previous[1] + (point[1] - previous[1]) * t,
          distance,
          crossing: point[2] && step + 1 === steps
        };
      });
    });

    const [first, second] = track.filter(point => point.crossing);
    const approach = (vertical ? .86 : .9) * (cardWidth + cardHeight) * (wide ? 1 : 1.2);
    const cruise = 24;
    let duration = 0;
    track.forEach((point, index) => {
      const previous = track[index - 1];
      if (previous) {
        const middle = (previous.distance + point.distance) / 2;
        const toCrossing = Math.min(Math.abs(middle - first.distance), Math.abs(middle - second.distance));
        const approachProgress = Math.max(0, Math.min(1, (approach - toCrossing) / (approach * .42)));
        const crossingSpeed = 1 + 1.4 * approachProgress ** 2 * (3 - 2 * approachProgress);
        const dx = Math.abs(point.x - previous.x);
        const dy = Math.abs(point.y - previous.y);
        // Upright boxes need more clearance on the tighter diagonal turns.
        const diagonal = 2 * Math.min(dx, dy) / (dx + dy || 1);
        const turnSpeed = 1 + (wide ? .32 : 1.6) * diagonal;
        const speed = cruise * Math.max(crossingSpeed, turnSpeed);
        duration += (point.distance - previous.distance) / speed;
      }
      point.time = duration;
    });

    // A half-slot offset between traversals makes arrivals at the crossing alternate.
    const extra = duration / (2 * count);
    const firstLobe = second.time - first.time;
    const longer = (duration / 2 + extra) / firstLobe;
    const shorter = (duration / 2 - extra) / (duration - firstLobe);
    let elapsed = 0;
    let maxSpeed = 0;
    track.forEach((point, index) => {
      const previous = track[index - 1];
      if (previous) {
        const scale = point.distance > first.distance && point.distance <= second.distance ? longer : shorter;
        const time = (point.time - previous.time) * scale;
        elapsed += time;
        maxSpeed = Math.max(maxSpeed, (point.distance - previous.distance) / time);
      }
      point.elapsed = elapsed;
    });
    return { track, distance, duration: elapsed, maxSpeed };
  }

  function orbitPosition({ track, duration }, time) {
    const offset = time % duration;
    let low = 0;
    let high = track.length - 1;
    while (high - low > 1) {
      const mid = Math.floor((low + high) / 2);
      if (track[mid].elapsed <= offset) low = mid;
      else high = mid;
    }
    const start = track[low];
    const end = track[high];
    const t = (offset - start.elapsed) / (end.elapsed - start.elapsed);
    return { x: start.x + (end.x - start.x) * t, y: start.y + (end.y - start.y) * t, distance: start.distance + (end.distance - start.distance) * t };
  }

  function orbitHasRoom(path, count, cardWidth, cardHeight, areas) {
    const spacing = path.duration / count;
    const samples = 80;
    // Each box moves by at most one sample interval between the checks around it.
    const gap = 2 + path.maxSpeed * spacing / samples;
    for (let sample = 0; sample < samples; sample++) {
      const positions = Array.from({ length: count }, (_, index) =>
        orbitPosition(path, spacing * (index + sample / samples))
      );
      for (const point of positions) {
        if (areas.some(area => Math.abs(point.x - area.x) < (cardWidth + area.width) / 2 + gap &&
          Math.abs(point.y - area.y) < (cardHeight + area.height) / 2 + gap)) return false;
      }
      for (let first = 0; first < count; first++) {
        for (let second = first + 1; second < count; second++) {
          const a = positions[first];
          const b = positions[second];
          if (Math.abs(a.x - b.x) < cardWidth + gap && Math.abs(a.y - b.y) < cardHeight + gap) return false;
        }
      }
    }
    return true;
  }


  function setUpSkillsOrbit() {
    if (!CSS.supports('offset-path', 'path("M 0 0 L 1 1")') || !CSS.supports('animation-timing-function', 'linear(0, 1)')) return;

    const grid = document.querySelector('#skills .skills-logo-grid');
    if (!grid) return;

    const showcase = grid.parentElement;
    const lobes = Array.from(showcase.querySelectorAll('.skills-extra-lobe'));
    const tiles = Array.from(grid.children);
    let lastWidth = 0;

    tiles.forEach((tile, index) => tile.style.setProperty('--skills-orbit-phase', index / tiles.length));

    new ResizeObserver(() => {
      const width = showcase.clientWidth;
      if (!width || width === lastWidth) return;
      lastWidth = width;
      grid.classList.add('skills-orbit-running');

      const { width: cardWidth, height: cardHeight } = tiles[0].getBoundingClientRect();
      const vertical = cardHeight < 80;
      showcase.style.setProperty('--skills-card-width', cardWidth + 'px');
      const boxes = lobes.map(lobe => {
        const { width, height } = lobe.getBoundingClientRect();
        return { width, height };
      });
      let height = vertical ? 960 : 680;
      let path;
      for (; height <= 1750; height += 12) {
        const candidate = createOrbitPath(width, height, cardWidth, cardHeight, vertical, tiles.length);
        if (!candidate) break;
        const areas = boxes.map((box, index) => {
          const quarter = index === 0 ? .25 : .75;
          return { ...box, x: width * (vertical ? .5 : quarter), y: height * (vertical ? quarter : .5) };
        });
        if (orbitHasRoom(candidate, tiles.length, cardWidth, cardHeight, areas)) {
          path = candidate;
          break;
        }
      }

      if (!path) {
        grid.classList.remove('skills-orbit-running');
        showcase.style.removeProperty('--skills-orbit-height');
        return;
      }

      const points = path.track.slice(0, -1).map(({ x, y }) => x.toFixed(3) + ' ' + y.toFixed(3));
      showcase.style.setProperty('--skills-orbit-height', height + 'px');
      grid.style.setProperty('--skills-orbit-path', 'path("M ' + points.join(' L ') + ' Z")');
      grid.style.setProperty('--skills-orbit-duration', path.duration + 's');
      const stops = path.track.map(point =>
        (point.distance / path.distance).toFixed(7) + ' ' + (point.elapsed / path.duration * 100).toFixed(6) + '%'
      );
      grid.style.setProperty('--skills-orbit-timing', 'linear(' + stops.join(', ') + ')');
      tiles.forEach((tile, index) => {
        const position = orbitPosition(path, path.duration * index / tiles.length);
        tile.style.setProperty('--skills-orbit-start', position.distance / path.distance * 100 + '%');
      });
    }).observe(showcase);
  }

  setUpSkillsOrbit();

})();
