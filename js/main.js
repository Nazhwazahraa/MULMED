// script.js
let bahanAktif = null;
let skor = 0;
let misiSelesai = { lemon: false, cuka: false, tomat: false };

// Database Bahan
const databaseBahan = {
    lemon: { nama: "Lemon", sifat: "Asam", pH: 2, info: "Lemon ditambahkan. Mengandung Asam Sitrat." },
    cuka: { nama: "Cuka", sifat: "Asam", pH: 3, info: "Cuka ditambahkan. Mengandung Asam Asetat." },
    tomat: { nama: "Tomat", sifat: "Asam", pH: 4, info: "Tomat ditambahkan. Mengandung Asam Malat." },
    air: { nama: "Air", sifat: "Netral", pH: 7, info: "Air ditambahkan. Bersifat Netral." },
    sabun: { nama: "Sabun", sifat: "Basa", pH: 9, info: "Sabun ditambahkan. Mengandung Basa." }
};

// Fungsi saat bahan diklik
function pilihBahan(namaBahan) {
    bahanAktif = databaseBahan[namaBahan];
    
    // 1. Ubah teks info
    document.getElementById('teks-info').innerText = bahanAktif.info;
    
    // 2. Ubah warna dan tinggi air di gelas
    let isiGelas = document.getElementById('isi-gelas');
    isiGelas.style.height = '60%'; // Air naik
    
    if (bahanAktif.sifat === 'Asam') {
        isiGelas.style.backgroundColor = '#FFCDD2'; // Merah muda pudar
    } else if (bahanAktif.sifat === 'Basa') {
        isiGelas.style.backgroundColor = '#B3E5FC'; // Biru muda
    } else {
        isiGelas.style.backgroundColor = '#E0E0E0'; // Abu-abu netral
    }

    // 3. Geser slider pH otomatis
    document.getElementById('slider-ph').value = bahanAktif.pH;

    // 4. Cek Misi (jika bahan asam, centang misi)
    if (bahanAktif.sifat === 'Asam' && misiSelesai.hasOwnProperty(namaBahan)) {
        if (!misiSelesai[namaBahan]) {
            misiSelesai[namaBahan] = true;
            skor++;
            document.getElementById('skor-misi').innerText = skor;
            document.getElementById('misi-' + namaBahan).innerHTML = "✅ " + bahanAktif.nama;
            
            if (skor === 3) {
                setTimeout(() => alert("🎉 Selamat! Misi 1 Selesai: Kamu menemukan 3 bahan asam!"), 500);
            }
        }
    }
}

// Fungsi Uji Lakmus Merah
function ujiLakmusMerah() {
    if (!bahanAktif) return alert("Masukkan bahan ke gelas dulu!");
    
    if (bahanAktif.sifat === 'Basa') {
        alert(`Lakmus merah berubah menjadi BIRU! (${bahanAktif.nama} bersifat Basa)`);
    } else if (bahanAktif.sifat === 'Asam') {
        alert(`Lakmus merah TETAP MERAH. (${bahanAktif.nama} bersifat Asam)`);
    } else {
        alert("Lakmus merah tetap merah (Netral).");
    }
}

// Fungsi Uji pH Meter
function ujiPhMeter() {
    if (!bahanAktif) return alert("Masukkan bahan ke gelas dulu!");
    alert(`pH Meter menunjukkan angka: ${bahanAktif.pH}\nLarutan ini bersifat ${bahanAktif.sifat}`);
}

// Fungsi Zoom Molekul (Bisa dikembangkan pakai Modal)
function bukaZoomMolekul() {
    if (!bahanAktif) return alert("Masukkan bahan ke gelas dulu!");
    
    if (bahanAktif.sifat === 'Asam') {
        alert("🔬 Zoom Molekul: Terlihat banyak ion H+ (merah) dan sedikit molekul utuh. Ini adalah ciri ASAM KUAT.");
    } else if (bahanAktif.sifat === 'Basa') {
        alert("🔬 Zoom Molekul: Terlihat banyak ion OH- (biru) dan sedikit molekul utuh. Ini adalah ciri BASA KUAT.");
    } else {
        alert("🔬 Zoom Molekul: Jumlah ion H+ dan OH- seimbang.");
    }
}

// ==========================================
// FUNGSI NOTIFIKASI BUBBLE (GLOBAL)
// ==========================================
function showToast(message, type = 'info') {
    // 1. Buat container jika belum ada
    let container = document.querySelector('.toast-container');
    if (!container) {
        container = document.createElement('div');
        container.className = 'toast-container';
        document.body.appendChild(container);
    }

    // 2. Tentukan ikon berdasarkan tipe
    let icon = 'ℹ️';
    if (type === 'success') icon = '✅';
    if (type === 'error') icon = '❌';
    if (type === 'warning') icon = '⚠️';

    // 3. Buat elemen Toast
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `
        <span class="toast-icon">${icon}</span>
        <span class="toast-message">${message}</span>
    `;

    // 4. Masukkan ke layar
    container.appendChild(toast);

    // 5. Trigger animasi masuk (butuh sedikit delay agar transisi berjalan)
    setTimeout(() => {
        toast.classList.add('show');
    }, 10);

    // 6. Hapus otomatis setelah 3.5 detik
    setTimeout(() => {
        toast.classList.remove('show');
        // Tunggu animasi selesai baru hapus dari DOM
        setTimeout(() => {
            toast.remove();
        }, 400); 
    }, 3500);
}