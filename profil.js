async function salinTeksKeClipboard(teks, pesanSukses) {
  if (!teks || teks === '-') return;
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(teks);
      toast(pesanSukses || 'Teks berhasil disalin.');
      return;
    }
  } catch (_) {
    // fallback di bawah
  }

  const area = document.createElement('textarea');
  area.value = teks;
  area.style.position = 'fixed';
  area.style.opacity = '0';
  document.body.appendChild(area);
  area.select();
  try {
    document.execCommand('copy');
    toast(pesanSukses || 'Teks berhasil disalin.');
  } catch (_) {
    toast('Gagal menyalin teks.');
  } finally {
    area.remove();
  }
}

async function muatDetailProfilAktif() {
  if (!profilAktif?.id) return profilAktif;
  const { data, error } = await sb
    .from('profiles')
    .select('id, nama, no_hp, peran, jabatan, bidang')
    .eq('id', profilAktif.id)
    .single();

  if (!error && data) {
    profilAktif = { ...profilAktif, ...data };
  }
  return profilAktif;
}

async function renderBagianProfil(kontenUtama, judulHalaman) {
  judulHalaman.textContent = 'Profil saya';

  await muatDetailProfilAktif();

  const wadah = document.createElement('div');
  wadah.className = 'detail';

  const { data: sesiData } = await sb.auth.getSession();
  const emailAkun = sesiData?.session?.user?.email || '-';

  const namaTampil = profilAktif?.nama || 'Petugas DKP';
  const inisial = namaTampil.trim().charAt(0).toUpperCase() || 'P';
  const peranTampil = profilAktif?.peran || 'petugas';
  const jabatanTampil = profilAktif?.jabatan || '-';
  const bidangTampil = profilAktif?.bidang || '-';
  const hpTampil = profilAktif?.no_hp || '-';
  const idPengguna = profilAktif?.id || '-';

  // Kartu ringkasan identitas akun & jabatan
  const kartuInfo = document.createElement('div');
  kartuInfo.className = 'kartu';

  const kepalaProfil = document.createElement('div');
  kepalaProfil.style.display = 'flex';
  kepalaProfil.style.alignItems = 'center';
  kepalaProfil.style.justifyContent = 'space-between';
  kepalaProfil.style.gap = '14px';
  kepalaProfil.style.flexWrap = 'wrap';
  kepalaProfil.style.paddingBottom = '16px';
  kepalaProfil.style.marginBottom = '16px';
  kepalaProfil.style.borderBottom = '1px solid var(--garis)';

  const kiriKepala = document.createElement('div');
  kiriKepala.style.display = 'flex';
  kiriKepala.style.alignItems = 'center';
  kiriKepala.style.gap = '14px';

  const avatarBesar = document.createElement('div');
  avatarBesar.textContent = inisial;
  avatarBesar.style.width = '54px';
  avatarBesar.style.height = '54px';
  avatarBesar.style.borderRadius = '18px';
  avatarBesar.style.background = 'var(--lime)';
  avatarBesar.style.color = 'var(--lime-teks)';
  avatarBesar.style.display = 'flex';
  avatarBesar.style.alignItems = 'center';
  avatarBesar.style.justifyContent = 'center';
  avatarBesar.style.fontSize = '22px';
  avatarBesar.style.fontWeight = '800';
  avatarBesar.style.flexShrink = '0';

  const blokJudul = document.createElement('div');
  const h3Info = document.createElement('h3');
  h3Info.textContent = namaTampil;
  h3Info.style.margin = '0 0 4px';

  const subInstansi = document.createElement('p');
  subInstansi.className = 'teks-redup';
  subInstansi.style.margin = '0';
  subInstansi.textContent = `${jabatanTampil !== '-' ? jabatanTampil : 'Petugas'} • Dinas Ketahanan Pangan Kab. Bima`;

  blokJudul.append(h3Info, subInstansi);
  kiriKepala.append(avatarBesar, blokJudul);

  const kananKepala = document.createElement('div');
  kananKepala.style.display = 'flex';
  kananKepala.style.alignItems = 'center';
  kananKepala.style.gap = '8px';
  kananKepala.style.flexWrap = 'wrap';

  const pillPeran = document.createElement('span');
  pillPeran.className = 'pill s-disetujui';
  pillPeran.textContent = peranTampil;

  const btnSalinId = document.createElement('button');
  btnSalinId.type = 'button';
  btnSalinId.className = 'tombol garis kecil';
  btnSalinId.textContent = 'Salin ID';
  btnSalinId.addEventListener('click', () => {
    salinTeksKeClipboard(idPengguna, 'ID Pengguna disalin ke clipboard.');
  });

  kananKepala.append(pillPeran, btnSalinId);
  kepalaProfil.append(kiriKepala, kananKepala);

  const dl = document.createElement('dl');
  dl.className = 'data';

  const barisInfo = [
    ['Nama', profilAktif?.nama || '-'],
    ['Jabatan', jabatanTampil],
    ['Bidang / Unit', bidangTampil],
    ['Email', emailAkun],
    ['Peran', peranTampil],
    ['No. HP', hpTampil],
    ['ID Pengguna', idPengguna]
  ];

  barisInfo.forEach(([label, nilai]) => {
    const dt = document.createElement('dt');
    dt.textContent = label;
    const dd = document.createElement('dd');
    dd.textContent = nilai;
    dl.append(dt, dd);
  });

  kartuInfo.append(kepalaProfil, dl);

  // Kartu ubah profil & jabatan
  const kartuEdit = document.createElement('div');
  kartuEdit.className = 'kartu';

  const h3Edit = document.createElement('h3');
  h3Edit.textContent = 'Ubah profil & jabatan';

  const form = document.createElement('form');
  const grid = document.createElement('div');
  grid.className = 'kolom';

  function buatInputProfil(id, labelTeks, tipe, wajib, nilaiAwal, placeholder) {
    const baris = document.createElement('div');
    baris.className = 'form-baris';
    const lab = document.createElement('label');
    lab.setAttribute('for', id);
    lab.textContent = labelTeks + (wajib ? ' *' : '');
    const inp = document.createElement('input');
    inp.id = id;
    inp.type = tipe;
    inp.required = wajib;
    inp.value = nilaiAwal || '';
    if (placeholder) inp.placeholder = placeholder;
    baris.append(lab, inp);
    return { baris, inp };
  }

  const fNama = buatInputProfil(
    'profil-nama',
    'Nama lengkap',
    'text',
    true,
    profilAktif?.nama || '',
    'Masukkan nama petugas'
  );

  const fJabatan = buatInputProfil(
    'profil-jabatan',
    'Jabatan',
    'text',
    false,
    profilAktif?.jabatan || '',
    'Contoh: Petugas Verifikasi Pangan'
  );

  const fBidang = buatInputProfil(
    'profil-bidang',
    'Bidang / Unit kerja',
    'text',
    false,
    profilAktif?.bidang || '',
    'Contoh: Ketersediaan & Distribusi Pangan'
  );

  const fHp = buatInputProfil(
    'profil-hp',
    'Nomor HP',
    'text',
    false,
    profilAktif?.no_hp || '',
    'Contoh: 0812...'
  );

  grid.append(fNama.baris, fJabatan.baris, fBidang.baris, fHp.baris);

  const pesanError = document.createElement('p');
  pesanError.className = 'pesan';

  const aksi = document.createElement('div');
  aksi.style.display = 'flex';
  aksi.style.gap = '10px';
  aksi.style.flexWrap = 'wrap';
  aksi.style.marginTop = '8px';

  const btnSimpan = document.createElement('button');
  btnSimpan.type = 'submit';
  btnSimpan.className = 'tombol lime kecil';
  btnSimpan.textContent = 'Simpan profil';

  const btnReset = document.createElement('button');
  btnReset.type = 'button';
  btnReset.className = 'tombol garis kecil';
  btnReset.textContent = 'Kembalikan isian';
  btnReset.addEventListener('click', () => {
    fNama.inp.value = profilAktif?.nama || '';
    fJabatan.inp.value = profilAktif?.jabatan || '';
    fBidang.inp.value = profilAktif?.bidang || '';
    fHp.inp.value = profilAktif?.no_hp || '';
    pesanError.textContent = '';
  });

  aksi.append(btnSimpan, btnReset);

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    pesanError.textContent = '';

    const namaBaru = fNama.inp.value.trim();
    const jabatanBaru = fJabatan.inp.value.trim();
    const bidangBaru = fBidang.inp.value.trim();
    const hpBaru = fHp.inp.value.trim();

    if (!namaBaru) {
      pesanError.textContent = 'Nama lengkap wajib diisi.';
      return;
    }

    if (!profilAktif?.id) {
      pesanError.textContent = 'ID pengguna tidak ditemukan.';
      return;
    }

    btnSimpan.disabled = true;
    btnReset.disabled = true;
    btnSimpan.textContent = 'Menyimpan...';

    try {
      const { error } = await sb
        .from('profiles')
        .update({
          nama: namaBaru,
          jabatan: jabatanBaru || null,
          bidang: bidangBaru || null,
          no_hp: hpBaru || null
        })
        .eq('id', profilAktif.id);

      if (error) {
        throw new Error(error.message || 'Gagal memperbarui profil.');
      }

      profilAktif = {
        ...profilAktif,
        nama: namaBaru,
        jabatan: jabatanBaru || null,
        bidang: bidangBaru || null,
        no_hp: hpBaru || null
      };

      namaPetugas.textContent = namaBaru;
      avatarPetugas.textContent = namaBaru.trim().charAt(0).toUpperCase() || 'P';

      toast('Profil dan jabatan berhasil diperbarui.');
      await renderBagianProfil(kontenUtama, judulHalaman);
    } catch (err) {
      pesanError.textContent = err?.message || 'Terjadi kesalahan saat menyimpan.';
    } finally {
      btnSimpan.disabled = false;
      btnReset.disabled = false;
      btnSimpan.textContent = 'Simpan profil';
    }
  });

  form.append(grid, pesanError, aksi);
  kartuEdit.append(h3Edit, form);

  wadah.append(kartuInfo, kartuEdit);
  kontenUtama.replaceChildren(wadah);
}