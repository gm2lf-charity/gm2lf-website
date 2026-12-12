(() => {
  'use strict';
  const grid = document.querySelector('#gallery-grid');
  if (!grid) return;
  const empty = document.querySelector('#gallery-empty');
  const filters = [...document.querySelectorAll('[data-gallery-filter]')];
  const modal = document.querySelector('#gallery-lightbox');
  if (!empty || !modal) return;
  const image = modal.querySelector('img');
  const caption = modal.querySelector('.lightbox-caption');
  const closeButton = modal.querySelector('.lightbox-close');
  let cards = [], events = [], visible = [], current = 0;
  let view = 'main', filter = 'all', selected = null, previousFocus = null;

  const escapeHTML = value => String(value ?? '').replace(/[&<>"']/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[char]);
  const safeURL = value => encodeURI(String(value ?? '')).replace(/'/g, '%27').replace(/"/g, '%22');
  const tile = (photo, index, action, showLabel, label) => {
    const accessible = label || photo.caption || `Photograph ${index + 1}`;
    return `<button type="button" class="gallery-item" data-action="${action}" data-index="${index}" aria-label="Open ${escapeHTML(accessible)}">
      <img loading="lazy" src="${safeURL(photo.src)}" alt="${escapeHTML(accessible)}">
      ${showLabel ? `<span>${escapeHTML(photo.caption)}</span>${photo.categoryLabel ? `<small>${escapeHTML(photo.categoryLabel)}</small>` : ''}` : ''}
    </button>`;
  };
  function render() {
    let html = '';
    if (view === 'main') {
      visible = cards.filter(item => filter === 'all' || item.category === filter);
      html = visible.map((item, i) => tile(item, i, 'main', true)).join('');
    } else if (view === 'events') {
      visible = [];
      html = '<button type="button" class="gallery-back" data-action="back">← Back to Gallery</button>';
      html += events.map((event, i) => tile({src:event.cover, caption:event.title, categoryLabel:'Community Events'}, i, 'event', true)).join('');
    } else {
      visible = selected && Array.isArray(selected.photos) ? selected.photos.filter(p => !/(^|\/)cover\.jpg$/i.test(p.src || '')) : [];
      html = '<button type="button" class="gallery-back" data-action="back">← Back to Events</button>';
      html += `<h3 class="gallery-album-title">${escapeHTML(selected?.title)}</h3>`;
      html += visible.map((photo, i) => tile(photo, i, 'photo', false, `photograph ${i + 1} from ${selected?.title || 'this event'}`)).join('');
    }
    grid.innerHTML = html;
    const count = view === 'events' ? events.length : visible.length;
    empty.hidden = count > 0;
    if (!empty.hidden) empty.textContent = view === 'events' ? 'No event albums have been added yet.' : 'No photographs have been added to this category yet.';
  }
  function activateFilter(value) {
    filter = value;
    filters.forEach(button => button.classList.toggle('active', button.dataset.galleryFilter === value));
  }
  function main() { view = 'main'; selected = null; activateFilter('all'); render(); }
  function eventList() { view = 'events'; selected = null; activateFilter('community-events'); render(); }
  function openPhoto(index) {
    if (!Number.isInteger(index) || index < 0 || index >= visible.length) return;
    current = index;
    const photo = visible[index];
    previousFocus = modal.hidden ? document.activeElement : previousFocus;
    image.src = safeURL(photo.src);
    image.alt = view === 'photos' ? `Photograph ${index + 1} from ${selected.title}` : (photo.caption || 'Gallery photograph');
    caption.textContent = view === 'photos' ? '' : (photo.caption || '');
    modal.hidden = false;
    document.body.classList.add('modal-open');
    closeButton.focus();
  }
  function closePhoto() {
    modal.hidden = true;
    image.removeAttribute('src');
    document.body.classList.remove('modal-open');
    if (previousFocus?.isConnected) previousFocus.focus();
    previousFocus = null;
  }
  function move(direction) { if (visible.length) openPhoto((current + direction + visible.length) % visible.length); }

  grid.addEventListener('click', event => {
    const button = event.target.closest('button[data-action]');
    if (!button || !grid.contains(button)) return;
    const index = Number(button.dataset.index);
    switch (button.dataset.action) {
      case 'back': view === 'photos' ? eventList() : main(); break;
      case 'main': if (visible[index]?.category === 'community-events') eventList(); else openPhoto(index); break;
      case 'event': if (events[index]) { selected = events[index]; view = 'photos'; render(); } break;
      case 'photo': openPhoto(index); break;
    }
  });
  filters.forEach(button => button.addEventListener('click', () => {
    const value = button.dataset.galleryFilter;
    if (value === 'community-events') eventList();
    else { view = 'main'; selected = null; activateFilter(value); render(); }
  }));
  modal.addEventListener('click', event => {
    if (event.target === modal || event.target.closest('.lightbox-close')) closePhoto();
    else if (event.target.closest('.lightbox-prev')) move(-1);
    else if (event.target.closest('.lightbox-next')) move(1);
  });
  document.addEventListener('keydown', event => {
    if (modal.hidden) return;
    if (event.key === 'Escape') closePhoto();
    else if (event.key === 'ArrowLeft') move(-1);
    else if (event.key === 'ArrowRight') move(1);
  });
  function initialize(data) {
    cards = Array.isArray(data.items) ? data.items : [];
    events = Array.isArray(data.events) ? data.events : [];
    render();
  }
  if (window.GM2LF_GALLERY_DATA) initialize(window.GM2LF_GALLERY_DATA);
  else fetch('gallery-data.json', {cache:'no-store'})
    .then(response => { if (!response.ok) throw new Error('Gallery unavailable'); return response.json(); })
    .then(initialize)
    .catch(() => { empty.hidden = false; empty.textContent = 'Gallery data is unavailable.'; });
})();
