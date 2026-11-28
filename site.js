const $ = selector => document.querySelector(selector);
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const photos = [
  ['725-3', 'Графика на плече', 'graphics', 800, 529, '44% center'],
  ['713-2', 'Доспех', 'graphics', 800, 450, '57% center'],
  ['692-1', 'Фрихенд в процессе', 'freehand', 580, 800],
  ['722-2', 'Графика на предплечье', 'graphics', 599, 800],
  ['696-1', 'Красная графика', 'color', 449, 800],
  ['683-1', 'Небольшое перекрытие', 'freehand', 450, 800],
  ['716-2', 'Композиция на руке', 'graphics', 800, 800],
  ['704-2', 'Красные линии', 'color', 800, 450],
  ['696-3', 'Красный фрихенд на кисти', 'color', 800, 450],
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
let visiblePhotos = photos.filter(photo => photo.type === 'graphics');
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
    button.style.setProperty('--delay', (index * 45) + 'ms');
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

const tabs = [...document.querySelectorAll('[role="tab"]')];
const panel = $('#works-panel');

function selectTab(tab) {
  if (tab.getAttribute('aria-selected') === 'true') return;
  for (const button of tabs) {
    const selected = button === tab;
    button.setAttribute('aria-selected', String(selected));
    button.tabIndex = selected ? 0 : -1;
  }
  panel.setAttribute('aria-labelledby', tab.id);
  visiblePhotos = photos.filter(photo => photo.type === tab.dataset.filter);
  renderGallery();
}

for (const [index, tab] of tabs.entries()) {
  tab.addEventListener('click', () => selectTab(tab));
  tab.addEventListener('keydown', event => {
    let next;
    switch (event.key) {
      case 'ArrowLeft': next = (index - 1 + tabs.length) % tabs.length; break;
      case 'ArrowRight': next = (index + 1) % tabs.length; break;
      case 'Home': next = 0; break;
      case 'End': next = tabs.length - 1; break;
      default: return;
    }
    event.preventDefault();
    selectTab(tabs[next]);
    tabs[next].focus();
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


function fillRow(row, ids) {
  row.replaceChildren(...[...ids, ...ids].map(id => {
    const image = new Image();
    image.alt = '';
    image.loading = 'lazy';
    image.decoding = 'async';
    image.src = 'tattoos/' + id + '.jpg';
    return image;
  }));
}
fillRow($('#r1'), ['725-3', '692-1', '696-1', '716-2', '701-2', '713-2', '683-1', '725-1']);
fillRow($('#r2'), ['704-2', '722-2', '683-1', '686-2', '692-2', '686-3', '696-3', '692-3']);

document.documentElement.classList.add('motion');
const marquee = $('.mq');
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.target === marquee) marquee.classList.toggle('in-view', entry.isIntersecting);
      else if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    }
  }, {rootMargin: '40px'});
  observer.observe(marquee);
  document.querySelectorAll('.reveal').forEach(element => observer.observe(element));
} else {
  marquee.classList.add('in-view');
  document.querySelectorAll('.reveal').forEach(element => element.classList.add('visible'));
}

// One set of Bézier strokes forms the freehand motif and the signature.
const motif = [
  'M 91 196 C 163 228 234 207 262 150 C 289 96 254 46 216 30 C 252 44 323 78 346 144',
  'M 110 179 C 215 220 273 153 244 94 C 234 72 209 61 193 54 C 262 57 298 92 304 121',
  'M 98 195 C 151 236 244 245 314 188 C 364 148 368 88 352 46 C 370 70 403 96 409 137',
  'M 288 221 C 370 199 429 162 451 99 C 454 142 436 178 395 209 C 370 228 343 232 315 233',
  'M 332 139 C 351 107 382 90 427 91 C 446 91 462 99 472 109 C 431 96 402 108 390 131',
  'M 154 205 C 98 214 83 181 101 150 C 115 127 147 122 166 132 C 181 140 181 158 174 175',
  'M 285 107 C 283 73 308 46 342 33 C 315 58 317 82 329 101 C 343 127 323 160 298 174'
];
const strokeWidths = [3.5, 10, 2, 7, 6, 4, 2.5];
const coordinates = /-?\d+(?:\.\d+)?/g;
const strokes = [...document.querySelectorAll('.signature g path')].map((path, index) => {
  const target = path.getAttribute('d');
  return {
    path, target, start: motif[index].match(coordinates).map(Number),
    end: target.match(coordinates).map(Number),
    startWidth: strokeWidths[index], endWidth: Number(path.getAttribute('stroke-width'))
  };
});
const replay = $('.replay');
let signatureFrame = 0;

function drawSignature(progress) {
  for (const stroke of strokes) {
    let index = 0;
    const {path, target, start, end, startWidth, endWidth} = stroke;
    const d = target.replace(coordinates, () => {
      const value = start[index] + (end[index] - start[index]) * progress;
      index += 1;
      return value.toFixed(2);
    });
    path.setAttribute('d', d);
    path.setAttribute('stroke-width', startWidth + (endWidth - startWidth) * progress);
  }
}

function playSignature() {
  cancelAnimationFrame(signatureFrame);
  if (reducedMotion.matches) {
    drawSignature(1);
    return;
  }
  const hold = 340;
  const duration = 1420;
  const start = performance.now();
  drawSignature(0);
  function frame(now) {
    const t = Math.max(0, Math.min((now - start - hold) / duration, 1));
    const smooth = t * t * (3 - 2 * t);
    drawSignature(smooth);
    if (t < 1) signatureFrame = requestAnimationFrame(frame);
  }
  signatureFrame = requestAnimationFrame(frame);
}

replay.hidden = reducedMotion.matches;
replay.addEventListener('click', playSignature);
reducedMotion.addEventListener('change', () => {
  replay.hidden = reducedMotion.matches;
  if (reducedMotion.matches) {
    cancelAnimationFrame(signatureFrame);
    drawSignature(1);
  }
});
playSignature();
