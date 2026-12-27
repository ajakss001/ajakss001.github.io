import { games } from './data/games.js';
import { studio } from './data/studio.js';

const $ = (q, root = document) => root.querySelector(q);
const all = (q, root = document) => [...root.querySelectorAll(q)];
const icon = name => `<svg class="ico" aria-hidden="true" viewBox="0 0 24 24"><use href="#${name}"/></svg>`;
const link = (url, text, cls = '') => `<a class="${cls}" href="${url}" target="_blank" rel="noopener noreferrer">${text}</a>`;
const digits = n => String(n).padStart(2, '0');
const picture = name => `assets/img/${name}.webp`;
const shot = (game, i) => `${game.id}-${i+1}`;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const hover = matchMedia('(hover: hover) and (pointer: fine)');
const viewer = $('#viewer');
const collection = $('#collection');
const burger = $('.burger');

function menu(open) {
  burger.setAttribute('aria-expanded', String(open));
  burger.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
  $('.header').classList.toggle('opened', open);
  if (open) $('#nav a').focus({preventScroll:true});
}
burger.addEventListener('click', () => menu(burger.getAttribute('aria-expanded') !== 'true'));
document.addEventListener('click', e => { if (!burger.contains(e.target)) menu(false); });
document.addEventListener('focusin', e => { if (!e.target.closest('.header')) menu(false); });
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && burger.getAttribute('aria-expanded') === 'true') {
    menu(false);
    burger.focus();
  }
});
matchMedia('(max-width: 820px)').addEventListener('change', () => menu(false));

function platforms(g) {
  if (g.devlog) return link(g.devlog, 'Дневник в TikTok '+icon('up-right'), 'button primary');
  const store = g.rustoreStatus === 'available'
    ? link(g.rustore, icon('ru') + g.rustoreLabel, 'button store primary')
    : `<button disabled class="button store">${icon('ru')}RuStore · пока недоступно</button>`;
  return store + link(g.vk, icon('vk') + 'Играть в VK Игры', 'button store');
}

function gameCard(g) {
  const size = {verify:[1280,720],detdom:[1280,720],'2359':[1280,960],race:[1024,512],dead:[1280,1280]}[g.id];
  return `<article class="game" id="game-${g.id}" aria-labelledby="title-${g.id}">
    <div class="info">
      <div class="meta"><span class="badge ${g.featured?'hot':''}">${g.badge}</span><span class="age">${g.age}</span></div>
      <h3 id="title-${g.id}">${g.name}</h3>
      <p class="genre">${g.genre}</p>
      <p class="tagline">${g.tagline}</p>
    </div>
    <div class="media">
      <div class="cover">
        <button class="trailer" aria-label="Смотреть трейлер · ${g.name}">
          <img src="${picture(g.cover)}" width="${size[0]}" height="${size[1]}" loading="lazy" alt="">
          <video class="loop" muted loop playsinline preload="none" aria-hidden="true"></video>
          <span class="watch"><span>${icon('play')}</span>Смотреть трейлер</span>
        </button>
        <button class="preview" aria-pressed="false" aria-label="Включить превью без звука">${icon('play')}<span>Превью</span></button>
      </div>
      <div class="shots">${g.shots.map((s,i) => `<button data-shot="${i}" aria-label="Открыть снимок ${i+1} · ${s}"><img loading="lazy" width="320" height="180" src="${picture(shot(g,i)+'-sm')}" alt="${s}"></button>`).join('')}</div>
      ${g.tracks ? `<div class="ost"><span class="mono">Саундтрек</span><div class="tracks">${g.tracks.map((t,i)=>`<button data-track="${i}" aria-pressed="false">${icon('play')}${t.title}</button>`).join('')}</div><audio hidden controls preload="none" aria-label="Саундтрек Dead Perimeter"></audio></div>` : ''}
    </div>
    <div class="description">
      <h4>О чём игра</h4><p>${g.about}</p>
      <details><summary>Особенности игры</summary><ul>${g.features.map(f=>`<li>${f}</li>`).join('')}</ul></details>
      <div class="platforms">${platforms(g)}</div>
      ${g.storeNote ? `<p class="notice">${g.storeNote}</p>` : ''}
      ${g.privacy ? link(g.privacy, 'Политика конфиденциальности игры '+icon('up-right'),'policy') : ''}
    </div>
  </article>`;
}
collection.innerHTML = games.map(gameCard).join('');
$('#players').textContent = studio.players;
$('#releases').textContent = games.filter(g=>g.status==='released').length;
$('#upcoming').textContent = games.filter(g=>g.status==='development').length;
$('#total').textContent = digits(games.length);
$('#story').innerHTML = `<p>${studio.intro}</p><p>${studio.process}</p><p class="owner">${studio.owner}</p>`;
$('#portfolio').href = studio.portfolio;
$('#docs').insertAdjacentHTML('afterbegin',games.filter(g=>g.privacy).map(g => link(g.privacy, g.name + icon('up-right'))).join(''));
$('#channels').innerHTML = [
  ['Почта', 'mailto:'+studio.email, studio.email],
  ['Telegram', studio.telegram, '@NOSTYLI5T'],
  ['TikTok', studio.tiktok, '@deadperimeter'],
  ['VK', studio.vkGroupUrl, 'Группа студии']
].filter(([,url])=>url).map(([name,url,value])=>link(url,`<span>${name}</span>${value}${icon('up-right')}`)).join('');

let preview = null;
function stopPreview() {
  if (!preview) return;
  const video = $('.loop',preview);
  video.pause();
  preview.classList.remove('previewing');
  const toggle = $('.preview',preview);
  toggle.setAttribute('aria-pressed','false');
  toggle.setAttribute('aria-label','Включить превью без звука');
  toggle.innerHTML = icon('play')+'<span>Превью</span>';
  preview = null;
}
async function startPreview(card,g) {
  if (viewer.open || document.hidden || card.hidden || preview===card) return;
  stopPreview();
  preview = card;
  const video = $('.loop',card);
  video.muted = true;
  if (!video.src) video.src = `assets/video/${g.id}-loop.mp4`;
  try {
    await video.play();
    if (preview!==card) return;
    card.classList.add('previewing');
    const toggle = $('.preview',card);
    toggle.setAttribute('aria-pressed','true');
    toggle.setAttribute('aria-label','Остановить превью');
    toggle.innerHTML = icon('pause')+'<span>Стоп</span>';
  } catch { if (preview===card && video.paused) stopPreview(); }
}
const visibility = 'IntersectionObserver' in window ? new IntersectionObserver(entries=>{
  for (const entry of entries) if (!entry.isIntersecting && entry.target.closest('.game')===preview) stopPreview();
}) : null;
const music = $('audio');
let track = null;
function updateAudio(){
  for(const b of all('[data-track]')) {
    const playing = track===b && !music.paused;
    b.setAttribute('aria-pressed',String(playing));
    $('use',b).setAttribute('href',playing?'#pause':'#play');
  }
}
for (const e of ['play','pause','ended']) music.addEventListener(e,updateAudio);
function playTrack(b,g) {
  if (track===b && !music.paused) { music.pause(); return; }
  if (track!==b) {
    track=b;
    const t=g.tracks[b.dataset.track];
    music.src = 'assets/audio/'+t.file+'.mp3';
    music.setAttribute('aria-label','Dead Perimeter · '+t.title);
    music.hidden=false;
  }
  music.play().catch(updateAudio);
}

const screenBox = $('#screen');
let current, index, opener;
function showShot(i) {
  index = (i+current.shots.length)%current.shots.length;
  const image = new Image();
  image.alt = current.shots[index];
  image.src = picture(shot(current,index));
  image.draggable=false;
  screenBox.replaceChildren(image);
  $('#counter').textContent = digits(index+1)+' / '+digits(current.shots.length);
  $('#caption').textContent = image.alt;
}
function openViewer(g,btn,i) {
  stopPreview(); music.pause();
  current=g; opener=btn;
  const film = i===undefined;
  viewer.classList.toggle('film',film);
  viewer.classList.toggle('portrait',film && !!g.portrait);
  $('#viewer-name').textContent = g.name;
  viewer.showModal();
  document.body.classList.add('modal');
  if (film) {
    $('#counter').textContent = g.archive?'Архивный трейлер':g.devlog?'Геймплей':'Трейлер';
    $('#caption').textContent = g.archive?'Кадры оригинальной версии игры':'';
    const v = document.createElement('video');
    v.controls = v.playsInline = true;
    v.muted=false;
    v.src = 'assets/video/'+g.id+'-trailer.mp4';
    screenBox.replaceChildren(v);
    v.play().catch(()=>{if (viewer.open && v.isConnected) $('#caption').textContent='Нажмите на плеер для воспроизведения';});
  } else showShot(i);
  $('#close').focus({preventScroll:true});
}
function closeViewer(){
  const v = $('video',screenBox);
  if(v){v.pause();v.removeAttribute('src');v.load();}
  screenBox.replaceChildren();
  viewer.close();
  document.body.classList.remove('modal');
  opener?.focus({preventScroll:true});
}
$('#close').onclick=closeViewer;
viewer.addEventListener('cancel',e=>{e.preventDefault();closeViewer();});
viewer.addEventListener('click',e=>{if(e.target===viewer||e.target.matches('.stage,.viewer-top,#caption,#screen')) closeViewer();});
const browse = direction=>{if(viewer.open && !viewer.classList.contains('film'))showShot(index+direction);};
$('.prev').onclick=()=>browse(-1);
$('.next').onclick=()=>browse(1);
viewer.addEventListener('keydown',e=>{
  if(e.key==='ArrowLeft')browse(-1);
  if(e.key==='ArrowRight')browse(1);
});
let touch;
screenBox.addEventListener('touchstart',e=>{touch=e.touches.length===1?e.touches[0]:null;},{passive:true});
screenBox.addEventListener('touchend',e=>{
  if(!touch)return;
  const dx=e.changedTouches[0].clientX-touch.clientX;
  if(Math.abs(dx)>45 && Math.abs(dx)>Math.abs(e.changedTouches[0].clientY-touch.clientY)*1.5)browse(dx<0?1:-1);
  touch=null;
},{passive:true});

games.forEach(g=>{
  const card = document.getElementById('game-'+g.id);
  const cover = $('.cover',card);
  visibility?.observe(cover);
  cover.addEventListener('pointerenter',e=>{
    if(hover.matches && !reduced.matches && e.pointerType==='mouse') startPreview(card,g);
  });
  cover.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse' && preview===card)stopPreview();});
  $('.preview',card).onclick=()=>preview===card?stopPreview():startPreview(card,g);
  $('.trailer',card).onclick=e=>openViewer(g,e.currentTarget);
  for (const b of all('[data-shot]',card)) b.onclick=()=>openViewer(g,b,Number(b.dataset.shot));
  for (const b of all('[data-track]',card)) b.onclick=()=>playTrack(b,g);
});
for(const button of all('[data-filter]')) button.onclick=()=>{
  const filter=button.dataset.filter;
  for(const b of all('[data-filter]'))b.setAttribute('aria-pressed',String(button===b));
  stopPreview();
  let total=0;
  for(const game of games) {
    const card=document.getElementById('game-'+game.id);
    const show = filter==='all' || (filter==='vk' && !!game.vk) ||
      (filter==='rustore' && game.rustoreStatus==='available') || game.status===filter;
    card.hidden=!show;
    if(show) total++;
    else if(card.contains(music))music.pause();
  }
  $('#total').textContent=digits(total);
  $('#matches').textContent='Игр в подборке: '+total;
};
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){stopPreview(); music.pause(); $('video',screenBox)?.pause();}
});
reduced.addEventListener('change',stopPreview);


// Reveal each section just once. No hidden content if observers are unavailable.
const scene = $('.scene');
const sections = all('main > section[id]');
let queued = false;
function scrollFrame() {
  queued = false;
  const y = window.scrollY;
  const header = $('.header').offsetHeight;
  const bottom = y + innerHeight >= document.documentElement.scrollHeight - 2;
  const active = bottom ? sections.at(-1) : sections.filter(s=>s.offsetTop<=y+header+50).at(-1);
  if (!reduced.matches) scene.style.setProperty('--depth', Math.min(24, Math.max(0,y)*.045)+'px');
  else scene.style.removeProperty('--depth');
  for (const a of all('nav a')) {
    if (a.hash==='#'+active?.id) a.setAttribute('aria-current','location');
    else a.removeAttribute('aria-current');
  }
}
function refresh() {
  if (!queued) { queued=true;requestAnimationFrame(scrollFrame); }
}
const reveals='IntersectionObserver' in window ? new IntersectionObserver(entries=>{
  for (const entry of entries) if (entry.isIntersecting) {
    entry.target.classList.remove('pending');
    reveals.unobserve(entry.target);
  }
},{rootMargin:'0px 0px 48px'}) : null;
if (reveals && !reduced.matches) {
  for(const item of all('.game,.about-copy,.columns')) if (item.getBoundingClientRect().top>innerHeight) {
    item.classList.add('pending');
    reveals.observe(item);
  }
}
reduced.addEventListener('change',()=>{
  if(reduced.matches){reveals?.disconnect();all('.pending').forEach(el=>el.classList.remove('pending'));}
  refresh();
});
window.addEventListener('scroll',refresh,{passive:true});
window.addEventListener('resize',refresh);
refresh();
