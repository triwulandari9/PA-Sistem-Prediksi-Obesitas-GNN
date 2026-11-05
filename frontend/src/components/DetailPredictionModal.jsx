import React from 'react';
import { 
  X, Calendar, Activity, CheckCircle2, AlertCircle, 
  ShieldCheck, AlertTriangle, AlertOctagon, Database 
} from 'lucide-react';
import { RiskBadge } from './RiskBadge';

export const DetailPredictionModal = ({ isOpen, prediction, onClose }) => {
  if (!isOpen || !prediction) return null;

  const rawRisk = (prediction.hasil_prediksi || prediction.risk_level || prediction.prediction || '').toUpperCase();
  const riskLevel = rawRisk.includes('TINGGI') || rawRisk.includes('HIGH') 
    ? 'Tinggi' 
    : (rawRisk.includes('RENDAH') || rawRisk.includes('LOW') ? 'Rendah' : 'Sedang');

  const getModalTheme = () => {
    if (riskLevel === 'Rendah') {
      return {
        headerBg: 'bg-[#5dbb7d]',
        icon: <ShieldCheck className="w-8 h-8 text-emerald-600" />,
        title: 'Risiko Obesitas Rendah',
        label: 'Terkontrol',
        text: 'Berdasarkan data pola hidup yang Anda masukkan, indikator gaya hidup Anda berada pada tingkat risiko rendah. Pertahankan asupan gizi seimbang, hidrasi harian, dan aktivitas fisik rutin.',
        color: '#5dbb7d'
      };
    }

    if (riskLevel === 'Tinggi') {
      return {
        headerBg: 'bg-[#e74c3c]',
        icon: <AlertOctagon className="w-8 h-8 text-rose-600" />,
        title: 'Risiko Obesitas Tinggi',
        label: 'Perlu Perhatian',
        text: 'Berdasarkan data pola hidup yang Anda masukkan, terdapat akumulasi faktor risiko signifikan terhadap obesitas. Disarankan untuk mengevaluasi asupan kalori, membatasi perilaku sedentari, dan berkonsultasi dengan profesional kesehatan.',
        color: '#e74c3c'
      };
    }

    return {
      headerBg: 'bg-[#f1c40f]',
      icon: <AlertTriangle className="w-8 h-8 text-amber-500" />,
      title: 'Risiko Obesitas Sedang',
      label: 'Waspada',
      text: 'Berdasarkan data pola hidup yang Anda masukkan, terdapat beberapa indikator yang perlu diperbaiki. Mulai batasi makanan tinggi kalori dan camilan berlebih, serta tingkatkan intensitas aktivitas fisik mingguan.',
      color: '#f1c40f'
    };
  };

  const modalTheme = getModalTheme();

  // Evaluasi Faktor Protektif & Faktor Risiko
  const getLifestyleAnalysis = () => {
    if (prediction.positive_factors && prediction.risk_factors) {
      return {
        positive_factors: prediction.positive_factors,
        risk_factors: prediction.risk_factors,
        population_comparison: prediction.population_comparison || `Klasifikasi ditentukan berdasarkan perbandingan data pola hidup dengan 8.325 data responden pada basis data referensi penelitian. Karakteristik kebiasaan yang Anda masukkan menunjukkan tingkat kesesuaian tertinggi dengan profil kelompok risiko ${riskLevel}.`
      };
    }

    const positive_factors = [];
    const risk_factors = [];

    // 1. Olahraga
    const act = Number(prediction.frek_aktivitas_fisik ?? prediction.physical_activity ?? 1);
    if (act >= 2) {
      positive_factors.push(`Rutin berolahraga / beraktivitas fisik (${act === 2 ? '2 - 4 hari' : '4 - 5 hari'}/minggu) yang efektif membakar kalori dan menjaga laju metabolisme.`);
    } else if (act === 0) {
      risk_factors.push("Tidak pernah melakukan aktivitas fisik / olahraga rutin (gaya hidup kurang gerak).");
    } else {
      risk_factors.push("Frekuensi aktivitas fisik masih minim (hanya 1 - 2 hari/minggu).");
    }

    // 2. Air Putih
    const water = Number(prediction.jml_konsum_air ?? prediction.water_intake ?? 2);
    if (water >= 3) {
      positive_factors.push("Asupan air putih sangat optimal (> 2 liter/hari) yang mendukung hidrasi seluler dan fungsi metabolisme.");
    } else if (water === 1) {
      risk_factors.push("Asupan air putih kurang dari 1 liter/hari (berpotensi dehidrasi ringan yang memperlambat metabolisme).");
    } else {
      positive_factors.push("Asupan air putih cukup baik (1 - 2 liter/hari).");
    }

    // 3. Sayuran
    const veg = Number(prediction.kat_makan_sayur ?? prediction.vegetable_consumption ?? 2);
    if (veg === 3) {
      positive_factors.push("Selalu mengonsumsi sayuran kaya serat yang memperlama rasa kenyang dan mengontrol lonjakan glukosa.");
    } else if (veg === 1) {
      risk_factors.push("Hampir tidak pernah mengonsumsi sayuran kaya serat.");
    } else {
      positive_factors.push("Kadang-kadang menyertakan sayuran dalam pola makan harian.");
    }

    // 4. Makanan Kalori Tinggi
    const favc = Number(prediction.kat_makan_berkalori ?? prediction.high_calorie_food ?? 0);
    if (favc === 0) {
      positive_factors.push("Mampu membatasi makanan olahan cepat saji, gorengan, dan makanan berminyak tinggi kalori.");
    } else {
      risk_factors.push("Sering mengonsumsi makanan olahan tinggi kalori, lemak jenuh, atau makanan cepat saji.");
    }

    // 5. Ngemil
    const snack = Number(prediction.kat_makan_cemilan ?? prediction.snacking ?? 2);
    if (snack === 3) {
      positive_factors.push("Jarang / tidak pernah ngemil berlebih di luar jam makan utama.");
    } else if (snack <= 1) {
      risk_factors.push(`Kebiasaan ngemil ${snack === 1 ? 'sering' : 'selalu'} di luar jam makan yang berpotensi menambah surplus kalori harian.`);
    }

    // 6. Gadget
    const tue = Number(prediction.durasi_penggunaan_gadget ?? prediction.screen_time ?? 1);
    if (tue === 0) {
      positive_factors.push("Waktu diam di depan layar gadget terkontrol dengan baik (0 - 2 jam/hari).");
    } else if (tue >= 2) {
      risk_factors.push("Durasi duduk dan menggunakan gadget cukup tinggi (> 5 jam/hari) yang meningkatkan perilaku sedentari.");
    }

    // 7. Riwayat Obesitas
    const fh = Number(prediction.riwayat_obesitas ?? prediction.family_history ?? 0);
    if (fh === 0) {
      positive_factors.push("Tidak ada faktor risiko riwayat obesitas bawaan dari keluarga inti.");
    } else {
      risk_factors.push("Memiliki riwayat kelebihan berat badan / obesitas pada keluarga yang memerlukan kewaspadaan metabolik ekstra.");
    }

    // 8. Rokok
    const smoke = Number(prediction.kat_merokok ?? prediction.smoking ?? 0);
    if (smoke === 0) {
      positive_factors.push("Bebas dari kebiasaan merokok.");
    } else {
      risk_factors.push("Memiliki kebiasaan aktif merokok yang memperberat risiko metabolik dan kardiovaskular.");
    }

    // 9. Alkohol
    const alc = Number(prediction.kat_konsum_alkohol ?? prediction.alcohol ?? 3);
    if (alc === 3) {
      positive_factors.push("Tidak mengonsumsi minuman beralkohol (terbebas dari surplus kalori cair).");
    } else if (alc <= 1) {
      risk_factors.push("Terdapat frekuensi konsumsi alkohol yang dapat menyumbang asupan kalori cair berlebih.");
    }

    // 10. Kalori
    const scc = Number(prediction.monitoring_kalori ?? prediction.calorie_monitoring ?? 0);
    if (scc === 1) {
      positive_factors.push("Rutin memantau asupan kalori harian sebagai bentuk kontrol gizi mandiri.");
    }

    // 11. Transportasi
    const trans = Number(prediction.jenis_transportasi ?? prediction.transport ?? 3);
    if (trans === 4) {
      positive_factors.push("Menggunakan jalan kaki sebagai moda mobilitas harian (menambah aktivitas fisik non-olahraga).");
    } else if (trans === 1) {
      positive_factors.push("Bersepeda dalam aktivitas harian yang baik bagi kesehatan kardiovaskular.");
    }

    const pop = `Klasifikasi ditentukan berdasarkan perbandingan data pola hidup dengan 8.325 data responden pada basis data referensi penelitian. Karakteristik kebiasaan yang Anda masukkan menunjukkan tingkat kesesuaian tertinggi dengan profil kelompok risiko ${riskLevel}.`;

    return {
      positive_factors,
      risk_factors,
      population_comparison: pop
    };
  };

  const analysis = getLifestyleAnalysis();

  const formatTransport = (val) => {
    const map = {
      0: 'Mobil Pribadi',
      1: 'Sepeda',
      2: 'Sepeda Motor',
      3: 'Transportasi Umum',
      4: 'Berjalan Kaki'
    };
    return map[val] ?? `Kode: ${val}`;
  };

  const formatAlcohol = (val) => {
    const map = { 3: 'Tidak minum', 2: 'Kadang-kadang', 1: 'Sering', 0: 'Selalu' };
    return map[val] ?? val;
  };

  const formatSnacking = (val) => {
    const map = { 3: 'Tidak pernah', 2: 'Kadang-kadang', 1: 'Sering', 0: 'Selalu' };
    return map[val] ?? val;
  };

  const formatVeg = (val) => {
    const map = { 1: 'Tidak Pernah', 2: 'Kadang-kadang', 3: 'Selalu' };
    return map[val] ?? val;
  };

  const formatMeal = (val) => {
    const map = { 1: '1 - 2 kali/hari', 2: '2 - 3 kali/hari', 3: '3 kali/hari', 4: 'Lebih dari 3 kali/hari' };
    return map[val] ?? (val + ' kali/hari');
  };

  const formatWater = (val) => {
    const map = { 1: 'Kurang dari 1 Liter', 2: '1 - 2 Liter', 3: 'Lebih dari 2 Liter' };
    return map[val] ?? val;
  };

  const formatActivity = (val) => {
    const map = { 0: 'Tidak pernah', 1: '1 - 2 hari/minggu', 2: '2 - 4 hari/minggu', 3: '4 - 5 hari/minggu' };
    return map[val] ?? val;
  };

  const formatScreenTime = (val) => {
    const map = { 0: '0 - 2 jam/hari', 1: '3 - 5 jam/hari', 2: 'Lebih dari 5 jam/hari' };
    return map[val] ?? val;
  };

  const featuresList = [
    { label: 'Jenis Kelamin', value: Number(prediction.jenis_kelamin ?? prediction.gender) === 1 ? 'Laki-laki' : 'Perempuan' },
    { label: 'Usia', value: `${prediction.umur ?? prediction.age} Tahun` },
    { label: 'Riwayat Keluarga Obesitas', value: Number(prediction.riwayat_obesitas ?? prediction.family_history) === 1 ? 'Ya' : 'Tidak' },
    { label: 'Makanan Tinggi Kalori', value: Number(prediction.kat_makan_berkalori ?? prediction.high_calorie_food) === 1 ? 'Ya, Sering' : 'Tidak' },
    { label: 'Konsumsi Sayuran', value: formatVeg(prediction.kat_makan_sayur ?? prediction.vegetable_consumption) },
    { label: 'Jumlah Makan Utama', value: formatMeal(prediction.jml_makan_utama ?? prediction.meal_per_day) },
    { label: 'Camilan di Luar Jam Makan', value: formatSnacking(prediction.kat_makan_cemilan ?? prediction.snacking) },
    { label: 'Status Merokok', value: Number(prediction.kat_merokok ?? prediction.smoking) === 1 ? 'Ya (Merokok)' : 'Tidak' },
    { label: 'Konsumsi Air Putih', value: formatWater(prediction.jml_konsum_air ?? prediction.water_intake) },
    { label: 'Memantau Kalori', value: Number(prediction.monitoring_kalori ?? prediction.calorie_monitoring) === 1 ? 'Ya' : 'Tidak' },
    { label: 'Aktivitas Fisik', value: formatActivity(prediction.frek_aktivitas_fisik ?? prediction.physical_activity) },
    { label: 'Durasi Layar Gadget', value: formatScreenTime(prediction.durasi_penggunaan_gadget ?? prediction.screen_time) },
    { label: 'Konsumsi Alkohol', value: formatAlcohol(prediction.kat_konsum_alkohol ?? prediction.alcohol) },
    { label: 'Transportasi Sehari-hari', value: formatTransport(prediction.jenis_transportasi ?? prediction.transport) },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-900/60 backdrop-blur-sm fade-in">
      <div className="bg-white rounded-3xl max-w-3xl w-full max-h-[92vh] flex flex-col shadow-2xl border border-slate-100 overflow-hidden transform transition-all animate-in">

        {/* Header Modal */}
        <div className={`${modalTheme.headerBg} px-6 py-3.5 text-white flex items-center justify-between font-bold text-sm shadow-sm flex-shrink-0`}>
          <div className="flex items-center space-x-2.5">
            <Activity className="w-4 h-4 text-white" />
            <span className="tracking-wide">Detail Hasil Prediksi Obesitas</span>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/20 hover:bg-white/40 active:scale-95 flex items-center justify-center text-white transition-all cursor-pointer"
            title="Tutup (Esc)"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Scrollable Body */}
        <div className="p-5 sm:p-7 overflow-y-auto space-y-4 flex-1">

          {/* Tanggal Pemeriksaan Banner */}
          <div className="flex items-center justify-between text-xs text-slate-500 pb-1">
            <span className="flex items-center gap-1.5 font-medium">
              <Calendar className="w-3.5 h-3.5 text-slate-400" />
              Waktu Pemeriksaan:
            </span>
            <span className="font-semibold text-slate-700">
              {prediction.created_at || prediction.tgl_prediksi 
                ? new Date(prediction.created_at || prediction.tgl_prediksi).toLocaleString('id-ID', { dateStyle: 'long', timeStyle: 'short' })
                : 'Pemeriksaan Tercatat'}
            </span>
          </div>

          {/* Status Header Persis Seperti Modal Awal */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl bg-slate-50 border border-slate-100">
            <div className="flex items-center space-x-3.5">
              <div className="p-2.5 rounded-2xl bg-white border border-slate-200/70 shadow-sm flex-shrink-0">
                {modalTheme.icon}
              </div>
              <div>
                <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 leading-tight">
                  {modalTheme.title}
                </h2>
                <p className="text-xs font-bold text-slate-500 mt-0.5">
                  Kategori Status: <span style={{ color: modalTheme.color }}>{modalTheme.label}</span>
                </p>
              </div>
            </div>

            <div className="text-right sm:border-l sm:border-slate-200 sm:pl-4">
              <span className="text-[11px] font-semibold text-slate-400 block uppercase tracking-wider">Hasil Klasifikasi</span>
              <span
                className="inline-block px-3 py-1 rounded-full text-xs font-extrabold text-white mt-1 shadow-sm"
                style={{ backgroundColor: modalTheme.color }}
              >
                {riskLevel}
              </span>
            </div>
          </div>

          {/* Deskripsi Kesimpulan */}
          <div className="p-3.5 rounded-2xl bg-slate-50/80 border border-slate-100 text-slate-600 text-xs sm:text-sm leading-relaxed text-justify">
            {modalTheme.text}
          </div>

          {/* Penjelasan Perbandingan Data Populasi (Dataset Referensi Penelitian) */}
          <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 text-slate-700 text-xs sm:text-sm space-y-1.5">
            <div className="flex items-center gap-2 font-bold text-slate-800">
              <Database className="w-4 h-4 text-emerald-600 flex-shrink-0" />
              <span>Karakteristik Data Referensi (Dataset Penelitian):</span>
            </div>
            <p className="text-slate-600 text-xs leading-relaxed text-justify">
              {analysis.population_comparison}
            </p>
          </div>

          {/* Faktor Protektif & Faktor Risiko Grid */}
          {(analysis.positive_factors.length > 0 || analysis.risk_factors.length > 0) && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              {analysis.positive_factors.length > 0 && (
                <div className="p-3.5 rounded-2xl bg-emerald-50/70 border border-emerald-100 space-y-2 flex flex-col">
                  <p className="font-bold text-emerald-900 flex items-center gap-1.5 text-xs">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                    <span>Faktor Protektif (Gaya Hidup Baik) ({analysis.positive_factors.length}):</span>
                  </p>
                  <ul className="space-y-1.5 text-slate-700 flex-1">
                    {analysis.positive_factors.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-1.5 leading-snug">
                        <span className="text-emerald-600 font-bold mt-0.5 flex-shrink-0">✓</span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {analysis.risk_factors.length > 0 && (
                <div className="p-3.5 rounded-2xl bg-amber-50/70 border border-amber-100 space-y-2 flex flex-col">
                  <p className="font-bold text-amber-900 flex items-center gap-1.5 text-xs">
                    <AlertCircle className="w-4 h-4 text-amber-600 flex-shrink-0" />
                    <span>Faktor Risiko Teridentifikasi ({analysis.risk_factors.length}):</span>
                  </p>
                  <ul className="space-y-1.5 text-slate-700 flex-1">
                    {analysis.risk_factors.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-1.5 leading-snug">
                        <span className="text-amber-600 font-bold mt-0.5 flex-shrink-0">•</span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          {/* Probabilitas 3 Kolom Lebar */}
          {prediction.probabilities && (
            <div className="p-4 bg-slate-50/70 rounded-2xl border border-slate-100 space-y-2">
              <div className="flex items-center justify-between text-xs font-bold text-slate-700">
                <span>Distribusi Probabilitas Model GraphSAGE</span>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div className="p-2.5 rounded-xl bg-emerald-50/80 border border-emerald-200/60 text-center">
                  <p className="text-[11px] font-bold text-emerald-800 uppercase">Rendah</p>
                  <p className="text-base font-extrabold text-emerald-700 mt-0.5">{prediction.probabilities.rendah ?? prediction.probabilities.low ?? 0}%</p>
                  <div className="w-full bg-emerald-200/60 h-1.5 rounded-full overflow-hidden mt-1.5">
                    <div className="bg-emerald-500 h-full rounded-full transition-all duration-500" style={{ width: `${prediction.probabilities.rendah ?? prediction.probabilities.low ?? 0}%` }} />
                  </div>
                </div>
                <div className="p-2.5 rounded-xl bg-amber-50/80 border border-amber-200/60 text-center">
                  <p className="text-[11px] font-bold text-amber-900 uppercase">Sedang</p>
                  <p className="text-base font-extrabold text-amber-700 mt-0.5">{prediction.probabilities.sedang ?? prediction.probabilities.medium ?? 0}%</p>
                  <div className="w-full bg-amber-200/60 h-1.5 rounded-full overflow-hidden mt-1.5">
                    <div className="bg-amber-500 h-full rounded-full transition-all duration-500" style={{ width: `${prediction.probabilities.sedang ?? prediction.probabilities.medium ?? 0}%` }} />
                  </div>
                </div>
                <div className="p-2.5 rounded-xl bg-rose-50/80 border border-rose-200/60 text-center">
                  <p className="text-[11px] font-bold text-rose-900 uppercase">Tinggi</p>
                  <p className="text-base font-extrabold text-rose-700 mt-0.5">{prediction.probabilities.tinggi ?? prediction.probabilities.high ?? 0}%</p>
                  <div className="w-full bg-rose-200/60 h-1.5 rounded-full overflow-hidden mt-1.5">
                    <div className="bg-rose-500 h-full rounded-full transition-all duration-500" style={{ width: `${prediction.probabilities.tinggi ?? prediction.probabilities.high ?? 0}%` }} />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 14 Indikator Parameter yang Digunakan */}
          <div>
            <h4 className="text-xs font-bold text-slate-800 mb-2.5 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
              14 Indikator Pola Hidup yang Dimasukkan:
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
              {featuresList.map((item, idx) => (
                <div key={idx} className="p-2.5 bg-white rounded-xl border border-slate-200/70 hover:border-slate-300 transition-colors">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{item.label}</p>
                  <p className="text-xs font-semibold text-slate-800 mt-0.5">{item.value}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Saran & Rekomendasi Pola Hidup */}
          {prediction.recommendations && prediction.recommendations.length > 0 && (
            <div className="p-4 bg-emerald-50/50 rounded-2xl border border-emerald-100/90 space-y-2.5">
              <p className="text-xs font-bold text-emerald-900 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                Saran & Rekomendasi Pola Hidup:
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs text-slate-700">
                {prediction.recommendations.map((rec, i) => (
                  <div key={i} className="flex items-start gap-2 p-2.5 rounded-xl bg-white/90 border border-emerald-100 shadow-xs">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 flex-shrink-0 mt-1.5"></span>
                    <span className="leading-snug">{rec}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>

        {/* Footer Modal */}
        <div className="p-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between flex-shrink-0">
          <p className="text-[11px] text-slate-500 italic hidden sm:block">
            Data riwayat tersimpan aman di sistem Anda
          </p>
          <button
            type="button"
            onClick={onClose}
            className="w-full sm:w-auto px-8 py-2.5 rounded-full bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs shadow-md transition-all cursor-pointer ml-auto"
          >
            Tutup
          </button>
        </div>

      </div>
    </div>
  );
};
