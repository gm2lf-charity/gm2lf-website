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
  let cards = [], visible = [], current = 0;
  let albums = {}, activeCategory = 'community-events';
  const categories = ['community-events', 'projects', 'minibus', 'gracie'];
  const labels = {'community-events':'Community Events', projects:'Projects', minibus:'Minibus', gracie:'Gracie'};
  const categoryAlbums = category => albums[category] || [];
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
    } else if (view === 'albums') {
      visible = [];
      html = '<button type="button" class="gallery-back" data-action="back">← Back to Gallery</button>';
      html += categoryAlbums(activeCategory).map((album, i) => tile({src:album.cover, caption:album.title, categoryLabel:labels[activeCategory]}, i, 'album', true)).join('');
    } else {
      visible = selected && Array.isArray(selected.photos) ? selected.photos.filter(p => !/(^|\/)cover\.jpg$/i.test(p.src || '')) : [];
      html = '<button type="button" class="gallery-back" data-action="back">← Back to Albums</button>';
      html += `<h3 class="gallery-album-title">${escapeHTML(selected?.title)}</h3>`;
      html += visible.map((photo, i) => tile(photo, i, 'photo', false, `photograph ${i + 1} from ${selected?.title || 'this event'}`)).join('');
    }
    grid.innerHTML = html;
    const count = view === 'albums' ? categoryAlbums(activeCategory).length : visible.length;
    empty.hidden = count > 0;
    if (!empty.hidden) empty.textContent = view === 'albums' ? 'No albums have been added to this category yet.' : 'No photographs have been added to this category yet.';
  }
  function activateFilter(value) {
    filter = value;
    filters.forEach(button => button.classList.toggle('active', button.dataset.galleryFilter === value));
  }
  function main() { view = 'main'; selected = null; activateFilter('all'); render(); }
  function albumList(category) { activeCategory = category; view = 'albums'; selected = null; activateFilter(category); render(); }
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
      case 'back': view === 'photos' ? albumList(activeCategory) : main(); break;
      case 'main': if (categories.includes(visible[index]?.category)) albumList(visible[index].category); else openPhoto(index); break;
      case 'album': if (categoryAlbums(activeCategory)[index]) { selected = categoryAlbums(activeCategory)[index]; view = 'photos'; render(); } break;
      case 'photo': openPhoto(index); break;
    }
  });
  filters.forEach(button => button.addEventListener('click', () => {
    const value = button.dataset.galleryFilter;
    if (categories.includes(value)) albumList(value);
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
    albums = {
      'community-events': Array.isArray(data.events) ? data.events : [],
      projects: Array.isArray(data.projects) ? data.projects : [],
      minibus: Array.isArray(data.minibus) ? data.minibus : [],
      gracie: Array.isArray(data.gracie) ? data.gracie : [],
      ...(data.albums && typeof data.albums === 'object' && !Array.isArray(data.albums) ? data.albums : {})
    };
    render();
  }
  if (window.GM2LF_GALLERY_DATA) initialize(window.GM2LF_GALLERY_DATA);
  else fetch('gallery-data.json', {cache:'no-store'})
    .then(response => { if (!response.ok) throw new Error('Gallery unavailable'); return response.json(); })
    .then(initialize)
    .catch(() => { empty.hidden = false; empty.textContent = 'Gallery data is unavailable.'; });
})();
