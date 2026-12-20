let profilAktif = null;
let halamanAktif = 'ringkasan';

const KUNCI_TEMA = 'pangan-bima-tema';

const layarLogin = document.getElementById('layar-login');
const kerangkaUtama = document.getElementById('kerangka-utama');
const formLogin = document.getElementById('form-login');
const inputEmail = document.getElementById('email');
const inputSandi = document.getElementById('sandi');
const pesanLogin = document.getElementById('pesan-login');
const tombolMasuk = document.getElementById('tombol-masuk');
const tombolKeluar = document.getElementById('tombol-keluar');
const tombolSidebar = document.getElementById('tombol-sidebar');
const labelSidebar = document.getElementById('label-sidebar');
const menuSamping = document.getElementById('menu-samping');
const judulHalaman = document.getElementById('judul-halaman');
const ikonHalamanAktif = document.getElementById('ikon-halaman-aktif');
const judulHalamanGrup = document.querySelector('.judul-halaman-grup');
const kontenUtama = document.getElementById('konten-utama');
const infoPetugas = document.getElementById('info-petugas');
const avatarPetugas = document.getElementById('avatar-petugas');
const namaPetugas = document.getElementById('nama-petugas');
const tombolTema = document.getElementById('tombol-tema');
const ikonTema = document.getElementById('ikon-tema');
const labelTema = document.getElementById('label-tema');

const IKON_HALAMAN = {
  ringkasan: '<svg class="ikon-svg" viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="9" rx="2"/><rect x="14" y="3" width="7" height="5" rx="2"/><rect x="14" y="12" width="7" height="9" rx="2"/><rect x="3" y="16" width="7" height="5" rx="2"/></svg>',
  pengajuan: '<svg class="ikon-svg" viewBox="0 0 24 24"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/><path d="M9 15l2 2 4-4"/></svg>',
  kios: '<svg class="ikon-svg" viewBox="0 0 24 24"><path d="M3 9l1-5h16l1 5"/><path d="M5 9v11h14V9"/><path d="M9 20v-6h6v6"/></svg>',
  harga: '<svg class="ikon-svg" viewBox="0 0 24 24"><path d="M12 2v20"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>',
  gpm: '<svg class="ikon-svg" viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="18" rx="3"/><path d="M16 2v4"/><path d="M8 2v4"/><path d="M3 10h18"/></svg>',
  notifikasi: '<svg class="ikon-svg" viewBox="0 0 24 24"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>',
  pengguna: '<svg class="ikon-svg" viewBox="0 0 24 24"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
  profil: '<svg class="ikon-svg" viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M20 21a8 8 0 0 0-16 0"/></svg>'
};

const IKON_MATAHARI = '<svg class="ikon-svg kecil" viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg>';
const IKON_BULAN = '<svg class="ikon-svg kecil" viewBox="0 0 24 24"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>';

function picuUlangAnimasi(elemen, namaAnimasi, durasi = '0.3s') {
  if (!elemen || !namaAnimasi) return;
  elemen.style.animation = 'none';
  void elemen.offsetWidth;
  elemen.style.animation = `${namaAnimasi} ${durasi} cubic-bezier(0.22, 1, 0.36, 1) both`;
}

function modeMobileAktif() {
  return window.matchMedia && window.matchMedia('(max-width: 860px)').matches;
}

function perbaruiLabelSidebar() {
  if (!labelSidebar) return;
  if (modeMobileAktif()) {
    labelSidebar.textContent = menuSamping.classList.contains('terbuka') ? 'Tutup' : 'Menu';
  } else {
    labelSidebar.textContent = kerangkaUtama.classList.contains('sidebar-tersembunyi')
      ? 'Buka menu'
      : 'Sembunyikan';
  }
}

function toggleSidebar() {
  if (modeMobileAktif()) {
    menuSamping.classList.toggle('terbuka');
  } else {
    kerangkaUtama.classList.toggle('sidebar-tersembunyi');
  }
  perbaruiLabelSidebar();
}

function temaEfektifSaatIni() {
  const tersimpan = localStorage.getItem(KUNCI_TEMA);
  if (tersimpan === 'gelap' || tersimpan === 'terang') {
    return tersimpan;
  }
  return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches
    ? 'gelap'
    : 'terang';
}

function perbaruiTombolTema() {
  const aktif = temaEfektifSaatIni();
  if (aktif === 'gelap') {
    ikonTema.innerHTML = IKON_MATAHARI;
    labelTema.textContent = 'Terang';
  } else {
    ikonTema.innerHTML = IKON_BULAN;
    labelTema.textContent = 'Gelap';
  }
}

function terapkanTema(tema, simpan = false) {
  if (tema === 'gelap' || tema === 'terang') {
    document.documentElement.setAttribute('data-tema', tema);
    if (simpan) {
      localStorage.setItem(KUNCI_TEMA, tema);
    }
  } else {
    document.documentElement.removeAttribute('data-tema');
  }
  perbaruiTombolTema();
}

function tampilkanPesanLogin(teks) {
  pesanLogin.textContent = teks;
}

function tampilkanLogin() {
  profilAktif = null;
  if (typeof resetStatePengajuan === 'function') {
    resetStatePengajuan();
  }
  if (typeof resetStateKios === 'function') {
    resetStateKios();
  }
  if (typeof resetStateHarga === 'function') {
    resetStateHarga();
  }
  if (typeof resetStateGpm === 'function') {
    resetStateGpm();
  }
  if (typeof resetStateNotifikasi === 'function') {
    resetStateNotifikasi();
  }
  if (typeof resetStatePengguna === 'function') {
    resetStatePengguna();
  }
  kerangkaUtama.classList.add('tersembunyi');
  layarLogin.classList.remove('tersembunyi');
  picuUlangAnimasi(layarLogin, 'masukHalus', '0.38s');
}

function tampilkanKerangka(profil) {
  profilAktif = profil;
  const nama = profil.nama || 'Petugas';
  namaPetugas.textContent = nama;
  avatarPetugas.textContent = nama.trim().charAt(0).toUpperCase() || 'P';

  layarLogin.classList.add('tersembunyi');
  kerangkaUtama.classList.remove('tersembunyi');
  picuUlangAnimasi(kerangkaUtama, 'masukHalus', '0.32s');
  perbaruiLabelSidebar();
  muatPengajuan().then(() => {
    bukaHalaman(halamanAktif);
  });
}

const JUDUL_HALAMAN = {
  ringkasan: 'Ringkasan',
  pengajuan: 'Pengajuan',
  kios: 'Kios terdaftar',
  harga: 'Harga acuan',
  gpm: 'Jadwal GPM',
  notifikasi: 'Notifikasi',
  pengguna: 'Pengguna',
  profil: 'Profil saya'
};

function bukaHalaman(namaHalaman) {
  halamanAktif = JUDUL_HALAMAN[namaHalaman] ? namaHalaman : 'ringkasan';
  judulHalaman.textContent = JUDUL_HALAMAN[halamanAktif];
  if (ikonHalamanAktif) {
    ikonHalamanAktif.innerHTML = IKON_HALAMAN[halamanAktif] || '';
  }
  picuUlangAnimasi(judulHalamanGrup, 'masukHalus', '0.26s');
  picuUlangAnimasi(kontenUtama, 'masukHalus', '0.32s');

  if (halamanAktif !== 'pengajuan' && typeof tutupDetailPengajuan === 'function') {
    tutupDetailPengajuan();
  }

  document.querySelectorAll('.item-menu').forEach((btn) => {
    btn.classList.toggle('aktif', btn.dataset.halaman === halamanAktif);
  });

  menuSamping.classList.remove('terbuka');
  perbaruiLabelSidebar();

  if (halamanAktif === 'ringkasan') {
    if (typeof renderBagianRingkasan === 'function') {
      renderBagianRingkasan(kontenUtama, judulHalaman);
    }
    return;
  }

  if (halamanAktif === 'harga') {
    if (typeof renderBagianHarga === 'function') {
      renderBagianHarga(kontenUtama, judulHalaman);
    }
    return;
  }

  if (halamanAktif === 'gpm') {
    if (typeof renderBagianGpm === 'function') {
      renderBagianGpm(kontenUtama, judulHalaman);
    }
    return;
  }

  if (halamanAktif === 'notifikasi') {
    if (typeof renderBagianNotifikasi === 'function') {
      renderBagianNotifikasi(kontenUtama, judulHalaman);
    }
    return;
  }

  if (halamanAktif === 'pengguna') {
    if (typeof renderBagianPengguna === 'function') {
      renderBagianPengguna(kontenUtama, judulHalaman);
    }
    return;
  }

  if (halamanAktif === 'profil') {
    if (typeof renderBagianProfil === 'function') {
      renderBagianProfil(kontenUtama, judulHalaman);
    } else {
      renderProfil();
    }
    return;
  }

  if (halamanAktif === 'pengajuan') {
    renderBagianPengajuan(kontenUtama, judulHalaman);
    return;
  }

  if (halamanAktif === 'kios') {
    if (typeof renderBagianKios === 'function') {
      renderBagianKios(kontenUtama, judulHalaman);
    }
    return;
  }

  const div = document.createElement('div');
  div.className = 'kartu';

  const h3 = document.createElement('h3');
  h3.textContent = JUDUL_HALAMAN[halamanAktif];

  const p = document.createElement('p');
  p.className = 'teks-redup';
  p.textContent = 'Halaman ini akan dibuat pada tahap berikutnya.';

  div.append(h3, p);
  kontenUtama.replaceChildren(div);
}

function renderProfil() {
  const div = document.createElement('div');
  div.className = 'kartu';

  const h3 = document.createElement('h3');
  h3.textContent = 'Profil saya';

  const dl = document.createElement('dl');
  dl.className = 'data';

  const baris = [
    ['Nama', profilAktif?.nama || '-'],
    ['Peran', profilAktif?.peran || '-'],
    ['No. HP', profilAktif?.no_hp || '-'],
    ['ID Pengguna', profilAktif?.id || '-']
  ];

  baris.forEach(([label, nilai]) => {
    const dt = document.createElement('dt');
    dt.textContent = label;
    const dd = document.createElement('dd');
    dd.textContent = nilai;
    dl.append(dt, dd);
  });

  div.append(h3, dl);
  kontenUtama.replaceChildren(div);
}

async function cekPeranDanMasuk(user) {
  const { data: profil, error } = await sb
    .from('profiles')
    .select('id, nama, no_hp, peran')
    .eq('id', user.id)
    .single();

  if (error || !profil || profil.peran !== 'petugas') {
    await sb.auth.signOut();
    tampilkanLogin();
    tampilkanPesanLogin('Akun ini tidak punya akses petugas');
    return;
  }

  tampilkanKerangka(profil);
}

formLogin.addEventListener('submit', async (e) => {
  e.preventDefault();
  tampilkanPesanLogin('');

  if (
    !SUPABASE_URL ||
    !SUPABASE_PUBLISHABLE_KEY ||
    SUPABASE_PUBLISHABLE_KEY.includes('GANTI_DENGAN_')
  ) {
    tampilkanPesanLogin('Lengkapi dulu kunci publishable Supabase di config.js.');
    return;
  }

  tombolMasuk.disabled = true;
  tombolMasuk.textContent = 'Memeriksa...';

  try {
    const { data, error } = await sb.auth.signInWithPassword({
      email: inputEmail.value.trim(),
      password: inputSandi.value
    });

    if (error) {
      tampilkanPesanLogin(error.message || 'Gagal masuk.');
      return;
    }

    await cekPeranDanMasuk(data.user);
  } catch (err) {
    tampilkanPesanLogin(err?.message || 'Terjadi kesalahan saat login.');
  } finally {
    tombolMasuk.disabled = false;
    tombolMasuk.innerHTML = 'Masuk &rarr;';
  }
});

tombolKeluar.addEventListener('click', async () => {
  await sb.auth.signOut();
  tampilkanLogin();
  toast('Anda telah keluar.');
});

tombolTema.addEventListener('click', () => {
  const berikut = temaEfektifSaatIni() === 'gelap' ? 'terang' : 'gelap';
  terapkanTema(berikut, true);
  picuUlangAnimasi(kontenUtama, 'masukHalus', '0.26s');
});

if (tombolSidebar) {
  tombolSidebar.addEventListener('click', toggleSidebar);
}

window.addEventListener('resize', perbaruiLabelSidebar);

document.querySelectorAll('.item-menu').forEach((btn) => {
  btn.addEventListener('click', () => {
    bukaHalaman(btn.dataset.halaman);
  });
});

infoPetugas.addEventListener('click', () => {
  bukaHalaman('profil');
});

(async function inisialisasi() {
  const tersimpan = localStorage.getItem(KUNCI_TEMA);
  if (tersimpan === 'gelap' || tersimpan === 'terang') {
    terapkanTema(tersimpan, false);
  } else {
    perbaruiTombolTema();
  }

  const { data } = await sb.auth.getSession();
  if (data?.session?.user) {
    await cekPeranDanMasuk(data.session.user);
  } else {
    tampilkanLogin();
  }
})();