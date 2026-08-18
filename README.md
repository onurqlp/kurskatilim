# AYDA Dil Akademisi – Kursa Katılım Belgesi Oluşturucu

AYDA Dil Akademisi için Türkçe ve Almanca kursa katılım belgesi hazırlayan, tamamen tarayıcı içinde çalışan statik bir web uygulamasıdır. Kurulum, derleme, Node.js, npm, sunucu, veritabanı veya üyelik gerektirmez.

## Dosya yapısı

    /
    ├── index.html
    ├── styles.css
    ├── app.js
    ├── README.md
    └── assets/
        ├── README-assets.txt
        ├── logo.png   (isteğe bağlı)
        ├── imza.png   (isteğe bağlı)
        └── kase.png   (isteğe bağlı)

PDF için haricî bir kütüphane kullanılmaz. Tarayıcının yazdırma penceresindeki “PDF olarak kaydet” seçeneği kullanıldığı için vendor klasörüne ihtiyaç yoktur.

## Kullanım

1. index.html dosyasını modern bir tarayıcıda açın.
2. Kursiyer, kurs ve belge alanlarını doldurun.
3. Türkçe, Almanca veya iki dilli çıktı seçin.
4. PDF / Yazdır düğmesine basın.
5. Açılan yazdırma penceresinde yazıcıyı seçin veya hedef olarak “PDF olarak kaydet” seçeneğini kullanın.

Doğru renkler için tarayıcının yazdırma ayarlarında “Arka plan grafikleri” seçeneğini etkinleştirin. Uygulama A4, kenar boşluksuz ve seçilen dil sayısı kadar sayfa üretecek şekilde hazırlanmıştır.

## Kurumsal görseller

İsteğe bağlı görselleri assets klasörüne şu adlarla ekleyin:

- logo.png
- imza.png
- kase.png

Bu dosyalar bulunursa otomatik kullanılır. Bulunmazsa logo için kurumsal metin, imza için boş imza çizgisi ve kaşe için boş kaşe alanı gösterilir. Formdaki yükleme düğmeleriyle seçilen görseller yalnızca açık tarayıcı oturumunda kullanılır; herhangi bir yere yüklenmez ve kalıcı forma kaydedilmez.

Şeffaf arka planlı PNG önerilir. Ayrıntılı ölçü önerileri assets/README-assets.txt dosyasındadır.

## GitHub Pages yayını

1. Bu klasördeki dosyaları GitHub reposunun ana dizinine yükleyin.
2. GitHub reposunda Settings → Pages bölümünü açın.
3. Source için “Deploy from a branch” seçin.
4. Ana dalı ve kök dizini seçip kaydedin.

Tüm yollar görecelidir. Uygulama hem kullanıcı/organizasyon sayfasında hem de proje alt dizininde çalışır.

## Gizlilik ve güvenlik

- Form verileri hiçbir sunucuya, API'ye veya haricî hizmete gönderilmez.
- Analytics, takip pikseli, reklam kodu, uzaktan font, CDN ve üçüncü taraf betik yoktur.
- Kişisel bilgiler URL'ye veya query string içine yazılmaz.
- “Bu formu bu cihazda geçici olarak hatırla” seçeneği varsayılan olarak kapalıdır.
- Hatırlama açılırsa form verileri yalnızca o tarayıcının localStorage alanına kaydedilir.
- Hatırlama kapatıldığında veya form temizlendiğinde yerel kayıt kaldırılır.
- Oturumda seçilen logo, imza ve kaşe görselleri localStorage alanına kaydedilmez.
- İçerik Güvenlik Politikası ağ bağlantılarını ve haricî kaynakları engeller.

Ortak veya paylaşılan bir bilgisayarda hatırlama seçeneğini açmayın. İş bittikten sonra “Formu temizle” düğmesini kullanın.

## Desteklenen davranışlar

- Türkçe belge, Almanca belge veya iki sayfalı TR + DE çıktı
- Canlı A4 önizleme
- A1–C2 seçimine göre iki dilde otomatik kurs adı
- Tarihlerden otomatik hafta hesabı
- Ders günlerinin Almancaya otomatik çevrilmesi
- İsteğe bağlı katıldığı ders saati satırı
- Dosya yoksa güvenli logo, imza ve kaşe fallback'leri
- 11 rakam T.C. Kimlik No kontrolü
- Tarih ve ders saati tutarlılık kontrolleri
- Mobil, klavye ve ekran okuyucu kullanımına uygun form yapısı

## Tarayıcı desteği

Güncel Chrome, Edge, Firefox ve Safari sürümleri önerilir. PDF çıktısının görünümü tarayıcının yazdırma motoruna göre çok küçük farklılıklar gösterebilir.

## Kurum bilgileri

AYDA Dil Akademisi  
Kızılay Mah. Necatibey Cad. 17/7 Çankaya / Ankara  
Tel: 0312 911 25 03  
Mobil: 0540 911 25 03 · 0540 912 25 03  
https://www.aydadil.com/

