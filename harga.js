let daftarHargaAcuan = [];
let kataCariHarga = '';
let idEditHarga = null;

function resetStateHarga() {
  daftarHargaAcuan = [];
  kataCariHarga = '';
  idEditHarga = null;
}

function formatRupiah(angka) {
  const nilai = Number(angka);
  if (!Number.isFinite(nilai)) return 'Rp 0';
  return 'Rp ' + nilai.toLocaleString('id-ID');
}

async function muatHargaAcuan() {
  const { data, error } = await sb
    .from('harga_acuan')
    .select('id, komoditas, satuan, harga_acuan, keterangan, diperbarui_pada')
    .order('komoditas', { ascending: true });

  if (error) {
    toast('Gagal memuat harga acuan: ' + (error.message || 'error'));
    return [];
  }

  daftarHargaAcuan = Array.isArray(data) ? data : [];
  return daftarHargaAcuan;
}

async function renderBagianHarga(kontenUtama, judulHalaman) {
  judulHalaman.textContent = 'Harga acuan';
  if (daftarHargaAcuan.length === 0) {
    await muatHargaAcuan();
  }
  renderHalamanHarga(kontenUtama, judulHalaman);
}

function renderHalamanHarga(kontenUtama, judulHalaman) {
  const fragmen = document.createDocumentFragment();
  const dataEdit = idEditHarga
    ? daftarHargaAcuan.find((item) => item.id === idEditHarga) || null
    : null;

  // Kartu form tambah / edit harga acuan
  const kartuForm = document.createElement('div');
  kartuForm.className = 'kartu';
  kartuForm.style.marginBottom = '16px';

  const h3Form = document.createElement('h3');
  h3Form.textContent = dataEdit ? 'Ubah harga acuan' : 'Tambah harga acuan';

  const form = document.createElement('form');
  const grid = document.createElement('div');
  grid.className = 'kolom';

  function buatField(id, labelTeks, tipe, wajib, nilaiAwal, placeholder, ekstraAttr = {}) {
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
    Object.entries(ekstraAttr).forEach(([k, v]) => {
      inp.setAttribute(k, String(v));
    });
    baris.append(lab, inp);
    return { baris, inp };
  }

  const fKomoditas = buatField(
    'harga-komoditas',
    'Nama komoditas',
    'text',
    true,
    dataEdit?.komoditas || '',
    'Contoh: Beras medium'
  );

  const fSatuan = buatField(
    'harga-satuan',
    'Satuan',
    'text',
    true,
    dataEdit?.satuan || 'kg',
    'Contoh: kg, liter, butir'
  );

  const fNilai = buatField(
    'harga-nilai',
    'Harga acuan (Rp)',
    'number',
    true,
    dataEdit?.harga_acuan ?? '',
    'Contoh: 13500',
    { min: '0', step: '1' }
  );

  const fKet = buatField(
    'harga-keterangan',
    'Keterangan',
    'text',
    false,
    dataEdit?.keterangan || '',
    'Opsional, misal: HET / acuan pasar'
  );

  grid.append(fKomoditas.baris, fSatuan.baris, fNilai.baris, fKet.baris);

  const pesanError = document.createElement('p');
  pesanError.className = 'pesan';

  const aksi = document.createElement('div');
  aksi.style.display = 'flex';
  aksi.style.gap = '10px';
  aksi.style.marginTop = '8px';

  const btnSimpan = document.createElement('button');
  btnSimpan.type = 'submit';
  btnSimpan.className = 'tombol lime kecil';
  btnSimpan.textContent = dataEdit ? 'Simpan perubahan' : 'Simpan harga';

  aksi.appendChild(btnSimpan);

  if (dataEdit) {
    const btnBatalEdit = document.createElement('button');
    btnBatalEdit.type = 'button';
    btnBatalEdit.className = 'tombol garis kecil';
    btnBatalEdit.textContent = 'Batal edit';
    btnBatalEdit.addEventListener('click', () => {
      idEditHarga = null;
      renderHalamanHarga(kontenUtama, judulHalaman);
    });
    aksi.appendChild(btnBatalEdit);
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    pesanError.textContent = '';

    const komoditas = fKomoditas.inp.value.trim();
    const satuan = fSatuan.inp.value.trim();
    const nominal = Number(fNilai.inp.value);
    const keterangan = fKet.inp.value.trim();

    if (!komoditas || !satuan) {
      pesanError.textContent = 'Komoditas dan satuan wajib diisi.';
      return;
    }

    if (!Number.isFinite(nominal) || nominal < 0) {
      pesanError.textContent = 'Harga acuan harus berupa angka 0 atau lebih.';
      return;
    }

    btnSimpan.disabled = true;
    btnSimpan.textContent = 'Menyimpan...';

    try {
      const payload = {
        komoditas,
        satuan,
        harga_acuan: nominal,
        keterangan: keterangan || null,
        diperbarui_pada: new Date().toISOString()
      };

      let hasilError = null;
      if (dataEdit) {
        const { error } = await sb
          .from('harga_acuan')
          .update(payload)
          .eq('id', dataEdit.id);
        hasilError = error;
      } else {
        const { error } = await sb
          .from('harga_acuan')
          .insert(payload);
        hasilError = error;
      }

      if (hasilError) {
        throw new Error(hasilError.message || 'Gagal menyimpan harga acuan.');
      }

      idEditHarga = null;
      await muatHargaAcuan();
      renderHalamanHarga(kontenUtama, judulHalaman);
      toast(dataEdit ? 'Harga acuan diperbarui.' : 'Harga acuan ditambahkan.');
    } catch (err) {
      pesanError.textContent = err?.message || 'Terjadi kesalahan saat menyimpan.';
    } finally {
      btnSimpan.disabled = false;
      btnSimpan.textContent = dataEdit ? 'Simpan perubahan' : 'Simpan harga';
    }
  });

  form.append(grid, pesanError, aksi);
  kartuForm.append(h3Form, form);
  fragmen.appendChild(kartuForm);

  // Kartu daftar harga acuan
  const kartuDaftar = document.createElement('div');
  kartuDaftar.className = 'kartu';

  const bar = document.createElement('div');
  bar.className = 'bar';

  const inputCari = document.createElement('input');
  inputCari.type = 'search';
  inputCari.placeholder = 'Cari komoditas atau keterangan';
  inputCari.value = kataCariHarga;
  inputCari.style.minWidth = '240px';
  inputCari.style.flex = '1';
  inputCari.style.padding = '10px 14px';
  inputCari.style.borderRadius = '12px';
  inputCari.style.border = '1px solid var(--garis)';
  inputCari.style.background = 'var(--permukaan)';
  inputCari.style.color = 'var(--teks)';
  inputCari.addEventListener('input', (e) => {
    kataCariHarga = e.target.value;
    renderIsiTabelHarga(tbody, kontenUtama, judulHalaman);
  });

  const btnMuatUlang = document.createElement('button');
  btnMuatUlang.type = 'button';
  btnMuatUlang.className = 'tombol garis kecil';
  btnMuatUlang.textContent = 'Muat ulang';
  btnMuatUlang.addEventListener('click', async () => {
    btnMuatUlang.disabled = true;
    await muatHargaAcuan();
    renderHalamanHarga(kontenUtama, judulHalaman);
    toast('Daftar harga acuan diperbarui.');
  });

  bar.append(inputCari, btnMuatUlang);

  const bungkus = document.createElement('div');
  bungkus.className = 'tabel-bungkus';

  const table = document.createElement('table');
  const thead = document.createElement('thead');
  const trHead = document.createElement('tr');
  ['Komoditas', 'Harga acuan', 'Keterangan', 'Diperbarui', 'Aksi'].forEach((teks) => {
    const th = document.createElement('th');
    th.textContent = teks;
    trHead.appendChild(th);
  });
  thead.appendChild(trHead);

  const tbody = document.createElement('tbody');
  renderIsiTabelHarga(tbody, kontenUtama, judulHalaman);

  table.append(thead, tbody);
  bungkus.appendChild(table);

  kartuDaftar.append(bar, bungkus);
  fragmen.appendChild(kartuDaftar);

  kontenUtama.replaceChildren(fragmen);
}

function renderIsiTabelHarga(tbody, kontenUtama, judulHalaman) {
  const q = kataCariHarga.trim().toLowerCase();
  const hasil = daftarHargaAcuan.filter((item) => {
    if (!q) return true;
    const gabung = `${item.komoditas || ''} ${item.satuan || ''} ${item.keterangan || ''}`.toLowerCase();
    return gabung.includes(q);
  });

  tbody.replaceChildren();

  if (hasil.length === 0) {
    const tr = document.createElement('tr');
    const td = document.createElement('td');
    td.colSpan = 5;
    td.className = 'teks-redup';
    td.textContent = daftarHargaAcuan.length === 0
      ? 'Belum ada data harga acuan di Supabase.'
      : 'Tidak ada komoditas yang cocok dengan pencarian.';
    tr.appendChild(td);
    tbody.appendChild(tr);
    return;
  }

  hasil.forEach((item) => {
    const tr = document.createElement('tr');

    const tdKomoditas = document.createElement('td');
    const strong = document.createElement('strong');
    strong.textContent = item.komoditas || '-';
    tdKomoditas.appendChild(strong);

    const tdHarga = document.createElement('td');
    tdHarga.textContent = `${formatRupiah(item.harga_acuan)} / ${item.satuan || 'kg'}`;

    const tdKet = document.createElement('td');
    tdKet.textContent = item.keterangan || '-';

    const tdTgl = document.createElement('td');
    tdTgl.textContent = formatTanggal(item.diperbarui_pada);

    const tdAksi = document.createElement('td');
    const btnEdit = document.createElement('button');
    btnEdit.type = 'button';
    btnEdit.className = 'tombol garis kecil';
    btnEdit.textContent = 'Ubah';
    btnEdit.addEventListener('click', () => {
      idEditHarga = item.id;
      renderHalamanHarga(kontenUtama, judulHalaman);
    });
    tdAksi.appendChild(btnEdit);

    tr.append(tdKomoditas, tdHarga, tdKet, tdTgl, tdAksi);
    tbody.appendChild(tr);
  });
}