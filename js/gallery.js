(() => {
 const grid=document.querySelector('#gallery-grid'); if(!grid)return;
 const empty=document.querySelector('#gallery-empty'), buttons=[...document.querySelectorAll('[data-gallery-filter]')];
 const modal=document.querySelector('#gallery-lightbox'), img=modal.querySelector('img'), cap=modal.querySelector('.lightbox-caption');
 let items=[], shown=[], current=0;
 const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 function render(filter='all'){
  shown=items.filter(x=>filter==='all'||x.category===filter); grid.innerHTML=shown.map((x,i)=>`<button class="gallery-item" data-i="${i}" aria-label="Open ${esc(x.caption)}"><img loading="lazy" src="${encodeURI(x.src)}" alt="${esc(x.caption)}"><span>${esc(x.caption)}</span><small>${esc(x.categoryLabel)}</small></button>`).join('');
  empty.hidden=shown.length>0;
 }
 function open(i){current=i; const x=shown[i]; if(!x)return; img.src=encodeURI(x.src);img.alt=x.caption;cap.textContent=x.caption;modal.hidden=false;document.body.classList.add('modal-open');modal.querySelector('.lightbox-close').focus()}
 function close(){modal.hidden=true;img.src='';document.body.classList.remove('modal-open')}
 function step(n){if(shown.length)open((current+n+shown.length)%shown.length)}
 grid.addEventListener('click',e=>{const b=e.target.closest('.gallery-item');if(b)open(+b.dataset.i)});
 buttons.forEach(b=>b.addEventListener('click',()=>{buttons.forEach(x=>x.classList.remove('active'));b.classList.add('active');render(b.dataset.galleryFilter)}));
 modal.addEventListener('click',e=>{if(e.target===modal||e.target.closest('.lightbox-close'))close();else if(e.target.closest('.lightbox-prev'))step(-1);else if(e.target.closest('.lightbox-next'))step(1)});
 document.addEventListener('keydown',e=>{if(modal.hidden)return;if(e.key==='Escape')close();if(e.key==='ArrowLeft')step(-1);if(e.key==='ArrowRight')step(1)});
 if(window.GM2LF_GALLERY_DATA){items=window.GM2LF_GALLERY_DATA.items||[];render()}else{fetch('gallery-data.json',{cache:'no-store'}).then(r=>{if(!r.ok)throw Error();return r.json()}).then(d=>{items=d.items||[];render()}).catch(()=>{empty.hidden=false;empty.textContent='Gallery data is unavailable.'})}
})();
