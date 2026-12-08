// ==========================================
// 1. FUNGSI NOTIFIKASI BUBBLE (CEPAT)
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
// 2. DATABASE BAHAN (UPDATE: 10 BAHAN BARU)
// ==========================================
const databaseBahan = [
    // Golongan ASAM
    { id: "lemon", nama: "Lemon", sifat: "Asam", phDasar: 2, warna: "#FFF59D", emoji: "🍋" },
    { id: "cuka", nama: "Cuka", sifat: "Asam", phDasar: 3, warna: "#FFCDD2", emoji: "🧴" },
    { id: "kola", nama: "Kola", sifat: "Asam", phDasar: 3.5, warna: "#6D4C41", emoji: "🥤" },
    { id: "kopi", nama: "Kopi", sifat: "Asam", phDasar: 5, warna: "#8D6E63", emoji: "☕" },
    { id: "susu", nama: "Susu", sifat: "Asam", phDasar: 6, warna: "#FFF9C4", emoji: "🥛" },
    
    // Golongan NETRAL
    { id: "air", nama: "Air", sifat: "Netral", phDasar: 7, warna: "#E0F7FA", emoji: "💧" },
    
    // Golongan BASA
    { id: "sabun", nama: "Sabun", sifat: "Basa", phDasar: 9, warna: "#B3E5FC", emoji: "🧼" },
    { id: "soda_kue", nama: "Soda Kue", sifat: "Basa", phDasar: 9, warna: "#EEEEEE", emoji: "🧁" },
    { id: "deterjen", nama: "Deterjen", sifat: "Basa", phDasar: 10, warna: "#E1BEE7", emoji: "🧺" },
    { id: "pemutih", nama: "Pemutih", sifat: "Basa", phDasar: 12, warna: "#FFF3E0", emoji: "🧴" }
];

let bahanAktif = null;

// Variabel untuk log pencampuran
let daftarBahanDiGelas = []; 

// ==========================================
// 3. DATA MISI & VARIABEL MISI
// ==========================================
const daftarMisi = [
    { id: 1, teks: "Temukan 3 bahan yang bersifat ASAM!", tipe: "asam", target: 3 },
    { id: 2, teks: "Temukan 2 bahan yang bersifat BASA!", tipe: "basa", target: 2 },
    { id: 3, teks: "Temukan 1 bahan yang bersifat NETRAL!", tipe: "netral", target: 1 },
    { id: 4, teks: "Gunakan pH Meter pada bahan yang sudah dimasukkan!", tipe: "ph_meter", target: 1 },
    { id: 5, teks: "Uji bahan Asam dengan Lakmus Biru!", tipe: "lakmus", target: 1 }
];

let misiAktifIndex = 0;
let skorMisiUtama = 0;
let progresMisiSaatIni = 0; 
let bahanTercatatDiMisi = []; 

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
            <span class="emoji">${bahan.emoji}</span>
            <span class="nama">${bahan.nama}</span>
            <span class="tag" style="background: ${bgTag}; color: ${colorTag};">${bahan.sifat}</span>
        `;
        grid.appendChild(btn);
    });
}

// ==========================================
// 5. LOGIKA MISI
// ==========================================
function perbaruiTampilanMisi() {
    const misiBox = document.getElementById('misi-aktif-box');
    const skorEl = document.getElementById('skor-misi-dinamis');
    
    skorEl.innerText = skorMisiUtama;

    if (misiAktifIndex >= daftarMisi.length) {
        misiBox.innerHTML = `🎉 <b>Semua Misi Selesai!</b> Hebat!`;
        misiBox.style.background = "#E8F5E9";
        misiBox.style.color = "#2E7D32";
        misiBox.style.borderColor = "#A5D6A7";
        
        const tabTantangan = document.getElementById('tab-tantangan');
        tabTantangan.disabled = false;
        tabTantangan.innerHTML = 'B. Tantangan 🏆';
        
        showToast("🔓 Tantangan telah terbuka! Silakan klik tab B.", "success");
        return;
    }

    const misi = daftarMisi[misiAktifIndex];
    misiBox.innerHTML = `Misi ${misi.id}: ${misi.teks}<br><small style="font-weight: normal; opacity: 0.8;">Progres: ${progresMisiSaatIni} / ${misi.target}</small>`;
}

function cekMisi(bahanAtauTipe) {
    if (misiAktifIndex >= daftarMisi.length) return;
    
    const misi = daftarMisi[misiAktifIndex];
    let cocok = false;

    if (misi.tipe === 'asam' && bahanAtauTipe === 'Asam') cocok = true;
    if (misi.tipe === 'basa' && bahanAtauTipe === 'Basa') cocok = true;
    if (misi.tipe === 'netral' && bahanAtauTipe === 'Netral') cocok = true;
    if (misi.tipe === 'ph_meter' && bahanAtauTipe === 'ph_meter_aksi') cocok = true;
    if (misi.tipe === 'lakmus' && bahanAtauTipe === 'lakmus_biru_aksi') cocok = true;

    if (cocok) {
        if (bahanAktif && ['asam', 'basa', 'netral'].includes(misi.tipe)) {
            if (bahanTercatatDiMisi.includes(bahanAktif.id)) return;
            bahanTercatatDiMisi.push(bahanAktif.id);
        }

        progresMisiSaatIni++;
        
        if (progresMisiSaatIni >= misi.target) {
            skorMisiUtama++;
            showToast(`🎉 Misi ${misi.id} Selesai!`, "success");
            
            setTimeout(() => {
                misiAktifIndex++;
                progresMisiSaatIni = 0;
                bahanTercatatDiMisi = [];
                perbaruiTampilanMisi();
            }, 1500);
        } else {
            perbaruiTampilanMisi();
        }
    }
}

// ==========================================
// 6. LOGIKA TUANG BAHAN (LOG PENCAMPURAN)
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

    let isi = document.getElementById('isi-cairan');
    isi.style.height = '65%';
    isi.style.backgroundColor = bahan.warna;
    
    let phTampil = bahan.phDasar;
    if (adaAsam && adaBasa) {
        phTampil = 7; 
    }
    document.getElementById('slider-ph').value = phTampil;

    cekMisi(bahan.sifat);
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
    } else if (jenis === 'lakmus_biru') {
        if (isCampuranNetral) html = `🔵 Lakmus biru <b>TETAP BIRU</b> (Campuran Netral).`;
        else html = bahanAktif.sifat === 'Asam' ? `🔵 Lakmus biru berubah <b>MERAH</b>. (Asam)` : `🔵 Lakmus biru <b>TETAP BIRU</b>. (${bahanAktif.sifat})`;
    } else if (jenis === 'ph_meter') {
        let phFinal = isCampuranNetral ? 7 : bahanAktif.phDasar;
        let sifatFinal = isCampuranNetral ? "Netral (Hasil Netralisasi)" : bahanAktif.sifat;
        html = `📟 Nilai pH: <b style="font-size: 20px; color: var(--primary-blue);">${phFinal}</b><br>Larutan ${sifatFinal}.`;
    } else if (jenis === 'zoom_molekul') {
        if (isCampuranNetral) html = `🔬 Terlihat ion H⁺ dan OH⁻ yang seimbang (Netralisasi).`;
        else if (bahanAktif.sifat === 'Asam') html = `🔬 Terlihat banyak ion <b>H⁺</b> (merah).`;
        else if (bahanAktif.sifat === 'Basa') html = `🔬 Terlihat banyak ion <b>OH⁻</b> (biru).`;
        else html = `🔬 Ion H⁺ dan OH⁻ seimbang.`;
    }
    hasilBox.innerHTML = html;
    
    showToast(`Alat ${jenis.replace('_', ' ')} digunakan.`, "info");

    if (jenis === 'ph_meter') cekMisi('ph_meter_aksi');
    if (jenis === 'lakmus_biru' && bahanAktif.sifat === 'Asam' && !isCampuranNetral) cekMisi('lakmus_biru_aksi');
}

// ==========================================
// 8. FUNGSI LAINNYA
// ==========================================
function updateKonsentrasi(val) {
    document.getElementById('val-konsentrasi').innerText = val;
    if (bahanAktif) tuangBahan(bahanAktif); 
}

function bersihkanGelas() {
    bahanAktif = null;
    daftarBahanDiGelas = []; 
    document.getElementById('teks-info').innerHTML = `Gelas kosong.<br><span style="font-size: 12px; color: var(--text-light); font-weight: 400;">Silakan pilih bahan di sebelah kiri.</span>`;
    let isi = document.getElementById('isi-cairan');
    isi.style.height = '0%';
    setTimeout(() => { isi.style.backgroundColor = 'transparent'; }, 800);
    document.getElementById('slider-ph').value = 7;
    document.getElementById('kotak-hasil').innerHTML = `<p style="color: var(--text-light); font-style: italic; margin: 0;">Belum ada pengujian...</p>`;
    showToast("Gelas dibersihkan!", "info");
}

// ==========================================
// 9. SWITCH MODE (DENGAN VALIDASI KUNCI)
// ==========================================
function switchMode(mode) {
    const tabEksplorasi = document.getElementById('tab-eksplorasi');
    const tabTantangan = document.getElementById('tab-tantangan');

    if (mode === 'tantangan' && tabTantangan.disabled) {
        return showToast("Selesaikan semua misi dulu ya!", "warning");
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
// 10. FUNGSI PENGUNCIAN
// ==========================================
function kunciEksplorasi() {
    const tabEksplorasi = document.getElementById('tab-eksplorasi');
    tabEksplorasi.disabled = true;
    tabEksplorasi.innerHTML = 'A. Eksplorasi 🔒';
    showToast("Kamu sudah menyelesaikan tantangan. Lanjut ke Refleksi!", "success");
}

// ==========================================
// 11. INISIALISASI
// ==========================================
document.addEventListener("DOMContentLoaded", () => {
    renderBahan();
    perbaruiTampilanMisi();
});