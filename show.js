const motionButton = document.querySelector('#motion-toggle');
const motionText = document.querySelector('#motion-text');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const canHover = matchMedia('(hover: hover) and (pointer: fine)');
const dialog = document.querySelector('#media-dialog');
const previewVideos = [...document.querySelectorAll('video[data-teaser]')];
let motionPaused = reducedMotion.matches || navigator.connection?.saveData === true;
let hoveredPreview = null;
let performancesVisible = false;

function setPreviewPlayback(video, active, source) {
  if (!active) {
    if(video.paused)return;
    video.pause();
    return;
  }
  if (!video.hasAttribute('src')) video.src = source;
  if(!video.paused)return;
  video.play().catch(() => { if(video.paused) video.classList.remove("is-playing"); });
}

function updateStage() {
  const active = !motionPaused && !document.hidden && !dialog.open;
  document.documentElement.classList.toggle('motion-off', motionPaused);
  if(motionButton.getAttribute("aria-pressed")!==String(motionPaused)) motionButton.setAttribute('aria-pressed', String(motionPaused));
  motionText.textContent = motionPaused ? 'Включить' : 'Пауза';
  motionButton.setAttribute('aria-label', motionPaused ? 'Возобновить анимации' : 'Приостановить анимации');
  for (const video of previewVideos) {
    const selected = video.closest('.performance-card').dataset.active === 'true';
    const carouselPaused = document.querySelector('#live').dataset.paused === 'true';
    setPreviewPlayback(video, active && performancesVisible && !carouselPaused && (video === hoveredPreview || (!hoveredPreview && selected)), video.dataset.teaser);
  }
}
motionButton.addEventListener('click', () => {
  motionPaused = !motionPaused;
  updateStage();
});
reducedMotion.addEventListener('change', (event) => {
  motionPaused = event.matches;
  updateStage();
});
document.addEventListener('visibilitychange', updateStage);
new IntersectionObserver(([entry]) => {
  performancesVisible = entry.isIntersecting && entry.intersectionRatio >= .4;
  updateStage();
}, {threshold:.4}).observe(document.querySelector('.tunnel-sticky'));
document.addEventListener('performancechange', updateStage);
for (const video of previewVideos) {
  const card = video.closest('.performance-card');
  card.addEventListener('pointerenter', (event) => {
    if (event.pointerType !== 'mouse' || !canHover.matches) return;
    hoveredPreview = video;
    updateStage();
  });
  card.addEventListener('pointerleave', () => {
    if (hoveredPreview !== video) return;
    hoveredPreview = null;
    updateStage();
  });
  video.addEventListener('playing', () => video.classList.add('is-playing'));
  video.addEventListener('pause', () => video.classList.remove('is-playing'));
  video.addEventListener('error', () => video.classList.remove('is-playing'));
}
updateStage();

const revealObserver = new IntersectionObserver((entries, observer) => {
  for (const entry of entries) {
    if (!entry.isIntersecting) continue;
    entry.target.classList.remove('awaiting');
    observer.unobserve(entry.target);
  }
}, { threshold: .12 });
for (const element of document.querySelectorAll('.reveal')) {
  element.classList.add('awaiting');
  revealObserver.observe(element);
}

const formats = {
  band: ['band-red-action.webp', 'Музыкальная группа Black Impact Music', 'Хиты вживую', 'Вокал, гитары, клавиши и ударные. От первого выхода до танцевального финала подберём русские и мировые хиты под ваш вечер.'],
  choir: ['choir-live.webp', 'Госпел-хор Black Impact Music', 'Когда поёт целый хор', 'Для свадебной церемонии, открытия или большого выхода. От короткого сценического номера до отдельной программы.'],
  compact: ['compact-trio.webp', 'Камерный состав Black Impact Music', 'Музыка ближе к гостям', 'Камерное звучание для ужина, встречи гостей или небольшого вечера. Подберём вокалистов и инструменталистов под площадку.'],
  custom: ['gallery-white-band.webp', 'Black Impact Music в белых рубашках и шляпах', 'Под ваш сценарий', 'Обсудим, в какой момент нужна музыка. Можно объединить госпел на церемонии и группу для танцевальной части.'],
};
const tabs = Array.from(document.querySelectorAll('[role="tab"]'));
const panel = document.querySelector('#format-panel');
const formatImage = document.querySelector('#format-image');
const formatCopy = document.querySelector('#format-copy');
const formatTitle = document.querySelector('#format-title');
const formatCTA = document.querySelector('#format-cta');
function selectFormat(tab) {
  const [image, alt, title, copy] = formats[tab.dataset.format];
  for (const item of tabs) {
    item.setAttribute('aria-selected', String(item === tab));
    item.tabIndex = item === tab ? 0 : -1;
  }
  panel.setAttribute('aria-labelledby', tab.id);
  delete formatImage.dataset.later;
  formatImage.src = (window.BIM_ASSET_BASE || 'assets/') + image;
  formatImage.alt = alt;
  formatTitle.textContent = title;
  formatCopy.textContent = copy;
  formatCTA.textContent = tab.dataset.format === 'choir' ? 'Обсудить госпел-хор' : 'Обсудить состав';
}
tabs.forEach((tab, index) => {
  tab.addEventListener('click', () => selectFormat(tab));
  tab.addEventListener('keydown', (event) => {
    const movement = {ArrowUp: -1, ArrowLeft: -1, ArrowDown: 1, ArrowRight: 1};
    let next;
    if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = tabs.length - 1;
    else if (movement[event.key]) next = (index + movement[event.key] + tabs.length) % tabs.length;
    else return;
    event.preventDefault();
    selectFormat(tabs[next]);
    tabs[next].focus();
  });
});

const gallery = document.querySelector('#gallery');
const photos = Array.from(gallery.querySelectorAll('[data-photo]'));
const galleryPause = document.querySelector('#gallery-pause');
for (const set of gallery.querySelectorAll('.photo-set')) {
  const copy = set.cloneNode(true);
  copy.setAttribute('aria-hidden', 'true');
  copy.querySelectorAll('button').forEach(button => button.tabIndex = -1);
  set.parentElement.append(copy);
}
galleryPause.addEventListener('click', () => {
  const paused = galleryPause.getAttribute('aria-pressed') !== 'true';
  galleryPause.setAttribute('aria-pressed', String(paused));
  galleryPause.querySelector('span:last-child').textContent = paused ? 'Продолжить фото' : 'Остановить фото';
  gallery.classList.toggle('photos-paused', paused);
});
new IntersectionObserver(entries => {
  gallery.classList.toggle('photos-visible', entries[0].isIntersecting);
}, {rootMargin:'150px'}).observe(gallery);

const titles = {
  promo: 'Промо Black Impact Music',
  uptown: 'Uptown Funk',
  fever: 'Fever',
  wedding: 'Зимний госпел',
  gospel: 'Госпел под открытым небом',
};
const mediaTitle = document.querySelector('#media-title');
const film = document.querySelector('#film-player');
const filmError = document.querySelector('#film-error');
const photo = document.querySelector('#photo-full');
const photoControls = document.querySelector('#photo-controls');
const photoCount = document.querySelector('#photo-count');
let selectedPhoto = 0;
let opener = null;

function showPhoto(index) {
  selectedPhoto = (index + photos.length) % photos.length;
  const thumbnail = photos[selectedPhoto].querySelector('img');
  mediaTitle.textContent = thumbnail.alt;
  photo.alt = thumbnail.alt;
  photo.src = thumbnail.dataset.original || thumbnail.src;
  photoCount.textContent = `${selectedPhoto + 1} / ${photos.length}`;
}
function openDialog(button) {
  opener = button;
  dialog.showModal();
  dialog.querySelector('.dialog-close').focus();
  updateStage();
}
for (const button of document.querySelectorAll('[data-video]')) {
  button.addEventListener('click', () => {
    const key = button.dataset.video;
    mediaTitle.textContent = titles[key];
    film.poster = `${window.BIM_ASSET_BASE || 'assets/'}${key}-poster.webp`;
    film.src = `${window.BIM_ASSET_BASE || 'assets/'}${key}.mp4`;
    film.hidden = false;
    filmError.hidden = true;
    openDialog(button);
    film.play().catch(() => { if(film.error)filmError.hidden=false; });
  });
}
film.addEventListener('error', () => {
  if (film.hasAttribute('src')) filmError.hidden = false;
});
gallery.querySelectorAll('[data-photo]').forEach(button => button.addEventListener('click', () => {
  showPhoto(Number(button.dataset.photoIndex));
  photo.hidden = false;
  photoControls.hidden = false;
  openDialog(button);
}));
for (const button of photoControls.querySelectorAll('[data-photo-step]')) {
  button.addEventListener('click', () => showPhoto(selectedPhoto + Number(button.dataset.photoStep)));
}
dialog.addEventListener('keydown', (event) => {
  if (photo.hidden) return;
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    event.preventDefault();
    showPhoto(selectedPhoto + (event.key === 'ArrowLeft' ? -1 : 1));
  }
});
let touchPhoto;
photo.addEventListener('touchstart',e=>{touchPhoto=e.touches.length===1?e.touches[0]:null},{passive:true});
photo.addEventListener('touchend',e=>{
 if(!touchPhoto||e.touches.length)return;
 const dx=e.changedTouches[0].clientX-touchPhoto.clientX,dy=e.changedTouches[0].clientY-touchPhoto.clientY;
 if(Math.abs(dx)>55&&Math.abs(dx)>1.5*Math.abs(dy))showPhoto(selectedPhoto+(dx<0?1:-1));
 touchPhoto=null;
},{passive:true});
dialog.querySelector('.dialog-close').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', (event) => {
  if (event.target !== dialog) return;
  const rect = dialog.getBoundingClientRect();
  if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
});
dialog.addEventListener('close', () => {
  film.pause();
  film.removeAttribute('src');
  film.load();
  film.hidden = true;
  filmError.hidden = true;
  photo.hidden = true;
  photoControls.hidden = true;
  if(opener?.closest('[aria-hidden=true]'))galleryPause.focus({preventScroll:true});
  else opener?.focus({preventScroll:true});
  updateStage();
});

// Gallery and client rows are cloned above. Wait until their section is near.
function loadSection(section) {
  for (const img of section.querySelectorAll('img[data-later]')) {
    img.loading='eager';
    img.src=img.dataset.later;
    delete img.dataset.later;
  }
}
const nearSection=new IntersectionObserver(entries=>{
  for(const entry of entries) if(entry.isIntersecting){
    loadSection(entry.target);
    nearSection.unobserve(entry.target);
  }
},{rootMargin:'540px 0px'});
for(const el of new Set([...document.querySelectorAll('img[data-later]')].map(img=>img.closest('section,footer')||img.parentElement))) nearSection.observe(el);
