# Yetenek Kataloğu (doğrulanmış)

Bu ortamda yalnızca npm ve PyPI kayıtlarına ağ erişimi var (GitHub sürümleri, Hugging Face, remotion.dev ve model sunucuları engelli).
Aşağıdaki her öğe **kuruldu ve render ile test edildi**; denenip elenenler ayrıca listelendi.

| Yetenek | Kaynak | Lisans | Durum | Kullanım | Not |
|---|---|---|---|---|---|
| Sahne geçişleri (slide/flip/iris) | `@remotion/transitions` 4.0.364 | Remotion Lisansı* | Entegre | `src/lib/transitions.tsx` → `official()` sarmalayıcı; sunum bileşenleri TransitionSeries dışında, kendi örtüşme zaman çizelgemizde kullanılıyor | Bileşenler saf (kaynak kodu incelendi: `presentations/slide.js`) |
| Gürültü (organik hareket) | `@remotion/noise` | MIT* | Entegre | `InkBG` ışık kütleleri, `Dust` parçacıkları | deterministik |
| SVG yol animasyonu | `@remotion/paths` | MIT* | Entegre | `evolvePath` (imza, karalama, para yolu), `getPointAtLength` (jeton rotası) | |
| Metin ölçümü | `@remotion/layout-utils` | MIT* | Kuruldu | `fitText` ileride uzun anahtar kelimelerde | henüz sahnelerde kullanılmıyor |
| Hareket bulanıklığı | `@remotion/motion-blur` | MIT* | Kuruldu, kullanılmıyor | `CameraMotionBlur` tüm ağacı N kez render eder → maliyetli. Yerine yönlü SVG `feGaussianBlur` (`WhipPan`, `MotionBlurX`) | performans kararı |
| 3B (Three.js / R3F) | `@remotion/three`, `three@0.170`, `@react-three/fiber@8` | MIT | Kuruldu, kullanılmıyor | — | Başsız Chromium'da WebGL için `--gl=angle/swangle` gerekiyor; CSS 3B (perspective/rotateX/Y) şu an yeterli ve daha hızlı |
| Font yükleme | `@remotion/fonts` | MIT* | Entegre | `src/brand/fonts.ts` (delayRender ile) | |
| Başlık fontu | `@fontsource/bricolage-grotesque` 5.3.0 | OFL-1.1 | Entegre | latin + latin-ext (ğ ş ı İ ç ö ü) | `public/fonts` |
| Editoryal serif | `@fontsource/instrument-serif` 5.3.0 | OFL-1.1 | Entegre | italik vurgu satırları | |
| Kelime hizalama | kendi aracımız `tools/align.py` | — | Entegre | hece ağırlıklı DP + enerji vadisi | ASR modeli indirilemediği için (Whisper/Vosk sunucuları engelli). **Yaklaşık**; cümle sınırları duraklamalarla doğrulandı |
| SFX | kendi sentezimiz `tools/sfx.py` | telif yok (sentez) | Entegre | 11 ses: whoosh, riser, swipe, pop, click, impact, stamp, paper, ding, lock, tick | harici örnek yok |
| Maskot rig | `tools/` içinde piksel bölütleme | — | Entegre | gövde + 2 kol + 2 bacak, pivotlu | yüz ifadesi değişmez (görsel sınırı) |
| Render QA | kendi aracımız `tools/qa.py` (ffmpeg + numpy) | — | Entegre | çözünürlük, FPS, ses, süre, siyah/donma, EBU R128, güvenli bölge kenar yoğunluğu, durağanlık, kontakt sayfası | |

\* Remotion paketleri Remotion Lisansı ile gelir: bireyler ve küçük ekipler için ücretsiz, belirli büyüklükteki şirketler için ticari lisans gerekir — ticari kullanım öncesi https://remotion.dev/license kontrol edilmeli.

## Denenip elenenler
- **Whisper.cpp / faster-whisper / Vosk**: modeller Hugging Face / alphacephei üzerinden; ağ engelli. npm'de parça parça model yayınlayan üçüncü taraf paketler var ama kaynağı doğrulanamadığı için güvenlik gerekçesiyle kullanılmadı.
- **CameraMotionBlur**: görsel olarak iyi ama örnek sayısı kadar render maliyeti; yerine yönlü blur.
- **Lottie**: hazır animasyon dosyası kaynağımız yok (LottieFiles erişimi yok); paket gereksiz.

## Ağ açılırsa önerilen ilk adım
`@remotion/install-whisper-cpp` + `ggml-medium` Türkçe modeli ile gerçek kelime zamanlaması; `tools/align.py` çıktı biçimi korunarak yerine konabilir.
