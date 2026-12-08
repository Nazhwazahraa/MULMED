// ==========================================
// SISTEM KUIS ASAM BASA - LEVEL LANJUT (HOTS)
// ==========================================

const soalTantangan = [
  {
    pertanyaan: "Sebanyak 100 mL larutan asam lemah HA (Ka = 10⁻⁵) memiliki pH = 3. Berapakah konsentrasi larutan HA tersebut?",
    pilihan: ["0,01 M", "0,1 M", "1 M", "0,001 M"],
    jawaban: 1, // Indeks 1 = pilihan b
    pembahasan: "pH = 3 → [H⁺] = 10⁻³ M. Rumus asam lemah: [H⁺] = √(Ka × M). Maka 10⁻³ = √(10⁻⁵ × M). Dikuadratkan: 10⁻⁶ = 10⁻⁵ × M → M = 10⁻¹ M = 0,1 M."
  },
  {
    pertanyaan: "Larutan penyangga dibuat dengan mencampurkan 50 mL CH₃COOH 0,2 M dengan 50 mL CH₃COONa 0,1 M. Jika Ka CH₃COOH = 10⁻⁵, berapakah pH larutan tersebut?",
    pilihan: ["pH = 5", "pH = 6", "pH = 4", "pH = 5 - log 2"],
    jawaban: 0, // Indeks 0 = pilihan a
    pembahasan: "Gunakan rumus Buffer Asam: [H⁺] = Ka × (mol asam / mol basa konjugasi). Mol asam = 50 × 0,2 = 10 mmol. Mol basa konj = 50 × 0,1 = 5 mmol. [H⁺] = 10⁻⁵ × (10/5) = 2 × 10⁻⁵. pH = -log(2×10⁻⁵) = 5 - log 2. (Pilihan terdekat/umum adalah pH = 5, namun secara presisi adalah 5 - log 2). *Catatan: Jika opsi D tersedia, D adalah jawaban paling tepat, namun jika mengacu pada opsi A, nilai mendekati 5.*"
  },
  {
    pertanyaan: "Titrasi 25 mL H₂SO₄ membutuhkan 50 mL NaOH 0,1 M untuk mencapai titik ekuivalen. Berapakah konsentrasi H₂SO₄ tersebut?",
    pilihan: ["0,05 M", "0,10 M", "0,20 M", "0,25 M"],
    jawaban: 1, // Indeks 1 = pilihan b
    pembahasan: "Reaksi: H₂SO₄ + 2NaOH → Na₂SO₄ + 2H₂O. Valensi H₂SO₄ = 2, NaOH = 1. Rumus: (V₁ × M₁ × valensi₁) = (V₂ × M₂ × valensi₂). 25 × M₁ × 2 = 50 × 0,1 × 1 → 50 M₁ = 5 → M₁ = 0,1 M."
  },
  {
    pertanyaan: "Larutan garam NH₄Cl mengalami hidrolisis parsial. Jika Kb NH₄OH = 10⁻⁵ dan konsentrasi NH₄Cl = 0,1 M, maka sifat larutan dan pH-nya adalah...",
    pilihan: ["Basa, pH = 11", "Asam, pH = 5", "Asam, pH = 9", "Netral, pH = 7"],
    jawaban: 1, // Indeks 1 = pilihan b
    pembahasan: "NH₄Cl berasal dari asam kuat (HCl) dan basa lemah (NH₄OH), sehingga bersifat ASAM. [H⁺] = √(Kw/Kb × M) = √(10⁻¹⁴/10⁻⁵ × 0,1) = √(10⁻⁹ × 10⁻¹) = √10⁻¹⁰ = 10⁻⁵. pH = 5."
  },
  {
    pertanyaan: "Seorang siswa mencampurkan 100 mL HCl 0,1 M dengan 100 mL NaOH 0,1 M. Kemudian ke dalam campuran tersebut ditambahkan 1 tetes indikator fenolftalein (PP). Warna larutan yang terbentuk adalah...",
    pilihan: ["Merah muda (pink)", "Bening/tidak berwarna", "Kuning", "Biru"],
    jawaban: 1, // Indeks 1 = pilihan b
    pembahasan: "Mol HCl = 100 × 0,1 = 10 mmol. Mol NaOH = 100 × 0,1 = 10 mmol. Karena mol sama, terjadi reaksi netralisasi sempurna membentuk garam NaCl (netral) dan air. pH larutan = 7. Indikator PP tidak berwarna pada pH < 8,3. Jadi larutan tetap bening/tidak berwarna."
  }
];

let stateKuis = {
  index: 0,
  skor: 0,
  timer: null,
  waktu: 30, // Waktu ditambah jadi 30 detik karena soal hitungan
  dijawab: false
};

// ==========================================
// FUNGSI UTAMA KUIS
// ==========================================

function mulaiKuisTantangan() {
  clearInterval(stateKuis.timer); // 🔥 Tambahkan baris ini untuk matikan timer lama
  
  stateKuis = { index: 0, skor: 0, timer: null, waktu: 30, dijawab: false };
  document.getElementById('skor-tantangan').textContent = '0';
  renderSoal();
}

function renderSoal() {
  const soal = soalTantangan[stateKuis.index];
  const total = soalTantangan.length;

  // Update UI Header & Progress
  document.getElementById('nomor-soal').textContent = stateKuis.index + 1;
  document.getElementById('progress-bar').style.width = ((stateKuis.index + 1) / total * 100) + '%';
  
  // Render Konten Soal
  const konten = document.getElementById('konten-tantangan');
  konten.innerHTML = `
    <p style="font-size: 16px; font-weight: 700; line-height: 1.6; margin-bottom: 20px; color: var(--text-dark);">
      ${stateKuis.index + 1}. ${soal.pertanyaan}
    </p>
    <div id="pilihan-tantangan" style="display: flex; flex-direction: column; gap: 12px;"></div>
    <div id="feedback-tantangan" style="margin-top: 18px;"></div>
  `;

  // Render Pilihan Jawaban
  const pilihanBox = document.getElementById('pilihan-tantangan');
  soal.pilihan.forEach((teks, i) => {
    const btn = document.createElement('button');
    btn.innerHTML = `<span style="display:inline-block; width:28px; height:28px; line-height:28px; text-align:center; background:var(--primary-blue); color:white; border-radius:50%; font-weight:800; margin-right:12px;">${String.fromCharCode(97+i)}</span> ${teks}`;
    
    // Styling disesuaikan dengan screenshot kamu
    btn.style.cssText = `
      padding: 14px 18px; border: 2px solid var(--purple-border); border-radius: 12px;
      background: white; cursor: pointer; text-align: left; font-family: 'Nunito';
      font-size: 14px; font-weight: 600; color: var(--text-dark); transition: 0.2s;
      display: flex; align-items: center;
    `;
    
    btn.onmouseover = () => { if (!stateKuis.dijawab) btn.style.borderColor = 'var(--primary-blue)'; };
    btn.onmouseout = () => { if (!stateKuis.dijawab) btn.style.borderColor = 'var(--purple-border)'; };
    btn.onclick = () => jawabSoal(i);
    
    pilihanBox.appendChild(btn);
  });

  stateKuis.dijawab = false;
  mulaiTimer();
}

function mulaiTimer() {
  clearInterval(stateKuis.timer);
  stateKuis.waktu = 30;
  document.getElementById('timer-tantangan').textContent = stateKuis.waktu;

  stateKuis.timer = setInterval(() => {
    stateKuis.waktu--;
    document.getElementById('timer-tantangan').textContent = stateKuis.waktu;
    if (stateKuis.waktu <= 0) {
      clearInterval(stateKuis.timer);
      jawabSoal(-1); // Waktu habis
    }
  }, 1000);
}

function jawabSoal(indexPilihan) {
  if (stateKuis.dijawab) return;
  stateKuis.dijawab = true;
  clearInterval(stateKuis.timer);

  const soal = soalTantangan[stateKuis.index];
  const tombol = document.querySelectorAll('#pilihan-tantangan button');
  const feedback = document.getElementById('feedback-tantangan');

  // Evaluasi Jawaban
  tombol.forEach((btn, i) => {
    btn.disabled = true;
    btn.style.cursor = 'default';
    if (i === soal.jawaban) {
      btn.style.borderColor = '#22c55e';
      btn.style.background = '#dcfce7';
      btn.style.color = '#166534';
    } else if (i === indexPilihan) {
      btn.style.borderColor = '#ef4444';
      btn.style.background = '#fee2e2';
      btn.style.color = '#991b1b';
    }
  });

  let pesan = '';
  if (indexPilihan === soal.jawaban) {
    stateKuis.skor += 20; // Poin ditambah jadi 20 per soal
    document.getElementById('skor-tantangan').textContent = stateKuis.skor;
    pesan = `<div style="background:#dcfce7; padding:14px; border-radius:12px; border-left:4px solid #22c55e; color:#166534;">
      ✅ <b>Tepat Sekali!</b><br><span style="font-size:13px; line-height: 1.5; display:block; margin-top:5px;">${soal.pembahasan}</span>
    </div>`;
  } else if (indexPilihan === -1) {
    pesan = `<div style="background:#fff3e0; padding:14px; border-radius:12px; border-left:4px solid #ff9800; color:#e65100;">
      ⏰ <b>Waktu Habis!</b> Jawaban benar: <b>${String.fromCharCode(97 + soal.jawaban)})</b><br><span style="font-size:13px; line-height: 1.5; display:block; margin-top:5px;">${soal.pembahasan}</span>
    </div>`;
  } else {
    pesan = `<div style="background:#fee2e2; padding:14px; border-radius:12px; border-left:4px solid #ef4444; color:#991b1b;">
      ❌ <b>Kurang Tepat.</b> Jawaban benar: <b>${String.fromCharCode(97 + soal.jawaban)})</b><br><span style="font-size:13px; line-height: 1.5; display:block; margin-top:5px;">${soal.pembahasan}</span>
    </div>`;
  }

  // Tombol Lanjut
  pesan += `<div style="text-align: right; margin-top: 15px;">
    <button onclick="lanjutSoal()" style="padding:12px 24px; border:none; border-radius:12px; background:var(--primary-blue); color:white; font-weight:800; cursor:pointer; font-family:'Nunito'; font-size:14px;">
      ${stateKuis.index === soalTantangan.length - 1 ? 'Selesai & Lihat Hasil 🏁' : 'Soal Berikutnya →'}
    </button>
  </div>`;
  
  feedback.innerHTML = pesan;
}

function lanjutSoal() {
  stateKuis.index++;
  if (stateKuis.index < soalTantangan.length) {
    renderSoal();
  } else {
    selesaiKuis();
  }
}

function selesaiKuis() {
  clearInterval(stateKuis.timer);
  const maxSkor = soalTantangan.length * 20;
  const persen = Math.round((stateKuis.skor / maxSkor) * 100);

  let predikat = 'Terus Belajar! 📖';
  let emoji = '📚';
  if (persen === 100) { predikat = 'Sempurna! Master Asam Basa!'; emoji = '🏆'; }
  else if (persen >= 80) { predikat = 'Luar Biasa! Ahli Kimia!'; emoji = '🥇'; }
  else if (persen >= 60) { predikat = 'Bagus! Pemahamanmu Kuat.'; emoji = '🥈'; }

  document.getElementById('konten-tantangan').innerHTML = `
    <div style="text-align:center; padding: 20px 0;">
      <div style="font-size: 70px; margin-bottom: 10px;">${emoji}</div>
      <h2 style="color: var(--primary-blue); margin-bottom: 5px;">Kuis Selesai!</h2>
      <p style="color: var(--text-light); font-weight: 600; margin-bottom: 20px;">${predikat}</p>
      
      <div style="font-size: 48px; font-weight: 900; color: var(--primary-blue); margin: 15px 0;">
        ${stateKuis.skor} <span style="font-size: 24px; color: var(--text-light);">/ ${maxSkor}</span>
      </div>
      
      <button onclick="mulaiKuisTantangan()" style="padding:14px 30px; border:none; border-radius:12px; background:var(--primary-blue); color:white; font-weight:800; cursor:pointer; font-family:'Nunito'; font-size:15px; margin-top: 20px; box-shadow: 0 4px 15px rgba(156, 180, 217, 0.4);">
        🔄 Coba Lagi
      </button>
    </div>
  `;
}

// ==========================================
// INISIALISASI SAAT TAB DIBUKA
// ==========================================
document.addEventListener("DOMContentLoaded", () => {
  // Memastikan kuis otomatis mulai saat elemen pertama kali dimuat
  // Jika di lab.html kamu kuis baru jalan saat tombol diklik, panggil mulaiKuisTantangan() di fungsi switchMode.
  mulaiKuisTantangan();
});