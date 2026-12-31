# BOMBE

Arkadaşlarınla tarayıcıda oynadığın, çok oyunculu ve iş birliğine dayalı bir bomba imha oyunu.

> **Biri bombayı görür. Diğerleri nasıl söküleceğini bilir.**

- **İmhacı** bombayı görür ama kılavuza bakamaz.
- **Uzmanlar** kılavuzu okur ama bombayı göremez.
- Discord'da (ya da yan yana) konuşarak süre bitmeden bütün modülleri çözersiniz.

Her şey tarayıcıda çalışır. Kurulum yok, hesap yok: biri oda kurar, diğerleri 4 harfli kodla ya da davet bağlantısıyla katılır.

![BOMBE: imhacının gördüğü bomba](public/img/og.png)

## Özellikler

- **Oynayarak öğren:** Ana sayfadaki 🎓 düğmesi, gerçek bir bomba üzerinde 2 dakikalık eğitimi başlatır: sayaç, çevirme, kenarlar, seri numarası, kılavuzda sayfa bulma ve ilk modülü çözme.
- **Alıştırma modu:** Tek bir modülü seçip ard arda yeni sorularla çalışırsın. Hata bombayı patlatmaz, rekor ve istatistiklere karışmaz.
- **Modül istatistikleri:** Hangi modülde kaç kez hata yaptığın tarayıcında birikir; lobideki listeden zorlandığın modülün alıştırması tek tıkla açılır.
- **Bağlantı kopmaları:** İmhacı koparsa sayaç durur ve dönünce oyun sürer; oda sahibi beklemek istemezse bombayı başka bir oyuncuya devreder (uzman kalmazsa kılavuz da ona açılır, o tur rekora girmez). Oda sahibi 20 saniyeden uzun koparsa sahiplik bağlı bir oyuncuya geçer. Kopan oyuncular 10 kişilik sınırda yer kaplamaz.
- **Kalıcı odalar:** Odalar ve süren kampanyalar diske yazılır; sunucu yeniden başlasa da aynı kodla lobiden devam edilir (yarım kalan bomba baştan oynanır). Oda sahibinin tarayıcısı da kampanyayı yedekler: sunucu odayı unutsa bile yeni bir odada "Kayıtlı kampanya → Devam et" ile sürer.
- **Uygulama gibi kurulur:** Telefonda "Ana ekrana ekle" ile açılır; davet bağlantısı Discord ve WhatsApp'ta görselli önizlemeyle görünür.
- **Gerçek zamanlı çok oyunculu:** Node.js + Socket.IO sunucusu. Çözümler sunucuda tutulur; imhacının tarayıcısına yalnızca gördüğü şey gönderilir.
- **28 modül:** 23 normal ve 5 sürekli ilgi isteyen modül (aşağıdaki tablo). Bilerek kafa yorduran bulmacalar: Dişli Kutusu, Işık Paneli, Sayı Yolu, Kod Kırıcı ve Resim Bulmacası. En zorları **uzman kademesinde (4)**: Direnç Devresi ve İkiz Labirent yalnızca 12. seviyede, kampanyanın 10–12. bölümlerinde ve "Uzman" hazır ayarlarında çıkar.
- **Çeşitlilik:** Bir bombada, havuzdaki her modül bir kez çıkmadan hiçbiri ikinci kez çıkmaz (eskiden "glifler, pusula, glifler, pusula" gibi tekrarlar olabiliyordu).
- **Kampanya modu:** Seviyelerden bağımsız, kendi bölüm sistemi olan 12 bölümlük bir operasyon. Başlatınca doğrudan 1. bölümden ilerlenir.
  - Her kampanya rastgele üretilir: kod adı (ör. "Operasyon Paslı Fener"), her bölümün mekânı, modül sayısı ve havuzu, öne çıkan modülü, süresi, hata hakkı ve **koşulları** her seferinde farklıdır. Koşullar: Karanlık oda, Sarsıntılı bölge, Hatlarda parazit, Hızlı sayaç, Kırılgan, Kalabalık, Ek süre ve yeni gelenler: **Ödül süresi** (süre kısa başlar, çözülen her modül +20 sn), **Hassas devre** (her hata sayacı %50 hızlandırır), **Dalgalı akım** (modül ekranları sık karıncalanır), **Dağınık kılavuz** (uzmanların kılavuzu karışık sırada, içindekiler ve arama yok).
  - **Zorluk:** Kampanya Normal, Zor ya da Uzman başlatılır. Zor: süre %15 kısa ve 3. bölümden itibaren her bölümde bir koşul fazla. Uzman: süre %25 kısa, bir hata hakkı eksik, fazladan koşul ve 2 can. Seçilen zorluk o kampanya boyunca değişmez.
  - Zorluk eğrisi sabittir: bölüm ilerledikçe modül sayısı ve ağır bulmacalar artar (finalde 4 ağır bulmaca, uzman kademesinin ikisi de var), koşullar açılır. Süre, bombadaki modüllerin **tahmini çözüm süresine** göre hesaplanır ve verilen pay bölüm bölüm daralır; yani zor modül çıkan bomba haksızca kısa olmaz. Bir kampanyada aynı modül iki kez öne çıkmaz.
  - Takımın 3 canı var (Uzman zorlukta 2). İmha edince sonraki bölümün brifingi ve geri sayımı gösterilir, bölüm kendiliğinden başlar. Patlarsa 1 can gider ve bölüm *farklı bir bombayla* tekrar gelir. Canlar biterse kampanya biter, 12. bölüm geçilirse operasyon tamamlanır.
  - Oda sahibi "Şimdi başla", "Durdur" ve "Yeni kampanya" diyebilir. Odadaki en iyi kampanya sonucu saklanır.
- **Tek kişilik mod:** Arkadaşın yoksa ana sayfadaki **👤 Tek başına oyna** düğmesiyle (ya da lobideki **Tek kişi** sekmesinden) oynanır. Bombayı ve kılavuzu aynı anda görürsün: bomba solda, kılavuz sağda (**M** ile aç/kapa, telefonda bombanın üstüne açılır). Kolay / Normal / Zor / Uzman zorlukları var; tek kişi hem bakıp hem okuduğu için süreler daha uzundur ve her zorluğun kendi rekor listesi tutulur. Odaya biri katılırsa uzman olarak yardım edebilir.
- **Modül adları (isteğe bağlı):** Lobideki "Modül adlarını göster" seçeneği açıkken imhacının bombasında her modülün altında, kılavuzdaki başlıkla aynı adı taşıyan bir etiket görünür. Yeni başlayanlar için idealdir.
- **12 seviye ve serbest mod:** Seviyeler modülleri kademeli tanıtır; her seviye en fazla 2–3 yeni şey getirir ve lobide "Yeni:" rozetiyle gösterir. Zorluk düzgün artar: 3 modülden 9 modüle çıkılırken modül başına süre ~100 sn'den ~62 sn'ye iner, son iki seviyede hata hakkı 2'dir. Uzun süren ağır bulmacaların (Işık Paneli, Resim Bulmacası, Direnç Devresi gibi) sayısı 9–12. seviyelerde sabittir (2, 2, 3, 4), serbest modda modüllerin en çok %40'ıdır; şans eseri çözülemeyecek kadar ağır bomba gelmez. Tamamlanan seviyeler ✓ ile işaretlenir. Serbest modda süre, modül sayısı, hata hakkı ve modül havuzu seçilir; **Kolay / Normal / Zor / Uzman** düğmeleri bunları tek tıkla doldurur.
- **Açık odalar:** Oda kuran kişi odasının herkese açık mı (ana sayfadaki listede görünür) yoksa gizli mi (sadece kodla katılınır) olacağını oda kurarken ya da lobide 🌐/🔒 düğmesiyle seçer ve isteğe bağlı bir oda adı verir. Ana sayfada açık odalar; sahibi, oyuncu sayısı, durumu (lobide/oyunda), modu ve bomba diliyle canlı listelenir ve tek tıkla katılınır. Varsayılan gizlidir.
- **Bölünmüş kılavuz:** 2 veya daha fazla uzman varsa kılavuzun bölümleri uzmanlar arasında paylaştırılır; kilitli sayfada o bölümün kimde olduğu yazar. Oyun sırasında bir uzman ayrılırsa ya da 8 saniyeden uzun süre bağlantısı koparsa onun sayfaları diğer uzmanlara açılır; kimse sayfasını kaybetmez.
- **Dönen roller:** Her bombadan sonra imhacı sıradaki oyuncu olur.
- **Ortak not defteri:** Uzmanlar seri numarası, pil, gösterge ve port bilgisini anlık paylaşır. Seri numarası girilince son rakam (tek/çift), sesli harf ve rakam toplamı otomatik hesaplanır.
- **Uzman bildirimleri:** Hata ve çözümler hangi modülde olduğuyla birlikte bildirilir ("✕ HATA · Kablolar"). Sürekli ilgi isteyen bir modül devreye girince uzmanlar haber alır ve o modülün kılavuz sayfası içindekilerde yanıp söner.
- **Ritim sayacın yanında:** Ritim modülü her zaman sayacın olduğu ön yüzde, mümkünse sayacın hemen yanında ya da altında çıkar.
- **Oyuncu çıkarma ve ilk oyun ipuçları:** Oda sahibi lobide oyuncu çıkarabilir. Yeni oyunculara rolleri için bir kerelik kısa ipucu kartı gösterilir.
- **Sade ama düşündüren kılavuz (Sürüm 4):** Kılavuz cevabı hazır vermez, **kuralı** verir. Her sayfa aynı kısa düzende: 👁 Tanıma → Gerekenler (imhacıdan hangi kasa bilgisinin isteneceği) → kurallar (kilit yerler sarı vurgulu) → kuralın adım adım uygulandığı tek bir 📝 Örnek → ⚠ Dikkat. Hazır cevap tabloları kaldırıldı; yerlerine kısa kurallar geldi: Pusula'da renk → dönüş kuralı ve pusula gülü, Şalterler'de "yanan gösterge varsa sağdan sola uygula", Bağlantı Panosu'nda "3+ pilde üçgen ile kare yer değiştirir", Şifre Çözücü'de numaralı alfabe şeridi ve "geri say" kuralı, Kablolar'da tek satırlık ✔/✘ kuralları. Kural tabloları hâlâ oyunun kullandığı aynı veriden üretilir ve testler kuralı metindeki gibi uygulayıp oyunla karşılaştırır.
- **Kılavuzda arama:** `/` ile arama kutusuna geçilir (ör. "hdmi" yazınca portlarla ilgili sayfalar kalır). Okunan sayfa içindekilerde vurgulanır.
- **Duraklatma:** Oda sahibi oyunu duraklatabilir; sayaç, sürekli ilgi isteyen modüller ve olaylar donar.
- **Tur sonu raporu:** Puan, hangi modülün kaçıncı saniyede çözüldüğü ve hangi modülde kaç hata yapıldığı.
- **Rastgele olaylar:** Işıklar söner (fenerle bakılır), bomba sarsılır, alarm çalar, uzmanların kılavuzuna parazit girer, **elektrik dalgalanması** çözülmemiş bir modülün ekranını birkaç saniye karıncalandırır.
- **Skor tablosu:** Oda içi istatistikler, takım puanı; seviye ve tek kişilik zorluk başına en hızlı imha rekorları.
- **Ses tasarımı:** Her etkileşimin kendi sesi var (kablo kesme, şalter, kadran, fiş). Müzik katmanlıdır: süre azaldıkça arpej ve gerilim tonu devreye girer, hata aldıkça tempo artar. Son 10 saniyede bip sesi, lobide yumuşak bir ambiyans çalar. Hepsi kodla üretilir; ana ses, müzik ve efekt seviyeleri ayrı ayarlanır.
- **Erişilebilirlik:** Renk körü etiketleri (renkli parçaların üzerine KI/MA/YE/SA gibi kısaltmalar) ve "efektleri azalt" seçeneği. Yazısız her düğmenin (kablo, sembol, karo, yön) ekran okuyucu adı vardır, Ritim'in deseni yazıyla da okunur, bombanın görünmeyen yüzü odak almaz.
- **Kısayollar:** Boşluk = bombayı çevir, E = kenarlar, M = kılavuz (tek kişilik mod), ok tuşları = imlecin altındaki labirent, ikiz labirent ya da pusula, `/` = kılavuzda ara. Klavyeyle oynamak için Tab ile düğmeler gezilir, Boşluk ya da Enter ile basılır; ok tuşları odaktaki modüle gider.
- **Türkçe + İngilizce:** Arayüz dili kişiye özel, bombadaki kelimelerin dili oda ayarı.
- **Mobil uyumlu kılavuz:** Uzmanlar kılavuzu telefondan okuyabilir.
- **Sağlamlık:** Bozuk ya da kötü niyetli mesajlar sunucuyu çökertmez ve oyunu bozmaz (her olay ve hamle hata yakalamayla işlenir, hamle girdileri sıkı denetlenir). Soket başına hız sınırı mesaj yağdıran istemcileri durdurur. Rekorlar atomik yazılır ve sunucu kapanırken diske kaydedilir.

### Modüller

| Kademe | Modül | Kısaca |
| --- | --- | --- |
| 1 | Kablolar | Kablo sayısı ve en üstteki kablonun rengiyle tablodan kesilecek kablo |
| 1 | Şalterler | Lamba rengi + seri no. → 5 şalterin dizilimi |
| 1 | Renk Izgarası | Baskın renk + pil sayısı → basılacak karolar |
| 1 | Glifler | Sembollerin değerine göre sıralı basma |
| 1 | Pusula | Okun rengine göre yön çevirme, 4 aşama |
| 2 | Labirent | Görünmez duvarlı labirentte yön tarifi |
| 2 | Terazi | Nesnelerin ağırlığı (bakır = iki kat) + pil → 1/2/4/8/16'lık ağırlıklarla dengeleme |
| 2 | Bağlantı Panosu | Renkli fişleri doğru şekilli prizlere takma |
| 2 | Asansör | Acil ve normal çağrıları kurallara göre doğru sırayla karşılama |
| 2 | Renk Karmaşası | Kelime/mürekkep/arka plan karmaşası, 3 aşama |
| 2 | Kasa | Kasa bilgilerinden 3 haneli şifre hesaplama |
| 2 | Manometreler | Üç göstergeyi okuyup doğru vanayı açma, 2 aşama |
| 3 | Ritim | Yanıp sönen desenden rakam, sayaca göre zamanlı basma |
| 3 | Şifre Çözücü | Harfleri kaydırılmış kodu çözüp çıkan kelimenin kanal numarasına basma (numaralar yalnızca kılavuzda) |
| 3 | Mantık Kapıları | Şekilli kapılardan (turuncu = ters) geçen devrenin çıkışını istenen hâle getirme |
| 3 | Dişli Kutusu | Motor hızı/yönü, değen dişliler, düz/çapraz kayış ve diş oranlarıyla en sağdaki dişlinin yönünü ve devrini bulma |
| 3 | Sayı Yolu | 4×4 rakam tablosunda rakamın gösterdiği yöne adım adım yürüme (kenardan sarma, port kuralı), 2 aşama |
| 3 | Kod Kırıcı | 5 renkten 4'lü gizli kodu 6 denemede bulma; ▲/● işaretlerinin anlamı çerçeve rengine göre değişir |
| 3 | Resim Bulmacası | 5×5 sayılı resim bulmacasını (nonogram) mantıkla çözüp lambaya göre aynalayarak, ters çevirerek ya da baş aşağı girme |
| 3 | Işık Paneli | Sembolün hedef desenine (yanan gösterge varsa tersine) ulaşma; her basış komşuları da değiştirir, kılavuz "ışık kovalama" yöntemini verir |
| 3 | Sesteş | Birbirine çok benzeyen kelimeleri doğru tarif etme, 3 aşama |
| 4 | Direnç Devresi | Renk bantlarından direnç değerleri, seri/paralel düzen, Ohm yasasıyla ana akım (mA); yanan gösterge gerilimi iki katına çıkarır |
| 4 | İkiz Labirent | Görünmez duvarlı iki labirentte iki nokta aynı oklarla birlikte hareket eder (yanan gösterge varsa sağdaki ayna); duvarda bekleyen nokta, hamle sınırı |
| ⏱ | Soğutucu | Kodun rakamlarına göre A/B/C |
| ⏱ | Parola | Soru kelimesinin cevabı |
| ⏱ | Telsiz | Çağrı kodunun kanalını ayarlayıp gönderme |
| ⏱ | Doğrulama | Lambanın rengine göre iki haneli sayıyı dönüştürme |
| ⏱ | Basınç Vanası | Basınç yeşil bölgedeyken tahliye (dikkat ister) |

## Hızlıca çalıştırma (kendi bilgisayarında)

Node.js 20 veya üstü gerekir.

```bash
npm install
```

```bash
npm start
```

Ardından tarayıcıda `http://localhost:3000` adresini aç. Aynı Wi-Fi'daki arkadaşların `http://<bilgisayarının-yerel-IP'si>:3000` adresinden bağlanabilir. Arkadaşın yoksa ana sayfadaki **Tek başına oyna** düğmesiyle oynayabilirsin. Çok oyunculu akışı tek başına denemek için iki ayrı sekme açman yeterli: bir sekme imhacı, diğeri uzman olur.

## İnternete koyma (Render, ücretsiz)

Arkadaşların farklı evlerdeyse oyunu bir sunucuya koyman gerekir. Depoda bunun için hazır bir `render.yaml` var:

1. [render.com](https://render.com) üzerinde hesap aç ve GitHub hesabını bağla.
2. **New → Blueprint** seç ve bu depoyu göster. Render `render.yaml` dosyasını okuyup servisi kendisi kurar.
3. Kurulum bitince `https://bombe-xxxx.onrender.com` gibi bir adres alırsın. Oda kurup davet bağlantısını arkadaşlarına gönder.

Notlar:

- Ücretsiz plan 15 dakika boyunca kimse bağlanmazsa uykuya geçer. İlk açılış bu yüzden 30–60 saniye sürebilir.
- Rekorlar `data/records.json`, odalar `data/rooms.json` dosyasında tutulur. **Ücretsiz planda disk kalıcı değildir:** sunucu uyuyup uyanınca ya da yeni sürüm yayınlanınca ikisi de silinebilir. Süren kampanya yine de kaybolmaz, çünkü oda sahibinin tarayıcısında yedeği vardır. Kalıcı disk bağlarsan `DATA_DIR` ortam değişkeniyle klasörü değiştirebilirsin.
- Bağlantı önizlemesindeki adres Render'da kendiliğinden bulunur. Kendi alan adını kullanıyorsan `PUBLIC_URL` ortam değişkenine yaz (ör. `https://oyun.example.com`).
- WebSocket destekleyen herhangi bir Node.js barındırma servisi (Fly.io, Railway, kendi VPS'in) de çalışır. Komut `npm start`, port `PORT` ortam değişkeninden okunur.

## Nasıl oynanır?

1. Biri **Oda kur** der ve davet bağlantısını paylaşır.
2. Oda sahibi bir seviye, kampanya, serbest mod, tek kişi ya da alıştırma seçer, sonra **Bombayı getir** der. İlk kez oynuyorsanız önce ana sayfadaki **Oynayarak öğren** düğmesine basın, sonra 1. seviyeden başlayın.
3. İmhacı bombayı çevirerek (Boşluk tuşu) ön ve arka yüze, **Kenarlar** görünümünden (E tuşu) seri numarası, pil, gösterge ve portlara bakar ve gördüklerini anlatır.
4. Uzmanlar kılavuzda doğru sayfayı bulur, kasa bilgilerini ortak not defterine yazar ve imhacıya ne yapacağını söyler.
5. Her yanlış hamle bir hata yazdırır ve sayacı %25 hızlandırır. Hata hakkı biterse ya da süre dolarsa... 💥

Kural: İmhacı kılavuza bakmaz. Oyun buna güvenir. Kılavuz her oyuncunun tarayıcısında çalıştığı için hile tamamen dürüstlüğe kalmış.

## Proje yapısı

```
server/            Node.js sunucusu
  index.js         HTTP + Socket.IO giriş noktası
  rooms.js         odalar, oyuncular, roller, kılavuz paylaştırma
  game.js          bir bomba turu: sayaç, hatalar, sürekli ilgi isteyen modüller, olaylar
  store.js         odaların ve kampanyaların diske yazılması (atomik)
  page.js          ana sayfanın bağlantı önizleme etiketleri
  leaderboard.js   seviye ve tek kişilik rekorlar (JSON dosyası, atomik yazılır)
shared/            sunucu ve tarayıcının ortak kullandığı kurallar
  modules/         her modülün üretimi, görünümü ve doğrulaması
  icons.js         bomba ile kılavuzun ortak çizimleri (kapılar, terazi nesneleri)
  campaign.js      kampanya bölümleri, koşullar ve zorluklar
  edgework.js      seri no., piller, göstergeler, portlar
  levels.js        seviyeler ve serbest mod sınırları
public/            tarayıcı tarafı (derleme adımı yok)
  js/modules/      modüllerin bomba üzerindeki çizimi
  js/manual/       kılavuz sayfaları (TR/EN)
  js/bomb.js       imhacı ekranı (tek kişilik modda kılavuz paneli de burada)
  js/expert.js     uzman ekranı
  js/lobby.js      lobi: modlar, seviyeler, ayarlar, skor tablosu
  js/tutorial.js   etkileşimli eğitim
  js/records.js    tarayıcıda tutulan modül istatistikleri ve kampanya yedeği
  js/dialog.js     sayfa içi onay pencereleri
  js/i18n.js       arayüz metinleri (TR/EN)
  css/             stiller (sıra önemli: index.html'deki sırayla yüklenir)
test/              birim ve entegrasyon testleri
  solver.js        her modül için doğru hamleyi üreten test çözücüsü
e2e/               gerçek tarayıcı testleri (Playwright)
tools/             önizleme görselini ve simgeleri üreten betik
```

Kılavuzdaki tablolar (kablo kuralları, şalter dizilimleri, glif değerleri, labirentler) oyunun kullandığı aynı veriden üretilir. Bu yüzden kılavuz ile oyun mantığı birbirinden kopamaz.

## Testler

```bash
npm test
```

Testler her modülün yüzlerce rastgele bombada doğru hamlelerle hatasız çözüldüğünü, kılavuzdaki kuralların (metinde yazıldığı gibi bağımsız uygulanınca) oyunla aynı sonucu verdiğini, bombada gereksiz modül tekrarı olmadığını, seviye eğrisinin düzgün arttığını, yanlış hamlelerin hata yazdırdığını, imhacıya giden görünümde çözüm bilgisi bulunmadığını ve her seviyenin tanıttığı modüllerin bombada gerçekten çıktığını kontrol eder. Her modüle bozuk hamleler gönderip hiçbirinin hata fırlatmadığını ve durumu bozmadığını da dener. Gerçek soket bağlantılarıyla oda kurma, katılma, kılavuz paylaştırma, kazanma, patlama, hızlanan sayaç, sürekli ilgi isteyen modüller, duraklatma, ortak notlar, puan, yeniden bağlanma, kampanya, tek kişilik mod, bozuk ve kötü niyetli mesajlar ve hız sınırı senaryolarını çalıştırır.

Tarayıcı testleri gerçek Chromium'da eğitimi, alıştırmayı, 28 modülün çizimini ve düğme adlarını, imhacının kopmasını, klavyeyle oynamayı ve telefon görünümünü dener. İlk seferde tarayıcıyı indir:

```bash
npx playwright install chromium
```

```bash
npm run e2e
```

GitHub'a her gönderimde ikisi de kendiliğinden çalışır (`.github/workflows/test.yml`).

## Yeni modül eklemek

1. `shared/modules/<ad>.js`: `generate`, `view`, `action` fonksiyonları (sürekli ilgi isteyen modüller için ayrıca `activate` ve isteğe bağlı `activeFor`). `view` çözümü asla içermemeli. `action` imhacıdan gelen girdiyi denetlemeli: sayılar için `Number.isInteger` ve sınır kontrolü, anahtar adları için `Object.hasOwn` (ör. `"__proto__"` gibi kalıtılmış adlar).
2. `shared/modules/index.js` içinde kaydet, bir zorluk kademesine (`TIERS`) ve tahmini çözüm süresiyle `EFFORT` tablosuna ekle (80 sn ve üstü ağır bulmaca sayılır; kampanya süresi bundan hesaplanır). Bir seviyenin havuzuna girince lobide otomatik olarak "Yeni" rozetiyle tanıtılır. Kampanyada kademeler bölüm bölüm açılır (`shared/campaign.js`); 4. kademe yalnızca son seviyede ve "Uzman" hazır ayarlarında çıkar.
3. `public/js/modules/<ad>.js`: bomba üzerindeki çizim. Tıklanabilir öğelere `data-act='{"...":...}'` eklemen yeterli. Sadece tarayıcıda kalan seçimler için `local()`, her karede çizim için `frame()`, yerinde güncelleme için `update()` kullanılabilir (örnekler: Bağlantı Panosu, Basınç Vanası, Işık Paneli). Bomba ile kılavuzun ortak çizimleri `shared/icons.js` içinde durur.
4. `public/js/manual/<ad>.js`: kılavuz sayfası (Tanıma → Gerekenler → kurallar → Örnek → Dikkat). Ardından `public/js/manual/index.js`, `public/js/manual/common.js` içindeki `NEEDS` (kasa bilgileri) ve `public/js/i18n.js` içindeki modül adlarına ekle. Örnekleri elle değil, modülün kendi fonksiyonlarıyla üret.
5. `test/solver.js` içine çözücüsünü ekle; testler modülü otomatik olarak dener. Kılavuzdaki kuralı metindeki gibi bağımsız uygulayan bir test yazmak, kılavuz ile oyunun ayrışmasını önler.

## Lisans

[MIT](LICENSE)
