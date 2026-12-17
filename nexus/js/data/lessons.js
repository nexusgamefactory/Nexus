// Her ders: öğretici adımlar + test. "a" doğru seçeneğin sırası (0'dan başlar).
export const LESSONS = {
  'matematik.oran-oranti': {
    steps: [
      "Oran, iki niceliğin birbirine bölünerek karşılaştırılmasıdır. 3 elma ile 6 armut arasındaki oran 3/6, yani sadeleşince 1/2'dir.",
      "Orantı, iki oranın eşitliğidir: a/b = c/d. İçler çarpımı dışlar çarpımına eşittir: a·d = b·c.",
      "Doğru orantıda biri arttıkça diğeri de aynı oranda artar. 2 birim yakıt 30 km gidiyorsa 6 birim yakıt 90 km gider.",
    ],
    quiz: [
      { q: "12/18 oranının en sade hali hangisidir?", o: ["2/3", "3/2", "4/5"], a: 0 },
      { q: "Bir gemi 4 saatte 120 birim yol alıyor. Aynı hızla 10 saatte kaç birim yol alır?", o: ["240", "300", "360"], a: 1 },
      { q: "3/4 = x/20 ise x kaçtır?", o: ["12", "15", "16"], a: 1 },
    ],
  },
  'fizik.hareket': {
    steps: [
      "Hız, birim zamanda alınan yoldur: v = x / t. Birimi m/s veya km/h olabilir.",
      "Sabit hızla giden bir cismin aldığı yol, hız ile zamanın çarpımıdır: x = v · t.",
      "Birim dönüşümü: 1 m/s = 3,6 km/h. Yani m/s değerini 3,6 ile çarparsak km/h bulunur.",
    ],
    quiz: [
      { q: "60 metrelik yolu 12 saniyede koşan birinin hızı kaç m/s'dir?", o: ["4", "5", "6"], a: 1 },
      { q: "20 m/s hızla giden bir araç 8 saniyede kaç metre yol alır?", o: ["120", "160", "200"], a: 1 },
      { q: "10 m/s kaç km/h eder?", o: ["3,6 km/h", "36 km/h", "100 km/h"], a: 1 },
    ],
  },
  'astronomi.yorunge': {
    steps: [
      "Gezegenler Güneş'in kütle çekimi sayesinde onun etrafında dolanır. Yörüngeleri çember değil, elips biçimindedir (Kepler'in 1. yasası).",
      "Güneş'e yakın gezegenler daha hızlı hareket eder ve turlarını daha kısa sürede tamamlar. Uzaklaştıkça yörünge süresi uzar.",
      "Bir yıl, Dünya'nın Güneş etrafında bir tur atma süresidir ve yaklaşık 365 gündür. Uydular da aynı mantıkla gezegenlerin etrafında döner.",
    ],
    quiz: [
      { q: "Gezegen yörüngelerinin şekli nedir?", o: ["Elips", "Kare", "Düz çizgi"], a: 0 },
      { q: "Hangisi Güneş etrafındaki turunu en kısa sürede tamamlar?", o: ["Merkür", "Dünya", "Neptün"], a: 0 },
      { q: "Gezegenleri yörüngede tutan temel kuvvet hangisidir?", o: ["Sürtünme", "Kütle çekimi", "Manyetizma"], a: 1 },
    ],
  },
  'mantik.cikarim': {
    steps: [
      "Çıkarım, bilinen önermelerden yeni bir sonuca ulaşmaktır. “Eğer P ise Q” ve “P doğru” ise Q de doğrudur.",
      "Tersi de çalışır: “Eğer P ise Q” bilgisi varken Q yanlışsa, P de yanlıştır.",
      "Dikkat: Q'nun doğru olması P'nin doğru olduğunu kanıtlamaz. Yer ıslaksa yağmur yağmış olabilir, ama sulama da yapılmış olabilir.",
    ],
    quiz: [
      { q: "Tüm kaşifler meraklıdır. Ayşe bir kaşiftir. Hangi sonuç kesindir?", o: ["Ayşe meraklıdır", "Ayşe meraklı değildir", "Hiçbir sonuç çıkmaz"], a: 0 },
      { q: "Eğer şifre doğruysa kapı açılır. Kapı açılmadı. Şifre için ne söylenebilir?", o: ["Şifre doğrudur", "Şifre doğru değildir", "Bilinemez"], a: 1 },
      { q: "Eğer yağmur yağarsa yer ıslanır. Yer ıslak. Kesin sonuç nedir?", o: ["Yağmur yağmıştır", "Yağmur yağmamıştır", "Kesin bir sonuç çıkmaz"], a: 2 },
    ],
  },
};
