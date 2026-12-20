let semuaPengajuan = [];
let filterStatusPengajuan = 'semua';
let kataCariPengajuan = '';
let filterKecamatanPengajuan = 'semua';
let pengajuanTerpilihId = null;
let drafKeputusan = null;
let centangPeriksa = [false, false, false, false];

const badgePengajuan = document.getElementById('badge-pengajuan');

function resetStatePengajuan() {
  semuaPengajuan = [];
  pengajuanTerpilihId = null;
  drafKeputusan = null;
  perbaruiBadgePengajuan([]);
}

function tutupDetailPengajuan() {
  pengajuanTerpilihId = null;
  drafKeputusan = null;
}

function perbaruiBadgePengajuan(daftar) {
  if (!badgePengajuan) return;
  const jumlah = daftar.filter((p) => p.status === 'terkirim').length;
  if (jumlah > 0) {
    badgePengajuan.textContent = String(jumlah);
    badgePengajuan.classList.remove('tersembunyi');
  } else {
    badgePengajuan.textContent = '0';
    badgePengajuan.classList.add('tersembunyi');
  }
}

async function muatPengajuan() {
  const { data, error } = await sb
    .from('pengajuan')
    .select('id, user_id, status, catatan_petugas, nama_pemilik, nik, alamat_pemilik, no_hp, nama_usaha, alamat_usaha, kecamatan, komoditas, lama_berdagang, nib, npwp, dok_ktp, dok_usaha, dok_nib, dok_npwp, dibuat_pada, diubah_pada')
    .order('dibuat_pada', { ascending: false });

  if (error) {
    toast('Gagal memuat pengajuan: ' + (error.message || 'error'));
    return [];
  }

  semuaPengajuan = Array.isArray(data) ? data : [];
  perbaruiBadgePengajuan(semuaPengajuan);
  return semuaPengajuan;
}

function renderBagianPengajuan(kontenUtama, judulHalaman) {
  if (pengajuanTerpilihId) {
    renderDetailPengajuan(kontenUtama, judulHalaman, pengajuanTerpilihId);
  } else {
    renderHalamanPengajuan(kontenUtama, judulHalaman);
  }
}

function renderHalamanPengajuan(kontenUtama, judulHalaman) {
  judulHalaman.textContent = 'Pengajuan';
  const wadah = document.createElement('div');
  wadah.className = 'kartu';

  const tabs = document.createElement('div');
  tabs.className = 'tabs';
  const daftarTab = [
    ['semua', 'Semua'],
    ['terkirim', 'Terkirim'],
    ['diperiksa', 'Diperiksa'],
    ['perlu_perbaikan', 'Perlu perbaikan'],
    ['disetujui', 'Disetujui'],
    ['ditolak', 'Ditolak']
  ];

  daftarTab.forEach(([kode, label]) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'tab' + (filterStatusPengajuan === kode ? ' aktif' : '');
    btn.textContent = label;
    btn.addEventListener('click', () => {
      filterStatusPengajuan = kode;
      renderHalamanPengajuan(kontenUtama, judulHalaman);
    });
    tabs.appendChild(btn);
  });

  const bar = document.createElement('div');
  bar.className = 'bar';

  const inputCari = document.createElement('input');
  inputCari.type = 'search';
  inputCari.placeholder = 'Cari nama, usaha, atau NIK';
  inputCari.value = kataCariPengajuan;
  inputCari.style.minWidth = '240px';
  inputCari.style.flex = '1';
  inputCari.style.padding = '10px 14px';
  inputCari.style.borderRadius = '12px';
  inputCari.style.border = '1px solid var(--garis)';
  inputCari.style.background = 'var(--permukaan)';
  inputCari.style.color = 'var(--teks)';
  inputCari.addEventListener('input', (e) => {
    kataCariPengajuan = e.target.value;
    renderIsiTabelPengajuan(tbody, kontenUtama, judulHalaman);
  });

  const pilihKec = document.createElement('select');
  pilihKec.style.padding = '10px 14px';
  pilihKec.style.borderRadius = '12px';
  pilihKec.style.border = '1px solid var(--garis)';
  pilihKec.style.background = 'var(--permukaan)';
  pilihKec.style.color = 'var(--teks)';

  const opsiSemua = document.createElement('option');
  opsiSemua.value = 'semua';
  opsiSemua.textContent = 'Semua kecamatan';
  pilihKec.appendChild(opsiSemua);

  const daftarKec = Array.from(
    new Set(semuaPengajuan.map((p) => (p.kecamatan || '').trim()).filter(Boolean))
  ).sort((a, b) => a.localeCompare(b, 'id'));

  daftarKec.forEach((kec) => {
    const opt = document.createElement('option');
    opt.value = kec;
    opt.textContent = kec;
    pilihKec.appendChild(opt);
  });
  pilihKec.value = filterKecamatanPengajuan;
  pilihKec.addEventListener('change', (e) => {
    filterKecamatanPengajuan = e.target.value;
    renderIsiTabelPengajuan(tbody, kontenUtama, judulHalaman);
  });

  const btnMuatUlang = document.createElement('button');
  btnMuatUlang.type = 'button';
  btnMuatUlang.className = 'tombol garis kecil';
  btnMuatUlang.textContent = 'Muat ulang';
  btnMuatUlang.addEventListener('click', async () => {
    btnMuatUlang.disabled = true;
    await muatPengajuan();
    renderHalamanPengajuan(kontenUtama, judulHalaman);
    toast('Daftar pengajuan diperbarui.');
  });

  bar.append(inputCari, pilihKec, btnMuatUlang);

  const bungkus = document.createElement('div');
  bungkus.className = 'tabel-bungkus';

  const table = document.createElement('table');
  const thead = document.createElement('thead');
  const trHead = document.createElement('tr');
  ['Tanggal', 'Nama pemilik / Usaha', 'Kecamatan', 'Status', 'Aksi'].forEach((teks) => {
    const th = document.createElement('th');
    th.textContent = teks;
    trHead.appendChild(th);
  });
  thead.appendChild(trHead);

  const tbody = document.createElement('tbody');
  renderIsiTabelPengajuan(tbody, kontenUtama, judulHalaman);

  table.append(thead, tbody);
  bungkus.appendChild(table);

  wadah.append(tabs, bar, bungkus);
  kontenUtama.replaceChildren(wadah);
}

function renderIsiTabelPengajuan(tbody, kontenUtama, judulHalaman) {
  const q = kataCariPengajuan.trim().toLowerCase();

  const hasil = semuaPengajuan.filter((p) => {
    if (filterStatusPengajuan !== 'semua' && p.status !== filterStatusPengajuan) {
      return false;
    }
    if (filterKecamatanPengajuan !== 'semua' && (p.kecamatan || '') !== filterKecamatanPengajuan) {
      return false;
    }
    if (q) {
      const gabung = `${p.nama_pemilik || ''} ${p.nama_usaha || ''} ${p.nik || ''}`.toLowerCase();
      if (!gabung.includes(q)) return false;
    }
    return true;
  });

  tbody.replaceChildren();

  if (hasil.length === 0) {
    const tr = document.createElement('tr');
    const td = document.createElement('td');
    td.colSpan = 5;
    td.className = 'teks-redup';
    td.textContent = semuaPengajuan.length === 0
      ? 'Belum ada data pengajuan di Supabase.'
      : 'Tidak ada pengajuan yang cocok dengan penyaring.';
    tr.appendChild(td);
    tbody.appendChild(tr);
    return;
  }

  hasil.forEach((p) => {
    const bukaDetail = () => {
      pengajuanTerpilihId = p.id;
      drafKeputusan = null;
      centangPeriksa = [false, false, false, false];
      renderDetailPengajuan(kontenUtama, judulHalaman, p.id);
    };

    const tr = document.createElement('tr');
    tr.style.cursor = 'pointer';
    tr.addEventListener('click', bukaDetail);

    const tdTgl = document.createElement('td');
    tdTgl.textContent = formatTanggal(p.dibuat_pada);

    const tdNama = document.createElement('td');
    const strong = document.createElement('strong');
    strong.textContent = p.nama_usaha || '-';
    const br = document.createElement('br');
    const small = document.createElement('span');
    small.className = 'teks-redup';
    small.textContent = `${p.nama_pemilik || '-'} • NIK: ${p.nik || '-'}`;
    tdNama.append(strong, br, small);

    const tdKec = document.createElement('td');
    tdKec.textContent = p.kecamatan || '-';

    const tdStatus = document.createElement('td');
    const pill = document.createElement('span');
    const statusKey = p.status || 'terkirim';
    pill.className = `pill s-${statusKey}`;
    pill.textContent = LABEL_STATUS[statusKey] || statusKey;
    tdStatus.appendChild(pill);

    const tdAksi = document.createElement('td');
    const btnBuka = document.createElement('button');
    btnBuka.type = 'button';
    btnBuka.className = 'tombol garis kecil';
    btnBuka.textContent = 'Detail';
    btnBuka.addEventListener('click', (e) => {
      e.stopPropagation();
      bukaDetail();
    });
    tdAksi.appendChild(btnBuka);

    tr.append(tdTgl, tdNama, tdKec, tdStatus, tdAksi);
    tbody.appendChild(tr);
  });
}

function normalisasiPathDokumen(userId, nilaiDok) {
  if (!nilaiDok) return '';
  const bersih = String(nilaiDok).trim().replace(/^\/+/, '');
  if (!bersih) return '';
  if (bersih.startsWith('dokumen-pengajuan/')) {
    return bersih.replace(/^dokumen-pengajuan\//, '');
  }
  if (bersih.includes('/')) {
    return bersih;
  }
  return userId ? `${userId}/${bersih}` : bersih;
}

async function bukaDokumenSignedUrl(userId, nilaiDok, labelDok) {
  const path = normalisasiPathDokumen(userId, nilaiDok);
  if (!path) {
    toast(`Berkas ${labelDok} belum diunggah.`);
    return;
  }

  const { data, error } = await sb.storage
    .from('dokumen-pengajuan')
    .createSignedUrl(path, 120);

  if (error || !data?.signedUrl) {
    toast(`Gagal membuat tautan ${labelDok}: ${error?.message || 'berkas tidak ditemukan'}`);
    return;
  }

  window.open(data.signedUrl, '_blank', 'noopener,noreferrer');
}

function buatKartuData(judul, pasanganBaris) {
  const kartu = document.createElement('div');
  kartu.className = 'kartu';

  const h3 = document.createElement('h3');
  h3.textContent = judul;

  const dl = document.createElement('dl');
  dl.className = 'data';

  pasanganBaris.forEach(([label, nilai]) => {
    const dt = document.createElement('dt');
    dt.textContent = label;
    const dd = document.createElement('dd');
    dd.textContent = nilai ?? '-';
    dl.append(dt, dd);
  });

  kartu.append(h3, dl);
  return kartu;
}

function renderDetailPengajuan(kontenUtama, judulHalaman, id) {
  const p = semuaPengajuan.find((item) => item.id === id);
  if (!p) {
    tutupDetailPengajuan();
    renderHalamanPengajuan(kontenUtama, judulHalaman);
    return;
  }

  judulHalaman.textContent = 'Detail pengajuan';

  const wadah = document.createElement('div');
  wadah.className = 'detail';

  const kartuAtas = document.createElement('div');
  kartuAtas.className = 'kartu';

  const barAtas = document.createElement('div');
  barAtas.className = 'bar';
  barAtas.style.marginBottom = '0';

  const kiriAtas = document.createElement('div');
  kiriAtas.style.display = 'flex';
  kiriAtas.style.alignItems = 'center';
  kiriAtas.style.gap = '12px';
  kiriAtas.style.flexWrap = 'wrap';

  const btnKembali = document.createElement('button');
  btnKembali.type = 'button';
  btnKembali.className = 'tombol garis kecil';
  btnKembali.textContent = '← Kembali ke daftar';
  btnKembali.addEventListener('click', () => {
    tutupDetailPengajuan();
    renderHalamanPengajuan(kontenUtama, judulHalaman);
  });

  const judulUsaha = document.createElement('h3');
  judulUsaha.style.margin = '0';
  judulUsaha.textContent = `${p.nama_usaha || '-'} — ${p.nama_pemilik || '-'}`;

  const pill = document.createElement('span');
  const statusKey = p.status || 'terkirim';
  pill.className = `pill s-${statusKey}`;
  pill.textContent = LABEL_STATUS[statusKey] || statusKey;

  kiriAtas.append(btnKembali, judulUsaha, pill);
  barAtas.appendChild(kiriAtas);
  kartuAtas.appendChild(barAtas);

  const duaKolom = document.createElement('div');
  duaKolom.className = 'kolom';

  const kartuPemilik = buatKartuData('Data pemilik & NIK', [
    ['Nama pemilik', p.nama_pemilik || '-'],
    ['NIK', p.nik || '-'],
    ['Nomor HP', p.no_hp || '-'],
    ['Alamat KTP', p.alamat_pemilik || '-'],
    ['Tanggal kirim', formatTanggal(p.dibuat_pada)]
  ]);

  const kartuUsaha = buatKartuData('Data usaha', [
    ['Nama usaha', p.nama_usaha || '-'],
    ['Alamat usaha', p.alamat_usaha || '-'],
    ['Kecamatan', p.kecamatan || '-'],
    ['Lama berdagang', p.lama_berdagang || '-'],
    ['Pangan dijual', p.komoditas || '-'],
    ['NIB / SKU', p.nib || '-'],
    ['NPWP', p.npwp || '-']
  ]);

  duaKolom.append(kartuPemilik, kartuUsaha);

  const kolomBawah = document.createElement('div');
  kolomBawah.className = 'kolom';

  const kartuDok = document.createElement('div');
  kartuDok.className = 'kartu';
  const h3Dok = document.createElement('h3');
  h3Dok.textContent = 'Dokumen (tautan sementara 2 menit)';
  kartuDok.appendChild(h3Dok);

  const daftarDok = [
    ['KTP', p.dok_ktp],
    ['NIB atau SKU', p.dok_nib],
    ['NPWP', p.dok_npwp],
    ['Foto tempat usaha', p.dok_usaha]
  ];

  daftarDok.forEach(([label, nilaiPath]) => {
    const baris = document.createElement('div');
    baris.className = 'baris-dok';

    const spanLabel = document.createElement('span');
    spanLabel.textContent = `${label}${nilaiPath ? '' : ' (belum ada)'}`;

    const btnBuka = document.createElement('button');
    btnBuka.type = 'button';
    btnBuka.className = 'tombol garis kecil';
    btnBuka.textContent = 'Buka';
    btnBuka.disabled = !nilaiPath;
    btnBuka.addEventListener('click', () => {
      bukaDokumenSignedUrl(p.user_id, nilaiPath, label);
    });

    baris.append(spanLabel, btnBuka);
    kartuDok.appendChild(baris);
  });

  const kartuKeputusan = document.createElement('div');
  kartuKeputusan.className = 'kartu';
  const h3Kep = document.createElement('h3');
  h3Kep.textContent = 'Keputusan';
  kartuKeputusan.appendChild(h3Kep);

  const grupTombol = document.createElement('div');
  grupTombol.style.display = 'flex';
  grupTombol.style.flexWrap = 'wrap';
  grupTombol.style.gap = '8px';
  grupTombol.style.marginBottom = '12px';

  const barisCatatan = document.createElement('div');
  barisCatatan.className = 'form-baris';
  const labelCatatan = document.createElement('label');
  labelCatatan.setAttribute('for', 'catatan-petugas-input');
  labelCatatan.textContent = 'Catatan untuk warga (wajib untuk Minta perbaikan & Tolak)';
  const textareaCatatan = document.createElement('textarea');
  textareaCatatan.id = 'catatan-petugas-input';
  textareaCatatan.rows = 3;
  textareaCatatan.placeholder = 'Tulis catatan yang jelas';
  textareaCatatan.value = p.catatan_petugas || '';
  barisCatatan.append(labelCatatan, textareaCatatan);

  const kotakKonfirmasi = document.createElement('div');
  kotakKonfirmasi.className = 'konfirmasi tersembunyi';

  const teksKonfirmasi = document.createElement('p');
  teksKonfirmasi.style.margin = '0 0 10px';
  teksKonfirmasi.style.fontWeight = '700';

  const aksiKonfirmasi = document.createElement('div');
  aksiKonfirmasi.style.display = 'flex';
  aksiKonfirmasi.style.gap = '8px';

  const btnYaSimpan = document.createElement('button');
  btnYaSimpan.type = 'button';
  btnYaSimpan.className = 'tombol lime kecil';
  btnYaSimpan.textContent = 'Ya, simpan';

  const btnBatalKonf = document.createElement('button');
  btnBatalKonf.type = 'button';
  btnBatalKonf.className = 'tombol garis kecil';
  btnBatalKonf.textContent = 'Batal';

  aksiKonfirmasi.append(btnYaSimpan, btnBatalKonf);
  kotakKonfirmasi.append(teksKonfirmasi, aksiKonfirmasi);

  function siapkanKonfirmasi(opsi) {
    drafKeputusan = opsi;
    teksKonfirmasi.textContent = `Ubah status menjadi "${opsi.labelStatus}"? Warga akan menerima notifikasi.`;
    kotakKonfirmasi.classList.remove('tersembunyi');
  }

  btnBatalKonf.addEventListener('click', () => {
    drafKeputusan = null;
    kotakKonfirmasi.classList.add('tersembunyi');
  });

  btnYaSimpan.addEventListener('click', async () => {
    if (!drafKeputusan) return;
    const catatanTrim = textareaCatatan.value.trim();

    if (drafKeputusan.wajibCatatan && !catatanTrim) {
      toast('Catatan wajib diisi untuk keputusan ini.');
      textareaCatatan.focus();
      return;
    }

    btnYaSimpan.disabled = true;
    btnBatalKonf.disabled = true;

    const payload = {
      status: drafKeputusan.statusBaru,
      catatan_petugas: catatanTrim || null
    };

    const { error } = await sb
      .from('pengajuan')
      .update(payload)
      .eq('id', p.id);

    btnYaSimpan.disabled = false;
    btnBatalKonf.disabled = false;

    if (error) {
      toast('Gagal menyimpan keputusan: ' + (error.message || 'error'));
      return;
    }

    drafKeputusan = null;
    kotakKonfirmasi.classList.add('tersembunyi');
    await muatPengajuan();
    renderDetailPengajuan(kontenUtama, judulHalaman, p.id);
    toast('Status pengajuan berhasil diperbarui.');
  });

  const opsiKeputusan = [
    { statusBaru: 'diperiksa', labelTombol: 'Mulai periksa', labelStatus: 'Diperiksa', wajibCatatan: false, kelas: 'tombol garis kecil' },
    { statusBaru: 'perlu_perbaikan', labelTombol: 'Minta perbaikan', labelStatus: 'Perlu perbaikan', wajibCatatan: true, kelas: 'tombol garis kecil' },
    { statusBaru: 'disetujui', labelTombol: 'Setujui', labelStatus: 'Disetujui', wajibCatatan: false, kelas: 'tombol lime kecil' },
    { statusBaru: 'ditolak', labelTombol: 'Tolak', labelStatus: 'Ditolak', wajibCatatan: true, kelas: 'tombol bahaya kecil' }
  ];

  opsiKeputusan.forEach((opsi) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = opsi.kelas;
    btn.textContent = opsi.labelTombol;
    btn.addEventListener('click', () => {
      const catatanTrim = textareaCatatan.value.trim();
      if (opsi.wajibCatatan && !catatanTrim) {
        toast('Isi catatan terlebih dahulu sebelum memilih keputusan ini.');
        textareaCatatan.focus();
        return;
      }
      siapkanKonfirmasi(opsi);
    });
    grupTombol.appendChild(btn);
  });

  kartuKeputusan.append(grupTombol, barisCatatan, kotakKonfirmasi);
  kolomBawah.append(kartuDok, kartuKeputusan);

  const kolomBantu = document.createElement('div');
  kolomBantu.className = 'kolom';

  const kartuPeriksa = document.createElement('div');
  kartuPeriksa.className = 'kartu';
  const h3Periksa = document.createElement('h3');
  h3Periksa.textContent = 'Daftar periksa bantu';
  kartuPeriksa.appendChild(h3Periksa);

  const butirPeriksa = [
    'KTP terbaca jelas',
    'NIK 16 digit sesuai',
    'Usaha minimal 1 tahun',
    'Menjual pangan pokok sesuai harga acuan'
  ];

  butirPeriksa.forEach((teksItem, idx) => {
    const lab = document.createElement('label');
    lab.style.display = 'flex';
    lab.style.alignItems = 'center';
    lab.style.gap = '8px';
    lab.style.marginBottom = '8px';
    lab.style.cursor = 'pointer';

    const cb = document.createElement('input');
    cb.type = 'checkbox';
    cb.checked = Boolean(centangPeriksa[idx]);
    cb.addEventListener('change', () => {
      centangPeriksa[idx] = cb.checked;
    });

    const span = document.createElement('span');
    span.textContent = teksItem;

    lab.append(cb, span);
    kartuPeriksa.appendChild(lab);
  });

  const kartuRiwayat = document.createElement('div');
  kartuRiwayat.className = 'kartu';
  const h3Riwayat = document.createElement('h3');
  h3Riwayat.textContent = 'Riwayat';
  const ulRiwayat = document.createElement('ul');
  ulRiwayat.className = 'riwayat';
  const liRiwayat = document.createElement('li');
  liRiwayat.className = 'teks-redup';
  liRiwayat.textContent = p.diubah_pada && p.diubah_pada !== p.dibuat_pada
    ? `Terakhir diubah: ${formatTanggal(p.diubah_pada)} • Status: ${LABEL_STATUS[p.status] || p.status}${p.catatan_petugas ? ` • Catatan: ${p.catatan_petugas}` : ''}`
    : 'Belum ada perubahan.';
  ulRiwayat.appendChild(liRiwayat);
  kartuRiwayat.append(h3Riwayat, ulRiwayat);

  kolomBantu.append(kartuPeriksa, kartuRiwayat);

  wadah.append(kartuAtas, duaKolom, kolomBawah, kolomBantu);
  kontenUtama.replaceChildren(wadah);
}