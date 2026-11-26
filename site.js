const $ = selector => document.querySelector(selector);
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const photos = [
  ['725-3', 'Графика на плече', 'graphics', 800, 529, '44% center'],
  ['713-2', 'Доспех', 'graphics', 800, 450, '57% center'],
  ['692-1', 'Фрихенд в процессе', 'freehand', 580, 800],
  ['722-2', 'Графика на предплечье', 'graphics', 599, 800],
  ['696-1', 'Красная графика', 'graphics', 449, 800],
  ['683-1', 'Небольшое перекрытие', 'freehand', 450, 800],
  ['716-2', 'Композиция на руке', 'graphics', 800, 800],
  ['704-2', 'Красные линии', 'graphics', 800, 450],
  ['686-2', 'Небольшие тату на предплечье', 'small', 800, 800],
  ['692-2', 'Фрихенд и перекрытие', 'freehand', 800, 594],
  ['701-2', 'Миниатюры на животе', 'small', 666, 800],
  ['686-3', 'Небольшие сюжеты', 'small', 800, 800]
].map(([id, title, type, width, height, position]) => ({
  id, title, type, width, height, position,
  src: 'tattoos/' + id + '.jpg',
  post: 'https://t.me/allinktatts/' + id.split('-')[0]
}));

const gallery = $('#gallery');
const dialog = $('#lb');
const dialogImage = dialog.querySelector('img');
const dialogLink = dialog.querySelector('figcaption a');
let visiblePhotos = photos;
let current = 0;
let opener;
let touchX;

function showPhoto(index) {
  current = (index + visiblePhotos.length) % visiblePhotos.length;
  const photo = visiblePhotos[current];
  dialogImage.src = photo.src;
  dialogImage.alt = photo.title;
  dialogLink.href = photo.post;
  dialogLink.textContent = photo.title + ' · Пост в Telegram';
}

function openPhoto(index, button) {
  opener = button;
  showPhoto(index);
  dialog.showModal();
  document.body.style.overflow = 'hidden';
  dialog.querySelector('.x').focus();
}

function renderGallery() {
  gallery.replaceChildren(...visiblePhotos.map((photo, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.setAttribute('aria-label', photo.title + ', открыть фото');
    if (photo.position) button.style.setProperty('--position', photo.position);
    const img = new Image(photo.width, photo.height);
    img.alt = '';
    img.loading = 'lazy';
    img.decoding = 'async';
    img.src = photo.src;
    const caption = document.createElement('span');
    caption.textContent = photo.title;
    button.append(img, caption);
    button.addEventListener('click', () => openPhoto(index, button));
    return button;
  }));
}
renderGallery();

const tabs = [...document.querySelectorAll('.tabs button')];
for (const tab of tabs) {
  tab.addEventListener('click', () => {
    const filter = tab.dataset.filter;
    visiblePhotos = filter === 'all' ? photos : photos.filter(photo => photo.type === filter);
    for (const button of tabs) {
      button.classList.toggle('on', button === tab);
      button.setAttribute('aria-pressed', String(button === tab));
    }
    renderGallery();
    $('#gallery-status').textContent = 'Фото в подборке: ' + visiblePhotos.length;
  });
}

dialog.addEventListener('click', event => {
  if (event.target === dialog || event.target.closest('.x')) dialog.close();
  if (event.target.closest('.pv')) showPhoto(current - 1);
  if (event.target.closest('.nx')) showPhoto(current + 1);
});
dialog.addEventListener('close', () => {
  document.body.style.overflow = '';
  opener?.focus();
});
dialog.addEventListener('keydown', event => {
  if (event.key === 'ArrowLeft') showPhoto(current - 1);
  if (event.key === 'ArrowRight') showPhoto(current + 1);
});
dialog.addEventListener('touchstart', event => { touchX = event.touches[0].clientX; }, {passive:true});
dialog.addEventListener('touchend', event => {
  const distance = event.changedTouches[0].clientX - touchX;
  if (Math.abs(distance) > 50) showPhoto(current + (distance > 0 ? -1 : 1));
}, {passive:true});

const r1 = $('#r1');
const r2 = $('#r2');
function fillRow(row, ids) {
  row.replaceChildren(...[...ids, ...ids, ...ids].map(id => {
    const image = new Image();
    image.alt = '';
    image.loading = 'lazy';
    image.decoding = 'async';
    image.src = 'tattoos/' + id + '.jpg';
    return image;
  }));
}
fillRow(r1, ['725-3', '692-1', '696-1', '716-2', '701-2', '713-2']);
fillRow(r2, ['704-2', '722-2', '683-1', '686-2', '692-2', '686-3']);

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const marquee = $('.mq');
let marqueeTop = 0;
let marqueeHeight = 0;
let frame = 0;

function moveRows() {
  frame = 0;
  if (reducedMotion.matches) {
    r1.style.transform = '';
    r2.style.transform = '';
    return;
  }
  if (scrollY + innerHeight < marqueeTop || scrollY > marqueeTop + marqueeHeight) return;
  const offset = clamp((scrollY + innerHeight - marqueeTop) * .19, 0, 155);
  r1.style.transform = 'translate3d(' + offset + 'px,0,0)';
  r2.style.transform = 'translate3d(' + (-offset) + 'px,0,0)';
}

function queueRows() {
  if (!frame) frame = requestAnimationFrame(moveRows);
}
function measure() {
  const bounds = marquee.getBoundingClientRect();
  marqueeTop = bounds.top + scrollY;
  marqueeHeight = bounds.height;
  queueRows();
}
addEventListener('scroll', queueRows, {passive:true});
addEventListener('resize', measure);
addEventListener('load', measure);
reducedMotion.addEventListener('change', queueRows);
measure();

if ('IntersectionObserver' in window && !reducedMotion.matches) {
  document.documentElement.classList.add('reveal');
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.add('in');
        observer.unobserve(entry.target);
      }
    }
  }, {rootMargin:'45px'});
  document.querySelectorAll('.fade').forEach(element => observer.observe(element));
}
