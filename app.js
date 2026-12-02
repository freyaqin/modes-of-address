const main = document.querySelector('main');
const {intro, themes, objects, roles} = window.EXHIBITION;
function drawing(stage=0,id=''){return `<svg viewBox="0 0 400 480" role="img" aria-label="Placeholder garment illustration: ${['design sketch','muslin toile','finished garment'][stage]}"><defs><linearGradient id="fabric${id}" x1="0" x2="1"><stop stop-color="#262522"/><stop offset=".45" stop-color="#68655e"/><stop offset=".65" stop-color="#302e2b"/><stop offset="1" stop-color="#171715"/></linearGradient></defs><g stroke="#a29b8e" stroke-width=".6" opacity=".5"><path d="M200 22V455M78 170H323M50 430H350" stroke-dasharray="4 5"/><ellipse cx="200" cy="442" rx="112" ry="7" fill="#b9b2a7" stroke="none"/></g><g fill="none" stroke="#59564e" stroke-width="1.2"><path d="M178 47Q200 33 222 47L221 67 253 84 237 155 226 187 305 418Q200 452 95 418L174 187 163 155 147 84 179 67Z" class="garment" fill="${stage===0?'none':stage===1?'#eae3d4':`url(#fabric${id})`}"/><path d="M178 47Q183 93 200 97Q217 93 222 47M147 84Q169 111 174 187Q200 197 226 187Q231 111 253 84" stroke="${stage===2?'#aaa293':'#59564e'}"/><g class="seams" stroke="${stage===2?'#a39b8b':'#827c6f'}" stroke-dasharray="${stage===1?'4 4':'none'}"><path d="M200 98V433M182 191Q174 291 143 427M218 191Q226 291 257 427M174 187Q154 295 111 419M226 187Q246 295 289 419"/></g>${stage===0?'<g opacity=".5"><path d="M142 81L171 188 89 420M258 81L230 189 310 421M156 91L176 154M164 98L180 150M171 107L185 147M128 359L156 302M137 380L162 324M149 399L168 349"/><path d="M255 119L329 102M229 189L333 199M110 386L55 363"/></g>':''}${stage===1?'<g fill="#59564e"><circle cx="200" cy="120" r="2"/><circle cx="200" cy="143" r="2"/><circle cx="200" cy="166" r="2"/></g>':''}</g></svg>`}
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
function card(o) {
 const makers = [...new Set(o.items.map(i=>i.maker).filter(Boolean))].join(' / ');
 return `<a class="card" href="${objectLink(o)}">${photosFor(o).length ? `<div class="card-image"><img class="object-photo" src="${esc(photosFor(o)[0].src)}" alt="${esc(o.title)}" loading="lazy"></div>` : imagePlaceholder(o)}<p class="eyebrow">${esc(themeFor(o.theme).name)}${o.items.length > 1 ? ' · Shared label' : ''}</p><h3>${esc(o.title)}<span aria-hidden="true">↗</span></h3><p>${esc(makers || idsFor(o))}</p></a>`;
}
function themeCards() {
 return themes.map((t,i)=>`<a class="card" href="#/themes/${t.id}"><div class="card-image">${drawing(i,'theme'+i)}<span class="placeholder-label">Illustrative study</span></div><p class="eyebrow">Case 0${i+1} · ${objects.filter(o=>o.theme===t.id).length} garment stories</p><h3>${t.name}<span aria-hidden="true">↗</span></h3><p>${t.subtitle}</p></a>`).join('');
}
function home() {
 main.innerHTML = `<section class="hero"><div class="hero-copy"><p class="eyebrow">An exhibition in three stages</p><h1>Modes of<br>Address</h1><p>When, then, is a garment<br>ever finished?</p><a class="outline" href="#overview">Explore the exhibition <span>↓</span></a></div><div class="drawing-panel"><div class="drawing-meta"><span>One garment, three stages</span><span>Illustrative study</span></div><div id="drawing" style="width:100%">${drawing(0,'hero')}</div><div class="steps" aria-label="Garment stages">${['Design sketch','Muslin toile','Final garment'].map((s,i)=>`<button data-stage="${i}" aria-pressed="${i===0}"><small>0${i+1} / ${themes[i].name}</small>${s}</button>`).join('')}</div><p class="stage-caption">Select a stage to follow the garment’s transformation.</p></div></section><section id="overview" class="section intro"><div><p class="eyebrow">The exhibition</p><h2>A thread<br>left loose.</h2><p class="intro-caption">Intention / Making / Wear</p></div><div class="prose">${paragraphs(intro)}</div></section><section class="section"><div class="section-head"><h2>Three modes of address.</h2><a class="text-link" href="#/themes">Explore themes ↗</a></div><div class="grid">${themeCards()}</div></section>`;
 document.querySelectorAll('[data-stage]').forEach(b=>b.onclick=()=>{
  document.querySelectorAll('[data-stage]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
  document.querySelector('#drawing').innerHTML=drawing(+b.dataset.stage,'hero');
 });
}
function inventory() {
 main.innerHTML=`<section class="page-title"><p class="eyebrow">The collection</p><h1>Objects</h1><p>Explore garments through their plans, the hands that made them, and the lives they have lived. Garments that share a label are presented together.</p></section><section class="section compact-top"><div class="toolbar"><div class="filters" aria-label="Filter objects by theme">${[{id:'all',name:'All'},...themes].map((t,i)=>`<button data-filter="${t.id}" class="${i===0?'active':''}" aria-pressed="${i===0}">${t.name}</button>`).join('')}</div><input type="search" aria-label="Search garments, makers, wearers or accession numbers" placeholder="Search garments or accession no.…"></div><p class="eyebrow" id="count" aria-live="polite"></p><div class="grid" id="inventory"></div></section>`;
 let filter='all';
 function update() {
  const q=document.querySelector('input').value.trim().toLocaleLowerCase();
  const results=objects.filter(o=>(filter==='all'||o.theme===filter)&&[o.title,themeFor(o.theme).name,...o.items.flatMap(i=>[i.id,i.title,i.maker,i.wearer])].join(' ').toLocaleLowerCase().includes(q));
  document.querySelector('#inventory').innerHTML=results.map(card).join('')||'<p class="empty">No garments match your search. Try another name or accession number.</p>';
  document.querySelector('#count').textContent=`${results.length} garment ${results.length===1?'story':'stories'} · ${results.reduce((n,o)=>n+o.items.length,0)} garment records`;
 }
 document.querySelectorAll('[data-filter]').forEach(b=>b.onclick=()=>{filter=b.dataset.filter;document.querySelectorAll('[data-filter]').forEach(x=>{x.classList.toggle('active',x===b);x.setAttribute('aria-pressed',String(x===b))});update()});
 document.querySelector('input').oninput=update;update();
}
function themePage(id) {
 const t=themeFor(id);
 if(!t) {main.innerHTML=`<section class="page-title"><p class="eyebrow">Explore the exhibition</p><h1>Themes</h1><p>Follow the garment through three stages: an idea imagined, a form made, and a life lived.</p></section><section class="section compact-top"><div class="grid">${themeCards()}</div></section>`;return 'Themes'}
 const items=objects.filter(o=>o.theme===id);
 main.innerHTML=`<section class="page-title theme-heading"><a class="back" href="#/themes">← All themes</a><div class="theme-intro"><div><p class="eyebrow">Case 0${themes.indexOf(t)+1} / ${t.subtitle}</p><h1>${t.name}</h1></div><div class="prose"><p>${esc(t.intro)}</p></div></div></section><section class="section compact-top"><div class="section-head"><h2>Garments in this theme</h2><span class="eyebrow">${items.length} stories</span></div><div class="grid">${items.map(card).join('')}</div></section><nav class="theme-nav section" aria-label="Explore another theme">${themes.filter(x=>x.id!==id).map(x=>`<a class="text-link" href="#/themes/${x.id}">${x.name}: ${x.subtitle} ↗</a>`).join('')}</nav>`;
 return t.name;
}
function tombstone(item) {
 const fields=[['Maker',item.maker],['Date / collection',item.date],['Design house / location',item.house],['Made in',item.origin],['Materials',item.materials],['Worn by',item.wearer],['Credit',item.credit],['Accession',item.id ? 'CF+TC, '+item.id : 'Awaiting confirmation'],['Collection status',item.collectionStatus]].filter(([,v])=>v);
 return `<section class="tombstone"><h3>${esc(item.title)}</h3><dl>${fields.map(([k,v])=>`<dt>${k}</dt><dd>${esc(v)}</dd>`).join('')}</dl>${!item.date||!item.maker?'<p class="catalogue-note">Additional catalogue details forthcoming.</p>':''}</section>`;
}
function objectPage(id) {
 const o=objects.find(o=>o.id===id||o.items.some(i=>i.id===id));
 if(!o){main.innerHTML='<section class="section"><h1>Garment not found</h1><a class="text-link" href="#/objects">Explore all objects →</a></section>';return 'Garment not found'}
 const t=themeFor(o.theme), index=objects.indexOf(o);
 main.innerHTML=`<section class="page-title object-heading"><a class="back" href="#/themes/${o.theme}">← ${t.name}: ${t.subtitle}</a><p class="eyebrow">${t.name}${o.items.length>1?' / '+o.items.length+' garments · One shared label':''}</p><h1>${esc(o.title)}</h1></section><section class="detail"><div class="object-images">${objectGallery(o)}</div><div class="object-copy"><div class="prose label-copy">${paragraphs(o.label)}</div><p class="label-credit">${o.adapted?'Object research':'Label'}: ${esc(o.author)}</p>${o.note?`<p class="catalogue-note">${esc(o.note)}</p>`:''}<div class="tombstones">${o.items.map(tombstone).join('')}</div></div></section><div class="object-pager"><a href="${objectLink(objects[(index+objects.length-1)%objects.length])}">← Previous story</a><a href="#/objects">All objects</a><a href="${objectLink(objects[(index+1)%objects.length])}">Next story →</a></div><section class="section"><div class="section-head"><h2>More in ${t.name.toLowerCase()}</h2></div><div class="grid">${objects.filter(x=>x.theme===o.theme&&x.id!==o.id).slice(0,3).map(card).join('')}</div></section>`;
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
 setActive(page==='object'?'objects':page);document.title=title+' — Modes of Address';window.scrollTo(0,0);
}
function setActive(page){document.querySelectorAll('[data-nav]').forEach(a=>{if(a.dataset.nav===page)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')})}
window.addEventListener('hashchange',route);route();
