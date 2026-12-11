(() => {
const grid=document.getElementById('gallery-grid'), back=document.getElementById('gallery-back'), heading=document.getElementById('gallery-heading'), desc=document.getElementById('gallery-description'), empty=document.getElementById('gallery-empty'), lightbox=document.getElementById('gallery-lightbox');
if(!grid||!lightbox)return;
const old=window.GM2LF_GALLERY_DATA?.items||[];
const fresh=window.GM2LF_ALBUMS||[];
const grouped=new Map();
for(const p of old){const key=p.categoryLabel||p.category||'Other';if(!grouped.has(key))grouped.set(key,[]);grouped.get(key).push({src:p.src,caption:p.caption||key});}
const albums=[...fresh.map(a=>({name:a.name,cover:a.cover,photos:a.photos.map(p=>({src:p.src,caption:p.name}))})),...Array.from(grouped,([name,photos])=>({name,cover:photos[0].src,photos}))];
let stage=0,selected=null,idx=0,focus=null;
function card(src,title,subtitle,fn){const b=document.createElement('button');b.type='button';b.className='gm-card';if(src){const img=document.createElement('img');img.src=src;img.alt='';img.loading='lazy';b.append(img);}else{const d=document.createElement('span');d.className='gm-placeholder';d.textContent='Community Events';b.append(d);}const t=document.createElement('strong');t.textContent=title;b.append(t);if(subtitle){const p=document.createElement('small');p.textContent=subtitle;b.append(p);}b.addEventListener('click',fn);return b;}
function render(){grid.replaceChildren();back.hidden=stage===0;empty.hidden=true;if(stage===0){heading.textContent='GM2LF in pictures';desc.textContent='Explore our community events and photographs.';grid.append(card(albums[0]?.cover,'Community Events','View photo albums',()=>{stage=1;render();}));}else if(stage===1){heading.textContent='Community Events';desc.textContent='Choose an album.';for(const a of albums)grid.append(card(a.cover,a.name,a.photos.length+' photographs',()=>{selected=a;stage=2;render();}));if(!albums.length){empty.hidden=false;empty.textContent='No photo albums available yet.';}}else{heading.textContent=selected.name;desc.textContent='Select a photograph to enlarge.';selected.photos.forEach((p,i)=>grid.append(card(p.src,p.caption,'',()=>open(i))));}}
back.addEventListener('click',()=>{stage=stage===2?1:0;render();});
const img=lightbox.querySelector('img'),caption=lightbox.querySelector('.lightbox-caption');
function show(){const p=selected.photos[idx];img.src=p.src;img.alt=p.caption;caption.textContent=p.caption+' ('+(idx+1)+' of '+selected.photos.length+')';}
function open(i){focus=document.activeElement;idx=i;show();lightbox.hidden=false;document.body.style.overflow='hidden';lightbox.querySelector('.lightbox-close').focus();}
function close(){lightbox.hidden=true;document.body.style.overflow='';focus?.focus();}
function move(d){idx=(idx+d+selected.photos.length)%selected.photos.length;show();}
lightbox.querySelector('.lightbox-close').addEventListener('click',close);lightbox.querySelector('.lightbox-prev').addEventListener('click',()=>move(-1));lightbox.querySelector('.lightbox-next').addEventListener('click',()=>move(1));lightbox.addEventListener('click',e=>{if(e.target===lightbox)close();});document.addEventListener('keydown',e=>{if(lightbox.hidden)return;if(e.key==='Escape')close();if(e.key==='ArrowLeft')move(-1);if(e.key==='ArrowRight')move(1);});render();
})();
