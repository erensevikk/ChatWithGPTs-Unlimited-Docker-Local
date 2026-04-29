# 🚀 ChatWithGPTs

**Modern, ücretsiz ve kendi kontrolünde GPT sohbet uygulaması** 

ChatWithGPTs, GPT4Free servisini kullanarak tamamen ücretsiz bir ChatGPT klonu sunar. React frontend, Flask backend ve PostgreSQL ile gelişmiş sohbet deneyimi. 🎯

## 🔥 Özellikler

**🤖 GPT4Free Entegrasyonu: Ücretsiz Limitsiz Yapay Zeka Erişimi** - Herhangi bir API anahtarı veya ödeme gerektirmeden birden fazla AI modeline ücretsiz ve limitsiz erişim sağlar.

### 🧠 Kullanılabilir Yapay Zekâlar
* 🎨 Pollinations AI
* 💬 Chatai
* 🎭 Opera Aria
* 🔥 Microsoft Copilot
* ⚡ DeepInfra
* ☁️ Cloudflare AI

**🗄️ PostgreSQL Veritabanı: Kalıcı veri saklama** ile birlikte tüm sohbet geçmişiniz güvenli bir şekilde saklanır ve istediğiniz zaman erişebilirsiniz.

## 📸 Ekran Görüntüleri

<p style="font-size: 15px;"><strong>Arayüz:</strong></p>
<img src="docs/Screenshots/arayuz.png" width="900px">

<p style="font-size: 15px;"><strong>Yapay Zeka İstek Atma:</strong></p>
<img src="docs/Screenshots/ask-gpt-python.png" width="900px">

## ⚡ Hızlı Başlangıç

### 📋 Gereksinimler

- 🐳 Docker ve Docker Compose

## 🚀 Kurulum (Write Once, Run Anywhere)

Proje tamamen **Docker Compose** ile kapsüllenmiştir. Kendi bilgisayarınıza Node.js, Python veya PostgreSQL kurmanıza gerek yoktur. Tek komutla tüm mikroservis mimarisi ayağa kalkar.

### 1️⃣ Repository'yi klonlayın

```bash
git clone https://github.com/erensevikk/ChatWithGPTs.git
cd ChatWithGPTs
```

### 2️⃣ Ortam değişkenlerini ayarlayın

`.env.example` dosyasını kopyalayıp `.env` olarak yeniden adlandırın:

```bash
cp .env.example .env
```

**🪟 Windows kullanıcıları için**: Dosya gezgininden `.env.example` dosyasını kopyalayıp `.env` olarak yeniden adlandırın.

`.env` dosyasını düzenleyin:
```env
DB_NAME=chatwithgpts
DB_USER=postgres  
DB_PASSWORD=your_password_here
```

### 3️⃣ Docker ile tek komutla çalıştırın

```bash
docker-compose up -d --build
```

Bu komut şunları yapar:
- 🔄 Backend ve Frontend için izole Docker imajlarını derler
- 🗄️ **postgres**: PostgreSQL veritabanını başlatır ve kalıcı bir volume oluşturur
- 🤖 **gpt4free**: Orijinal GPT4Free API servisini başlatır
- 🐍 **backend**: Flask API'yi başlatıp veritabanına bağlanır
- ⚛️ **frontend**: React arayüzünü ayağa kaldırıp backend'e bağlar

**✅ Hepsi bu kadar!** Tek komutla tüm uygulama izole bir network içinde çalışmaya başlar.

## 🌐 Erişim Noktaları

Kurulum tamamlandıktan sonra:

- **💻 Frontend (Ana Uygulama)**: http://localhost:5173
- **🐍 Backend API**: http://localhost:5000
- **🤖 GPT4Free API**: http://localhost:8080
- **🗄️ PostgreSQL**: localhost:5432

## 🔧 Teknik Detaylar

### 🐳 Mikroservis Mimarisi
Proje, her biri kendi işinden sorumlu 4 bağımsız container'dan oluşur:
- **`postgres`**: Resmi PostgreSQL 15 imajı. Veriler `postgres_data` volume'u ile kalıcı hale getirilir.
- **`gpt4free`**: Resmi `hlohaus789/g4f:latest` imajı. Dış dünyadaki AI sağlayıcılarıyla iletişim kurar (Port 8080).
- **`backend`**: Python 3.11 tabanlı, hafif Flask servisi. Kendi Dockerfile'ı ile build edilir (Port 5000). İçerisinde otomatik model retry (tekrar deneme) mekanizması barındırır.
- **`frontend`**: Node 20 tabanlı React uygulaması. Kendi Dockerfile'ı ile build edilir (Port 5173).

### 🛠️ API Endpoints

- `POST /api/create-chat` - 🆕 Yeni sohbet oluştur
- `GET /api/chats` - 📋 Sohbet listesi
- `GET /api/chat/<chat_id>` - 💬 Sohbet mesajları
- `POST /api/ask-gpt` - 🤖 GPT'ye soru sor
- `POST /api/save-partial-message` - ⌨️ Typewriter mesaj kaydet
- `DELETE /api/delete-chat/<chat_id>` - 🗑️ Sohbet sil

### 📊 Veritabanı Yapısı

**chat_title tablosu:**
```sql
- chat_id (TEXT PRIMARY KEY)
- title (TEXT)
- created_at (TIMESTAMP)
```

**chat_logs tablosu:**
```sql
- id (SERIAL PRIMARY KEY)
- chat_id (TEXT)
- message (TEXT)
- answer (TEXT) 
- gpt_name (TEXT)
- created_at (TIMESTAMP)
```

## 🛠️ Geliştirme ve Yönetim

### 🔍 Logları görüntüleme
Tüm sistemi izlemek için:
```bash
docker-compose logs -f
```
Sadece belirli bir servisi izlemek için:
```bash
docker logs backend -f
docker logs gpt4free -f
```

### 🛑 Servisleri durdurma
```bash
docker-compose down
```

### 🔄 Yeniden başlatma ve Güncelleme
```bash
docker-compose down
docker-compose up -d --build
```

### 🗑️ Veritabanını sıfırlama (Dikkat: Veriler silinir!)
```bash
docker-compose down -v
docker-compose up -d
```

## 🐛 Sorun Giderme

### Container başlamıyor
```bash
docker-compose ps
```
Hangi servisin çalışmadığını görüp loglarına bakabilirsiniz: `docker logs <container_adi>`

### Frontend'e erişemiyorum
- http://localhost:5173 adresini kontrol edin.
- `docker logs frontend` komutu ile Vite sunucusunun hatalarını inceleyin.

### Veritabanı bağlantı hatası
- `.env` dosyasındaki DB bilgilerini kontrol edin.
- `docker logs backend` loglarında "Connection refused" görüyorsanız veritabanı tam ayağa kalkmamış olabilir, biraz bekleyip sayfayı yenileyin.

### GPT yanıt vermiyor veya 500 hatası veriyor
- GPT4Free ücretsiz sağlayıcılar (providers) kullanır. Zaman zaman sağlayıcılar geçici olarak hizmet dışı kalabilir. Backend, başarısız denemelerde otomatik olarak farklı bir modelle tekrar dener (Max 5 retry).
- Manuel test etmek için: http://localhost:8080

## ⚠️ Sorumluluk Reddi

Bu projede kullanılan yapay zeka çıktıları GPT4Free üzerinden sağlanmaktadır. Çıktıların doğruluğu, güvenilirliği ve kullanımıyla ilgili tüm sorumluluk GPT4Free'ye aittir.

## 🤝 Katkıda Bulunma

1. 🍴 Fork edin
2. 🌟 Feature branch oluşturun (`git checkout -b feature/yeni-ozellik`)
3. 💾 Değişikliklerinizi commit edin (`git commit -m 'Yeni özellik eklendi'`)
4. 📤 Branch'inizi push edin (`git push origin feature/yeni-ozellik`)
5. 🔄 Pull Request oluşturun

## 📄 Lisans

Bu proje GPT4Free servisini kullanmaktadır. GPT4Free GNU General Public License v3.0 ile lisanslanmıştır.

ChatWithGPTs kendi kodları için MIT Lisansı kullanır.

---

💡 **Artık kendi GPT sohbet uygulamanı tek komutla kurabilirsin!** `docker-compose up -d` ile başla, GPT gücünü özgürce kullan. 🚀
