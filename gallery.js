(() => {
  const portfolio = document.querySelector('#portfolio');
  const toolbar = portfolio.querySelector('.gallery-toolbar');
  const switches = toolbar.querySelectorAll('.media-switch button');
  const [previous, next] = toolbar.querySelectorAll('.rail-controls button');
  const rails = portfolio.querySelectorAll('.media-rail');
  let activeRail = rails[0];

  function updateArrows() {
    previous.disabled = activeRail.scrollLeft <= 1;
    next.disabled = activeRail.scrollWidth - activeRail.clientWidth - activeRail.scrollLeft <= 1;
  }

  function selectRail(index) {
    activeRail = rails[index];
    rails.forEach((rail, i) => {
      rail.hidden = i !== index;
      switches[i].setAttribute('aria-pressed', String(i === index));
    });
    updateArrows();
  }

  function advance(direction) {
    const items = Array.from(activeRail.children);
    const start = activeRail.getBoundingClientRect().left;
    if (direction < 0) items.reverse();
    const target = items.find(item => (item.getBoundingClientRect().left - start) * direction > 2);
    if (target) activeRail.scrollBy({
      left: target.getBoundingClientRect().left - start,
      behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'
    });
  }

  toolbar.hidden = false;
  selectRail(0);
  switches.forEach((button, index) => button.addEventListener('click', () => selectRail(index)));
  previous.addEventListener('click', () => advance(-1));
  next.addEventListener('click', () => advance(1));
  rails.forEach(rail => rail.addEventListener('scroll', updateArrows));
  window.addEventListener('resize', updateArrows);
  const cards = document.querySelectorAll('.video-card');
  const visibility = new IntersectionObserver(entries => {
    for (const entry of entries) {
      const video = entry.target;
      if (entry.intersectionRatio < .5) video.pause();
      else if (!video.dataset.paused && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
        video.play().catch(() => {});
      }
    }
  }, { threshold: .5 });

  for (const card of cards) {
    const video = card.querySelector('video');
    video.muted = true;
    const label = card.getAttribute('aria-label');
    video.addEventListener('play', () => card.setAttribute('aria-label', label.replace('Reproduzir', 'Pausar')));
    video.addEventListener('pause', () => card.setAttribute('aria-label', label));
    card.addEventListener('click', () => {
      if (video.paused) {
        delete video.dataset.paused;
        video.play().catch(() => {});
      } else {
        video.dataset.paused = 'true';
        video.pause();
      }
    });
    visibility.observe(video);
  }

  const viewer = document.querySelector('.photo-viewer');
  if (typeof viewer.showModal !== 'function') return;

  const photos = Array.from(portfolio.querySelectorAll('.photo-grid a'));
  const image = viewer.querySelector('.viewer-image');
  let current = 0;

  function displayPhoto(index) {
    current = (index + photos.length) % photos.length;
    const link = photos[current];
    image.alt = link.querySelector('img').alt;
    image.src = link.href;
  }

  portfolio.addEventListener('click', event => {
    const index = photos.indexOf(event.target.closest('.photo-grid a'));
    if (index < 0 || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    displayPhoto(index);
    viewer.showModal();
  });
  viewer.addEventListener('click', event => {
    const control = event.target.closest('button');
    if (control?.hasAttribute('data-step')) {
      displayPhoto(current + Number(control.dataset.step));
    } else if (control || event.target === viewer) {
      viewer.close();
    }
  });
  viewer.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      displayPhoto(current + (event.key === 'ArrowLeft' ? -1 : 1));
    }
  });
})();
