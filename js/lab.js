// ==========================================
// 1. FUNGSI NOTIFIKASI BUBBLE
// ==========================================
function showToast(message, type = 'info') {
    let overlay = document.querySelector('.toast-overlay');
    if (!overlay) {
        overlay = document.createElement('div');
        overlay.className = 'toast-overlay';
        overlay.onclick = () => hideAllToasts();
        document.body.appendChild(overlay);
    }
    let container = document.querySelector('.toast-container');
    if (!container) {
        container = document.createElement('div');
        container.className = 'toast-container';
        document.body.appendChild(container);
    }
    let icon = 'ℹ️';
    if (type === 'success') icon = '🎉';
    if (type === 'error') icon = '❌';
    if (type === 'warning') icon = '⚠️';

    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `<span class="toast-icon">${icon}</span><span class="toast-message">${message}</span>`;
    container.appendChild(toast);
    setTimeout(() => { overlay.classList.add('show'); toast.classList.add('show'); }, 10);
    
    let timeoutId = setTimeout(() => { hideAllToasts(); }, 1800);
    toast.dataset.timeout = timeoutId;
}

function hideAllToasts() {
    const overlay = document.querySelector('.toast-overlay');
    const toasts = document.querySelectorAll('.toast');
    if (toasts.length > 0) {
        toasts.forEach(t => {
            clearTimeout(t.dataset.timeout);
            t.classList.remove('show');
            setTimeout(() => t.remove(), 400);
        });
    }
    if (overlay) {
        overlay.classList.remove('show');
        setTimeout(() => overlay.remove(), 400);
    }
}

// ==========================================
// 2. SISTEM EASTER EGG (BUKA KUNCI TANTANGAN)
// ==========================================
let klikCount = 0;
let timeOutKlik;
let ketikanBuffer = "";

function bukaKunciTantangan() {
    const tabTantangan = document.getElementById('tab-tantangan');
    if (tabTantangan.disabled) {
        tabTantangan.disabled = false;
        tabTantangan.innerHTML = 'B. Tantangan 🏆';
        showToast("🔓 Tantangan berhasil dibuka! Selamat mengerjakan.", "success");
        klikCount = 0;
        ketikanBuffer = "";
    }
}

function setupEasterEgg() {
    const logo = document.getElementById('logo-dapur');
    if (logo) {
        logo.addEventListener('click', () => {
            klikCount++;
            clearTimeout(timeOutKlik);
            if (klikCount >= 5) {
                bukaKunciTantangan();
            } else {
                timeOutKlik = setTimeout(() => { klikCount = 0; }, 1000);
            }
        });
    }

    document.addEventListener('keydown', (e) => {
        if (e.key.length === 1 && e.key.match(/[a-zA-Z0-9]/)) {
            ketikanBuffer += e.key.toLowerCase();
            if (ketikanBuffer.length > 8) ketikanBuffer = ketikanBuffer.slice(-8);
            if (ketikanBuffer.includes("kimia123")) {
                bukaKunciTantangan();
                ketikanBuffer = "";
            }
        }
    });
}

// ==========================================
// 3. DATABASE BAHAN
// ==========================================
const databaseBahan = [
    { id: "lemon", nama: "Lemon", sifat: "Asam", phDasar: 2, warna: "#FFF59D", img: "assets/img/lemon.png" },
    { id: "cuka", nama: "Cuka", sifat: "Asam", phDasar: 3, warna: "#FFCDD2", img: "assets/img/cuka.png" },
    { id: "kola", nama: "Kola", sifat: "Asam", phDasar: 3.5, warna: "#6D4C41", img: "assets/img/kola.png" },
    { id: "kopi", nama: "Kopi", sifat: "Asam", phDasar: 5, warna: "#8D6E63", img: "assets/img/kopi.png" },
    { id: "susu", nama: "Susu", sifat: "Asam", phDasar: 6, warna: "#FFF9C4", img: "assets/img/susu.png" },
    { id: "air", nama: "Air", sifat: "Netral", phDasar: 7, warna: "#E0F7FA", img: "assets/img/air.png" },
    { id: "sabun", nama: "Sabun", sifat: "Basa", phDasar: 9, warna: "#B3E5FC", img: "assets/img/sabun.png" },
    { id: "baking_soda", nama: "Baking Soda", sifat: "Basa", phDasar: 9, warna: "#EEEEEE", img: "assets/img/baking_soda.png" },
    { id: "deterjen", nama: "Deterjen", sifat: "Basa", phDasar: 10, warna: "#E1BEE7", img: "assets/img/deterjen.png" },
    { id: "pemutih", nama: "Pemutih", sifat: "Basa", phDasar: 12, warna: "#FFF3E0", img: "assets/img/pemutih.png" } 
];

let bahanAktif = null;
let daftarBahanDiGelas = []; 
let nilaiKonsentrasi = 0.5; // Default konsentrasi

// ==========================================
// 4. RENDER KARTU BAHAN
// ==========================================
function renderBahan() {
    const grid = document.getElementById('grid-bahan');
    if (!grid) return;
    grid.innerHTML = ""; 
    databaseBahan.forEach(bahan => {
        let bgTag, colorTag;
        if (bahan.sifat === 'Asam') { bgTag = '#FFEBEE'; colorTag = '#D32F2F'; }
        else if (bahan.sifat === 'Basa') { bgTag = '#E3F2FD'; colorTag = '#1976D2'; }
        else { bgTag = '#F5F5F5'; colorTag = '#616161'; }

        const btn = document.createElement('button');
        btn.className = "btn-bahan";
        btn.onclick = () => tuangBahan(bahan);
        
        btn.innerHTML = `
            <img src="${bahan.img}" alt="${bahan.nama}" style="width: 45px; height: 45px; object-fit: contain; margin-bottom: 8px;">
            <span class="nama" style="font-size: 13px; font-weight: 800; color: var(--text-dark); margin-bottom: 4px;">${bahan.nama}</span>
            <span class="tag" style="font-size: 10px; padding: 3px 8px; border-radius: 10px; font-weight: 800; background: ${bgTag}; color: ${colorTag};">${bahan.sifat}</span>
        `;
        grid.appendChild(btn);
    });
}

// ==========================================
// 5. LOGIKA TUANG BAHAN & KONSENTRASI
// ==========================================
function tuangBahan(bahan) {
    bahanAktif = bahan;
    
    if (daftarBahanDiGelas.length === 0 || daftarBahanDiGelas[daftarBahanDiGelas.length - 1].id !== bahan.id) {
        daftarBahanDiGelas.push(bahan);
    }

    let teksCampuran = daftarBahanDiGelas.map(b => b.nama).join(" + ");
    
    let adaAsam = daftarBahanDiGelas.some(b => b.sifat === 'Asam');
    let adaBasa = daftarBahanDiGelas.some(b => b.sifat === 'Basa');
    let infoNetralisasi = "";
    
    if (adaAsam && adaBasa) {
        infoNetralisasi = `<br><span style="color: #D32F2F; font-weight: bold; font-size: 12px;">⚠️ Reaksi Netralisasi Terjadi! (Asam + Basa = Garam + Air)</span>`;
    }

    document.getElementById('teks-info').innerHTML = `
        <div style="font-size: 14px; margin-bottom: 5px;">Campuran: <b>${teksCampuran}</b></div>
        <div style="font-size: 12px; color: var(--text-light); font-weight: 400;">Larutan bersifat ${bahan.sifat}.${infoNetralisasi}</div>
    `;

    // Panggil fungsi untuk menghitung pH & Warna berdasarkan konsentrasi
    hitungDanUpdateGelas(adaAsam, adaBasa);
}

// Fungsi baru: Menghitung pH dan warna berdasarkan Konsentrasi (M)
function hitungDanUpdateGelas(adaAsam, adaBasa) {
    if (!bahanAktif) return;

    let isCampuranNetral = adaAsam && adaBasa;
    let phFinal = bahanAktif.phDasar;
    let warnaFinal = bahanAktif.warna;

    // Rumus Simulasi: Semakin tinggi konsentrasi, pH menjauh dari 7
    if (!isCampuranNetral) {
        if (bahanAktif.sifat === 'Asam') {
            // Konsentrasi tinggi = pH makin kecil (asam kuat)
            phFinal = bahanAktif.phDasar - (nilaiKonsentrasi - 0.5); 
        } else if (bahanAktif.sifat === 'Basa') {
            // Konsentrasi tinggi = pH makin besar (basa kuat)
            phFinal = bahanAktif.phDasar + (nilaiKonsentrasi - 0.5);
        }
        
        // Batasi pH 1 sampai 14
        if (phFinal < 1) phFinal = 1;
        if (phFinal > 14) phFinal = 14;
        phFinal = parseFloat(phFinal.toFixed(1)); // Ambil 1 angka di belakang koma

        // Ubah warna cairan jadi lebih pekat jika konsentrasi tinggi
        if (nilaiKonsentrasi >= 1.5) {
            warnaFinal = (bahanAktif.sifat === 'Asam') ? '#FF5252' : '#448AFF'; // Merah/Biru pekat
        } else if (nilaiKonsentrasi <= 0.3) {
            warnaFinal = (bahanAktif.sifat === 'Asam') ? '#FFF59D' : '#E0F7FA'; // Warna pudar
        }
    } else {
        phFinal = 7; // Jika netralisasi, pH selalu 7
        warnaFinal = '#E0E0E0'; // Warna netral
    }

    // Update visual gelas
    let isi = document.getElementById('isi-cairan');
    isi.style.height = '65%'; 
    isi.style.backgroundColor = warnaFinal; 
    
    // Update Slider pH
    document.getElementById('slider-ph').value = phFinal;

    // Simpan pH final ke bahan aktif agar bisa dibaca oleh pH meter
    bahanAktif.phSaatIni = phFinal;
}

// ==========================================
// 6. LOGIKA SLIDER KONSENTRASI
// ==========================================
function updateKonsentrasi(val) {
    nilaiKonsentrasi = parseFloat(val);
    document.getElementById('val-konsentrasi').innerText = nilaiKonsentrasi.toFixed(1);

    // Jika ada bahan di gelas, hitung ulang pH dan warnanya secara real-time
    if (bahanAktif) {
        let adaAsam = daftarBahanDiGelas.some(b => b.sifat === 'Asam');
        let adaBasa = daftarBahanDiGelas.some(b => b.sifat === 'Basa');
        hitungDanUpdateGelas(adaAsam, adaBasa);
        
        // Tampilkan notif kecil bahwa pH berubah (opsional)
        // showToast(`Konsentrasi diubah ke ${nilaiKonsentrasi} M`, "info");
    }
}

// ==========================================
// 7. LOGIKA ALAT UJI
// ==========================================
function ujiAlat(jenis) {
    if (!bahanAktif) return showToast("Masukkan bahan ke gelas dulu!", "warning");
    
    const hasilBox = document.getElementById('kotak-hasil');
    let html = "";

    let adaAsam = daftarBahanDiGelas.some(b => b.sifat === 'Asam');
    let adaBasa = daftarBahanDiGelas.some(b => b.sifat === 'Basa');
    let isCampuranNetral = adaAsam && adaBasa;

    if (jenis === 'lakmus_merah') {
        if (isCampuranNetral) html = `🔴 Lakmus merah <b>TETAP MERAH</b> (Campuran Netral).`;
        else html = bahanAktif.sifat === 'Basa' ? `🔴 Lakmus merah berubah <b>BIRU</b>. (Basa)` : `🔴 Lakmus merah <b>TETAP MERAH</b>. (${bahanAktif.sifat})`;
        hasilBox.innerHTML = html;
        showToast(`Alat Lakmus Merah digunakan.`, "info");
    } else if (jenis === 'lakmus_biru') {
        if (isCampuranNetral) html = `🔵 Lakmus biru <b>TETAP BIRU</b> (Campuran Netral).`;
        else html = bahanAktif.sifat === 'Asam' ? `🔵 Lakmus biru berubah <b>MERAH</b>. (Asam)` : `🔵 Lakmus biru <b>TETAP BIRU</b>. (${bahanAktif.sifat})`;
        hasilBox.innerHTML = html;
        showToast(`Alat Lakmus Biru digunakan.`, "info");
    } else if (jenis === 'ph_meter') {
        // MENGGUNAKAN PH SAAT INI (HASIL DARI KONSENTRASI)
        let phFinal = isCampuranNetral ? 7 : bahanAktif.phSaatIni;
        let sifatFinal = isCampuranNetral ? "Netral (Hasil Netralisasi)" : bahanAktif.sifat;
        
        html = `📟 Nilai pH: <b style="font-size: 24px; color: var(--primary-blue);">${phFinal}</b><br>Larutan ${sifatFinal}.`;
        hasilBox.innerHTML = html;
        showToast(`pH Meter digunakan.`, "info");
    } else if (jenis === 'zoom_molekul') {
        bukaZoomMolekul(isCampuranNetral);
    }
}

// ==========================================
// 8. FUNGSI POP-UP ZOOM MOLEKUL
// ==========================================
function bukaZoomMolekul(isNetral) {
    let existingModal = document.getElementById('modal-zoom');
    if (existingModal) existingModal.remove();

    let sifat = isNetral ? 'Netral' : bahanAktif.sifat;
    let partikelHTML = '';
    let teksPenjelasan = '';

    const buatGelembung = (teks, ukuran, warna) => {
        const left = Math.random() * 80 + 10; 
        const top = Math.random() * 70 + 15;
        const durasi = (Math.random() * 2 + 2).toFixed(1) + 's'; 
        const delay = (Math.random() * 1).toFixed(1) + 's'; 
        const animasi = Math.random() > 0.5 ? 'gerakBebas1' : 'gerakBebas2';

        return `<div class="ion" style="left:${left}%; top:${top}%; width:${ukuran}px; height:${ukuran}px; background:${warna}; font-size:${ukuran/2.5}px; animation: ${animasi} ${durasi} infinite alternate ease-in-out ${delay};">${teks}</div>`;
    };

    // Jumlah gelembung menyesuaikan konsentrasi (makin tinggi konsentrasi, makin banyak ion)
    let jumlahIon = Math.floor(nilaiKonsentrasi * 20) + 10; // Minimal 10, maksimal 50

    if (sifat === 'Asam') {
        for(let i=0; i<jumlahIon; i++) partikelHTML += buatGelembung('H⁺', 22, '#FF5252');
        for(let i=0; i<5; i++) partikelHTML += buatGelembung('Mol', 30, '#BDBDBD');
        teksPenjelasan = `Larutan ASAM (${nilaiKonsentrasi} M): Terionisasi menghasilkan banyak ion <b>H⁺</b> (merah) dan sedikit molekul utuh.`;
    } else if (sifat === 'Basa') {
        for(let i=0; i<jumlahIon; i++) partikelHTML += buatGelembung('OH⁻', 26, '#448AFF');
        for(let i=0; i<5; i++) partikelHTML += buatGelembung('Mol', 30, '#BDBDBD');
        teksPenjelasan = `Larutan BASA (${nilaiKonsentrasi} M): Terionisasi menghasilkan banyak ion <b>OH⁻</b> (biru) dan sedikit molekul utuh.`;
    } else {
        for(let i=0; i<10; i++) partikelHTML += buatGelembung('H⁺', 22, '#FF5252');
        for(let i=0; i<10; i++) partikelHTML += buatGelembung('OH⁻', 26, '#448AFF');
        teksPenjelasan = "Larutan NETRAL: Jumlah ion <b>H⁺</b> (merah) dan <b>OH⁻</b> (biru) seimbang.";
    }

    const modal = document.createElement('div');
    modal.id = 'modal-zoom';
    modal.style.cssText = `
        position: fixed; top: 0; left: 0; width: 100vw; height: 100vh;
        background: rgba(0,0,0,0.6); backdrop-filter: blur(5px);
        display: flex; justify-content: center; align-items: center; z-index: 10000;
    `;

    modal.innerHTML = `
        <div style="background: var(--bg-card); padding: 30px; border-radius: 24px; width: 90%; max-width: 500px; text-align: center; box-shadow: 0 10px 30px rgba(0,0,0,0.3); animation: popIn 0.3s ease-out;">
            <h2 style="color: var(--primary-blue); margin-top: 0; display: flex; justify-content: center; align-items: center; gap: 8px;">🔬 Zoom Molekul</h2>
            
            <div style="display: flex; justify-content: center; gap: 15px; margin-bottom: 20px; font-size: 12px; font-weight: bold;">
                <span style="display:flex; align-items:center; gap:5px;"><div style="width:12px; height:12px; border-radius:50%; background:#FF5252;"></div> H⁺</span>
                <span style="display:flex; align-items:center; gap:5px;"><div style="width:12px; height:12px; border-radius:50%; background:#448AFF;"></div> OH⁻</span>
                <span style="display:flex; align-items:center; gap:5px;"><div style="width:12px; height:12px; border-radius:50%; background:#BDBDBD;"></div> Molekul Utuh</span>
            </div>

            <div style="position: relative; width: 100%; height: 250px; background: #F4F1FE; border-radius: 16px; border: 2px dashed var(--purple-border); overflow: hidden; margin-bottom: 20px;">
                ${partikelHTML}
            </div>

            <p style="color: var(--text-dark); font-size: 14px; margin-bottom: 25px; line-height: 1.5;">${teksPenjelasan}</p>
            
            <button onclick="document.getElementById('modal-zoom').remove()" class="btn-primary" style="padding: 10px 40px; font-size: 16px;">Tutup</button>
        </div>
    `;

    document.body.appendChild(modal);

    if (!document.getElementById('css-zoom-anim')) {
        const style = document.createElement('style');
        style.id = 'css-zoom-anim';
        style.innerHTML = `
            @keyframes popIn { from { transform: scale(0.8); opacity: 0; } to { transform: scale(1); opacity: 1; } }
            .ion { 
                position: absolute; border-radius: 50%; display: flex; align-items: center; justify-content: center;
                color: white; font-weight: 900; font-family: 'Nunito', sans-serif;
                box-shadow: 0 3px 6px rgba(0,0,0,0.15); 
            }
            @keyframes gerakBebas1 { 
                0% { transform: translate(0, 0) scale(1); } 
                33% { transform: translate(15px, -20px) scale(1.1); }
                66% { transform: translate(-10px, 10px) scale(0.9); }
                100% { transform: translate(-15px, -15px) scale(1); }
            }
            @keyframes gerakBebas2 { 
                0% { transform: translate(0, 0) scale(1); } 
                33% { transform: translate(-20px, 10px) scale(0.9); }
                66% { transform: translate(15px, 15px) scale(1.1); }
                100% { transform: translate(10px, -20px) scale(1); }
            }
        `;
        document.head.appendChild(style);
    }
}

// ==========================================
// 9. FUNGSI LAINNYA
// ==========================================
function bersihkanGelas() {
    bahanAktif = null;
    daftarBahanDiGelas = []; 
    document.getElementById('teks-info').innerHTML = `Gelas kosong.<br><span style="font-size: 12px; color: var(--text-light); font-weight: 400;">Silakan pilih bahan di sebelah kiri.</span>`;
    let isi = document.getElementById('isi-cairan');
    isi.style.height = '0%';
    setTimeout(() => { isi.style.backgroundColor = 'transparent'; }, 800);
    document.getElementById('slider-ph').value = 7;
    document.getElementById('kotak-hasil').innerHTML = `<p style="color: var(--text-light); font-style: italic; margin: 0;">Belum ada pengujian...<br>Silakan masukkan bahan dan gunakan alat uji.</p>`;
    showToast("Gelas dibersihkan!", "info");
}

// ==========================================
// 10. SWITCH MODE
// ==========================================
function switchMode(mode) {
    const tabEksplorasi = document.getElementById('tab-eksplorasi');
    const tabTantangan = document.getElementById('tab-tantangan');

    if (mode === 'tantangan' && tabTantangan.disabled) {
        return showToast("Tantangan masih terkunci! Coba klik Dapur Kimia 5x atau ketik 'kimia123'.", "warning");
    }

    document.getElementById('mode-eksplorasi').style.display = 'none';
    document.getElementById('mode-tantangan').style.display = 'none';

    if (mode === 'eksplorasi') {
        document.getElementById('mode-eksplorasi').style.display = 'grid';
        tabEksplorasi.classList.add('active');
        tabTantangan.classList.remove('active');
    } else if (mode === 'tantangan') {
        document.getElementById('mode-tantangan').style.display = 'block';
        tabTantangan.classList.add('active');
        tabEksplorasi.classList.remove('active');
        
        if(typeof mulaiTantangan === 'function') mulaiTantangan();
    }
}

// ==========================================
// 11. INISIALISASI
// ==========================================
document.addEventListener("DOMContentLoaded", () => {
    renderBahan();
    setupEasterEgg();
});