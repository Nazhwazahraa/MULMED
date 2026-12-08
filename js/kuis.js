// ============================================================
// KUIS ASAM BASA - Modul Tantangan
// Terintegrasi dengan sistem tantangan.js
// ============================================================

const SOAL_ASAM_BASA = [
  {
    pertanyaan: "Menurut teori Brønsted-Lowry, pasangan asam-basa konjugasi pada reaksi <b>NH₃ + H₂O ⇌ NH₄⁺ + OH⁻</b> adalah...",
    pilihan: ["NH₃ dan H₂O", "NH₃ dan NH₄⁺", "H₂O dan OH⁻", "NH₄⁺ dan OH⁻"],
    jawaban: 1,
    pembahasan: "NH₃ menerima proton (H⁺) menjadi NH₄⁺, sehingga NH₃ = basa dan NH₄⁺ = asam konjugasinya."
  },
  {
    pertanyaan: "Larutan <b>HCl 0,001 M</b> memiliki pH sebesar...",
    pilihan: ["1", "2", "3", "11"],
    jawaban: 2,
    pembahasan: "HCl adalah asam kuat, [H⁺] = 10⁻³ M. pH = -log(10⁻³) = 3."
  },
  {
    pertanyaan: "Kertas <b>lakmus merah</b> akan berubah warna menjadi... jika dicelupkan ke larutan basa.",
    pilihan: ["Tetap merah", "Menjadi biru", "Menjadi kuning", "Menjadi hijau"],
    jawaban: 1,
    pembahasan: "Lakmus merah berubah menjadi biru dalam larutan basa (pH > 7). Sebaliknya, lakmus biru berubah merah dalam asam."
  },
  {
    pertanyaan: "Urutan kekuatan asam dari yang <b>paling kuat ke paling lemah</b> adalah...",
    pilihan: [
      "HCl > CH₃COOH > HCN",
      "HCN > CH₃COOH > HCl",
      "CH₃COOH > HCl > HCN",
      "HCl > HCN > CH₃COOH"
    ],
    jawaban: 0,
    pembahasan: "HCl = asam kuat (α=1), CH₃COOH = asam lemah, HCN = asam sangat lemah. Jadi HCl > CH₃COOH > HCN."
  },
  {
    pertanyaan: "Sebanyak <b>25 mL HCl</b> dititrasi dengan <b>NaOH 0,1 M</b> dan membutuhkan <b>20 mL NaOH</b>. Konsentrasi HCl adalah...",
    pilihan: ["0,04 M", "0,08 M", "0,10 M", "0,12 M"],
    jawaban: 1,
    pembahasan: "Mol NaOH = 0,1 × 20 = 2 mmol. HCl : NaOH = 1:1, jadi mol HCl = 2 mmol. [HCl] = 2/25 = 0,08 M."
  }
];

// ===== STATE KUIS ASAM BASA =====
let kuisAB = {
  aktif: false,
  index: 0,
  skor: 0,
  timer: null,
  waktu: 20,
  dijawab: false
};

// ===== FUNGSI MULAI KUIS =====
function mulaiKuisAsamBasa() {
  kuisAB = { aktif: true, index: 0, skor: 0, timer: null, waktu: 20, dijawab: false };
  document.getElementById('skor-tantangan').textContent = '0';
  renderSoalAsamBasa();
}

// ===== RENDER SOAL =====
function renderSoalAsamBasa() {
  const soal = SOAL_ASAM_BASA[kuisAB.index];
  const total = SOAL_ASAM_BASA.length;

  // Update nomor soal & progress
  document.getElementById('nomor-soal').textContent = kuisAB.index + 1;
  document.getElementById('progress-bar').style.width = 
    ((kuisAB.index + 1) / total * 100) + '%';

  // Render konten
  const konten = document.getElementById('konten-tantangan');
  konten.innerHTML = `
    <p style="font-size: 16px; font-weight: 700; line-height: 1.6; margin-bottom: 20px; color: var(--text-dark);">
      ${soal.pertanyaan}
    </p>
    <div id="pilihan-ab" style="display: flex; flex-direction: column; gap: 12px;"></div>
    <div id="feedback-ab" style="margin-top: 18px;"></div>
  `;

  // Render pilihan
  const pilihanBox = document.getElementById('pilihan-ab');
  soal.pilihan.forEach((teks, i) => {
    const btn = document.createElement('button');
    btn.className = 'pilihan-ab-btn';
    btn.innerHTML = `<span style="display:inline-block; width:28px; height:28px; line-height:28px; text-align:center; background:var(--primary-blue); color:white; border-radius:50%; font-weight:800; margin-right:12px;">${String.fromCharCode(65+i)}</span> ${teks}`;
    btn.style.cssText = `
      padding: 14px 18px; border: 2px solid var(--purple-border); border-radius: 12px;
      background: white; cursor: pointer; text-align: left; font-family: 'Nunito';
      font-size: 14px; font-weight: 600; color: var(--text-dark); transition: 0.2s;
    `;
    btn.onmouseover = () => { if (!kuisAB.dijawab) btn.style.borderColor = 'var(--primary-blue)'; };
    btn.onmouseout = () => { if (!kuisAB.dijawab) btn.style.borderColor = 'var(--purple-border)'; };
    btn.onclick = () => jawabSoalAsamBasa(i);
    pilihanBox.appendChild(btn);
  });

  kuisAB.dijawab = false;
  mulaiTimerAsamBasa();
}

// ===== TIMER =====
function mulaiTimerAsamBasa() {
  clearInterval(kuisAB.timer);
  kuisAB.waktu = 20;
  document.getElementById('timer-tantangan').textContent = kuisAB.waktu;

  kuisAB.timer = setInterval(() => {
    kuisAB.waktu--;
    document.getElementById('timer-tantangan').textContent = kuisAB.waktu;
    if (kuisAB.waktu <= 0) {
      clearInterval(kuisAB.timer);
      jawabSoalAsamBasa(-1); // waktu habis
    }
  }, 1000);
}

// ===== JAWAB SOAL =====
function jawabSoalAsamBasa(indeksPilihan) {
  if (kuisAB.dijawab) return;
  kuisAB.dijawab = true;
  clearInterval(kuisAB.timer);

  const soal = SOAL_ASAM_BASA[kuisAB.index];
  const tombol = document.querySelectorAll('#pilihan-ab button');
  const feedback = document.getElementById('feedback-ab');

  tombol.forEach((btn, i) => {
    btn.disabled = true;
    btn.style.cursor = 'default';
    if (i === soal.jawaban) {
      btn.style.borderColor = '#22c55e';
      btn.style.background = '#dcfce7';
      btn.style.color = '#166534';
    } else if (i === indeksPilihan) {
      btn.style.borderColor = '#ef4444';
      btn.style.background = '#fee2e2';
      btn.style.color = '#991b1b';
    }
  });

  let pesan = '';
  if (indeksPilihan === soal.jawaban) {
    kuisAB.skor += 10;
    document.getElementById('skor-tantangan').textContent = kuisAB.skor;
    pesan = `<div style="background:#dcfce7; padding:14px; border-radius:12px; border-left:4px solid #22c55e; color:#166534;">
      ✅ <b>Benar!</b><br><span style="font-size:13px;">${soal.pembahasan}</span>
    </div>`;
  } else if (indeksPilihan === -1) {
    pesan = `<div style="background:#fff3e0; padding:14px; border-radius:12px; border-left:4px solid #ff9800; color:#e65100;">
      ⏰ <b>Waktu habis!</b> Jawaban benar: <b>${String.fromCharCode(65 + soal.jawaban)}</b><br><span style="font-size:13px;">${soal.pembahasan}</span>
    </div>`;
  } else {
    pesan = `<div style="background:#fee2e2; padding:14px; border-radius:12px; border-left:4px solid #ef4444; color:#991b1b;">
      ❌ <b>Salah.</b> Jawaban benar: <b>${String.fromCharCode(65 + soal.jawaban)}</b><br><span style="font-size:13px;">${soal.pembahasan}</span>
    </div>`;
  }

  // Tombol lanjut
  pesan += `<button onclick="lanjutSoalAsamBasa()" style="margin-top:16px; padding:12px 28px; border:none; border-radius:12px; background:var(--primary-blue); color:white; font-weight:800; cursor:pointer; font-family:'Nunito'; font-size:14px;">
    ${kuisAB.index === SOAL_ASAM_BASA.length - 1 ? 'Lihat Hasil 🏁' : 'Soal Berikutnya →'}
  </button>`;
  feedback.innerHTML = pesan;
}

// ===== LANJUT SOAL =====
function lanjutSoalAsamBasa() {
  kuisAB.index++;
  if (kuisAB.index < SOAL_ASAM_BASA.length) {
    renderSoalAsamBasa();
  } else {
    selesaiKuisAsamBasa();
  }
}

// ===== SELESAI =====
function selesaiKuisAsamBasa() {
  clearInterval(kuisAB.timer);
  const total = SOAL_ASAM_BASA.length;
  const maxSkor = total * 5;
  const persen = Math.round((kuisAB.skor / maxSkor) * 100);

  let badge = '🌱 Perlu Belajar Lagi';
  if (persen === 100) badge = '🏆 Master Asam Basa!';
  else if (persen >= 80) badge = '🥇 Ahli Asam Basa';
  else if (persen >= 60) badge = '🥈 Cukup Paham';

  document.getElementById('konten-tantangan').innerHTML = `
    <div style="text-align:center; padding: 20px 0;">
      <div style="font-size: 60px; margin-bottom: 10px;">🎉</div>
      <h2 style="color: var(--primary-blue); margin-bottom: 10px;">Kuis Selesai!</h2>
      <div style="font-size: 48px; font-weight: 900; color: var(--primary-blue); margin: 15px 0;">
        ${kuisAB.skor} / ${maxSkor}
      </div>
      <p style="color: var(--text-light); margin-bottom: 5px;">Nilai: <b>${persen}</b></p>
      <div style="display:inline-block; margin-top: 10px; padding: 8px 24px; border-radius: 30px; background: linear-gradient(135deg, var(--primary-blue), var(--success)); color: white; font-weight: 800;">
        ${badge}
      </div>
      <br><br>
      <button onclick="mulaiKuisAsamBasa()" style="padding:14px 30px; border:none; border-radius:12px; background:var(--primary-blue); color:white; font-weight:800; cursor:pointer; font-family:'Nunito'; font-size:14px;">
        🔄 Ulangi Kuis
      </button>
    </div>
  `;
}