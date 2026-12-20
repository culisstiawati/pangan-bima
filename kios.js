let semuaKios = [];
let filterStatusKios = 'semua'; // 'semua' | 'aktif' | 'nonaktif'
let kataCariKios = '';
let filterKecamatanKios = 'semua';
let tampilkanFormTambahKios = false;

function resetStateKios() {
  semuaKios = [];
  filterStatusKios = 'semua';
  kataCariKios = '';
  filterKecamatanKios = 'semua';
  tampilkanFormTambahKios = false;
}

function ekstrakKecamatanDariAlamat(alamat) {
  if (!alamat) return '';
  const cocok = String(alamat).match(/kecamatan\s+([a-zA-Z\s]+)/i);
  return cocok ? cocok[1].trim() : '';
}

function formatVolumeKg(nilai) {
  if (nilai === null || nilai === undefined || nilai === '') return '-';
  const angka = Number(nilai);
  if (!Number.isFinite(angka)) return String(nilai);
  return `${angka.toLocaleString('id-ID')} kg`;
}

async function muatKios() {
  const { data, error } = await sb
    .from('kios_pangan')
    .select('id, user_id, pengajuan_id, nama_usaha, nama_pemilik, nik, no_hp, alamat_usaha, kecamatan, komoditas, no_sk_penetapan, volume_penyaluran_sphp_kg, sumber, aktif, alasan_nonaktif, foto, disetujui_pada, dibuat_pada')
    .order('dibuat_pada', { ascending: false });

  if (error) {
    toast('Gagal memuat kios: ' + (error.message || 'error'));
    return [];
  }

  semuaKios = Array.isArray(data) ? data : [];
  return semuaKios;
}

function getUrlFotoKios(nilaiFoto) {
  if (!nilaiFoto) return '';
  const bersih = String(nilaiFoto).trim();
  if (!bersih) return '';
  if (bersih.startsWith('http://') || bersih.startsWith('https://')) {
    return bersih;
  }
  const path = bersih.startsWith('foto-kios/')
    ? bersih.replace(/^foto-kios\//, '')
    : bersih;
  const { data } = sb.storage.from('foto-kios').getPublicUrl(path);
  return data?.publicUrl || '';
}

async function unggahFotoKios(berkas) {
  if (!berkas) return null;
  const ekstensi = (berkas.name.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '');
  const namaUnik = `manual/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ekstensi || 'jpg'}`;

  const { error } = await sb.storage
    .from('foto-kios')
    .upload(namaUnik, berkas, {
      cacheControl: '3600',
      upsert: false
    });

  if (error) {
    throw new Error('Gagal mengunggah foto kios: ' + (error.message || 'error'));
  }

  const { data } = sb.storage.from('foto-kios').getPublicUrl(namaUnik);
  return data?.publicUrl || namaUnik;
}

async function renderBagianKios(kontenUtama, judulHalaman) {
  judulHalaman.textContent = 'Kios terdaftar';
  if (semuaKios.length === 0) {
    await muatKios();
  }
  renderHalamanKios(kontenUtama, judulHalaman);
}

function renderHalamanKios(kontenUtama, judulHalaman) {
  const fragmen = document.createDocumentFragment();

  if (tampilkanFormTambahKios) {
    fragmen.appendChild(buatKartuTambahKios(kontenUtama, judulHalaman));
  }

  const kartuDaftar = document.createElement('div');
  kartuDaftar.className = 'kartu';

  const tabs = document.createElement('div');
  tabs.className = 'tabs';
  [
    ['semua', 'Semua'],
    ['aktif', 'Aktif'],
    ['nonaktif', 'Nonaktif']
  ].forEach(([kode, label]) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'tab' + (filterStatusKios === kode ? ' aktif' : '');
    btn.textContent = label;
    btn.addEventListener('click', () => {
      filterStatusKios = kode;
      renderHalamanKios(kontenUtama, judulHalaman);
    });
    tabs.appendChild(btn);
  });

  const bar = document.createElement('div');
  bar.className = 'bar';

  const inputCari = document.createElement('input');
  inputCari.type = 'search';
  inputCari.placeholder = 'Cari kios, pemilik, no. SK, alamat, atau NIK';
  inputCari.value = kataCariKios;
  inputCari.style.minWidth = '240px';
  inputCari.style.flex = '1';
  inputCari.style.padding = '10px 14px';
  inputCari.style.borderRadius = '12px';
  inputCari.style.border = '1px solid var(--garis)';
  inputCari.style.background = 'var(--permukaan)';
  inputCari.style.color = 'var(--teks)';
  inputCari.addEventListener('input', (e) => {
    kataCariKios = e.target.value;
    renderIsiTabelKios(tbody);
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
    new Set(semuaKios.map((k) => (k.kecamatan || '').trim()).filter(Boolean))
  ).sort((a, b) => a.localeCompare(b, 'id'));

  daftarKec.forEach((kec) => {
    const opt = document.createElement('option');
    opt.value = kec;
    opt.textContent = kec;
    pilihKec.appendChild(opt);
  });
  pilihKec.value = filterKecamatanKios;
  pilihKec.addEventListener('change', (e) => {
    filterKecamatanKios = e.target.value;
    renderIsiTabelKios(tbody);
  });

  const btnTambah = document.createElement('button');
  btnTambah.type = 'button';
  btnTambah.className = 'tombol lime kecil';
  btnTambah.textContent = tampilkanFormTambahKios ? 'Tutup form tambah' : '+ Tambah kios';
  btnTambah.addEventListener('click', () => {
    tampilkanFormTambahKios = !tampilkanFormTambahKios;
    renderHalamanKios(kontenUtama, judulHalaman);
  });

  const btnMuatUlang = document.createElement('button');
  btnMuatUlang.type = 'button';
  btnMuatUlang.className = 'tombol garis kecil';
  btnMuatUlang.textContent = 'Muat ulang';
  btnMuatUlang.addEventListener('click', async () => {
    btnMuatUlang.disabled = true;
    await muatKios();
    renderHalamanKios(kontenUtama, judulHalaman);
    toast('Daftar kios diperbarui.');
  });

  bar.append(inputCari, pilihKec, btnTambah, btnMuatUlang);

  const bungkus = document.createElement('div');
  bungkus.className = 'tabel-bungkus';

  const table = document.createElement('table');
  const thead = document.createElement('thead');
  const trHead = document.createElement('tr');
  [
    'Foto',
    'Nama kios pangan & pemilik',
    'No. SK penetapan',
    'Alamat / Kecamatan',
    'No. HP',
    'Volume SPHP',
    'Status'
  ].forEach((teks) => {
    const th = document.createElement('th');
    th.textContent = teks;
    trHead.appendChild(th);
  });
  thead.appendChild(trHead);

  const tbody = document.createElement('tbody');
  renderIsiTabelKios(tbody);

  table.append(thead, tbody);
  bungkus.appendChild(table);

  kartuDaftar.append(tabs, bar, bungkus);
  fragmen.appendChild(kartuDaftar);
  kontenUtama.replaceChildren(fragmen);
}

function buatKartuTambahKios(kontenUtama, judulHalaman) {
  const kartu = document.createElement('div');
  kartu.className = 'kartu';
  kartu.style.marginBottom = '16px';

  const h3 = document.createElement('h3');
  h3.textContent = 'Tambah kios pangan (sesuai rekapan & foto)';

  const form = document.createElement('form');

  const grid = document.createElement('div');
  grid.className = 'kolom';

  function buatField(id, labelTeks, tipe, wajib, placeholder, ekstra = {}) {
    const baris = document.createElement('div');
    baris.className = 'form-baris';
    const lab = document.createElement('label');
    lab.setAttribute('for', id);
    lab.textContent = labelTeks + (wajib ? ' *' : '');
    const inp = document.createElement('input');
    inp.id = id;
    inp.type = tipe;
    inp.required = wajib;
    if (placeholder) inp.placeholder = placeholder;
    Object.entries(ekstra).forEach(([k, v]) => inp.setAttribute(k, String(v)));
    baris.append(lab, inp);
    return { baris, inp };
  }

  const fNamaUsaha = buatField('kios-nama-usaha', 'Nama kios pangan', 'text', true, 'Contoh: Bolo Mandiri');
  const fNamaPemilik = buatField('kios-nama-pemilik', 'Nama pemilik kios', 'text', true, 'Contoh: Junaidin');
  const fNoSk = buatField('kios-no-sk', 'No. SK penetapan', 'text', false, 'Contoh: 188.48/209/0618/2025');
  const fAlamat = buatField('kios-alamat', 'Alamat (Desa / Kecamatan)', 'text', true, 'Contoh: Desa Bolo Kecamatan Madapangga');
  const fKec = buatField('kios-kecamatan', 'Kecamatan', 'text', true, 'Contoh: Madapangga');
  const fNoHp = buatField('kios-no-hp', 'No. HP pemilik kios', 'text', false, 'Contoh: 082329395850');
  const fVolumeSphp = buatField(
    'kios-volume-sphp',
    'Volume penyaluran beras SPHP (kg)',
    'number',
    false,
    'Contoh: 2000',
    { min: '0', step: 'any' }
  );

  const barisStatus = document.createElement('div');
  barisStatus.className = 'form-baris';
  const labStatus = document.createElement('label');
  labStatus.setAttribute('for', 'kios-status');
  labStatus.textContent = 'Status (lingkaran = Aktif, tanpa lingkaran = Nonaktif)';
  const selStatus = document.createElement('select');
  selStatus.id = 'kios-status';
  selStatus.style.padding = '10px 14px';
  selStatus.style.borderRadius = '12px';
  selStatus.style.border = '1px solid var(--garis)';
  selStatus.style.background = 'var(--permukaan)';
  selStatus.style.color = 'var(--teks)';

  const optAktif = document.createElement('option');
  optAktif.value = 'aktif';
  optAktif.textContent = 'Aktif';
  const optNonaktif = document.createElement('option');
  optNonaktif.value = 'nonaktif';
  optNonaktif.textContent = 'Nonaktif';
  selStatus.append(optAktif, optNonaktif);
  barisStatus.append(labStatus, selStatus);

  const fNik = buatField('kios-nik', 'NIK (16 digit, opsional)', 'text', false, '5206...');
  const fKomoditas = buatField('kios-komoditas', 'Komoditas (opsional)', 'text', false, 'Contoh: Beras SPHP');

  fAlamat.inp.addEventListener('blur', () => {
    if (!fKec.inp.value.trim()) {
      const tebakanKec = ekstrakKecamatanDariAlamat(fAlamat.inp.value);
      if (tebakanKec) fKec.inp.value = tebakanKec;
    }
  });

  const barisFoto = document.createElement('div');
  barisFoto.className = 'form-baris';
  const labFoto = document.createElement('label');
  labFoto.setAttribute('for', 'kios-foto');
  labFoto.textContent = 'Foto kios';
  const inpFoto = document.createElement('input');
  inpFoto.id = 'kios-foto';
  inpFoto.type = 'file';
  inpFoto.accept = 'image/*';
  barisFoto.append(labFoto, inpFoto);

  const previewImg = document.createElement('img');
  previewImg.alt = 'Pratinjau foto kios';
  previewImg.className = 'tersembunyi';
  previewImg.style.maxWidth = '200px';
  previewImg.style.maxHeight = '140px';
  previewImg.style.borderRadius = '12px';
  previewImg.style.marginTop = '8px';
  previewImg.style.objectFit = 'cover';
  barisFoto.appendChild(previewImg);

  inpFoto.addEventListener('change', () => {
    const file = inpFoto.files && inpFoto.files[0];
    if (!file) {
      previewImg.classList.add('tersembunyi');
      previewImg.removeAttribute('src');
      return;
    }
    previewImg.src = URL.createObjectURL(file);
    previewImg.classList.remove('tersembunyi');
  });

  grid.append(
    fNamaUsaha.baris,
    fNamaPemilik.baris,
    fNoSk.baris,
    fAlamat.baris,
    fKec.baris,
    fNoHp.baris,
    fVolumeSphp.baris,
    barisStatus,
    fNik.baris,
    fKomoditas.baris,
    barisFoto
  );

  const pesanError = document.createElement('p');
  pesanError.className = 'pesan';

  const aksi = document.createElement('div');
  aksi.style.display = 'flex';
  aksi.style.gap = '10px';
  aksi.style.marginTop = '8px';

  const btnSimpan = document.createElement('button');
  btnSimpan.type = 'submit';
  btnSimpan.className = 'tombol lime kecil';
  btnSimpan.textContent = 'Simpan kios';

  const btnBatal = document.createElement('button');
  btnBatal.type = 'button';
  btnBatal.className = 'tombol garis kecil';
  btnBatal.textContent = 'Batal';
  btnBatal.addEventListener('click', () => {
    tampilkanFormTambahKios = false;
    renderHalamanKios(kontenUtama, judulHalaman);
  });

  aksi.append(btnSimpan, btnBatal);

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    pesanError.textContent = '';

    const namaUsaha = fNamaUsaha.inp.value.trim();
    const namaPemilik = fNamaPemilik.inp.value.trim();
    const noSk = fNoSk.inp.value.trim();
    const alamatUsaha = fAlamat.inp.value.trim();
    const kecamatan = fKec.inp.value.trim() || ekstrakKecamatanDariAlamat(alamatUsaha);
    const noHp = fNoHp.inp.value.trim();
    const volumeRaw = fVolumeSphp.inp.value.trim();
    const isAktif = selStatus.value === 'aktif';
    const nik = fNik.inp.value.trim();
    const komoditas = fKomoditas.inp.value.trim();
    const fileFoto = inpFoto.files && inpFoto.files[0] ? inpFoto.files[0] : null;

    if (!namaUsaha || !namaPemilik || !alamatUsaha || !kecamatan) {
      pesanError.textContent = 'Lengkapi nama kios pangan, nama pemilik kios, alamat, dan kecamatan.';
      return;
    }

    if (nik && !/^\d{16}$/.test(nik)) {
      pesanError.textContent = 'NIK harus 16 digit angka jika diisi.';
      return;
    }

    let volumeAngka = null;
    if (volumeRaw !== '') {
      const parsed = Number(volumeRaw);
      if (!Number.isFinite(parsed) || parsed < 0) {
        pesanError.textContent = 'Volume penyaluran beras SPHP harus berupa angka 0 atau lebih.';
        return;
      }
      volumeAngka = parsed;
    }

    btnSimpan.disabled = true;
    btnBatal.disabled = true;
    btnSimpan.textContent = 'Menyimpan...';

    try {
      let urlFoto = null;
      if (fileFoto) {
        urlFoto = await unggahFotoKios(fileFoto);
      }

      const payload = {
        user_id: null,
        pengajuan_id: null,
        nama_usaha: namaUsaha,
        nama_pemilik: namaPemilik,
        nik: nik || null,
        no_hp: noHp || null,
        alamat_usaha: alamatUsaha,
        kecamatan,
        komoditas: komoditas || (volumeAngka !== null ? 'Beras SPHP' : null),
        no_sk_penetapan: noSk || null,
        volume_penyaluran_sphp_kg: volumeAngka,
        sumber: 'manual',
        aktif: isAktif,
        alasan_nonaktif: isAktif ? null : 'Tidak dilingkari pada rekapan periode 2025',
        foto: urlFoto
      };

      const { error } = await sb.from('kios_pangan').insert(payload);
      if (error) {
        throw new Error(error.message || 'Gagal menyimpan kios.');
      }

      tampilkanFormTambahKios = false;
      await muatKios();
      renderHalamanKios(kontenUtama, judulHalaman);
      toast('Kios baru berhasil ditambahkan.');
    } catch (err) {
      pesanError.textContent = err?.message || 'Terjadi kesalahan saat menyimpan.';
    } finally {
      btnSimpan.disabled = false;
      btnBatal.disabled = false;
      btnSimpan.textContent = 'Simpan kios';
    }
  });

  form.append(grid, pesanError, aksi);
  kartu.append(h3, form);
  return kartu;
}

function renderIsiTabelKios(tbody) {
  const q = kataCariKios.trim().toLowerCase();

  const hasil = semuaKios.filter((k) => {
    if (filterStatusKios === 'aktif' && k.aktif === false) return false;
    if (filterStatusKios === 'nonaktif' && k.aktif !== false) return false;
    if (filterKecamatanKios !== 'semua' && (k.kecamatan || '') !== filterKecamatanKios) {
      return false;
    }
    if (q) {
      const gabung = `${k.nama_usaha || ''} ${k.nama_pemilik || ''} ${k.no_sk_penetapan || ''} ${k.alamat_usaha || ''} ${k.kecamatan || ''} ${k.nik || ''}`.toLowerCase();
      if (!gabung.includes(q)) return false;
    }
    return true;
  });

  tbody.replaceChildren();

  if (hasil.length === 0) {
    const tr = document.createElement('tr');
    const td = document.createElement('td');
    td.colSpan = 7;
    td.className = 'teks-redup';
    td.textContent = semuaKios.length === 0
      ? 'Belum ada kios terdaftar di Supabase.'
      : 'Tidak ada kios yang cocok dengan penyaring.';
    tr.appendChild(td);
    tbody.appendChild(tr);
    return;
  }

  hasil.forEach((k) => {
    const tr = document.createElement('tr');

    const tdFoto = document.createElement('td');
    const urlFoto = getUrlFotoKios(k.foto);
    if (urlFoto) {
      const img = document.createElement('img');
      img.src = urlFoto;
      img.alt = k.nama_usaha || 'Foto kios';
      img.style.width = '56px';
      img.style.height = '42px';
      img.style.objectFit = 'cover';
      img.style.borderRadius = '8px';
      tdFoto.appendChild(img);
    } else {
      const spanKosong = document.createElement('span');
      spanKosong.className = 'teks-redup';
      spanKosong.textContent = '-';
      tdFoto.appendChild(spanKosong);
    }

    const tdUsaha = document.createElement('td');
    const strong = document.createElement('strong');
    strong.textContent = k.nama_usaha || '-';
    const br = document.createElement('br');
    const small = document.createElement('span');
    small.className = 'teks-redup';
    small.textContent = `${k.nama_pemilik || '-'}${k.nik ? ` • NIK: ${k.nik}` : ''}`;
    tdUsaha.append(strong, br, small);

    const tdSk = document.createElement('td');
    tdSk.textContent = k.no_sk_penetapan || '-';

    const tdAlamat = document.createElement('td');
    const spanAlamat = document.createElement('span');
    spanAlamat.textContent = k.alamat_usaha || '-';
    const brKec = document.createElement('br');
    const smallKec = document.createElement('span');
    smallKec.className = 'teks-redup';
    smallKec.textContent = k.kecamatan || '-';
    tdAlamat.append(spanAlamat, brKec, smallKec);

    const tdHp = document.createElement('td');
    tdHp.textContent = k.no_hp || '-';

    const tdVol = document.createElement('td');
    tdVol.textContent = formatVolumeKg(k.volume_penyaluran_sphp_kg);

    const tdStatus = document.createElement('td');
    const pill = document.createElement('span');
    const isAktif = k.aktif !== false;
    pill.className = `pill ${isAktif ? 's-disetujui' : 's-ditolak'}`;
    pill.textContent = isAktif ? 'Aktif' : 'Nonaktif';
    tdStatus.appendChild(pill);

    tr.append(tdFoto, tdUsaha, tdSk, tdAlamat, tdHp, tdVol, tdStatus);
    tbody.appendChild(tr);
  });
}