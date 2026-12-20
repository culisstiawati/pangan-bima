async function renderBagianRingkasan(kontenUtama, judulHalaman) {
  judulHalaman.textContent = 'Ringkasan';

  const daftarPengajuan = Array.isArray(semuaPengajuan) && semuaPengajuan.length > 0
    ? semuaPengajuan
    : await muatPengajuan();

  const daftarKios = Array.isArray(semuaKios) && semuaKios.length > 0
    ? semuaKios
    : await muatKios();

  const totalPengajuan = daftarPengajuan.length;
  const jumlahTerkirim = daftarPengajuan.filter((p) => p.status === 'terkirim').length;
  const jumlahDiperiksa = daftarPengajuan.filter((p) => p.status === 'diperiksa').length;
  const jumlahDisetujui = daftarPengajuan.filter((p) => p.status === 'disetujui').length;

  const totalKios = daftarKios.length;
  const jumlahKiosAktif = daftarKios.filter((k) => k.aktif !== false).length;

  const wadah = document.createElement('div');
  wadah.className = 'detail';

  const gridKartu = document.createElement('div');
  gridKartu.className = 'kolom';

  const metrik = [
    [
      'Pengajuan perlu ditinjau',
      `${jumlahTerkirim} terkirim`,
      `Total pengajuan: ${totalPengajuan} • Diperiksa: ${jumlahDiperiksa} • Disetujui: ${jumlahDisetujui}`,
      'pengajuan',
      'Buka Pengajuan'
    ],
    [
      'Kios pangan aktif',
      `${jumlahKiosAktif} aktif`,
      `Total kios terdaftar: ${totalKios}`,
      'kios',
      'Buka Kios terdaftar'
    ]
  ];

  metrik.forEach(([judul, angkaUtama, keterangan, targetHalaman, labelTombol]) => {
    const kartu = document.createElement('div');
    kartu.className = 'kartu';

    const h3 = document.createElement('h3');
    h3.textContent = judul;

    const pAngka = document.createElement('p');
    pAngka.style.fontSize = '24px';
    pAngka.style.fontWeight = '800';
    pAngka.style.margin = '6px 0 8px';
    pAngka.textContent = angkaUtama;

    const pKet = document.createElement('p');
    pKet.className = 'teks-redup';
    pKet.style.margin = '0 0 14px';
    pKet.textContent = keterangan;

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'tombol garis kecil';
    btn.textContent = labelTombol;
    btn.addEventListener('click', () => {
      bukaHalaman(targetHalaman);
    });

    kartu.append(h3, pAngka, pKet, btn);
    gridKartu.appendChild(kartu);
  });

  wadah.appendChild(gridKartu);
  kontenUtama.replaceChildren(wadah);
}