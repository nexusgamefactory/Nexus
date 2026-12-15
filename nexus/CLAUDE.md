# NEXUS — proje notları (Claude Code için)

Platform: tek hesap/profil altında iki modül.
- **ACADEMY** (2D, renkli, oyunlaştırılmış eğitim): matematik, fizik, astronomi, mantık. Seviyeler: Ortaokul, Lise, İleri, Olimpiyat. Döngü: Öğren → Uygula → Pekiştir → Değerlendir → İlerle.
- **INFINITE** (3D, sinematik bilimkurgu): açık evren, uzay gemisi, mürettebat, diplomasi. Ana hikâye Academy ilerlemesi olmadan açılmaz.
- **Ana menü** (2D): profil, bildirim, arkadaşlar, haberler, ilerleme.

## Kararlar
- Web öncelikli; GitHub + Netlify ile yayın. Şimdilik derleme yok (saf HTML/CSS/ES modülleri).
- 3D için ileride Three.js (Vite + TypeScript'e geçiş düşünülüyor); Academy oyun alanları için Phaser.
- Sıra: ana menü → Academy → Infinite.
- Academy ↔ Infinite bağı **bilgi kimlikleri** (`alan.konu`, örn. `fizik.hareket`) ile kurulur: Academy yazar, Infinite okur. Tanımlar: `js/data/topics.js`. Ortak profil: `js/core/profile.js`.
- Kayıt şimdilik localStorage; hesap, arkadaşlık, liderlik ve QR'lı sertifika için ileride Supabase/Firebase.

## Kurallar
- Arayüz metinleri Türkçe, cümle düzeni normal (büyük harfli etiket yok).
- Tek tasarım dili: Academy yuvarlak/renkli, Infinite köşeli/soğuk. Ortak: logo, tipografi (Unbounded + Manrope).
- Erişilebilirlik: klavye odağı görünür, `prefers-reduced-motion` desteklenir.
