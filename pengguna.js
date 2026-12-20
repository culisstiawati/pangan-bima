let daftarPengguna = [];
let filterPeranPengguna = 'semua'; // 'semua' | 'petugas' | 'warga'
let kataCariPengguna = '';

function resetStatePengguna() {
  daftarPengguna = [];
  filterPeranPengguna = 'semua';
  kataCariPengguna = '';
}

async function muatPengguna() {
  const { data, error } = await sb
    .from('profiles')
    .select('id, nama, no_hp, peran, dibuat_pada')
    .order('nama', { ascending: true });

  if (error) {
    toast('Gagal memuat pengguna: ' + (error.message || 'error'));
    return [];
  }

  daftarPengguna = Array.isArray(data) ? data : [];
  return daftarPengguna;
}

async function renderBagianPengguna(kontenUtama, judulHalaman) {
  judulHalaman.textContent = 'Pengguna';
  if (daftarPengguna.length === 0) {
    await muatPengguna();
  }
  renderHalamanPengguna(kontenUtama, judulHalaman);
}

function renderHalamanPengguna(kontenUtama, judulHalaman) {
  const fragmen = document.createDocumentFragment();

  const kartu = document.createElement('div');
  kartu.className = 'kartu';

  const tabs = document.createElement('div');
  tabs.className = 'tabs';
  [
    ['semua', 'Semua'],
    ['petugas', 'Petugas'],
    ['warga', 'Warga']
  ].forEach(([kode, label]) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'tab' + (filterPeranPengguna === kode ? ' aktif' : '');
    btn.textContent = label;
    btn.addEventListener('click', () => {
      filterPeranPengguna = kode;
      renderHalamanPengguna(kontenUtama, judulHalaman);
    });
    tabs.appendChild(btn);
  });

  const bar = document.createElement('div');
  bar.className = 'bar';

  const inputCari = document.createElement('input');
  inputCari.type = 'search';
  inputCari.placeholder = 'Cari nama, no. HP, atau peran';
  inputCari.value = kataCariPengguna;
  inputCari.style.minWidth = '240px';
  inputCari.style.flex = '1';
  inputCari.style.padding = '10px 14px';
  inputCari.style.borderRadius = '12px';
  inputCari.style.border = '1px solid var(--garis)';
  inputCari.style.background = 'var(--permukaan)';
  inputCari.style.color = 'var(--teks)';
  inputCari.addEventListener('input', (e) => {
    kataCariPengguna = e.target.value;
    renderIsiTabelPengguna(tbody, kontenUtama, judulHalaman);
  });

  const btnMuatUlang = document.createElement('button');
  btnMuatUlang.type = 'button';
  btnMuatUlang.className = 'tombol garis kecil';
  btnMuatUlang.textContent = 'Muat ulang';
  btnMuatUlang.addEventListener('click', async () => {
    btnMuatUlang.disabled = true;
    await muatPengguna();
    renderHalamanPengguna(kontenUtama, judulHalaman);
    toast('Daftar pengguna diperbarui.');
  });

  bar.append(inputCari, btnMuatUlang);

  const bungkus = document.createElement('div');
  bungkus.className = 'tabel-bungkus';

  const table = document.createElement('table');
  const thead = document.createElement('thead');
  const trHead = document.createElement('tr');
  ['Nama', 'No. HP', 'Peran', 'Ubah peran'].forEach((teks) => {
    const th = document.createElement('th');
    th.textContent = teks;
    trHead.appendChild(th);
  });
  thead.appendChild(trHead);

  const tbody = document.createElement('tbody');
  renderIsiTabelPengguna(tbody, kontenUtama, judulHalaman);

  table.append(thead, tbody);
  bungkus.appendChild(table);

  kartu.append(tabs, bar, bungkus);
  fragmen.appendChild(kartu);
  kontenUtama.replaceChildren(fragmen);
}

function renderIsiTabelPengguna(tbody, kontenUtama, judulHalaman) {
  const q = kataCariPengguna.trim().toLowerCase();

  const hasil = daftarPengguna.filter((u) => {
    if (filterPeranPengguna !== 'semua' && (u.peran || '').toLowerCase() !== filterPeranPengguna) {
      return false;
    }
    if (q) {
      const gabung = `${u.nama || ''} ${u.no_hp || ''} ${u.peran || ''}`.toLowerCase();
      if (!gabung.includes(q)) return false;
    }
    return true;
  });

  tbody.replaceChildren();

  if (hasil.length === 0) {
    const tr = document.createElement('tr');
    const td = document.createElement('td');
    td.colSpan = 4;
    td.className = 'teks-redup';
    td.textContent = daftarPengguna.length === 0
      ? 'Belum ada data profil pengguna di Supabase.'
      : 'Tidak ada pengguna yang cocok dengan penyaring.';
    tr.appendChild(td);
    tbody.appendChild(tr);
    return;
  }

  hasil.forEach((u) => {
    const tr = document.createElement('tr');

    const tdNama = document.createElement('td');
    const strong = document.createElement('strong');
    strong.textContent = u.nama || '-';
    const br = document.createElement('br');
    const small = document.createElement('span');
    small.className = 'teks-redup';
    small.textContent = u.id || '-';
    tdNama.append(strong, br, small);

    const tdHp = document.createElement('td');
    tdHp.textContent = u.no_hp || '-';

    const tdPeran = document.createElement('td');
    const pill = document.createElement('span');
    const peranSaatIni = (u.peran || 'warga').toLowerCase();
    pill.className = `pill ${peranSaatIni === 'petugas' ? 's-disetujui' : 's-diperiksa'}`;
    pill.textContent = peranSaatIni === 'petugas' ? 'Petugas' : 'Warga';
    tdPeran.appendChild(pill);

    const tdAksi = document.createElement('td');
    const selPeran = document.createElement('select');
    selPeran.style.padding = '8px 12px';
    selPeran.style.borderRadius = '10px';
    selPeran.style.border = '1px solid var(--garis)';
    selPeran.style.background = 'var(--permukaan)';
    selPeran.style.color = 'var(--teks)';

    [
      ['warga', 'Warga'],
      ['petugas', 'Petugas']
    ].forEach(([kode, label]) => {
      const opt = document.createElement('option');
      opt.value = kode;
      opt.textContent = label;
      selPeran.appendChild(opt);
    });
    selPeran.value = peranSaatIni === 'petugas' ? 'petugas' : 'warga';

    selPeran.addEventListener('change', async (e) => {
      const peranBaru = e.target.value;
      selPeran.disabled = true;
      const { error } = await sb
        .from('profiles')
        .update({ peran: peranBaru })
        .eq('id', u.id);

      if (error) {
        toast('Gagal mengubah peran: ' + (error.message || 'error'));
        selPeran.value = peranSaatIni === 'petugas' ? 'petugas' : 'warga';
        selPeran.disabled = false;
        return;
      }

      toast(`Peran ${u.nama || 'pengguna'} diubah menjadi ${peranBaru}.`);
      await muatPengguna();
      renderHalamanPengguna(kontenUtama, judulHalaman);
    });

    tdAksi.appendChild(selPeran);
    tr.append(tdNama, tdHp, tdPeran, tdAksi);
    tbody.appendChild(tr);
  });
}