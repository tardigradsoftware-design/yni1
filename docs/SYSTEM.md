# Video Üretim Sistemi — v2 "Editorial Pop Cinema"

## Boru hattı
```
senaryo (data/scripts.json) + ses (public/audio/ID.mp3)
   │  tools/align.py ID          → data/timing/ID.json   (kelime zamanları, model gerektirmez)
   ▼
storyboard (src/videos/ID.ts)   ← yaratıcı yön: sahne türü, çapa kelime, ekrandaki metin, maskot, SFX
   │  src/engine/plan.ts        → kare-kesin Plan (ton, geçiş, kamera, altyazı yeri, SFX ayıklama, uyarılar)
   ▼
src/engine/Video.tsx            → sahne pencereleri + örtüşen geçişler + maskot + altyazı + ses
   │  npx remotion render …
   ▼
tools/qa.py out/ID.mp4          → teknik kontroller + kontakt sayfası + qa.json
```

## Marka (sabit)
- Kâğıt `#F3EEE4` / mürekkep `#15171D` ikilisi; sahneler arasında açık-koyu ritim.
- Tek marka vurgusu: maskot kırmızısı `#E5483B`. Sarı `#FFD84A` yalnızca fosforlu kalem efektinde.
- Başlık: Bricolage Grotesque 800. Editoryal vurgu: Instrument Serif italik. UI: Inter.
- Güvenli alan: yan 92 px (72 + kamera payı), üst 140, alt 300; sağ alt (x>880, y>1180) kritik içerik yasak.

## Sahne kütüphanesi (`src/scenes`)
| anahtar | kategori | ne yapar |
|---|---|---|
| `kinetic` | kinetik tipografi | kelimeler konuşma zamanında maskeyle yükselir; fosforlu kalem, el çizimi karalama, darbe |
| `object` | sinematik obje | kart/ev/koli/kilit/takvim/belge/jeton yığını; 3B eğimli giriş, süzülme, ışık süpürmesi, oklu etiketler |
| `checklist` | infografik/süreç | ilerleme rayı, aktif öğe vurgusu, tamamlananlar ✓ |
| `versus` | bölünmüş ekran | iki görüş, x/✓ mühürleri, vs rozeti |
| `bigNumber` | infografik | harf düşüşü ya da sayaç, halka çizimi, şok dalgası |
| `quote` | editoryal alıntı | serif cümle + çizilen vurgu |
| `phone` | UI (TEMSİLİ) | eğik telefon, adım satırları, dokunma dalgası, anahtar, ilerleme halkası, bildirim |
| `doc` | belge | temsili belge, satır vurgusu, damga sarsıntısı |
| `money` | metafor | jetonlar eğri yol boyunca A→B akar; varışta patlama; damga |
| `lock` | çözüm | asma kilit kapanır, parıltı, şok dalgası |
| `cta` | çağrı | yorum alanına anahtar kelime yazılır, gönder, senaryodaki vaat balonu |

Geçişler (`src/lib/transitions.tsx`): bandWipe (kırmızı şeritli eğik silme), zoomThrough, whipPan (yönlü blur), shutter, splitOpen, slideUp/flip/iris (@remotion/transitions).
Kamera: pushIn, pullOut, driftL/R, riseUp, sinkDown, orbit, still — sahne niyetine (intent) göre seçilir; `Layer depth` ile paralaks.

## Planlayıcı kuralları (deterministik)
- Ton belirtilmemişse: art arda 3 aynı ton yok; açılış tonu önceki videonunkiyle çakışmaz.
- Geçiş: ton değişiminde zemin taşıyan geçiş havuzu; ardışık aynı geçiş yok; video içi kullanım sayısı ve son 3 videonun geçmişi cezalandırılır; 1 sn'den kısa sahneye uzun geçiş konmaz.
- SFX: yazılmış ipuçları otomatik geçiş seslerinden önceliklidir; 10 kareden yakın çakışmalar ayıklanır (raporlanır).
- Maskot: sağ-alt platform bölgesine ve alt güvenli şeride girerse uyarı üretir.
- Rapor: `node tools/plan-report.mjs` → konsol + `data/variation-log.json`.

## Maskot
Görsel 5 katmana bölündü (`public/mascot`). Pozlar: idle, present, pointL/R, cheer, worry, think, wave, hop, walk, shrug, holdUp, no, nod.
Girişler: pop, slideL/R, drop (ezilmeli iniş), peekB. Rozet: ! ? ✓ ✗ … ₺. Tabela tutma: `holdText`.
**Sınır:** yüz ifadesi görselde sabit (endişeli). İfade değişikliği yüz yeniden çizilmeden beden diliyle verilir. Farklı yüzlü varyantlar eklenirse `Mascot.tsx` katman listesine yüz katmanı olarak takılabilir.

## Yeni video ekleme
1. Sesi `public/audio/VID_XXX.mp3`, metni `data/scripts.json` içine koy.
2. `python3 tools/align.py VID_XXX` → bölüt listesinde cümle sınırlarını kontrol et.
3. `src/videos/VID_XXX.ts` storyboard'u yaz (mevcutları örnek al), `src/videos/index.ts` ORDER listesine ekle.
4. `node tools/plan-report.mjs` → uyarıları gider.
5. `npx remotion render src/index.ts VIDXXX-v2 out/VIDXXX.mp4 --browser-executable=/opt/pw-browsers/chromium`
6. `python3 tools/qa.py out/VIDXXX.mp4 --audio public/audio/VID_XXX.mp3` → kontakt sayfasını incele.
Güvenli alan katmanlı inceleme: kompozisyon `QA-VIDXXX`.

## İçerik kuralları
Ekrandaki her metin senaryodan birebir ya da anlamı koruyan kısaltmadır; sayı/hak/süre uydurulmaz. Telefon ve belge görselleri "TEMSİLİ" etiketlidir, kurum logosu/arması kullanılmaz.
