// ==========================================
// 1. FUNGSI NOTIFIKASI BUBBLE (TOAST)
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
// 2. DATABASE BAHAN
// ==========================================
const databaseBahan = [
    { id: "lemon", nama: "Lemon", sifat: "Asam", phDasar: 2, warna: "#FFF59D", emoji: "🍋" },
    { id: "cuka", nama: "Cuka", sifat: "Asam", phDasar: 3, warna: "#FFCDD2", emoji: "🧴" },
    { id: "kola", nama: "Kola", sifat: "Asam", phDasar: 3.5, warna: "#6D4C41", emoji: "🥤" },
    { id: "kopi", nama: "Kopi", sifat: "Asam", phDasar: 5, warna: "#8D6E63", emoji: "☕" },
    { id: "susu", nama: "Susu", sifat: "Asam", phDasar: 6, warna: "#FFF9C4", emoji: "🥛" },
    { id: "air", nama: "Air", sifat: "Netral", phDasar: 7, warna: "#E0F7FA", emoji: "💧" },
    { id: "sabun", nama: "Sabun", sifat: "Basa", phDasar: 9, warna: "#B3E5FC", emoji: "🧼" },
    { id: "soda_kue", nama: "Soda Kue", sifat: "Basa", phDasar: 9, warna: "#EEEEEE", emoji: "🧁" },
    { id: "deterjen", nama: "Deterjen", sifat: "Basa", phDasar: 10, warna: "#E1BEE7", emoji: "🧺" },
    { id: "pemutih", nama: "Pemutih", sifat: "Basa", phDasar: 12, warna: "#FFF3E0", emoji: "🧴" }
];

let bahanAktif = null;
let daftarBahanDiGelas = []; 

// ==========================================
// 3. RENDER KARTU BAHAN (TANPA LABEL)
// ==========================================
function renderBahan() {
    const grid = document.getElementById('grid-bahan');
    if (!grid) return;
    grid.innerHTML = ""; 
    databaseBahan.forEach(bahan => {
        const btn = document.createElement('button');
        btn.className = "btn-bahan";
        btn.onclick = () => tuangBahan(bahan);
        // Label sifat (Asam/Basa/Netral) sudah dihapus dari sini
        btn.innerHTML = `
            <span class="emoji">${bahan.emoji}</span>
            <span class="nama">${bahan.nama}</span>
        `;
        grid.appendChild(btn);
    });
}

// ==========================================
// 4. LOGIKA TUANG BAHAN (PENCAMPURAN)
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
        <div style="font-size: 12px; color: var(--text-light); font-weight: 400;">Silakan uji menggunakan alat di bawah.${infoNetralisasi}</div>
    `;

    let isi = document.getElementById('isi-cairan');
    isi.style.height = '65%';
    isi.style.backgroundColor = bahan.warna;
    
    let phTampil = bahan.phDasar;
    if (adaAsam && adaBasa) {
        phTampil = 7; 
    }
    document.getElementById('slider-ph').value = phTampil;
}

// ==========================================
// 5. LOGIKA ALAT UJI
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
        // Buka Modal Zoom Molekul
        bukaZoomMolekul();
        
        if (isCampuranNetral) html = `🔬 Ion H⁺ dan OH⁻ seimbang (Netralisasi).`;
        else if (bahanAktif.sifat === 'Asam') html = `🔬 Banyak ion <b>H⁺</b> (merah).`;
        else if (bahanAktif.sifat === 'Basa') html = `🔬 Banyak ion <b>OH⁻</b> (biru).`;
        else html = `🔬 Ion H⁺ dan OH⁻ seimbang.`;
    }
    
    hasilBox.innerHTML = html;
    
    if (jenis !== 'zoom_molekul') {
        showToast(`Alat ${jenis.replace('_', ' ')} digunakan.`, "info");
    }
}

// ==========================================
// 6. FUNGSI ZOOM MOLEKUL (SIMULASI PARTIKEL)
// ==========================================
function bukaZoomMolekul() {
    const modal = document.getElementById('modal-molekul');
    const area = document.getElementById('area-partikel');
    const judul = document.getElementById('judul-sifat');
    const teks = document.getElementById('teks-molekul');
    
    // Reset area
    area.innerHTML = '';
    
    let adaAsam = daftarBahanDiGelas.some(b => b.sifat === 'Asam');
    let adaBasa = daftarBahanDiGelas.some(b => b.sifat === 'Basa');
    let isCampuranNetral = adaAsam && adaBasa;

    let jmlH = 0, jmlOH = 0, jmlMolekul = 0;

    // Tentukan komposisi partikel
    if (isCampuranNetral) {
        judul.innerText = "Larutan Netral (Hasil Netralisasi)";
        judul.style.color = "#2E7D32";
        teks.innerHTML = "Reaksi asam dan basa telah sempurna. Ion H⁺ dan OH⁻ bergabung membentuk air (H₂O).";
        jmlMolekul = 40;
        jmlH = 2; jmlOH = 2;
    } else if (bahanAktif.sifat === 'Asam') {
        judul.innerText = `Asam: ${bahanAktif.nama}`;
        judul.style.color = "#D32F2F";
        teks.innerHTML = "Asam melepaskan ion <b>H⁺</b> dalam air. Molekul asam yang belum terionisasi masih banyak.";
        jmlH = 25; jmlMolekul = 15; jmlOH = 1;
    } else if (bahanAktif.sifat === 'Basa') {
        judul.innerText = `Basa: ${bahanAktif.nama}`;
        judul.style.color = "#1976D2";
        teks.innerHTML = "Basa melepaskan ion <b>OH⁻</b> dalam air. Molekul basa yang belum terionisasi masih banyak.";
        jmlOH = 25; jmlMolekul = 15; jmlH = 1;
    } else {
        judul.innerText = `Netral: ${bahanAktif.nama}`;
        judul.style.color = "#616161";
        teks.innerHTML = "Hanya terdapat molekul air murni. Konsentrasi ion H⁺ dan OH⁻ sangat kecil dan seimbang.";
        jmlMolekul = 35; jmlH = 2; jmlOH = 2;
    }

    // Fungsi membuat partikel
    function buatPartikel(jumlah, warna, teksPartikel) {
        for (let i = 0; i < jumlah; i++) {
            const p = document.createElement('div');
            p.innerText = teksPartikel;
            p.style.position = 'absolute';
            p.style.width = teksPartikel ? '25px' : '15px';
            p.style.height = teksPartikel ? '25px' : '15px';
            p.style.backgroundColor = warna;
            p.style.borderRadius = '50%';
            p.style.color = 'white';
            p.style.fontSize = '10px';
            p.style.fontWeight = 'bold';
            p.style.display = 'flex';
            p.style.justifyContent = 'center';
            p.style.alignItems = 'center';
            p.style.boxShadow = '0 2px 5px rgba(0,0,0,0.2)';
            
            // Posisi acak
            p.style.left = Math.random() * 80 + '%';
            p.style.top = Math.random() * 80 + '%';
            
            // Animasi melayang
            const duration = Math.random() * 3 + 2;
            const xMove = (Math.random() - 0.5) * 100;
            const yMove = (Math.random() - 0.5) * 100;
            
            p.animate([
                { transform: 'translate(0, 0)' },
                { transform: `translate(${xMove}px, ${yMove}px)` },
                { transform: 'translate(0, 0)' }
            ], {
                duration: duration * 1000,
                iterations: Infinity,
                direction: 'alternate',
                easing: 'ease-in-out'
            });
            
            area.appendChild(p);
        }
    }

    buatPartikel(jmlH, '#FF8A8A', 'H⁺');
    buatPartikel(jmlOH, '#8AC5FF', 'OH⁻');
    buatPartikel(jmlMolekul, '#B4A0E5', '');

    modal.style.display = 'flex';
}

function tutupZoomMolekul() {
    document.getElementById('modal-molekul').style.display = 'none';
}

// ==========================================
// 7. FUNGSI LAINNYA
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
// 8. SWITCH MODE
// ==========================================
function switchMode(mode) {
    const tabEksplorasi = document.getElementById('tab-eksplorasi');
    const tabTantangan = document.getElementById('tab-tantangan');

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
        
        if(typeof mulaiKuisTantangan === 'function') mulaiKuisTantangan();
        else if(typeof mulaiTantangan === 'function') mulaiTantangan();
    }
}

// ==========================================
// 9. INISIALISASI
// ==========================================
document.addEventListener("DOMContentLoaded", () => {
    renderBahan();
});