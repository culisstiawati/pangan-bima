let daftarGpm = [];
let filterStatusGpm = 'semua';
let kataCariGpm = '';
let idEditGpm = null;

const LABEL_STATUS_GPM = {
  terjadwal: 'Terjadwal',
  berlangsung: 'Berlangsung',
  selesai: 'Selesai',
  dibatalkan: 'Dibatalkan'
};

function resetStateGpm() {
  daftarGpm = [];
  filterStatusGpm = 'semua';
  kataCariGpm = '';
  idEditGpm = null;
}

function formatTanggalGpm(isoDate) {
  if (!isoDate) return '-';
  const d = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(d.getTime())) return formatTanggal(isoDate);
  return d.toLocaleDateString('id-ID', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  });
}

async function muatJadwalGpm() {
  const { data, error } = await sb
    .from('jadwal_gpm')
    .select('id, judul, lokasi, kecamatan, tanggal, waktu, komoditas, keterangan, status, dibuat_pada')
    .order('tanggal', { ascending: false });

  if (error) {
    toast('Gagal memuat jadwal GPM: ' + (error.message || 'error'));
    return [];
  }

  daftarGpm = Array.isArray(data) ? data : [];
  return daftarGpm;
}

async function renderBagianGpm(kontenUtama, judulHalaman) {
  judulHalaman.textContent = 'Jadwal GPM';
  if (daftarGpm.length === 0) {
    await muatJadwalGpm();
  }
  renderHalamanGpm(kontenUtama, judulHalaman);
}

function renderHalamanGpm(kontenUtama, judulHalaman) {
  const fragmen = document.createDocumentFragment();
  const dataEdit = idEditGpm
    ? daftarGpm.find((item) => item.id === idEditGpm) || null
    : null;

  const kartuForm = document.createElement('div');
  kartuForm.className = 'kartu';
  kartuForm.style.marginBottom = '16px';

  const h3Form = document.createElement('h3');
  h3Form.textContent = dataEdit ? 'Ubah jadwal GPM' : 'Tambah jadwal Gerakan Pangan Murah (GPM)';

  const form = document.createElement('form');
  const grid = document.createElement('div');
  grid.className = 'kolom';

  function buatField(id, labelTeks, tipe, wajib, nilaiAwal, placeholder) {
    const baris = document.createElement('div');
    baris.className = 'form-baris';
    const lab = document.createElement('label');
    lab.setAttribute('for', id);
    lab.textContent = labelTeks + (wajib ? ' *' : '');
    const inp = document.createElement('input');
    inp.id = id;
    inp.type = tipe;
    inp.required = wajib;
    inp.value = nilaiAwal ?? '';
    if (placeholder) inp.placeholder = placeholder;
    baris.append(lab, inp);
    return { baris, inp };
  }

  const fJudul = buatField('gpm-judul', 'Nama kegiatan', 'text', true, dataEdit?.judul || '', 'Contoh: GPM Pasar Tente');
  const fTanggal = buatField('gpm-tanggal', 'Tanggal', 'date', true, dataEdit?.tanggal || '', '');
  const fWaktu = buatField('gpm-waktu', 'Jam / waktu', 'text', false, dataEdit?.waktu || '', 'Contoh: 08.00 - 12.00 WITA');
  const fKec = buatField('gpm-kecamatan', 'Kecamatan', 'text', true, dataEdit?.kecamatan || '', 'Contoh: Woha');
  const fLokasi = buatField('gpm-lokasi', 'Lokasi', 'text', true, dataEdit?.lokasi || '', 'Contoh: Halaman Kantor Camat / Pasar');
  const fKomoditas = buatField('gpm-komoditas', 'Komoditas utama', 'text', false, dataEdit?.komoditas || '', 'Contoh: Beras SPHP, minyak goreng, gula');
  const fKet = buatField('gpm-keterangan', 'Keterangan', 'text', false, dataEdit?.keterangan || '', 'Opsional');

  const barisStatus = document.createElement('div');
  barisStatus.className = 'form-baris';
  const labStatus = document.createElement('label');
  labStatus.setAttribute('for', 'gpm-status');
  labStatus.textContent = 'Status';
  const selStatus = document.createElement('select');
  selStatus.id = 'gpm-status';
  selStatus.style.padding = '10px 14px';
  selStatus.style.borderRadius = '12px';
  selStatus.style.border = '1px solid var(--garis)';
  selStatus.style.background = 'var(--permukaan)';
  selStatus.style.color = 'var(--teks)';

  Object.entries(LABEL_STATUS_GPM).forEach(([kode, label]) => {
    const opt = document.createElement('option');
    opt.value = kode;
    opt.textContent = label;
    selStatus.appendChild(opt);
  });
  selStatus.value = dataEdit?.status || 'terjadwal';
  barisStatus.append(labStatus, selStatus);

  grid.append(
    fJudul.baris,
    fTanggal.baris,
    fWaktu.baris,
    fKec.baris,
    fLokasi.baris,
    fKomoditas.baris,
    fKet.baris,
    barisStatus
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
  btnSimpan.textContent = dataEdit ? 'Simpan perubahan' : 'Simpan jadwal';

  aksi.appendChild(btnSimpan);

  if (dataEdit) {
    const btnBatal = document.createElement('button');
    btnBatal.type = 'button';
    btnBatal.className = 'tombol garis kecil';
    btnBatal.textContent = 'Batal edit';
    btnBatal.addEventListener('click', () => {
      idEditGpm = null;
      renderHalamanGpm(kontenUtama, judulHalaman);
    });
    aksi.appendChild(btnBatal);
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    pesanError.textContent = '';

    const judul = fJudul.inp.value.trim();
    const tanggal = fTanggal.inp.value.trim();
    const waktu = fWaktu.inp.value.trim();
    const kecamatan = fKec.inp.value.trim();
    const lokasi = fLokasi.inp.value.trim();
    const komoditas = fKomoditas.inp.value.trim();
    const keterangan = fKet.inp.value.trim();
    const status = selStatus.value;

    if (!judul || !tanggal || !kecamatan || !lokasi) {
      pesanError.textContent = 'Lengkapi nama kegiatan, tanggal, kecamatan, dan lokasi.';
      return;
    }

    btnSimpan.disabled = true;
    btnSimpan.textContent = 'Menyimpan...';

    try {
      const payload = {
        judul,
        tanggal,
        waktu: waktu || null,
        kecamatan,
        lokasi,
        komoditas: komoditas || null,
        keterangan: keterangan || null,
        status
      };

      let hasilError = null;
      if (dataEdit) {
        const { error } = await sb
          .from('jadwal_gpm')
          .update(payload)
          .eq('id', dataEdit.id);
        hasilError = error;
      } else {
        const { error } = await sb
          .from('jadwal_gpm')
          .insert(payload);
        hasilError = error;
      }

      if (hasilError) {
        throw new Error(hasilError.message || 'Gagal menyimpan jadwal GPM.');
      }

      idEditGpm = null;
      await muatJadwalGpm();
      renderHalamanGpm(kontenUtama, judulHalaman);
      toast(dataEdit ? 'Jadwal GPM diperbarui.' : 'Jadwal GPM ditambahkan.');
    } catch (err) {
      pesanError.textContent = err?.message || 'Terjadi kesalahan saat menyimpan.';
    } finally {
      btnSimpan.disabled = false;
      btnSimpan.textContent = dataEdit ? 'Simpan perubahan' : 'Simpan jadwal';
    }
  });

  form.append(grid, pesanError, aksi);
  kartuForm.append(h3Form, form);
  fragmen.appendChild(kartuForm);

  const kartuDaftar = document.createElement('div');
  kartuDaftar.className = 'kartu';

  const tabs = document.createElement('div');
  tabs.className = 'tabs';
  [
    ['semua', 'Semua'],
    ['terjadwal', 'Terjadwal'],
    ['berlangsung', 'Berlangsung'],
    ['selesai', 'Selesai'],
    ['dibatalkan', 'Dibatalkan']
  ].forEach(([kode, label]) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'tab' + (filterStatusGpm === kode ? ' aktif' : '');
    btn.textContent = label;
    btn.addEventListener('click', () => {
      filterStatusGpm = kode;
      renderHalamanGpm(kontenUtama, judulHalaman);
    });
    tabs.appendChild(btn);
  });

  const bar = document.createElement('div');
  bar.className = 'bar';

  const inputCari = document.createElement('input');
  inputCari.type = 'search';
  inputCari.placeholder = 'Cari kegiatan, lokasi, atau kecamatan';
  inputCari.value = kataCariGpm;
  inputCari.style.minWidth = '240px';
  inputCari.style.flex = '1';
  inputCari.style.padding = '10px 14px';
  inputCari.style.borderRadius = '12px';
  inputCari.style.border = '1px solid var(--garis)';
  inputCari.style.background = 'var(--permukaan)';
  inputCari.style.color = 'var(--teks)';
  inputCari.addEventListener('input', (e) => {
    kataCariGpm = e.target.value;
    renderIsiTabelGpm(tbody, kontenUtama, judulHalaman);
  });

  const btnMuatUlang = document.createElement('button');
  btnMuatUlang.type = 'button';
  btnMuatUlang.className = 'tombol garis kecil';
  btnMuatUlang.textContent = 'Muat ulang';
  btnMuatUlang.addEventListener('click', async () => {
    btnMuatUlang.disabled = true;
    await muatJadwalGpm();
    renderHalamanGpm(kontenUtama, judulHalaman);
    toast('Jadwal GPM diperbarui.');
  });

  bar.append(inputCari, btnMuatUlang);

  const bungkus = document.createElement('div');
  bungkus.className = 'tabel-bungkus';

  const table = document.createElement('table');
  const thead = document.createElement('thead');
  const trHead = document.createElement('tr');
  ['Tanggal', 'Kegiatan & Lokasi', 'Kecamatan', 'Status', 'Aksi'].forEach((teks) => {
    const th = document.createElement('th');
    th.textContent = teks;
    trHead.appendChild(th);
  });
  thead.appendChild(trHead);

  const tbody = document.createElement('tbody');
  renderIsiTabelGpm(tbody, kontenUtama, judulHalaman);

  table.append(thead, tbody);
  bungkus.appendChild(table);

  kartuDaftar.append(tabs, bar, bungkus);
  fragmen.appendChild(kartuDaftar);

  kontenUtama.replaceChildren(fragmen);
}

function renderIsiTabelGpm(tbody, kontenUtama, judulHalaman) {
  const q = kataCariGpm.trim().toLowerCase();

  const hasil = daftarGpm.filter((item) => {
    if (filterStatusGpm !== 'semua' && item.status !== filterStatusGpm) {
      return false;
    }
    if (q) {
      const gabung = `${item.judul || ''} ${item.lokasi || ''} ${item.kecamatan || ''} ${item.komoditas || ''}`.toLowerCase();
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
    td.textContent = daftarGpm.length === 0
      ? 'Belum ada jadwal GPM di Supabase.'
      : 'Tidak ada jadwal GPM yang cocok dengan penyaring.';
    tr.appendChild(td);
    tbody.appendChild(tr);
    return;
  }

  hasil.forEach((item) => {
    const tr = document.createElement('tr');

    const tdTgl = document.createElement('td');
    tdTgl.textContent = formatTanggalGpm(item.tanggal);
    if (item.waktu) {
      const br = document.createElement('br');
      const small = document.createElement('span');
      small.className = 'teks-redup';
      small.textContent = item.waktu;
      tdTgl.append(br, small);
    }

    const tdKegiatan = document.createElement('td');
    const strong = document.createElement('strong');
    strong.textContent = item.judul || '-';
    const br = document.createElement('br');
    const small = document.createElement('span');
    small.className = 'teks-redup';
    small.textContent = item.lokasi || '-';
    tdKegiatan.append(strong, br, small);

    const tdKec = document.createElement('td');
    tdKec.textContent = item.kecamatan || '-';

    const tdStatus = document.createElement('td');
    const pill = document.createElement('span');
    const st = item.status || 'terjadwal';
    pill.className = `pill ${st === 'selesai' || st === 'berlangsung' ? 's-disetujui' : st === 'dibatalkan' ? 's-ditolak' : 's-diperiksa'}`;
    pill.textContent = LABEL_STATUS_GPM[st] || st;
    tdStatus.appendChild(pill);

    const tdAksi = document.createElement('td');
    const btnEdit = document.createElement('button');
    btnEdit.type = 'button';
    btnEdit.className = 'tombol garis kecil';
    btnEdit.textContent = 'Ubah';
    btnEdit.addEventListener('click', () => {
      idEditGpm = item.id;
      renderHalamanGpm(kontenUtama, judulHalaman);
    });
    tdAksi.appendChild(btnEdit);

    tr.append(tdTgl, tdKegiatan, tdKec, tdStatus, tdAksi);
    tbody.appendChild(tr);
  });
}