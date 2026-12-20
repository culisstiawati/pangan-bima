const { SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY } = window.APP_CONFIG || {};
const sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);

const toastEl = document.getElementById('toast');
let timerToast = null;

function toast(pesan) {
  if (!toastEl) return;
  toastEl.textContent = pesan;
  toastEl.classList.remove('tersembunyi');
  clearTimeout(timerToast);
  timerToast = setTimeout(() => {
    toastEl.classList.add('tersembunyi');
  }, 3000);
}

function escapeHtml(teks) {
  return String(teks ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function formatTanggal(iso) {
  if (!iso) return '-';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '-';
  return d.toLocaleDateString('id-ID', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  });
}

const LABEL_STATUS = {
  terkirim: 'Terkirim',
  diperiksa: 'Diperiksa',
  perlu_perbaikan: 'Perlu perbaikan',
  disetujui: 'Disetujui',
  ditolak: 'Ditolak'
};