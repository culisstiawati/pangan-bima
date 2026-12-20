let daftarNotifikasi = [];
let filterNotifikasi = 'semua'; // 'semua' | 'belum' | 'dibaca'

const LABEL_TIPE_NOTIF = {
  info: 'Info',
  pengajuan: 'Pengajuan',
  gpm: 'Jadwal GPM',
  peringatan: 'Peringatan'
};

function resetStateNotifikasi() {
  daftarNotifikasi = [];
  filterNotifikasi = 'semua';
}

async function muatNotifikasi() {
  const { data, error } = await sb
    .from('notifikasi')
    .select('id, judul, pesan, tipe, sudah_dibaca, dibuat_pada')
    .order('dibuat_pada', { ascending: false });

  if (error) {
    toast('Gagal memuat notifikasi: ' + (error.message || 'error'));
    return [];
  }

  daftarNotifikasi = Array.isArray(data) ? data : [];
  return daftarNotifikasi;
}

async function renderBagianNotifikasi(kontenUtama, judulHalaman) {
  judulHalaman.textContent = 'Notifikasi';
  if (daftarNotifikasi.length === 0) {
    await muatNotifikasi();
  }
  renderHalamanNotifikasi(kontenUtama, judulHalaman);
}

function renderHalamanNotifikasi(kontenUtama, judulHalaman) {
  const fragmen = document.createDocumentFragment();

  const kartuForm = document.createElement('div');
  kartuForm.className = 'kartu';
  kartuForm.style.marginBottom = '16px';

  const h3Form = document.createElement('h3');
  h3Form.textContent = 'Buat notifikasi baru';

  const form = document.createElement('form');
  const grid = document.createElement('div');
  grid.className = 'kolom';

  const barisJudul = document.createElement('div');
  barisJudul.className = 'form-baris';
  const labJudul = document.createElement('label');
  labJudul.setAttribute('for', 'notif-judul');
  labJudul.textContent = 'Judul notifikasi *';
  const inpJudul = document.createElement('input');
  inpJudul.id = 'notif-judul';
  inpJudul.type = 'text';
  inpJudul.required = true;
  inpJudul.placeholder = 'Contoh: Pengingat Jadwal GPM Woha';
  barisJudul.append(labJudul, inpJudul);

  const barisTipe = document.createElement('div');
  barisTipe.className = 'form-baris';
  const labTipe = document.createElement('label');
  labTipe.setAttribute('for', 'notif-tipe');
  labTipe.textContent = 'Tipe';
  const selTipe = document.createElement('select');
  selTipe.id = 'notif-tipe';
  selTipe.style.padding = '10px 14px';
  selTipe.style.borderRadius = '12px';
  selTipe.style.border = '1px solid var(--garis)';
  selTipe.style.background = 'var(--permukaan)';
  selTipe.style.color = 'var(--teks)';
  Object.entries(LABEL_TIPE_NOTIF).forEach(([kode, label]) => {
    const opt = document.createElement('option');
    opt.value = kode;
    opt.textContent = label;
    selTipe.appendChild(opt);
  });
  barisTipe.append(labTipe, selTipe);

  const barisPesan = document.createElement('div');
  barisPesan.className = 'form-baris';
  barisPesan.style.gridColumn = '1 / -1';
  const labPesan = document.createElement('label');
  labPesan.setAttribute('for', 'notif-pesan');
  labPesan.textContent = 'Isi pesan *';
  const inpPesan = document.createElement('textarea');
  inpPesan.id = 'notif-pesan';
  inpPesan.rows = 3;
  inpPesan.required = true;
  inpPesan.placeholder = 'Tulis isi notifikasi atau pengumuman...';
  barisPesan.append(labPesan, inpPesan);

  grid.append(barisJudul, barisTipe, barisPesan);

  const pesanError = document.createElement('p');
  pesanError.className = 'pesan';

  const aksi = document.createElement('div');
  aksi.style.display = 'flex';
  aksi.style.gap = '10px';
  aksi.style.marginTop = '8px';

  const btnKirim = document.createElement('button');
  btnKirim.type = 'submit';
  btnKirim.className = 'tombol lime kecil';
  btnKirim.textContent = 'Simpan notifikasi';
  aksi.appendChild(btnKirim);

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    pesanError.textContent = '';

    const judul = inpJudul.value.trim();
    const pesan = inpPesan.value.trim();
    const tipe = selTipe.value;

    if (!judul || !pesan) {
      pesanError.textContent = 'Judul dan isi pesan wajib diisi.';
      return;
    }

    btnKirim.disabled = true;
    btnKirim.textContent = 'Menyimpan...';

    try {
      const { error } = await sb.from('notifikasi').insert({
        judul,
        pesan,
        tipe,
        sudah_dibaca: false
      });

      if (error) {
        throw new Error(error.message || 'Gagal menyimpan notifikasi.');
      }

      await muatNotifikasi();
      renderHalamanNotifikasi(kontenUtama, judulHalaman);
      toast('Notifikasi berhasil ditambahkan.');
    } catch (err) {
      pesanError.textContent = err?.message || 'Terjadi kesalahan saat menyimpan.';
    } finally {
      btnKirim.disabled = false;
      btnKirim.textContent = 'Simpan notifikasi';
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
    ['belum', 'Belum dibaca'],
    ['dibaca', 'Sudah dibaca']
  ].forEach(([kode, label]) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'tab' + (filterNotifikasi === kode ? ' aktif' : '');
    btn.textContent = label;
    btn.addEventListener('click', () => {
      filterNotifikasi = kode;
      renderHalamanNotifikasi(kontenUtama, judulHalaman);
    });
    tabs.appendChild(btn);
  });

  const bar = document.createElement('div');
  bar.className = 'bar';
  const btnMuatUlang = document.createElement('button');
  btnMuatUlang.type = 'button';
  btnMuatUlang.className = 'tombol garis kecil';
  btnMuatUlang.textContent = 'Muat ulang';
  btnMuatUlang.addEventListener('click', async () => {
    btnMuatUlang.disabled = true;
    await muatNotifikasi();
    renderHalamanNotifikasi(kontenUtama, judulHalaman);
    toast('Daftar notifikasi diperbarui.');
  });
  bar.appendChild(btnMuatUlang);

  const hasil = daftarNotifikasi.filter((n) => {
    if (filterNotifikasi === 'belum') return !n.sudah_dibaca;
    if (filterNotifikasi === 'dibaca') return Boolean(n.sudah_dibaca);
    return true;
  });

  const wadahList = document.createElement('div');
  wadahList.style.display = 'flex';
  wadahList.style.flexDirection = 'column';
  wadahList.style.gap = '10px';

  if (hasil.length === 0) {
    const pKosong = document.createElement('p');
    pKosong.className = 'teks-redup';
    pKosong.textContent = daftarNotifikasi.length === 0
      ? 'Belum ada notifikasi di Supabase.'
      : 'Tidak ada notifikasi pada filter ini.';
    wadahList.appendChild(pKosong);
  } else {
    hasil.forEach((n) => {
      const item = document.createElement('div');
      item.style.padding = '14px';
      item.style.borderRadius = '14px';
      item.style.border = '1px solid var(--garis)';
      item.style.background = n.sudah_dibaca ? 'transparent' : 'var(--permukaan)';

      const header = document.createElement('div');
      header.style.display = 'flex';
      header.style.justifyContent = 'space-between';
      header.style.alignItems = 'center';
      header.style.gap = '8px';
      header.style.flexWrap = 'wrap';
      header.style.marginBottom = '6px';

      const kiri = document.createElement('div');
      const strong = document.createElement('strong');
      strong.textContent = n.judul || '-';
      const pill = document.createElement('span');
      pill.className = `pill ${n.tipe === 'peringatan' ? 's-ditolak' : n.tipe === 'gpm' ? 's-disetujui' : 's-diperiksa'}`;
      pill.style.marginLeft = '8px';
      pill.textContent = LABEL_TIPE_NOTIF[n.tipe] || n.tipe || 'Info';
      kiri.append(strong, pill);

      const kanan = document.createElement('span');
      kanan.className = 'teks-redup';
      kanan.textContent = formatTanggal(n.dibuat_pada);

      header.append(kiri, kanan);

      const pIsi = document.createElement('p');
      pIsi.style.margin = '0 0 10px';
      pIsi.textContent = n.pesan || '-';

      const btnToggle = document.createElement('button');
      btnToggle.type = 'button';
      btnToggle.className = 'tombol garis kecil';
      btnToggle.textContent = n.sudah_dibaca ? 'Tandai belum dibaca' : 'Tandai sudah dibaca';
      btnToggle.addEventListener('click', async () => {
        btnToggle.disabled = true;
        const { error } = await sb
          .from('notifikasi')
          .update({ sudah_dibaca: !n.sudah_dibaca })
          .eq('id', n.id);
        if (error) {
          toast('Gagal memperbarui status: ' + (error.message || 'error'));
          btnToggle.disabled = false;
          return;
        }
        await muatNotifikasi();
        renderHalamanNotifikasi(kontenUtama, judulHalaman);
      });

      item.append(header, pIsi, btnToggle);
      wadahList.appendChild(item);
    });
  }

  kartuDaftar.append(tabs, bar, wadahList);
  fragmen.appendChild(kartuDaftar);
  kontenUtama.replaceChildren(fragmen);
}