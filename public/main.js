import { COMPANY } from './company.js';

const $ = (id) => document.getElementById(id);
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------------------------------------------------------------- hero: a face, a look, and the page takes the colour behind the face
const FACES = [
  { id: 'yellow', label: 'Curly hair, yellow wall', ground: '#F6C22F' }, { id: 'mic', label: 'Singing, blue-green wall', ground: '#93D3D3' }, { id: 'peach', label: 'Smiling, peach wall', ground: '#FAB184' },
  { id: 'pink', label: 'Side view, pink wall', ground: '#F8CCDD' }, { id: 'blue', label: 'Smiling, blue wall', ground: '#93BCC8' }, { id: 'w1', label: 'At home, no studio light', ground: '#C9CBB4' },
];
const LOOKS = [
  ['natural', 'Natural', 'Clear skin, no makeup'], ['fair', 'Bright', 'Fresh skin, soft pink lips'], ['sweet', 'Sweet', 'Pink lips and cheeks'], ['doll', 'Doll', 'Big eyes, coral lips'], ['glam', 'Glam', 'Wine lips, sharp eyes'],
  ['bridal', 'Bridal', 'Red lips, gold eyes'], ['everyday', 'Everyday', 'Nude lips, soft contour'], ['party', 'Party', 'Magenta lips, violet eyes'], ['handsome', 'Handsome', 'Firm jaw, no lipstick'],
];
let face = 'yellow'; let look = 'glam'; let turn = 0;
const lookUrl = (f, l) => `img/looks/${f}-${l}.webp`;

async function showFace() {
  const mine = ++turn; const a = new Image(); const b = new Image(); a.src = lookUrl(face, look); b.src = lookUrl(face, 'original');
  await Promise.allSettled([a.decode(), b.decode()]); if (mine !== turn) return;
  $('with').src = a.src; $('without').src = b.src;
  const f = FACES.find((x) => x.id === face); const l = LOOKS.find((x) => x[0] === look);
  document.documentElement.style.setProperty('--ground', f.ground);
  const row = $('looks'); const chosen = row.querySelector(':checked').parentElement; if (row.scrollWidth > row.clientWidth) row.scrollTo({ left: chosen.offsetLeft - row.clientWidth / 3, behavior: calm ? 'auto' : 'smooth' });
  $('with-tag').textContent = l[1]; $('with').alt = `${f.label}, with the ${l[1]} look: ${l[2].toLowerCase()}`; $('without').alt = `${f.label}, without the filter`;
}
const radio = (name, value, checked, pick) => { const i = el('input', { type: 'radio', name, value, checked }); i.addEventListener('change', () => pick(value)); return i; };
for (const f of FACES) $('faces').append(el('label', {}, radio('face', f.id, f.id === face, (v) => { face = v; showFace(); }), el('img', { src: `img/faces/${f.id}.webp`, width: 80, height: 80, alt: f.label })));
for (const [id, label, note] of LOOKS) $('looks').append(el('label', {}, radio('look', id, id === look, (v) => { look = v; showFace(); }), el('span', { className: 'look-name', textContent: label }), el('span', { className: 'look-note', textContent: note })));

showFace();
const cut = $('cut'); const setCut = (v) => { $('mirror').style.setProperty('--cut', `${v}%`); cut.setAttribute('aria-valuetext', `${Math.round(100 - v)}% of the picture with the filter`); };
cut.addEventListener('input', () => { sweeping = false; setCut(cut.value); });
let sweeping = !calm;
if (sweeping) {
  // Once, when the page opens: the filter wipes across the face.
  setCut(100); const from = performance.now() + 500;
  const step = (t) => { if (!sweeping) return; const k = Math.min(1, Math.max(0, (t - from) / 1100)); const e = 1 - (1 - k) ** 4; setCut(100 - 50 * e); if (k < 1) requestAnimationFrame(step); else sweeping = false; };
  Promise.allSettled([$('with').decode(), $('without').decode()]).then(() => requestAnimationFrame(step));
} else setCut(50);

// ---------------------------------------------------------------- one slider at a time, pictures made by the filter at 0, 10 … 100
const SLIDERS = [
  ['smooth', 'Smooth skin'], ['dark_circle', 'Dark circles'], ['whiten', 'Brighten'], ['teeth', 'White teeth'], ['thin_face', 'Natural slim'], ['big_eye', 'Big eyes'], ['nose_slim', 'Slim nose'],
  ['jawline', 'Jawline'], ['chin', 'Chin'], ['smile', 'Smile'], ['lipstick', 'Lipstick'], ['blush', 'Blush'], ['kajal', 'Kajal'], ['eyeshadow', 'Eyeshadow'],
];
const LIPS = [['#CC2947', 'Rose red'], ['#E07A8A', 'Soft pink'], ['#E8406C', 'Pink'], ['#F0524F', 'Coral'], ['#7E1530', 'Wine'], ['#C8102E', 'Red'], ['#A8553F', 'Nude'], ['#B4176A', 'Magenta']];
let control = 'smooth'; let lip = 5; const amount = $('amount'); const kept = {}; const ready = new Map();
const frame = (k, v) => { const u = `img/sliders/${k}_${String(v / 10).padStart(2, '0')}.webp`; if (!ready.has(u)) { const i = new Image(); i.src = u; ready.set(u, i); } return ready.get(u); };

function draw() {
  const v = Number(amount.value); const label = SLIDERS.find((s) => s[0] === control)[1]; const two = control === 'chin'; const shown = two ? (v - 50) * 2 : v; kept[control] = v;
  const img = $('bench-img'); const next = control === 'lipstick' && lip !== 5 ? `img/sliders/lip_${lip}.webp` : frame(control, v).src;
  img.src = next; img.alt = `A face with ${label} at ${shown}`;
  $('amount-out').value = shown; amount.setAttribute('aria-label', label); amount.setAttribute('aria-valuetext', String(shown)); amount.style.setProperty('--value', v / 100); amount.classList.toggle('two', two);
  const k = two ? Math.abs(shown) / 100 : v / 100; const slim = control === 'thin_face' || control === 'nose_slim'; const name = $('bench-name'); name.textContent = label;
  // The name shows the strength too: heavier letters for more, narrower ones for slimmer.
  name.style.fontWeight = slim ? 600 : Math.round(200 + 600 * k); name.style.fontStretch = `${slim ? 125 - 50 * k : control === 'big_eye' ? 85 + 40 * k : 100}%`;
}
function pick(k) {
  control = k; amount.value = kept[k] ?? 70; $('swatches').hidden = k !== 'lipstick'; draw(); for (let v = 0; v <= 100; v += 10) frame(k, v);
}
for (const [id, label] of SLIDERS) $('picks').append(el('label', {}, radio('slider', id, id === control, pick), el('span', { textContent: label })));
LIPS.forEach(([c, label], i) => { const s = el('span', { title: label }); s.style.background = c; const r = radio('lip', String(i), i === lip, (v) => { lip = Number(v); if (lip !== 5) amount.value = 80; draw(); }); r.setAttribute('aria-label', label); $('swatches').append(el('label', {}, r, s)); });
amount.addEventListener('input', () => { if (control === 'lipstick' && lip !== 5) { lip = 5; $('swatches').querySelectorAll('input')[5].checked = true; } draw(); });
draw(); new IntersectionObserver((e, o) => { if (e.some((x) => x.isIntersecting)) { o.disconnect(); pick(control); } }, { rootMargin: '400px' }).observe($('sliders'));

// ---------------------------------------------------------------- colour filters
const FILTERS = { natural: 'Natural', cream: 'Cream', milky: 'Milky', peach: 'Peach', rose: 'Rose', sakura: 'Sakura', honey: 'Honey', golden: 'Golden hour', sunset: 'Sunset', fresh: 'Fresh', clear: 'Clear', snow: 'Snow', mint: 'Mint', lavender: 'Lavender', berry: 'Berry', mocha: 'Mocha', film: 'Film', retro: 'Retro', cinema: 'Cinema', city: 'City', vivid: 'Vivid', party: 'Party', dusk: 'Dusk', mono: 'Black & white' };
for (const [id, label] of Object.entries(FILTERS)) $('filters').append(el('li', {}, el('img', { src: `img/filters/${id}.webp`, width: 288, height: 360, loading: 'lazy', alt: '' }), label));

// ---------------------------------------------------------------- contact
const c = $('company');
c.append(el('p', {}, el('strong', { textContent: COMPANY.name }), el('br'), ...COMPANY.address.flatMap((l) => [l, el('br')])), el('p', {}, `Founder: ${COMPANY.founder}`), el('p', {}, el('a', { href: `mailto:${COMPANY.email}`, textContent: COMPANY.email }), el('br'), COMPANY.hours));
if (COMPANY.draft) c.append(el('p', { className: 'draft', textContent: 'Draft: the name, address and email here are samples.' }));

const form = $('form'); const status = $('status'); const fields = [...form.querySelectorAll('[data-error]')];
const check = (f) => { const ok = f.value.trim() !== '' && f.validity.valid; f.setAttribute('aria-invalid', String(!ok)); if (ok) f.removeAttribute('aria-describedby'); else f.setAttribute('aria-describedby', f.dataset.error); return ok; };
for (const f of fields) { f.addEventListener('change', () => check(f)); f.addEventListener('input', () => { if (f.getAttribute('aria-invalid') === 'true') check(f); }); }
form.addEventListener('submit', async (e) => {
  e.preventDefault(); const bad = fields.filter((f) => !check(f)); if (bad.length) { bad[0].focus(); return; }
  const button = form.querySelector('button'); button.disabled = true; status.textContent = 'Sending…';
  try {
    const body = new URLSearchParams(new FormData(form)); body.set('form-name', 'contact'); // the name Netlify files the message under
    const r = await fetch('/', { method: 'POST', body });
    if (!r.ok) throw new Error(String(r.status)); form.reset(); fields.forEach((f) => f.removeAttribute('aria-invalid')); status.textContent = 'Message sent. We will answer by email.';
  } catch { status.textContent = `Message not sent. Check your internet and press Send message again${COMPANY.draft ? '' : `, or write to ${COMPANY.email}`}.`; }
  button.disabled = false;
});
