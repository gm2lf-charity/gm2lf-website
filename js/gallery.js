(() => {
  'use strict';
  const section = document.getElementById('gallery');
  if (!section) return;
  const grid = document.getElementById('gallery-grid');
  const empty = document.getElementById('gallery-empty');
  const back = document.getElementById('gallery-back');
  const heading = document.getElementById('gallery-heading');
  const description = document.getElementById('gallery-description');
  const lightbox = document.getElementById('gallery-lightbox');
  const image = lightbox.querySelector('img');
  const caption = lightbox.querySelector('.lightbox-caption');
  const albums = Array.isArray(window.GM2LF_GALLERY) ? window.GM2LF_GALLERY : [];
  let level = 'home', active = null, photoIndex = 0, previousFocus = null;
  const make = (tag, className, text) => {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (text != null) el.textContent = text;
    return el;
  };
  function tile(src, title, subtitle, click) {
    const button = make('button', 'gm-gallery-card');
    button.type = 'button';
    if (src) { const img = make('img'); img.src = src; img.alt = ''; img.loading = 'lazy'; button.append(img); }
    else button.append(make('div', 'gm-gallery-placeholder', 'Community Events'));
    const label = make('span', 'gm-gallery-card-title', title);
    button.append(label);
    if (subtitle) button.append(make('span', 'gm-gallery-card-subtitle', subtitle));
    button.addEventListener('click', click);
    return button;
  }
  function render() {
    grid.replaceChildren();
    back.hidden = level === 'home';
    empty.hidden = true;
    if (level === 'home') {
      heading.textContent = 'GM2LF in pictures';
      description.textContent = 'Explore our community events and photographs.';
      const cover = albums.find(a => a.cover)?.cover || '';
      grid.append(tile(cover, 'Community Events', 'View our event galleries', () => { level = 'albums'; render(); }));
    } else if (level === 'albums') {
      heading.textContent = 'Community Events';
      description.textContent = 'Choose an event to view its photographs.';
      albums.forEach(a => grid.append(tile(a.cover, a.name, `${a.photos.length} photograph${a.photos.length === 1 ? '' : 's'}`, () => { active = a; level = 'photos'; render(); })));
      if (!albums.length) { empty.textContent = 'No event folders have been published yet.'; empty.hidden = false; }
    } else {
      heading.textContent = active.name;
      description.textContent = 'Select a photograph to enlarge it.';
      active.photos.forEach((p, i) => grid.append(tile(p.src, p.name.replace(/[-_]/g, ' '), '', () => open(i))));
    }
  }
  back.addEventListener('click', () => { level = level === 'photos' ? 'albums' : 'home'; render(); });
  function show() {
    const p = active.photos[photoIndex];
    image.src = p.src; image.alt = p.name;
    caption.textContent = `${p.name.replace(/[-_]/g, ' ')} (${photoIndex + 1} of ${active.photos.length})`;
  }
  function open(index) {
    previousFocus = document.activeElement;
    photoIndex = index; show(); lightbox.hidden = false;
    lightbox.querySelector('.lightbox-close').focus();
    document.body.style.overflow = 'hidden';
  }
  function close() {
    lightbox.hidden = true; document.body.style.overflow = '';
    if (previousFocus && previousFocus.isConnected) previousFocus.focus();
  }
  function move(step) { photoIndex = (photoIndex + step + active.photos.length) % active.photos.length; show(); }
  lightbox.querySelector('.lightbox-close').addEventListener('click', close);
  lightbox.querySelector('.lightbox-prev').addEventListener('click', () => move(-1));
  lightbox.querySelector('.lightbox-next').addEventListener('click', () => move(1));
  lightbox.addEventListener('click', e => { if (e.target === lightbox) close(); });
  document.addEventListener('keydown', e => {
    if (lightbox.hidden) return;
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowLeft') move(-1);
    if (e.key === 'ArrowRight') move(1);
    if (e.key === 'Tab') {
      const buttons = [...lightbox.querySelectorAll('button')];
      const i = buttons.indexOf(document.activeElement);
      if (e.shiftKey && i === 0) { e.preventDefault(); buttons.at(-1).focus(); }
      if (!e.shiftKey && i === buttons.length - 1) { e.preventDefault(); buttons[0].focus(); }
    }
  });
  render();
})();
