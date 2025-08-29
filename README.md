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

## 🚀 Kurulum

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
docker-compose up -d
```

Bu komut şunları yapar:
- 🔄 Gerekli Docker image'larını indirir (ilk seferde 1-2 dakika sürebilir)
- 🗄️ PostgreSQL veritabanını başlatır
- 📊 Veritabanı tablolarını otomatik oluşturur
- 🤖 GPT4Free API servisini başlatır
- 🐍 Flask backend'i başlatır
- ⚛️ React frontend'i başlatır
- 🌐 Supervisor ile tüm servisleri yönetir

**✅ Hepsi bu kadar!** Tek komutla tüm uygulama hazır.

## 🌐 Erişim Noktaları

Kurulum tamamlandıktan sonra:

- **💻 Frontend (Ana Uygulama)**: http://localhost:5173
- **🐍 Backend API**: http://localhost:5000
- **🤖 GPT4Free API**: http://localhost:8080
- **🗄️ PostgreSQL**: localhost:5432

## 🔧 Teknik Detaylar

### 🐳 Container İçeriği
Tek Docker container içinde çalışan servisler:
- **PostgreSQL 15**: Veritabanı sunucusu
- **GPT4Free Flask**: AI API servisi (port 1337)
- **Backend Flask**: Uygulama API'si (port 5000) 
- **React + Vite**: Frontend dev server (port 5173)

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

## 🛠️ Geliştirme

### 🔍 Logları görüntüleme
```bash
docker-compose logs -f
```

### 🛑 Servisleri durdurma
```bash
docker-compose down
```

### 🔄 Yeniden başlatma
```bash
docker-compose down
docker-compose up -d
```

### 🗑️ Veritabanını sıfırlama
```bash
docker-compose down -v
docker-compose up -d
```

## 🐛 Sorun Giderme

### Container başlamıyor
```bash
# Detaylı logları kontrol edin
docker-compose logs chatwithgpts
```

### Frontend'e erişemiyorum
- http://localhost:5173 adresini kontrol edin
- Container'ın tüm portlarının açık olduğunu doğrulayın

### Veritabanı bağlantı hatası
- `.env` dosyasındaki DB bilgilerini kontrol edin
- PostgreSQL'in başladığını doğrulayın: `docker-compose logs chatwithgpts`

### GPT yanıt vermiyor
- GPT4Free servisinin çalıştığını kontrol edin: http://localhost:8080
- İnternet bağlantınızı kontrol edin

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