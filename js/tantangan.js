// ==========================================
// FILE TANTANGAN (DENGAN PENJELASAN / ALASAN)
// ==========================================

const bankSoal = [
    { 
        soal: "Manakah yang merupakan asam lemah?", 
        opsi: ["HCl", "Cuka (asam asetat)", "NaOH"], 
        jawaban: 1,
        penjelasan: "HCl adalah asam kuat (terionisasi sempurna). NaOH adalah basa kuat. Cuka (CH₃COOH) adalah asam lemah karena hanya terionisasi sebagian dalam air."
    },
    { 
        soal: "pH = 3. Berapa perkiraan [H⁺]?", 
        opsi: ["10⁻³ M", "10³ M", "3 M"], 
        jawaban: 0,
        penjelasan: "Rumus pH adalah pH = -log [H⁺]. Jika pH = 3, maka -log [H⁺] = 3, sehingga [H⁺] = 10⁻³ M."
    },
    { 
        soal: "Sakit maag diobati dengan antasida karena...", 
        opsi: ["Antasida bersifat asam", "Antasida menetralkan asam lambung", "Antasida membunuh bakteri"], 
        jawaban: 1,
        penjelasan: "Asam lambung (HCl) berlebih menyebabkan maag. Antasida bersifat basa, sehingga dapat menetralkan asam lambung melalui reaksi netralisasi."
    },
    { 
        soal: "Bahan dengan pH 2, 7, dan 10. Urutan dari paling asam ke paling basa:", 
        opsi: ["pH 10 → 7 → 2", "pH 2 → 7 → 10", "pH 7 → 2 → 10"], 
        jawaban: 1,
        penjelasan: "Semakin kecil nilai pH, semakin asam sifatnya. Jadi urutan dari paling asam (pH 2) ke netral (7) lalu ke paling basa (10)."
    },
    { 
        soal: "Lakmus biru dicelupkan ke larutan X. Lakmus tetap biru. Larutan X bersifat...", 
        opsi: ["Asam", "Basa", "Netral"], 
        jawaban: 1,
        penjelasan: "Kertas lakmus biru akan berubah menjadi merah jika terkena asam. Karena tetap biru, larutan tersebut bersifat basa (atau netral)."
    },
    { 
        soal: "Sifat larutan asam adalah...", 
        opsi: ["Rasa pahit", "Licin di tangan", "Mengubah lakmus biru jadi merah"], 
        jawaban: 2,
        penjelasan: "Asam memiliki rasa masam (bukan pahit), tidak licin, dan sifat utamanya adalah mengubah warna kertas lakmus biru menjadi merah."
    },
    { 
        soal: "Zat yang menghasilkan ion OH⁻ dalam air adalah...", 
        opsi: ["Asam", "Basa", "Garam"], 
        jawaban: 1,
        penjelasan: "Menurut teori Arrhenius, basa adalah zat yang menghasilkan ion hidroksida (OH⁻) ketika dilarutkan dalam air."
    },
    { 
        soal: "Urutkan dari paling ASAM: Kopi (pH 5), Lemon (pH 2), Air (pH 7).", 
        opsi: ["Kopi, Lemon, Air", "Lemon, Kopi, Air", "Air, Kopi, Lemon"], 
        jawaban: 1,
        penjelasan: "Nilai pH menentukan tingkat keasaman. Lemon (pH 2) paling asam, disusul Kopi (pH 5), lalu Air (pH 7) yang netral."
    },
    { 
        soal: "Manakah pasangan yang tepat?", 
        opsi: ["Sabun = Asam", "Cuka = Basa", "Antasida = Basa"], 
        jawaban: 2,
        penjelasan: "Sabun bersifat basa. Cuka bersifat asam. Antasida bersifat basa karena digunakan untuk menetralkan asam lambung."
    },
    { 
        soal: "Jika pH suatu larutan turun dari 7 ke 2, berarti larutan tersebut...", 
        opsi: ["Semakin basa", "Semakin asam", "Tetap netral"], 
        jawaban: 1,
        penjelasan: "Penurunan nilai pH menunjukkan peningkatan konsentrasi ion H⁺. Semakin banyak ion H⁺, larutan semakin bersifat asam."
    }
];

let soalAktif = 0;
let skorTantangan = 0;

function mulaiTantangan() {
    soalAktif = 0;
    skorTantangan = 0;
    document.getElementById('skor-tantangan').innerText = skorTantangan;
    
    // Sembunyikan timer (jika masih ada di HTML)
    const timerElement = document.getElementById('timer-tantangan');
    if(timerElement && timerElement.parentElement) {
        timerElement.parentElement.style.display = 'none';
    }

    tampilkanSoal();
}

function tampilkanSoal() {
    if (soalAktif >= bankSoal.length) { selesaiTantangan(); return; }

    const soal = bankSoal[soalAktif];
    document.getElementById('nomor-soal').innerText = soalAktif + 1;
    document.getElementById('progress-bar').style.width = ((soalAktif + 1) / bankSoal.length * 100) + '%';
    
    const konten = document.getElementById('konten-tantangan');
    konten.innerHTML = `
        <h3 style="margin-bottom: 25px; font-size: 20px;">${soalAktif + 1}. ${soal.soal}</h3>
        <div id="opsi-jawaban" style="display: flex; flex-direction: column; gap: 15px;"></div>
        <div id="kotak-feedback" style="margin-top: 20px;"></div>
    `;

    const opsiContainer = document.getElementById('opsi-jawaban');
    soal.opsi.forEach((teks, index) => {
        const btn = document.createElement('button');
        btn.className = "btn-opsi";
        btn.style.cssText = `background: white; border: 2px solid var(--purple-border); padding: 15px 20px; border-radius: 15px; text-align: left; font-size: 16px; font-weight: 700; cursor: pointer; transition: 0.2s; color: var(--text-dark); font-family: 'Nunito'; width: 100%;`;
        btn.innerText = `${String.fromCharCode(97 + index)}) ${teks}`;
        btn.onclick = () => jawabSoal(index);
        opsiContainer.appendChild(btn);
    });
}

function jawabSoal(indexPilihan) {
    const soal = bankSoal[soalAktif];
    const opsiButtons = document.querySelectorAll('#opsi-jawaban .btn-opsi');
    const feedbackBox = document.getElementById('kotak-feedback');

    // Matikan semua tombol agar tidak bisa diklik dua kali
    opsiButtons.forEach(btn => btn.disabled = true);

    let isBenar = (indexPilihan === soal.jawaban);

    // Warnai tombol
    opsiButtons.forEach((btn, i) => {
        if (i === soal.jawaban) {
            btn.style.background = '#E8F5E9'; // Hijau
            btn.style.borderColor = '#4CAF50';
            btn.style.color = '#2E7D32';
        } else if (i === indexPilihan && !isBenar) {
            btn.style.background = '#FFEBEE'; // Merah
            btn.style.borderColor = '#F44336';
            btn.style.color = '#C62828';
        } else {
            btn.style.opacity = '0.5';
        }
    });

    // Update Skor
    if (isBenar) {
        skorTantangan += 10;
        document.getElementById('skor-tantangan').innerText = skorTantangan;
    }

    // Tampilkan Feedback & Penjelasan
    let judulFeedback = isBenar ? "✅ Jawaban Benar!" : "❌ Jawaban Salah!";
    let warnaJudul = isBenar ? "#2E7D32" : "#C62828";

    feedbackBox.innerHTML = `
        <div style="background: #F8F9FA; padding: 20px; border-radius: 15px; border: 1px solid #E0E0E0; text-align: left;">
            <h4 style="color: ${warnaJudul}; margin-top: 0; font-size: 18px;">${judulFeedback}</h4>
            <p style="color: #555; font-size: 14px; margin-bottom: 15px;">
                Jawaban yang benar adalah: <b>${String.fromCharCode(97 + soal.jawaban)}) ${soal.opsi[soal.jawaban]}</b>
            </p>
            
            <!-- KOTAK PENJELASAN ALASAN -->
            <div style="background: #E3F2FD; border-left: 4px solid #1976D2; padding: 15px; border-radius: 8px; margin-bottom: 20px;">
                <p style="margin: 0; color: #1565C0; font-size: 14px; line-height: 1.5;">
                    <b>Alasan:</b> ${soal.penjelasan}
                </p>
            </div>

            <div style="text-align: center;">
                <button onclick="lanjutSoal()" class="btn-primary" style="padding: 12px 30px; font-size: 16px;">Soal Selanjutnya ➡️</button>
            </div>
        </div>
    `;
}

function lanjutSoal() {
    soalAktif++;
    tampilkanSoal();
}

function selesaiTantangan() {
    const konten = document.getElementById('konten-tantangan');
    konten.innerHTML = `
        <div style="text-align: center; padding: 40px 0;">
            <h2 style="color: var(--primary-blue); font-size: 32px;">🏆 Tantangan Selesai!</h2>
            <p style="font-size: 20px; font-weight: bold;">Skor Akhir Kamu: <span style="color: var(--success);">${skorTantangan}</span> / 100</p>
            <button class="btn-primary" style="margin-top: 20px;" onclick="mulaiTantangan()">🔄 Main Lagi</button>
        </div>
    `;
    document.getElementById('progress-bar').style.width = '100%';
}

document.addEventListener('DOMContentLoaded', () => {
    renderBahan();
    tampilkanInfoKonsentrasi();
    setupEasterEgg();

    // Tantangan langsung terbuka
    const tabTantangan = document.getElementById('tab-tantangan');

    if (tabTantangan) {
        tabTantangan.disabled = false;
    }
});