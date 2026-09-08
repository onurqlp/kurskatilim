# AYDA Dil Akademisi – Kursa Katılım Belgesi Oluşturucu

AYDA Dil Akademisi için Türkçe ve Almanca kursa katılım belgesi hazırlayan, tamamen tarayıcı içinde çalışan statik bir web uygulamasıdır. Kurulum, derleme, Node.js, npm, sunucu, veritabanı veya üyelik gerektirmez.

## Dosya yapısı

    /
    ├── index.html
    ├── styles.css
    ├── app.js
    ├── README.md
    ├── .nojekyll
    ├── vendor/
    │   ├── html2canvas.min.js
    │   └── html2canvas.LICENSE.txt
    └── assets/
        └── logo.png

PDF ve yüksek çözünürlüklü PNG çıktısı tamamen tarayıcı içinde hazırlanır. PNG dönüştürme için html2canvas uygulamanın içinde yerel olarak sunulur; CDN veya haricî ağ isteği kullanılmaz.

## Kullanım

1. index.html dosyasını modern bir tarayıcıda açın.
2. Gerekirse “Öğrenciden bilgi iste” alanındaki hazır mesajı kopyalayıp öğrenciye gönderin.
3. Kursiyer, kurs ve belge alanlarını doldurun. Birden fazla seviye ve özel ders birlikte seçilebilir.
4. TR + DE belge oluştur düğmesine basın.
5. Canva için “TR + DE PNG indir” düğmesini veya yazdırmak için “PDF / Yazdır” düğmesini kullanın.
6. PDF için açılan yazdırma penceresinde hedef olarak “PDF olarak kaydet” seçeneğini kullanın.

Her çıktı daima Türkçe ve Almanca olarak hazırlanır. PNG düğmesi iki ayrı 2480 × 3508 piksel görsel indirir. Dosyalar `AYDA KURSA KATILIM BELGESİ _ Katılımcı İsmi _ TR.png` ve `AYDA KURSA KATILIM BELGESİ _ Katılımcı İsmi _ DE.png` biçiminde otomatik adlandırılır. PDF'de doğru renkler için tarayıcının yazdırma ayarlarında “Arka plan grafikleri” seçeneğini etkinleştirin.

## Canva düzenlemesi

Verilen AYDA logosu belgeye doğrudan yerleştirilmiştir. İmza ve kaşe alanları Canva'da sonradan ekleme yapılabilmesi için boş bırakılır.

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
- Canva için ayrı ayrı indirilen 2480 × 3508 piksel Türkçe ve Almanca PNG dosyaları
- AYDA Ankara Yabancı Dil Akademisi logosu
- Otomatik düzenlenme tarihi; görünür belge numarası kullanılmaz
- İsteğe bağlı “Verileceği kurum” alanı ve iki dilde uyarlanan kapanış metni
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
