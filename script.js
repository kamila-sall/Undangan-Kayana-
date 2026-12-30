// Ganti nomor admin di sini (format 62..., tanpa + atau spasi).
const WA_ADMIN = '6281110012509';

const $ = (s) => document.querySelector(s);
const cover = $('#cover'), nav = $('#nav'), sound = $('#sound'), audio = $('#audio');
const slides = ['#muqaddimah', '#acara', '#rundown', '#closing'].map($);
const dots = [...document.querySelectorAll('.dots button')];
let current = 0;

const q = new URLSearchParams(location.search);
const guest = (q.get('to') || q.get('kepada') || q.get('nama') || '').trim();
if (guest) $('#guest-name').textContent = guest;


// index: 0 = sampul, 1..4 = slide undangan
function go(i) {
  i = Math.max(0, Math.min(i, slides.length));
  if (i === current) return;
  const wasCover = current === 0;
  current = i;
  cover.classList.toggle('away', i > 0);
  cover.inert = i > 0;
  slides.forEach((s, n) => {
    const active = n === i - 1;
    // saat kembali ke sampul, slide pertama tetap tampil di balik animasi
    if (i > 0) s.classList.toggle('active', active);
    s.inert = !active;
    if (active) s.scrollTop = 0;
  });
  document.body.classList.toggle('locked', i === 0);
  nav.hidden = sound.hidden = i === 0;
  dots.forEach((d, n) => {
    d.classList.toggle('done', n <= i);
    d.toggleAttribute('aria-current', n === i);
  });
  $('#next').disabled = i === slides.length;
  if (i === 0) audio.pause();
  else if (wasCover) play();
}

const play = () => { audio.volume = 0.35; audio.play().catch(() => {}); };
const icon = () => sound.classList.toggle('muted', audio.paused);
audio.addEventListener('play', icon);
audio.addEventListener('pause', icon);
sound.addEventListener('click', () => audio.paused
  ? audio.play().catch(() => toast('Musik tidak dapat diputar.'))
  : audio.pause());
icon();

$('#open').addEventListener('click', () => go(1));
$('#prev').addEventListener('click', () => go(current - 1));
$('#next').addEventListener('click', () => go(current + 1));
dots.forEach((d, i) => d.addEventListener('click', () => go(i)));
slides.forEach((s) => s.inert = true);

let timer;
function toast(msg) {
  const t = $('#toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(timer);
  timer = setTimeout(() => t.classList.remove('show'), 3000);
}

$('#copy').addEventListener('click', async () => {
  const text = 'Hotel Santika Depok (Ballroom Yudhistira Lantai 2), Jl. Margonda No. 88, Kemiri Muka, Kec. Beji, Kota Depok, Jawa Barat 16423';
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const t = document.createElement('textarea');
    t.value = text;
    document.body.append(t);
    t.select();
    const ok = document.execCommand('copy');
    t.remove();
    if (!ok) return toast('Gagal menyalin alamat.');
  }
  toast('Alamat berhasil disalin!');
});

// Konfirmasi kehadiran -> pesan WhatsApp ke admin
$('#rsvp').addEventListener('submit', (e) => {
  e.preventDefault();
  const input = $('#nama'), name = input.value.trim().replace(/\s+/g, ' ');
  if (!name) {
    input.focus();
    return toast('Mohon isi nama lengkap jamaah.');
  }
  const text = [
    "Assalamu'alaikum Admin Kayana Tour & Travel,",
    '',
    'Saya ingin mengonfirmasi kehadiran pada Manasik Umrah, Sabtu, 9 Januari 2027.',
    `Nama Lengkap Jamaah: ${name}`,
    `Konfirmasi Kehadiran: ${$('#hadir').value}`,
    '',
    'Terima kasih.',
  ].join('\n');
  const url = `https://wa.me/${WA_ADMIN}?text=${encodeURIComponent(text)}`;
  const tab = window.open(url, '_blank');
  if (tab) tab.opener = null;
  else location.href = url;
});
