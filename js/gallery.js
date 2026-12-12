(() => {
  const grid = document.querySelector('#gallery-grid');
  if (!grid) return;
  const empty = document.querySelector('#gallery-empty');
  const buttons = [...document.querySelectorAll('[data-gallery-filter]')];
  const modal = document.querySelector('#gallery-lightbox');
  const img = modal.querySelector('img');
  const cap = modal.querySelector('.lightbox-caption');
  let cards = [], events = [], shown = [], current = 0;
  let view = 'main', selected = null, filter = 'all';
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const src = s => encodeURI(String(s || '')).replace(/'/g, '%27').replace(/"/g, '%22');
  const card = (x, i, action) => `<button type="button" class="gallery-item" data-action="${action}" data-i="${i}" aria-label="Open ${esc(x.caption)}"><img loading="lazy" src="${src(x.src)}" alt="${esc(x.caption)}"><span>${esc(x.caption)}</span>${x.categoryLabel ? `<small>${esc(x.categoryLabel)}</small>` : ''}</button>`;
  function render() {
    const back = view === 'main' ? '' : `<button type="button" class="gallery-back" data-action="back">&#8592; ${view === 'photos' ? 'Back to Events' : 'Back to Gallery'}</button>`;
    if (view === 'main') {
      shown = cards.filter(x => filter === 'all' || x.category === filter);
      grid.innerHTML = shown.map((x, i) => card(x, i, 'main')).join('');
    } else if (view === 'events') {
      shown = [];
      grid.innerHTML = back + events.map((x, i) => card({src:x.cover, caption:x.title, categoryLabel:'Community Events'}, i, 'event')).join('');
    } else {
      shown = selected ? selected.photos : [];
      grid.innerHTML = back + `<h3 class="gallery-album-title">${esc(selected ? selected.title : '')}</h3>` + shown.map((x,i) => card(x,i,'photo')).join('');
    }
    empty.hidden = view === 'main' ? shown.length > 0 : view === 'events' ? events.length > 0 : shown.length > 0;
    if (!empty.hidden) empty.textContent = view === 'events' ? 'No event albums have been added yet.' : 'No photographs have been added yet.';
  }
  function showMain() { view = 'main'; selected = null; filter = 'all'; buttons.forEach(b => b.classList.toggle('active', b.dataset.galleryFilter === 'all')); render(); }
  function showEvents() { view = 'events'; selected = null; render(); }
  function open(i) { const x = shown[i]; if (!x) return; current=i; img.src=src(x.src); img.alt=x.caption; cap.textContent=x.caption; modal.hidden=false; document.body.classList.add('modal-open'); modal.querySelector('.lightbox-close').focus(); }
  function close() { modal.hidden=true; img.removeAttribute('src'); document.body.classList.remove('modal-open'); }
  function step(n) { if (shown.length) open((current+n+shown.length)%shown.length); }
  grid.addEventListener('click', e => {
    const b = e.target.closest('button[data-action]'); if (!b) return;
    const i = Number(b.dataset.i);
    if (b.dataset.action === 'back') { if (view === 'photos') showEvents(); else showMain(); }
    else if (b.dataset.action === 'main') { if (shown[i]?.category === 'community-events') showEvents(); else open(i); }
    else if (b.dataset.action === 'event' && events[i]) { selected = events[i]; view = 'photos'; render(); }
    else if (b.dataset.action === 'photo') open(i);
  });
  buttons.forEach(b => b.addEventListener('click', () => {
    if (b.dataset.galleryFilter === 'community-events') { buttons.forEach(x=>x.classList.toggle('active', x===b)); showEvents(); }
    else { view='main'; selected=null; filter=b.dataset.galleryFilter; buttons.forEach(x=>x.classList.toggle('active',x===b)); render(); }
  }));
  modal.addEventListener('click', e => { if(e.target===modal || e.target.closest('.lightbox-close')) close(); else if(e.target.closest('.lightbox-prev')) step(-1); else if(e.target.closest('.lightbox-next')) step(1); });
  document.addEventListener('keydown', e => { if(modal.hidden) return; if(e.key==='Escape') close(); if(e.key==='ArrowLeft') step(-1); if(e.key==='ArrowRight') step(1); });
  function init(data) { cards = Array.isArray(data.items) ? data.items : []; events = Array.isArray(data.events) ? data.events : []; render(); }
  if (window.GM2LF_GALLERY_DATA) init(window.GM2LF_GALLERY_DATA);
  else fetch('gallery-data.json', {cache:'no-store'}).then(r=>{if(!r.ok) throw Error();return r.json();}).then(init).catch(()=>{empty.hidden=false;empty.textContent='Gallery data is unavailable.';});
})();
