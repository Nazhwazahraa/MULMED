/* ==========================================
   DAPUR KIMIA - LAB.JS (VERSI REALISTIS FINAL)
   - Mesin pH kesetimbangan muatan
   - Data kimia nyata bahan dapur
   - Netralisasi & gas CO2 stoikiometris
   - Deteksi susu menggumpal & sabun terurai
   - Peringatan pemutih + asam (gas klor)
   ========================================== */

// ==========================================
// 1. VARIABEL GLOBAL
// ==========================================

let klikCount = 0;
let timeOutKlik;
let ketikanBuffer = "";

let nilaiKonsentrasi = 1;        // faktor kadar: 1 = 100% kadar asli
let volumePerTuang = 50;         // mL
const KAPASITAS_GELAS = 500;     // mL
const MOLAR_GAS = 24.5;          // L/mol @ 25°C, 1 atm
const KW = 1e-14;

let bahanAktif = null;
let daftarBahanDiGelas = [];     // { bahan, volume, konsentrasi }

let hasilCampuran = {
    ph: 7, sifat: "Netral", status: "Kosong",
    reaksi: "Belum ada campuran.", vt: 0, nCO2: 0, bahaya: "",
    netralisasi: null, curdled: false, soapPrecip: false
};

const fmt = x => {
    if (!x) return "0";
    if (Math.abs(x) >= 0.01 && Math.abs(x) < 1000) {
        return String(+x.toPrecision(3)).replace(".", ",");
    }
    return x.toExponential(2).replace(".", ",").replace("e", " × 10^");
};

const fmtMol = mol => {
    if (mol === 0) return "0 mol";
    if (Math.abs(mol) < 0.05) {
        return `${fmt(mol * 1000)} mmol (${fmt(mol)} mol)`;
    }
    return `${fmt(mol)} mol`;
};

const sifatDariPh = p => (p < 6.95 ? "Asam" : p > 7.05 ? "Basa" : "Netral");


// ==========================================
// 2. NOTIFICATION TOAST
// ==========================================

function showToast(message, type = 'info') {
    let overlay = document.querySelector('.toast-overlay');
    if (!overlay) {
        overlay = document.createElement('div');
        overlay.className = 'toast-overlay';
        overlay.onclick = hideAllToasts;
        document.body.appendChild(overlay);
    }
    let container = document.querySelector('.toast-container');
    if (!container) {
        container = document.createElement('div');
        container.className = 'toast-container';
        document.body.appendChild(container);
    }
    const icons = { info: 'ℹ️', success: '🎉', error: '❌', warning: '⚠️' };
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    const icon = document.createElement('span');
    icon.className = 'toast-icon';
    icon.textContent = icons[type] || icons.info;
    const text = document.createElement('span');
    text.className = 'toast-message';
    text.textContent = message;
    toast.append(icon, text);
    container.appendChild(toast);
    setTimeout(() => {
        overlay.classList.add('show');
        toast.classList.add('show');
    }, 10);
    toast.dataset.timeout = setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => {
            toast.remove();
            if (container.children.length === 0) hideAllToasts();
        }, 400);
    }, 2500);
}

function hideAllToasts() {
    const overlay = document.querySelector('.toast-overlay');
    document.querySelectorAll('.toast').forEach(toast => {
        clearTimeout(Number(toast.dataset.timeout));
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 400);
    });
    if (overlay) {
        overlay.classList.remove('show');
        setTimeout(() => overlay.remove(), 400);
    }
}


// ==========================================
// 3. EASTER EGG
// ==========================================

function bukaKunciTantangan() {
    const tab = document.getElementById('tab-tantangan');
    if (!tab) return;
    if (tab.disabled) {
        tab.disabled = false;
        tab.innerHTML = 'B. Tantangan 🏆';
        showToast('Tantangan berhasil dibuka!', 'success');
    }
    klikCount = 0;
    ketikanBuffer = "";
}

function setupEasterEgg() {
    const logo = document.getElementById('logo-dapur');
    if (logo) {
        logo.addEventListener('click', () => {
            klikCount++;
            clearTimeout(timeOutKlik);
            if (klikCount >= 5) bukaKunciTantangan();
            else timeOutKlik = setTimeout(() => { klikCount = 0; }, 1000);
        });
    }
    document.addEventListener('keydown', e => {
        if (e.key.length === 1 && /[a-zA-Z0-9]/.test(e.key)) {
            ketikanBuffer = (ketikanBuffer + e.key.toLowerCase()).slice(-8);
            if (ketikanBuffer.includes('kimia123')) bukaKunciTantangan();
        }
    });
}


// ==========================================
// 4. DATABASE BAHAN (DATA KIMIA NYATA)
//    cations: ekuivalen muatan positif (mol/L)
//    systems: sistem asam-basa (C mol/L, Ka, q_max=0)
//    asamEq : kapasitas asam (mol H+/L pada kadar 100%)
//    basaEq : kapasitas basa (mol OH-/L setara pada kadar 100%)
// ==========================================

const databaseBahan = [
    {
        id: "lemon", nama: "Lemon", warna: "#F1E27A", img: "assets/img/lemon.png",
        cations: {}, anions: {},
        systems: [{ name: "sitrat", C: 0.25, Ka: [7.4e-4, 1.7e-5, 4.0e-7], q_max: 0 }],
        asamEq: 0.75, basaEq: 0,
        catatan: "Asam sitrat ~0,25 M (triprotik). pH ≈ 2,1."
    },
    {
        id: "cuka", nama: "Cuka", warna: "#EFE3C4", img: "assets/img/cuka.png",
        cations: {}, anions: {},
        systems: [{ name: "asetat", C: 0.83, Ka: [1.8e-5], q_max: 0 }],
        asamEq: 0.83, basaEq: 0,
        catatan: "Asam asetat 5% ≈ 0,83 M (monoprotik). pH ≈ 2,4."
    },
    {
        id: "kola", nama: "Kola", warna: "#5A2D14", img: "assets/img/kola.png",
        cations: { Na: 0.001 }, anions: {},
        systems: [{ name: "fosfat", C: 0.005, Ka: [7.1e-3, 6.3e-8, 4.5e-13], q_max: 0 }],
        asamEq: 0.010, basaEq: 0, hasCO2: true,
        catatan: "H₃PO₄ ~0,005 M + buffer Na⁺ & CO₂ terlarut (mendesis). pH ≈ 2,5–2,6."
    },
    {
        id: "kopi", nama: "Kopi", warna: "#4A2D1D", img: "assets/img/kopi.png",
        cations: {}, anions: {},
        systems: [{ name: "asam_kopi", C: 3.5e-5, Ka: [1e-5], q_max: 0 }],
        asamEq: 3.5e-5, basaEq: 0,
        catatan: "Asam organik encer (klorogenat). pH ≈ 4,8."
    },
    {
        id: "susu", nama: "Susu", warna: "#F6F3EA", img: "assets/img/susu.png",
        cations: { Na: 0.0248, K: 0.0248 }, anions: {},
        systems: [
            { name: "fosfat", C: 0.02, Ka: [7.1e-3, 6.3e-8, 4.5e-13], q_max: 0 },
            { name: "protein", C: 0.025, Ka: [2.5e-5], q_max: 0 }
        ],
        asamEq: 0, basaEq: 0.02,
        catatan: "Penyangga kasein & fosfat. pH ≈ 6,7. Menggumpal jika pH < 4,8."
    },
    {
        id: "air", nama: "Air", warna: "#CFE9F5", img: "assets/img/air.png",
        cations: {}, anions: {}, systems: [],
        asamEq: 0, basaEq: 0,
        catatan: "Netral. Hanya mengencerkan."
    },
    {
        id: "sabun", nama: "Sabun", warna: "#B9E3D4", img: "assets/img/sabun.png",
        cations: { Na: 0.05 }, anions: {},
        systems: [{ name: "asam_lemak", C: 0.05, Ka: [1.6e-5], q_max: 0 }],
        asamEq: 0, basaEq: 0.05,
        catatan: "RCOONa 0,05 M. Basa lemah (pH ≈ 8,8). Terurai jadi asam lemak jika kena asam."
    },
    {
        id: "baking_soda", nama: "Baking Soda", warna: "#DFEAEE", img: "assets/img/baking_soda.png",
        cations: { Na: 0.6 }, anions: {},
        systems: [{ name: "karbonat", C: 0.6, Ka: [4.5e-7, 4.7e-11], q_max: 0 }],
        asamEq: 0, basaEq: 0.6,
        catatan: "NaHCO₃ 0,6 M. Amfoter, cenderung basa (pH ≈ 8,3). Hasil CO₂ dengan asam."
    },
    {
        id: "deterjen", nama: "Deterjen", warna: "#8FD2EC", img: "assets/img/deterjen.png",
        cations: { Na: 0.0016 }, anions: {},
        systems: [{ name: "karbonat", C: 0.0008, Ka: [4.5e-7, 4.7e-11], q_max: 0 }],
        asamEq: 0, basaEq: 0.0016,
        catatan: "Na₂CO₃ 0,8 mM. Basa (pH ≈ 10,6)."
    },
    {
        id: "pemutih", nama: "Pemutih", warna: "#E9F2B8", img: "assets/img/pemutih.png",
        cations: { Na: 0.73 }, anions: {},
        systems: [{ name: "hipoklorit", C: 0.7, Ka: [3e-8], q_max: 0 }],
        asamEq: 0, basaEq: 0.73,
        catatan: "NaOCl 0,7 M + NaOH ~0,03 M. Basa kuat (pH ≈ 12,5). Berbahaya dengan asam."
    }
];


// ==========================================
// 5. MESIN KIMIA
// ==========================================

function hitungPH(daftar) {
    const vt = daftar.reduce((s, i) => s + i.volume, 0);
    if (!vt) return 7;

    let cat = 0, an = 0;
    const systems = {};

    daftar.forEach(i => {
        const b = i.bahan;
        const w = (i.volume / vt) * i.konsentrasi;

        if (b.cations) {
            for (const v of Object.values(b.cations)) cat += v * w;
        }
        if (b.anions) {
            for (const v of Object.values(b.anions)) an += v * w;
        }
        if (b.systems) {
            b.systems.forEach(sys => {
                if (!systems[sys.name]) {
                    systems[sys.name] = { C: 0, Ka: sys.Ka, q_max: sys.q_max };
                }
                systems[sys.name].C += sys.C * w;
            });
        }
    });

    const f = pH => {
        const H = Math.pow(10, -pH);
        const OH = KW / H;
        let g = cat + H - an - OH;

        for (const sys of Object.values(systems)) {
            if (sys.C === 0) continue;
            let t = 1;
            const ts = [1];
            for (let i = 0; i < sys.Ka.length; i++) {
                t *= sys.Ka[i] / H;
                ts.push(t);
            }
            const sum_t = ts.reduce((a, b) => a + b, 0);
            let avg_n = 0;
            for (let i = 0; i <= sys.Ka.length; i++) {
                avg_n += i * ts[i] / sum_t;
            }
            g += sys.C * (sys.q_max - avg_n);
        }
        return g;
    };

    let lo = 0, hi = 14;
    for (let n = 0; n < 60; n++) {
        const m = (lo + hi) / 2;
        if (f(m) > 0) lo = m; else hi = m;
    }
    return (lo + hi) / 2;
}

// Gas CO2 stoikiometris: HCO3-/CO3^2- + H+ -> CO2 + H2O
function hitungCO2(daftar) {
    let nKarbonat = 0;
    let nAsam = 0;

    daftar.forEach(i => {
        const b = i.bahan;
        const molFactor = i.konsentrasi * i.volume / 1000;

        if (b.id === 'baking_soda' || b.id === 'deterjen') {
            const sys = b.systems.find(s => s.name === 'karbonat');
            if (sys) nKarbonat += sys.C * molFactor;
        }
        nAsam += (b.asamEq || 0) * molFactor;
    });

    const mol = Math.min(nKarbonat, nAsam);
    return { mol, mL: mol * MOLAR_GAS * 1000 };
}

function hitungCampuran() {
    const d = daftarBahanDiGelas;
    if (!d.length) {
        return {
            ph: 7, sifat: "Netral", status: "Kosong",
            reaksi: "Belum ada campuran.", vt: 0, nCO2: 0, bahaya: "",
            netralisasi: null, curdled: false, soapPrecip: false
        };
    }

    const vt = d.reduce((s, i) => s + i.volume, 0);
    const pH = hitungPH(d);
    const co2 = hitungCO2(d);
    const ada = id => d.some(i => i.bahan.id === id);

    // Hitung ekuivalen asam & basa nyata (mol)
    let nAsam = 0, nBasa = 0;
    d.forEach(i => {
        const molFactor = i.konsentrasi * i.volume / 1000;
        nAsam += (i.bahan.asamEq || 0) * molFactor;
        nBasa += (i.bahan.basaEq || 0) * molFactor;
    });

    // Deteksi fenomena nyata
    const curdled = ada('susu') && pH < 4.8 && nAsam > nBasa;
    const soapPrecip = ada('sabun') && pH < 6.5 && nAsam > 0;

    // Bahaya pemutih + asam
    const bahaya = ada('pemutih') && (pH < 6.5 || nAsam > 0)
        ? "BAHAYA: pemutih + asam melepas gas klor (Cl₂) beracun. Jangan dicoba di dunia nyata!"
        : "";

    // Narasi reaksi
    const parts = [];

    if (co2.mol > 0) {
        parts.push(`Reaksi karbonat + asam → gas CO₂: ${fmtMol(co2.mol)} ≈ ${Math.round(co2.mL)} mL.`);
    }
    if (ada('kola')) {
        parts.push("Kola melepaskan gas CO₂ terlarut (mendesis).");
    }
    if (curdled) {
        parts.push("Susu MENGGUMPAL: kasein terkoagulasi karena pH turun di bawah ≈ 4,6.");
    }
    if (soapPrecip) {
        parts.push("Sabun terurai: asam lemak bebas mengendap/keruh karena reaksi dengan asam.");
    }

    // Netralisasi
    let netralisasi = null;
    if (nAsam > 0 && nBasa > 0) {
        const selisih = Math.abs(nAsam - nBasa);
        const rasio = selisih / Math.max(nAsam, nBasa);
        const arah = nAsam > nBasa ? 'asam' : 'basa';

        if (rasio < 0.03) {
            netralisasi = {
                nAsam, nBasa, selisih, arah,
                teks: `n asam = ${fmtMol(nAsam)}, n basa = ${fmtMol(nBasa)}. ` +
                      `Mendekati titik ekuivalen (pH akhir tergantung kekuatan asam/basa).`
            };
        } else {
            netralisasi = {
                nAsam, nBasa, selisih, arah,
                teks: `n asam = ${fmtMol(nAsam)}, n basa = ${fmtMol(nBasa)}. ` +
                      `${arah.charAt(0).toUpperCase() + arah.slice(1)} bersisa ${fmtMol(selisih)}.`
            };
        }
    }

    const sifat = sifatDariPh(pH);
    if (pH < 6.95) {
        parts.push(`Larutan bersifat ASAM (pH ${pH.toFixed(2)}). [H⁺] = ${fmt(Math.pow(10, -pH))} M.`);
    } else if (pH > 7.05) {
        parts.push(`Larutan bersifat BASA (pH ${pH.toFixed(2)}). [OH⁻] = ${fmt(KW / Math.pow(10, -pH))} M.`);
    } else {
        parts.push(`Larutan mendekati NETRAL (pH ${pH.toFixed(2)}).`);
    }

    return {
        ph: pH, vt, nCO2: co2.mol, bahaya,
        sifat, status: sifat.toLowerCase(),
        reaksi: parts.join(" "),
        netralisasi, curdled, soapPrecip
    };
}

function getSpeciesDetail(daftar, pH) {
    const vt = daftar.reduce((s, i) => s + i.volume, 0);
    if (!vt) return [];

    const systems = {};
    let cat = 0, an = 0;

    daftar.forEach(i => {
        const b = i.bahan;
        const w = (i.volume / vt) * i.konsentrasi;
        if (b.cations) for (const v of Object.values(b.cations)) cat += v * w;
        if (b.anions) for (const v of Object.values(b.anions)) an += v * w;
        if (b.systems) {
            b.systems.forEach(sys => {
                if (!systems[sys.name]) systems[sys.name] = { C: 0, Ka: sys.Ka, q_max: sys.q_max };
                systems[sys.name].C += sys.C * w;
            });
        }
    });

    const H = Math.pow(10, -pH);
    const detail = [];

    for (const [name, sys] of Object.entries(systems)) {
        let t = 1;
        const ts = [1];
        for (let i = 0; i < sys.Ka.length; i++) {
            t *= sys.Ka[i] / H;
            ts.push(t);
        }
        const sum_t = ts.reduce((a, b) => a + b, 0);
        const species = [];
        for (let i = 0; i <= sys.Ka.length; i++) {
            species.push({
                state: i,
                fraction: ts[i] / sum_t,
                conc: sys.C * ts[i] / sum_t
            });
        }
        detail.push({ name, C: sys.C, q_max: sys.q_max, species });
    }

    return detail;
}

function warnaCampuran() {
    const d = daftarBahanDiGelas;
    const vt = d.reduce((s, i) => s + i.volume, 0);
    if (!vt) return 'transparent';

    const rgb = [0, 0, 0];
    d.forEach(i => {
        const hex = i.bahan.warna;
        [1, 3, 5].forEach((p, k) => {
            rgb[k] += parseInt(hex.slice(p, p + 2), 16) * i.volume / vt;
        });
    });
    return `rgb(${rgb.map(Math.round).join(',')})`;
}

function warnaIndikator(jenis, p) {
    if (jenis === 'kertas_ph') {
        return p < 3 ? 'merah' : p < 5 ? 'oranye' : p < 6 ? 'kuning'
             : p < 8 ? 'hijau' : p < 10 ? 'biru' : 'ungu';
    }
    if (jenis === 'kunyit') {
        return p < 8.6 ? 'kuning' : 'jingga kecokelatan';
    }
    if (jenis === 'kol_ungu') {
        return p < 3 ? 'merah' : p < 5 ? 'merah muda' : p < 6.5 ? 'ungu kemerahan'
             : p < 7.5 ? 'ungu' : p < 9 ? 'biru' : p < 11 ? 'hijau' : 'kuning';
    }
    return '';
}


// ==========================================
// 6. KONSENTRASI DAN VOLUME
// ==========================================

function tampilkanInfoKonsentrasi() {
    const nilai = document.getElementById('val-konsentrasi');
    if (!nilai) return;

    nilai.innerText = Math.round(nilaiKonsentrasi * 100) + '%';

    const sliderKons = document.getElementById('slider-konsentrasi');
    if (sliderKons) sliderKons.value = nilaiKonsentrasi;

    let info = document.getElementById('info-konsentrasi');
    if (!info) {
        info = document.createElement('div');
        info.id = 'info-konsentrasi';
        info.style.cssText = `
            margin: 8px auto 10px auto;
            padding: 10px 12px;
            border-radius: 12px;
            background: #EAF4FF;
            color: #315B7D;
            font-size: 12px;
            line-height: 1.5;
            max-width: 92%;
            text-align: center;
        `;

        const wrap = document.getElementById('info-konsentrasi-wrap');
        if (wrap) wrap.appendChild(info);
        else nilai.insertAdjacentElement('afterend', info);
    }

    info.innerHTML = `
        <b>Kadar bahan: </b> Konsentrasi menunjukkan banyaknya zat terlarut dalam sejumlah volume larutan. Semakin tinggi konsentrasi, semakin pekat larutan.<br>
        <br> <b>Rumus:</b> n = M × V (V dalam liter). Setelah campur, M<sub>baru</sub> = Σn / ΣV.
    `;
}

function updateKonsentrasi(val) {
    const nilaiBaru = parseFloat(val);
    if (!Number.isFinite(nilaiBaru)) return;
    nilaiKonsentrasi = Math.min(1, Math.max(0.05, nilaiBaru));
    tampilkanInfoKonsentrasi();
    if (daftarBahanDiGelas.length > 0) {
        showToast('Kadar baru berlaku untuk tuangan berikutnya.', 'info');
    }
}

function updateVolume(val) {
    const v = parseInt(val, 10);
    if (!Number.isFinite(v) || v <= 0) return;
    volumePerTuang = v;
}

function buatKontrolVolume() {
    const wrap = document.getElementById('info-konsentrasi-wrap');
    if (!wrap || document.getElementById('pilih-volume')) return;

    const box = document.createElement('div');
    box.style.cssText = 'margin-top:10px;font-size:13px;font-weight:700;color:#315B7D;text-align:center;';
    box.innerHTML = `
        Volume tiap tuangan:
        <select id="pilih-volume" style="margin-left:6px;padding:4px 8px;border-radius:8px;">
            ${[10, 20, 50, 100].map(v =>
                `<option value="${v}" ${v === volumePerTuang ? 'selected' : ''}>${v} mL</option>`).join('')}
        </select>
    `;
    wrap.insertBefore(box, wrap.firstChild);
    document.getElementById('pilih-volume').onchange = e => updateVolume(e.target.value);
}


// ==========================================
// 7. RENDER KARTU BAHAN
// ==========================================

function renderBahan() {
    const grid = document.getElementById('grid-bahan');
    if (!grid) return;
    grid.innerHTML = "";

    databaseBahan.forEach(bahan => {
        const btn = document.createElement('button');
        btn.className = 'btn-bahan';
        btn.type = 'button';
        btn.onclick = () => tuangBahan(bahan);

        btn.innerHTML = `
            <img src="${bahan.img}" alt="${bahan.nama}"
                 style="width:45px;height:45px;object-fit:contain;margin-bottom:8px;">
            <span class="nama" style="font-size:13px;font-weight:800;color:var(--text-dark);margin-bottom:4px;">
                ${bahan.nama}
            </span>
        `;
        grid.appendChild(btn);
    });
}


// ==========================================
// 8. TUANG BAHAN
// ==========================================

function totalVolumeGelas() {
    return daftarBahanDiGelas.reduce((s, i) => s + i.volume, 0);
}

function tuangBahan(bahan) {
    if (totalVolumeGelas() + volumePerTuang > KAPASITAS_GELAS) {
        return showToast(`Gelas penuh! Maksimal ${KAPASITAS_GELAS} mL.`, 'warning');
    }

    bahanAktif = bahan;
    daftarBahanDiGelas.push({
        bahan: bahan,
        volume: volumePerTuang,
        konsentrasi: nilaiKonsentrasi
    });

    hitungDanUpdateGelas();
    updateInfoCampuran();
    renderHistori();
    showToast(`${volumePerTuang} mL ${bahan.nama} (${Math.round(nilaiKonsentrasi * 100)}%) ditambahkan.`, 'success');
}

function updateInfoCampuran() {
    const info = document.getElementById('teks-info');
    if (!info || daftarBahanDiGelas.length === 0) return;

    // Gabungkan berdasarkan nama + kadar agar tidak menyesatkan
    const gabung = {};
    daftarBahanDiGelas.forEach(i => {
        const kadar = Math.round(i.konsentrasi * 100);
        const kunci = `${i.bahan.nama} (${kadar}%)`;
        gabung[kunci] = (gabung[kunci] || 0) + i.volume;
    });

    const teksCampuran = Object.entries(gabung)
        .map(([n, v]) => `${n} ${v} mL`)
        .join(' + ');

    const adaGas = hasilCampuran.nCO2 > 0;

    info.innerHTML = `
        <div style="font-size:14px;margin-bottom:5px;">Campuran: <b>${teksCampuran}</b></div>
        <div style="font-size:12px;color:var(--text-light);">
            Total volume: ${totalVolumeGelas()} / ${KAPASITAS_GELAS} mL
        </div>
        ${adaGas ? '<div style="font-size:12px;margin-top:4px;">🫧 Terlihat gelembung gas CO₂.</div>' : ''}
        ${hasilCampuran.curdled ? '<div style="font-size:12px;margin-top:4px;color:#8B4513;font-weight:700;">🥛 Susu menggumpal (kasein terkoagulasi).</div>' : ''}
        ${hasilCampuran.soapPrecip ? '<div style="font-size:12px;margin-top:4px;color:#6B6B6B;font-weight:700;">🧼 Sabun terurai, muncul endapan asam lemak.</div>' : ''}
        ${hasilCampuran.bahaya
            ? `<div style="font-size:12px;color:#D32F2F;font-weight:800;margin-top:6px;">⚠️ ${hasilCampuran.bahaya}</div>`
            : ''}
    `;
}


// ==========================================
// 8b. HISTORI PENCAMPURAN
// ==========================================

function renderHistori() {
    const list = document.getElementById('histori-list');
    const counter = document.getElementById('histori-counter');
    if (!list) return;

    if (daftarBahanDiGelas.length === 0) {
        list.innerHTML = `
            <div class="histori-empty">
                Belum ada bahan yang dituang.<br>
                Pilih bahan di panel kiri.
            </div>
        `;
        if (counter) counter.textContent = '0';
        return;
    }

    let html = '';
    daftarBahanDiGelas.forEach((item, idx) => {
        const kadar = Math.round(item.konsentrasi * 100);
        const sysUtama = item.bahan.systems && item.bahan.systems[0];
        const Maktif = sysUtama ? sysUtama.C * item.konsentrasi : 0;
        const namaZat = sysUtama ? sysUtama.name.replace('_', ' ') : 'zat aktif';

        html += `
            <div class="histori-item">
                <div class="histori-num">${idx + 1}</div>
                <div class="histori-swatch" style="background:${item.bahan.warna};"></div>
                <div class="histori-content">
                    <div class="histori-nama">${item.bahan.nama} (${item.volume} mL)</div>
                    <div class="histori-detail">
                        Kadar bahan:
                        <span class="histori-kadar">${kadar}%</span>
                        ${Maktif > 0 ? `<br><small style="color:#315B7D;">≈ ${fmt(Maktif)} M ${namaZat}</small>` : ''}
                    </div>
                </div>
            </div>
        `;
    });

    list.innerHTML = html;
    if (counter) counter.textContent = daftarBahanDiGelas.length;
    list.scrollTop = list.scrollHeight;
}


// ==========================================
// 9. UPDATE GELAS + SLIDER pH
// ==========================================

function updateWarnaSlider(slider, ph) {
    let warna;
    if (ph < 4) warna = '#E53935';
    else if (ph < 6) warna = '#FB8C00';
    else if (ph < 6.95) warna = '#FDD835';
    else if (ph <= 7.05) warna = '#43A047';
    else if (ph < 9) warna = '#1E88E5';
    else warna = '#3949AB';

    slider.style.accentColor = warna;
    slider.style.setProperty('--slider-color', warna);
}

function updateSliderPH(ph) {
    const slider = document.getElementById('slider-ph');
    if (slider) {
        slider.value = ph;
        updateWarnaSlider(slider, ph);
    }
    const labelPh = document.getElementById('label-ph-slider');
    if (labelPh) {
        labelPh.textContent = ph.toFixed(1);
    }
}

function hitungDanUpdateGelas() {
    if (daftarBahanDiGelas.length === 0) return;

    hasilCampuran = hitungCampuran();

    const isi = document.getElementById('isi-cairan');
    if (isi) {
        isi.style.height = Math.min(85, (hasilCampuran.vt / KAPASITAS_GELAS) * 85) + '%';
        isi.style.backgroundColor = warnaCampuran();
    }

    updateSliderPH(hasilCampuran.ph);
}


// ==========================================
// 10. ALAT PENGUJIAN
// ==========================================

function ujiAlat(jenis) {
    if (daftarBahanDiGelas.length === 0) {
        return showToast('Masukkan bahan ke gelas dulu!', 'warning');
    }

    if (jenis === 'zoom_molekul') {
        bukaZoomMolekul();
        return;
    }
    if (jenis === 'detail_kimia') {
        bukaDetailKimia();
        return;
    }

    const hasilBox = document.getElementById('kotak-hasil');
    if (!hasilBox) return;

    const p = hasilCampuran.ph;
    const H = Math.pow(10, -p);
    const OH = KW / H;
    let html = "";

    if (jenis === 'lakmus_merah') {
        if (p > 8.3) html = `🔴 Lakmus merah berubah menjadi <b>BIRU</b>. Larutan basa.`;
        else if (p > 4.5) html = `🔴 Lakmus merah menjadi <b>UNGU</b>. Zona transisi (pH ${p.toFixed(1)}).`;
        else html = `🔴 Lakmus merah tetap <b>MERAH</b>. Larutan asam.`;

    } else if (jenis === 'lakmus_biru') {
        if (p < 4.5) html = `🔵 Lakmus biru berubah menjadi <b>MERAH</b>. Larutan asam.`;
        else if (p < 8.3) html = `🔵 Lakmus biru menjadi <b>UNGU</b>. Zona transisi (pH ${p.toFixed(1)}).`;
        else html = `🔵 Lakmus biru tetap <b>BIRU</b>. Larutan basa.`;

    } else if (jenis === 'ph_meter') {
        let warnaPh = '#299EAE';
        if (p < 6.95) warnaPh = '#E66B7A';
        if (p > 7.05) warnaPh = '#397FA8';

        const infoNetral = hasilCampuran.netralisasi
            ? `<div style="margin-top:8px;padding:8px 10px;background:rgba(67,160,71,0.08);
                    border-left:3px solid #43A047;border-radius:6px;text-align:left;font-size:12px;">
                   ⚖️ <b>Netralisasi:</b> ${hasilCampuran.netralisasi.teks}
               </div>`
            : '';

        html = `
            📟 Nilai pH: <b style="font-size:24px;color:${warnaPh};">${p.toFixed(2)}</b><br>
            Larutan bersifat <b>${hasilCampuran.sifat}</b>.<br>
            <small>[H⁺] = ${fmt(H)} M · [OH⁻] = ${fmt(OH)} M</small><br>
            <small style="display:block;margin-top:6px;">${hasilCampuran.reaksi}</small>
            ${infoNetral}
            ${hasilCampuran.bahaya
                ? `<b style="color:#D32F2F;display:block;margin-top:6px;">⚠️ ${hasilCampuran.bahaya}</b>`
                : ''}
        `;
        updateSliderPH(p);

    } else if (jenis === 'kertas_ph') {
        html = `📜 Kertas pH universal berwarna <b>${warnaIndikator('kertas_ph', p).toUpperCase()}</b>, pH ≈ <b>${p.toFixed(1)}</b>.`;

    } else if (jenis === 'kunyit') {
        html = `🟡 Kunyit berwarna <b>${warnaIndikator('kunyit', p).toUpperCase()}</b>. ` +
               (p >= 8.6 ? 'Menandakan larutan basa.' : 'Tidak menandakan basa kuat.');

    } else if (jenis === 'kol_ungu') {
        html = `🟣 Ekstrak kol ungu berwarna <b>${warnaIndikator('kol_ungu', p).toUpperCase()}</b>.`;

    } else {
        return;
    }

    hasilBox.innerHTML = html;
    showToast('Alat pengujian berhasil digunakan!', 'success');
}


// ==========================================
// 11. ZOOM MOLEKUL
// ==========================================

function bukaZoomMolekul() {
    const existing = document.getElementById('modal-zoom');
    if (existing) existing.remove();

    const ph = hasilCampuran.ph;
    const TOTAL = 30;
    const nH = Math.round(TOTAL / (1 + Math.pow(10, ph - 7)));
    const nOH = TOTAL - nH;

    const buatGelembung = (teks, ukuran, warna) => {
        const left = Math.random() * 80 + 10;
        const top = Math.random() * 70 + 15;
        const durasi = (Math.random() * 2 + 2).toFixed(1) + 's';
        const delay = (Math.random()).toFixed(1) + 's';
        const animasi = Math.random() > 0.5 ? 'gerakBebas1' : 'gerakBebas2';
        return `
            <div class="ion" style="left:${left}%;top:${top}%;width:${ukuran}px;height:${ukuran}px;
                background:${warna};font-size:${ukuran / 2.5}px;
                animation:${animasi} ${durasi} infinite alternate ease-in-out ${delay};">
                ${teks}
            </div>`;
    };

    let partikelHTML = "";
    for (let i = 0; i < nH; i++) partikelHTML += buatGelembung('H⁺', 22, '#FF5252');
    for (let i = 0; i < nOH; i++) partikelHTML += buatGelembung('OH⁻', 26, '#448AFF');
    for (let i = 0; i < 5; i++) partikelHTML += buatGelembung('H₂O', 30, '#BDBDBD');

    const teksPenjelasan = nH > TOTAL * 0.6
        ? 'Larutan bersifat ASAM. Ion H⁺ lebih banyak dari OH⁻.'
        : nH < TOTAL * 0.4
            ? 'Larutan bersifat BASA. Ion OH⁻ lebih banyak dari H⁺.'
            : 'Larutan mendekati NETRAL. H⁺ dan OH⁻ seimbang.';

    const modal = document.createElement('div');
    modal.id = 'modal-zoom';
    modal.style.cssText = `
        position:fixed;top:0;left:0;width:100vw;height:100vh;
        background:rgba(24,59,86,0.55);backdrop-filter:blur(5px);
        display:flex;justify-content:center;align-items:center;z-index:10000;
    `;
    modal.innerHTML = `
        <div style="background:var(--bg-card);padding:30px;border-radius:24px;width:90%;max-width:500px;
            text-align:center;box-shadow:0 10px 30px rgba(0,0,0,0.3);animation:popIn 0.3s ease-out;">
            <h2 style="color:var(--primary-blue);margin-top:0;">🔬 Zoom Molekul</h2>
            <div style="display:flex;justify-content:center;gap:15px;margin-bottom:20px;
                font-size:12px;font-weight:bold;color:var(--text-dark);">
                <span>🔴 H⁺</span><span>🔵 OH⁻</span><span>⚪ H₂O</span>
            </div>
            <div style="position:relative;width:100%;height:250px;background:#EAF4FF;border-radius:16px;
                border:2px dashed var(--purple-border);overflow:hidden;margin-bottom:20px;">
                ${partikelHTML}
            </div>
            <p style="color:var(--text-dark);font-size:14px;line-height:1.5;">
                ${teksPenjelasan}<br><br>
                <b>pH campuran: ${ph.toFixed(2)}</b>
            </p>
            <small style="color:var(--text-light);">
                Visualisasi ilustratif: perbandingan H⁺ dan OH⁻ mengikuti pH.
            </small>
            <br><br>
            <button id="tutup-zoom" class="btn-primary" style="padding:10px 40px;">Tutup</button>
        </div>
    `;
    document.body.appendChild(modal);
    document.getElementById('tutup-zoom').onclick = () => modal.remove();

    if (!document.getElementById('css-zoom-anim')) {
        const style = document.createElement('style');
        style.id = 'css-zoom-anim';
        style.innerHTML = `
            @keyframes popIn { from { transform:scale(0.8); opacity:0; } to { transform:scale(1); opacity:1; } }
            .ion { position:absolute; border-radius:50%; display:flex; align-items:center;
                   justify-content:center; color:white; font-weight:900;
                   font-family:'Nunito',sans-serif; box-shadow:0 3px 6px rgba(0,0,0,0.15); }
            @keyframes gerakBebas1 {
                0% { transform:translate(0,0) scale(1); } 33% { transform:translate(15px,-20px) scale(1.1); }
                66% { transform:translate(-10px,10px) scale(0.9); } 100% { transform:translate(-15px,-15px) scale(1); } }
            @keyframes gerakBebas2 {
                0% { transform:translate(0,0) scale(1); } 33% { transform:translate(-20px,10px) scale(0.9); }
                66% { transform:translate(15px,15px) scale(1.1); } 100% { transform:translate(10px,-20px) scale(1); } }
        `;
        document.head.appendChild(style);
    }
}


// ==========================================
// 12. DETAIL KIMIA
// ==========================================

function bukaDetailKimia() {
    const existing = document.getElementById('modal-detail');
    if (existing) existing.remove();

    const pH = hasilCampuran.ph;
    const detail = getSpeciesDetail(daftarBahanDiGelas, pH);
    const vt = hasilCampuran.vt;

    let html = `
        <div style="text-align:left;font-size:13px;line-height:1.6;">
            <p><b>pH campuran:</b> ${pH.toFixed(2)}<br>
            <b>[H⁺]:</b> ${fmt(Math.pow(10, -pH))} M<br>
            <b>[OH⁻]:</b> ${fmt(KW / Math.pow(10, -pH))} M<br>
            <b>Volume total:</b> ${vt} mL</p>
    `;

    if (detail.length === 0) {
        html += `<p><i>Tidak ada sistem asam-basa (hanya air/spectator).</i></p>`;
    } else {
        html += `<table style="width:100%;border-collapse:collapse;font-size:12px;">
            <tr style="background:#EAF4FF;">
                <th style="padding:6px;border:1px solid #ccc;">Sistem</th>
                <th style="padding:6px;border:1px solid #ccc;">Spesi (proton lepas)</th>
                <th style="padding:6px;border:1px solid #ccc;">Fraksi</th>
                <th style="padding:6px;border:1px solid #ccc;">Konsentrasi</th>
            </tr>`;
        detail.forEach(sys => {
            sys.species.forEach((sp, idx) => {
                html += `<tr>
                    ${idx === 0 ? `<td rowspan="${sys.species.length}" style="padding:6px;border:1px solid #ccc;font-weight:bold;">${sys.name}<br><small>C=${fmt(sys.C)} M</small></td>` : ''}
                    <td style="padding:6px;border:1px solid #ccc;">n=${sp.state} (${(sp.fraction * 100).toFixed(1)}%)</td>
                    <td style="padding:6px;border:1px solid #ccc;">${sp.fraction.toFixed(4)}</td>
                    <td style="padding:6px;border:1px solid #ccc;">${fmt(sp.conc)} M</td>
                </tr>`;
            });
        });
        html += `</table>`;
    }

    html += `<p style="margin-top:12px;color:#666;font-size:11px;">
        <b>Catatan:</b> Model kesetimbangan muatan pada 25°C, koefisien aktivitas diabaikan.
        Untuk larutan sangat pekat (mis. pemutih), pH bisa meleset 0,2–0,5.
    </p></div>`;

    const modal = document.createElement('div');
    modal.id = 'modal-detail';
    modal.style.cssText = `
        position:fixed;top:0;left:0;width:100vw;height:100vh;
        background:rgba(24,59,86,0.55);backdrop-filter:blur(5px);
        display:flex;justify-content:center;align-items:center;z-index:10000;
    `;
    modal.innerHTML = `
        <div style="background:var(--bg-card);padding:24px;border-radius:20px;width:92%;max-width:600px;
            max-height:80vh;overflow-y:auto;box-shadow:0 10px 30px rgba(0,0,0,0.3);">
            <h2 style="color:var(--primary-blue);margin-top:0;text-align:center;">🧪 Detail Kimia</h2>
            ${html}
            <div style="text-align:center;margin-top:16px;">
                <button id="tutup-detail" class="btn-primary" style="padding:10px 40px;">Tutup</button>
            </div>
        </div>
    `;
    document.body.appendChild(modal);
    document.getElementById('tutup-detail').onclick = () => modal.remove();
}


// ==========================================
// 13. BERSIHKAN GELAS
// ==========================================

function resetGelasKosong() {
    bahanAktif = null;
    daftarBahanDiGelas = [];
    hasilCampuran = {
        ph: 7, sifat: 'Netral', status: 'Kosong',
        reaksi: 'Belum ada campuran.', vt: 0, nCO2: 0, bahaya: '',
        netralisasi: null, curdled: false, soapPrecip: false
    };

    const info = document.getElementById('teks-info');
    if (info) {
        info.innerHTML = `
            Gelas kosong.<br>
            <span style="font-size:12px;color:var(--text-light);">Silakan pilih bahan di sebelah kiri.</span>
        `;
    }
    const isi = document.getElementById('isi-cairan');
    if (isi) {
        isi.style.height = '0%';
        setTimeout(() => { isi.style.backgroundColor = 'transparent'; }, 800);
    }

    updateSliderPH(7);

    const hasilBox = document.getElementById('kotak-hasil');
    if (hasilBox) {
        hasilBox.innerHTML = `
            <p style="color:var(--text-light);font-style:italic;margin:0;">
                Belum ada pengujian...<br>Silakan masukkan bahan dan gunakan alat uji.
            </p>
        `;
    }
    const modal = document.getElementById('modal-zoom');
    if (modal) modal.remove();
    const modalDetail = document.getElementById('modal-detail');
    if (modalDetail) modalDetail.remove();

    renderHistori();
}

function bersihkanGelas() {
    resetGelasKosong();
    showToast('Gelas dibersihkan!', 'success');
}


// ==========================================
// 13b. UNDO TUANGAN TERAKHIR
// ==========================================

function undoTuangan() {
    if (daftarBahanDiGelas.length === 0) {
        return showToast('Tidak ada tuangan untuk dibatalkan.', 'warning');
    }

    const terakhir = daftarBahanDiGelas.pop();
    showToast(`${terakhir.volume} mL ${terakhir.bahan.nama} dibatalkan.`, 'info');

    if (daftarBahanDiGelas.length === 0) {
        resetGelasKosong();
    } else {
        hitungDanUpdateGelas();
        updateInfoCampuran();
        renderHistori();
    }
}


// ==========================================
// 14. SWITCH MODE
// ==========================================

function switchMode(mode) {
    const tabEksplorasi = document.getElementById('tab-eksplorasi');
    const tabTantangan = document.getElementById('tab-tantangan');
    const modeEksplorasi = document.getElementById('mode-eksplorasi');
    const modeTantangan = document.getElementById('mode-tantangan');

    if (!tabEksplorasi || !tabTantangan || !modeEksplorasi || !modeTantangan) return;

    if (mode === 'tantangan' && tabTantangan.disabled) {
        return showToast(
            'Tantangan masih terkunci! Coba klik Dapur Kimia 5x atau ketik kimia123.',
            'warning'
        );
    }

    modeEksplorasi.style.display = 'none';
    modeTantangan.style.display = 'none';

    if (mode === 'eksplorasi') {
        modeEksplorasi.style.display = 'grid';
        tabEksplorasi.classList.add('active');
        tabTantangan.classList.remove('active');
    } else if (mode === 'tantangan') {
        modeTantangan.style.display = 'block';
        tabTantangan.classList.add('active');
        tabEksplorasi.classList.remove('active');
        if (typeof mulaiTantangan === 'function') mulaiTantangan();
    }
}


// ==========================================
// 15. INISIALISASI
// ==========================================

document.addEventListener('DOMContentLoaded', () => {
    renderBahan();
    buatKontrolVolume();
    tampilkanInfoKonsentrasi();
    setupEasterEgg();
    updateSliderPH(7);
    renderHistori();
});