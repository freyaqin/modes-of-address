const main = document.querySelector('main');
const {intro, themes, objects, roles} = window.EXHIBITION;
const stageImages = [
 {src:'photos/stage-sketch.jpg', title:'Design sketch', alt:'Ralph Rucci design sheet with sketch number 24081', credit:'Ralph Rucci, sketch #24081 (sheet also includes #24082).'},
 {src:'photos/stage-making.jpg', title:'The making', alt:'Hands stitching fabric in the Ralph Rucci workroom', credit:'Rucci, Ralph. Autobiography of a Fashion Designer: Ralph Rucci (Spring 2011 / Fall 2011). New York: Bauer and Dean Publishers, 2011.', url:'https://baueranddean.com/product/ralph-rucci-autobiography-of-a-fashion-designer/'},
 {src:'photos/stage-detail.jpg', title:'Garment detail', alt:'Embroidered neckline detail of Ralph Rucci garment 2026.06.153ab', credit:'Ralph Rucci, garment detail. CF+TC, 2026.06.153ab.'}
];
function stageImage(index) {
 const image=stageImages[index];
 return `<div class="stage-image stage-${index}"><img src="${image.src}" alt="${esc(image.alt)}"><span class="image-grain" aria-hidden="true"></span></div>`;
}
function stageCredit(index) {
 const image=stageImages[index];
 return image.url ? `<a href="${image.url}" target="_blank" rel="noopener">${esc(image.credit)}</a>` : esc(image.credit);
}
const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const paragraphs = values => values.map(p => `<p>${esc(p)}</p>`).join('');
const themeFor = id => themes.find(t => t.id === id);
const idsFor = o => o.items.map(i => i.id).filter(Boolean).join(' / ');
const objectLink = o => `#/object/${o.id}`;
function imagePlaceholder(o, item) {
 const count = item ? 1 : o.items.length;
 return `<div class="card-image object-placeholder" role="img" aria-label="Photograph forthcoming: ${esc(item?.title || o.title)}"><span class="placeholder-mark" aria-hidden="true">${count > 1 ? '◇ ◇' : '◇'}</span><span class="placeholder-id">${esc(item?.id || idsFor(o))}</span><span class="placeholder-label">${count > 1 ? count+' garment photographs' : 'Garment photograph'} forthcoming</span></div>`;
}
const photosFor = o => [...o.items.flatMap(i => window.OBJECT_PHOTOS?.[i.id] || []), ...(o.id === 'corset-crinoline-and-dress' ? window.OBJECT_PHOTOS?.['2002.39.003ab'] || [] : [])];
function objectGallery(o) {
 const photos=photosFor(o);
 if(!photos.length)return o.items.map(i=>`<figure>${imagePlaceholder(o,i)}<figcaption>${esc(i.title)}</figcaption></figure>`).join('');
 return `<div class="gallery"><figure><a id="full-photo" href="${esc(photos[0].src)}" target="_blank" rel="noopener"><img id="gallery-photo" src="${esc(photos[0].src)}" alt="${esc(photos[0].alt)}"></a><figcaption id="photo-caption">Photograph 1 of ${photos.length} · Select the image to view full size</figcaption></figure><div class="photo-thumbs" aria-label="Garment photographs">${photos.map((p,i)=>`<button type="button" data-photo="${i}" aria-label="View ${esc(p.alt)}" aria-pressed="${i===0}"><img src="${esc(p.src)}" alt="" loading="lazy"></button>`).join('')}</div></div>`;
}
const previewPhotosFor = o => {
 const photos=photosFor(o);
 const fronts={'rucci-embroidery-and-suspension':[0,7],'corset-crinoline-and-dress':[0,8,9]}[o.id];
 return fronts ? fronts.map(index=>photos[index]).filter(Boolean) : photos;
};
function card(o) {
 const makers = [...new Set(o.items.map(i=>i.maker).filter(Boolean))].join(' / ');
 const photos=previewPhotosFor(o), shared=o.items.length>1 && photos.length>1;
 const picture=photos.length ? `<div class="card-image"><img class="object-photo" src="${esc(photos[0].src)}" alt="${esc(photos[0].alt)}" loading="lazy"></div>` : imagePlaceholder(o);
 const copy=`<p class="eyebrow">${esc(themeFor(o.theme).name)}${o.items.length>1?' · Shared label':''}</p><h3>${esc(o.title)}<span aria-hidden="true"><span class="thin-arrow arrow-ne" aria-hidden="true"></span></span></h3><p>${esc(makers || idsFor(o))}</p>`;
 if(!shared)return `<a class="card" href="${objectLink(o)}">${picture}${copy}</a>`;
 return `<article class="card preview-card" data-preview="${o.id}"><div class="preview-media"><a href="${objectLink(o)}" aria-label="View ${esc(o.title)}">${picture}</a><div class="preview-controls" role="group" aria-label="Preview photographs for ${esc(o.title)}"><button type="button" data-preview-step="-1" aria-label="Previous photograph"><span class="thin-arrow arrow-left" aria-hidden="true"></span></button><span class="preview-count">1 / ${photos.length}</span><button type="button" data-preview-step="1" aria-label="Next photograph"><span class="thin-arrow arrow-right" aria-hidden="true"></span></button></div></div><a href="${objectLink(o)}">${copy}</a></article>`;
}
let previewCleanup=()=>{};
function bindCardPreviews(){
 previewCleanup();
 const stops=[];
 document.querySelectorAll('[data-preview]').forEach(card=>{
  const photos=previewPhotosFor(objects.find(o=>o.id===card.dataset.preview));
  let index=0,timer;
  const stop=()=>{clearInterval(timer);timer=null};
  const show=step=>{
   index=(index+step+photos.length)%photos.length;
   const image=card.querySelector('.object-photo');image.src=photos[index].src;image.alt=photos[index].alt;
   card.querySelector('.preview-count').textContent=`${index+1} / ${photos.length}`;
  };
  card.querySelectorAll('[data-preview-step]').forEach(button=>button.onclick=()=>{stop();show(Number(button.dataset.previewStep))});
  card.onpointerenter=event=>{
   if(event.pointerType!=='mouse'||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
   stop();timer=setInterval(()=>show(1),1500);
  };
  card.onpointerleave=stop;
  card.onfocusin=stop;
  stops.push(stop);
 });
 previewCleanup=()=>stops.forEach(stop=>stop());
}
function themeCards() {
 return themes.map((t,i)=>`<a class="card" href="#/themes/${t.id}"><div class="card-image theme-image">${stageImage(i)}</div><p class="eyebrow">Case 0${i+1} · ${objects.filter(o=>o.theme===t.id).length} garment stories</p><h3>${t.name}<span aria-hidden="true"><span class="thin-arrow arrow-ne" aria-hidden="true"></span></span></h3><p>${t.subtitle}</p><p class="image-credit">${esc(stageImages[i].credit)}</p></a>`).join('');
}
function home() {
 main.innerHTML = `<section class="hero"><div class="hero-copy"><p class="eyebrow">An exhibition in three stages</p><div class="animated-title"><h1 class="sr-only">Modes of Address</h1><div class="title-film"><video id="title-animation" muted loop playsinline preload="auto" poster="photos/title-taupe.png" aria-hidden="true"><source src="photos/title-taupe.mp4" type="video/mp4"></video></div><button type="button" id="title-motion" aria-label="Play title animation">Play animation</button></div><p>When, then, is a garment<br>ever finished?</p><a class="outline" href="#overview">Explore the exhibition <span><span class="thin-arrow arrow-down" aria-hidden="true"></span></span></a></div><div class="drawing-panel"><div class="drawing-meta"><span>From idea to garment</span><span>Ralph Rucci</span></div><div id="drawing" style="width:100%">${stageImage(0)}</div><div class="steps" aria-label="Garment stages">${stageImages.map(image=>image.title).map((s,i)=>`<button data-stage="${i}" aria-pressed="${i===0}"><small>0${i+1} / ${themes[i].name}</small>${s}</button>`).join('')}</div><p class="stage-caption">Select a stage to explore intention, making, and wear.</p><p id="stage-credit" class="image-credit" aria-live="polite">${stageCredit(0)}</p></div></section><section id="overview" class="section intro"><div><p class="eyebrow">The exhibition</p><h2>A thread<br>left loose.</h2><p class="intro-caption">Intention / Making / Wear</p></div><div class="prose">${paragraphs(intro)}</div></section><section class="section"><div class="section-head"><h2>Three modes of address.</h2><a class="text-link" href="#/themes">Explore themes <span class="thin-arrow arrow-ne" aria-hidden="true"></span></a></div><div class="grid">${themeCards()}</div></section>`;
 const video=document.querySelector('#title-animation'), motion=document.querySelector('#title-motion');
 const syncMotion=()=>{motion.textContent=video.paused?'Play animation':'Pause animation';motion.setAttribute('aria-label',motion.textContent)};
 video.onplay=syncMotion;video.onpause=syncMotion;
 motion.onclick=()=>{if(video.paused)video.play().catch(syncMotion);else video.pause()};
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches)video.play().catch(syncMotion);
 document.querySelectorAll('[data-stage]').forEach(b=>b.onclick=()=>{
  document.querySelectorAll('[data-stage]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
  document.querySelector('#drawing').innerHTML=stageImage(+b.dataset.stage);
  document.querySelector('#stage-credit').innerHTML=stageCredit(+b.dataset.stage);
 });
}
function inventory() {
 main.innerHTML=`<section class="page-title"><p class="eyebrow">The collection</p><h1>Objects</h1><p>Explore garments through their plans, the hands that made them, and the lives they have lived. Garments that share a label are presented together.</p></section><section class="section compact-top"><div class="toolbar"><div class="filters" aria-label="Filter objects by theme">${[{id:'all',name:'All'},...themes].map((t,i)=>`<button data-filter="${t.id}" class="${i===0?'active':''}" aria-pressed="${i===0}">${t.name}</button>`).join('')}</div><input type="search" aria-label="Search garments, makers, wearers or accession numbers" placeholder="Search garments or accession no.…"></div><p class="eyebrow" id="count" aria-live="polite"></p><div class="grid" id="inventory"></div></section>`;
 let filter='all';
 function update() {
  const q=document.querySelector('input').value.trim().toLocaleLowerCase();
  const results=objects.filter(o=>(filter==='all'||o.theme===filter)&&[o.title,themeFor(o.theme).name,...o.items.flatMap(i=>[i.id,i.title,i.maker,i.wearer])].join(' ').toLocaleLowerCase().includes(q));
  document.querySelector('#inventory').innerHTML=results.map(card).join('')||'<p class="empty">No garments match your search. Try another name or accession number.</p>';
  bindCardPreviews();
  document.querySelector('#count').textContent=`${results.length} garment ${results.length===1?'story':'stories'} · ${results.reduce((n,o)=>n+o.items.length,0)} garment records`;
 }
 document.querySelectorAll('[data-filter]').forEach(b=>b.onclick=()=>{filter=b.dataset.filter;document.querySelectorAll('[data-filter]').forEach(x=>{x.classList.toggle('active',x===b);x.setAttribute('aria-pressed',String(x===b))});update()});
 document.querySelector('input').oninput=update;update();
}
function themePage(id) {
 const t=themeFor(id);
 if(!t) {main.innerHTML=`<section class="page-title"><p class="eyebrow">Explore the exhibition</p><h1>Themes</h1><p>Follow the garment through three stages: an idea imagined, a form made, and a life lived.</p></section><section class="section compact-top"><div class="grid">${themeCards()}</div></section>`;return 'Themes'}
 const items=objects.filter(o=>o.theme===id);
 main.innerHTML=`<section class="page-title theme-heading"><a class="back" href="#/themes"><span class="thin-arrow arrow-left" aria-hidden="true"></span> All themes</a><div class="theme-intro"><div><p class="eyebrow">Case 0${themes.indexOf(t)+1} / ${t.subtitle}</p><h1>${t.name}</h1></div><div class="prose"><p>${esc(t.intro)}</p></div></div></section><section class="section compact-top"><div class="section-head"><h2>Garments in this theme</h2><span class="eyebrow">${items.length} stories</span></div><div class="grid">${items.map(card).join('')}</div></section><nav class="theme-nav section" aria-label="Explore another theme">${themes.filter(x=>x.id!==id).map(x=>`<a class="text-link" href="#/themes/${x.id}">${x.name}: ${x.subtitle} <span class="thin-arrow arrow-ne" aria-hidden="true"></span></a>`).join('')}</nav>`;
 return t.name;
}
function tombstone(item) {
 const fields=[['Maker',item.maker],['Date / collection',item.date],['Design house / location',item.house],['Made in',item.origin],['Materials',item.materials],['Worn by',item.wearer],['Credit',item.credit],['Accession',item.id ? 'CF+TC, '+item.id : 'Awaiting confirmation'],['Collection status',item.collectionStatus]].filter(([,v])=>v);
 return `<section class="tombstone"><h3>${esc(item.title)}</h3><dl>${fields.map(([k,v])=>`<dt>${k}</dt><dd>${esc(v)}</dd>`).join('')}</dl>${!item.date||!item.maker?'<p class="catalogue-note">Additional catalogue details forthcoming.</p>':''}</section>`;
}
function objectPage(id) {
 const o=objects.find(o=>o.id===id||o.items.some(i=>i.id===id));
 if(!o){main.innerHTML='<section class="section"><h1>Garment not found</h1><a class="text-link" href="#/objects">Explore all objects <span class="thin-arrow arrow-right" aria-hidden="true"></span></a></section>';return 'Garment not found'}
 const t=themeFor(o.theme), index=objects.indexOf(o);
 main.innerHTML=`<section class="page-title object-heading"><a class="back" href="#/themes/${o.theme}"><span class="thin-arrow arrow-left" aria-hidden="true"></span> ${t.name}: ${t.subtitle}</a><p class="eyebrow">${t.name}${o.items.length>1?' / '+o.items.length+' garments · One shared label':''}</p><h1>${esc(o.title)}</h1></section><section class="detail"><div class="object-images">${objectGallery(o)}</div><div class="object-copy"><div class="prose label-copy">${paragraphs(o.label)}</div><p class="label-credit">${o.adapted?'Object research':'Label'}: ${esc(o.author)}</p>${o.note?`<p class="catalogue-note">${esc(o.note)}</p>`:''}<div class="tombstones">${o.items.map(tombstone).join('')}</div></div></section><div class="object-pager"><a href="${objectLink(objects[(index+objects.length-1)%objects.length])}"><span class="thin-arrow arrow-left" aria-hidden="true"></span> Previous story</a><a href="#/objects">All objects</a><a href="${objectLink(objects[(index+1)%objects.length])}">Next story <span class="thin-arrow arrow-right" aria-hidden="true"></span></a></div><section class="section"><div class="section-head"><h2>More in ${t.name.toLowerCase()}</h2></div><div class="grid">${objects.filter(x=>x.theme===o.theme&&x.id!==o.id).slice(0,3).map(card).join('')}</div></section>`;
 const photos=photosFor(o);
 document.querySelectorAll('[data-photo]').forEach(button=>button.onclick=()=>{
  const index=Number(button.dataset.photo), photo=photos[index];
  const image=document.querySelector('#gallery-photo');image.src=photo.src;image.alt=photo.alt;
  document.querySelector('#full-photo').href=photo.src;
  document.querySelector('#photo-caption').textContent=`Photograph ${index+1} of ${photos.length} · Select the image to view full size`;
  document.querySelectorAll('[data-photo]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
 });
 return o.title;
}
function about() {
 main.innerHTML=`<section class="page-title"><p class="eyebrow">FSAD 6451 · Curating Fashion Exhibitions · Fall 2026</p><h1>About the exhibition</h1><p>Twelve students. One exhibition. Research, interpretation, design, planning, and collections care come together in <em>Modes of Address</em>.</p></section><section class="section compact-top"><div class="section-head"><h2>The students & their roles</h2></div><div class="roles">${roles.map((r,i)=>`<div class="role"><span class="eyebrow">${String(i+1).padStart(2,'0')}</span><div><h3>${esc(r.name)}</h3><span class="eyebrow">${esc(r.title)}</span></div><p>${esc(r.description)}</p></div>`).join('')}</div><p class="shared-credit">All students contribute to object research, label writing, peer review, revision, and the exhibition’s installation and public life.</p></section>`;
}
function route() {
 const path=location.hash.slice(1)||'/';
 if(path==='main'){main.focus();return}
 if(path==='overview'){if(!document.querySelector('#overview'))home();document.querySelector('#overview').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});setActive('exhibition');return}
 const parts=path.split('/').filter(Boolean);const page=parts[0]||'exhibition';let title;
 if(page==='exhibition'){home();title='Exhibition'}
 else if(page==='objects'){inventory();title='Objects'}
 else if(page==='themes'){title=themePage(({intent:'intention',construction:'making'})[parts[1]]||parts[1])}
 else if(page==='object'){title=objectPage(parts[1])}
 else if(page==='about'){about();title='About'}
 else{location.replace('#/');return}
 bindCardPreviews();
 setActive(page==='object'?'objects':page);document.title=title+' — Modes of Address';window.scrollTo(0,0);
}
function setActive(page){document.querySelectorAll('[data-nav]').forEach(a=>{if(a.dataset.nav===page)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')})}
window.addEventListener('hashchange',route);route();
