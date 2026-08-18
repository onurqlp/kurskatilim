# AYDA Dil Akademisi – Kursa Katılım Belgesi Oluşturucu

AYDA Dil Akademisi için Türkçe ve Almanca kursa katılım belgesi hazırlayan, tamamen tarayıcı içinde çalışan statik bir web uygulamasıdır. Kurulum, derleme, Node.js, npm, sunucu, veritabanı veya üyelik gerektirmez.

## Dosya yapısı

    /
    ├── index.html
    ├── styles.css
    ├── app.js
    ├── README.md
    └── .nojekyll

PDF için haricî bir kütüphane kullanılmaz. Tarayıcının yazdırma penceresindeki “PDF olarak kaydet” seçeneği kullanıldığı için vendor klasörüne ihtiyaç yoktur.

## Kullanım

1. index.html dosyasını modern bir tarayıcıda açın.
2. Gerekirse “Öğrenciden bilgi iste” alanındaki hazır mesajı kopyalayıp öğrenciye gönderin.
3. Kursiyer, kurs ve belge alanlarını doldurun. Birden fazla seviye ve özel ders birlikte seçilebilir.
4. TR + DE belge oluştur düğmesine basın.
5. PDF / Yazdır düğmesine basın.
6. Açılan yazdırma penceresinde yazıcıyı seçin veya hedef olarak “PDF olarak kaydet” seçeneğini kullanın.

Her çıktı daima iki A4 sayfadan oluşur: ilk sayfa Türkçe, ikinci sayfa Almancadır. Doğru renkler için tarayıcının yazdırma ayarlarında “Arka plan grafikleri” seçeneğini etkinleştirin.

## Canva düzenlemesi

Belge, PDF alındıktan sonra Canva'da logo, imza ve kaşe eklenebilmesi için sade metin logo, boş imza çizgisi ve boş kaşe alanıyla hazırlanır. Uygulamada görsel yükleme alanı bulunmaz.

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
- İçerik Güvenlik Politikası ağ bağlantılarını ve haricî kaynakları engeller.

Ortak veya paylaşılan bir bilgisayarda hatırlama seçeneğini açmayın. İş bittikten sonra “Formu temizle” düğmesini kullanın.

## Desteklenen davranışlar

- Her zaman iki sayfalı Türkçe + Almanca çıktı
- Düzenlenebilir öğrenci bilgi talebi ve tek tıkla kopyalama
- Canlı A4 önizleme
- Aynı belgede birden fazla A1–C2 seviyesi seçimi
- Bire bir özel ders seçeneği
- Başlayacak kursa kayıtlı, devam ediyor ve tamamlandı durumları
- Seviye ve özel ders seçimine göre iki dilde otomatik kurs adı
- Tarihlerden otomatik hafta hesabı
- Ders günlerinin Almancaya otomatik çevrilmesi
- Canva düzenlemesi için boş imza ve kaşe alanları
- 11 rakam T.C. Kimlik No kontrolü
- Tarih tutarlılık kontrolü
- Mobil, klavye ve ekran okuyucu kullanımına uygun form yapısı

## Tarayıcı desteği

Güncel Chrome, Edge, Firefox ve Safari sürümleri önerilir. PDF çıktısının görünümü tarayıcının yazdırma motoruna göre çok küçük farklılıklar gösterebilir.

## Kurum bilgileri

AYDA Dil Akademisi  
Kızılay Mah. Necatibey Cad. 17/7 Çankaya / Ankara  
Tel: 0312 911 25 03  
Mobil: 0540 911 25 03 · 0540 912 25 03  
https://www.aydadil.com/
