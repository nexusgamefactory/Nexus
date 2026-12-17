# NEXUS — Öğren. Keşfet. Geliş.

Ana menü demosu (derleme gerektirmez).

## Yerelde çalıştırma
```
python3 -m http.server 8000
```
Sonra http://localhost:8000 (ES modülleri `file://` ile çalışmaz, küçük bir sunucu gerekir).

## GitHub
```
git init && git add . && git commit -m "NEXUS ana menü demosu"
git branch -M main
git remote add origin https://github.com/KULLANICI/nexus.git
git push -u origin main
```

## Netlify
Add new site → Import from Git → reponu seç. Build command boş, publish directory `.` (netlify.toml bunu zaten ayarlar). Her `git push` siteyi otomatik günceller.

## Demo nasıl denenir
Profil oluştur, Academy'de konuları "Tamamla (demo)" ile bitir; 3 konudan sonra Infinite girişi açılır.

## Ses sistemi (Supabase)
1. supabase.com'da proje aç; Project Settings > API'den URL ve anon key'i `js/config.js` içine yaz.
2. Terminalde (klasör içinde):
```
npx supabase init
npx supabase login
npx supabase link --project-ref PROJE_KODU
npx supabase secrets set ANTHROPIC_API_KEY=sk-ant-...
npx supabase functions deploy npc-chat
```
3. Siteyi aç, 🎙 düğmesiyle Aria ile konuş. AI anahtarı yalnızca Supabase'de durur, tarayıcıya gitmez.

## Academy ve Infinite
- Academy: dersler sırayla açılır; adımları oku, testi tam doğru yap, bilgi kimliği profile yazılır. İçerik: `js/data/lessons.js`.
- Infinite prototipi: 3 ders sonrası açılır. WASD yürü, sürükle kamera, E incele. Three.js CDN'den yüklenir (`js/main.js` içindeki `loadThree`). Kod: `js/infinite/infinite.js`.

## Infinite · 1. Gün
Karakterler `assets/models/*.glb`, hikâye ve NPC kişilikleri `js/data/story.js`. NPC'lerle E ile konuşulur; yapay zekâ cevabı için Supabase fonksiyonunu yeniden deploy et (`npx supabase functions deploy npc-chat --no-verify-jwt`).
