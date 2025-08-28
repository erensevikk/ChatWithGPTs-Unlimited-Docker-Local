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
- 📦 Node.js (frontend geliştirme için)
- 🐍 Python 3.8+

### 🐳 Docker Kurulumu

Docker kurulu değilse [Docker resmi sitesinden](https://docs.docker.com/get-docker/) 📥 indirip kurun.

## 🚀 Hızlı Başlangıç

### 1️⃣ Repository'yi klonlayın

```bash
git clone https://github.com/kullaniciadi/ChatWithGPTs.git
cd ChatWithGPTs
```

### 2️⃣ Ortam değişkenlerini ayarlayın

`.env.example` dosyasını kopyalayıp `.env` olarak yeniden adlandırın (bu dosya veritabanı şifresi gibi hassas bilgileri içerir):

```bash
cp .env.example .env
```

**🪟 Windows kullanıcıları için**: Eğer yukarıdaki komut çalışmazsa, dosya gezgininden `.env.example` dosyasını kopyalayıp `.env` olarak yeniden adlandırın.

Ardından `.env` dosyasını bir metin editörü (Notepad, VS Code vb.) ile açıp içindeki değerleri ihtiyaçlarınıza göre düzenleyin.

**⚠️ ÖNEMLİ**: `.env` dosyasındaki veritabanı bilgileri (DB_NAME, DB_USER, DB_PASSWORD) Docker Compose'daki PostgreSQL ayarları ile tamamen aynı olmalıdır. Aksi takdirde backend veritabanına bağlanamaz.

### 3️⃣ Docker servislerini başlatın

Proje klasöründe bulunan `docker-compose.yml` dosyası PostgreSQL ve GPT4Free servislerini otomatik olarak kurar ve çalıştırır.

**🎯 İlk çalıştırmada** gerekli Docker image'ları internet üzerinden indirilecek (yaklaşık 1-2 GB), bu yüzden internet bağlantınızın hızına bağlı olarak birkaç dakika sürebilir:

```bash
docker-compose up -d
```

Bu komut gerekli Docker image'larını otomatik olarak indirir ve şunları başlatır:
- 🗄️ PostgreSQL veritabanı (port 5432)
- 🤖 GPT4Free API servisi (port 8080)

**📊 Veritabanı tabloları**: PostgreSQL başladığında `init.sql` dosyasındaki tablolar (chat, message vb.) otomatik olarak oluşturulacaktır.

**🔌 PostgreSQL Bağlantı Ayarları**: Docker Compose, `.env` dosyasındaki veritabanı bilgilerini (DB_NAME, DB_USER, DB_PASSWORD) kullanarak PostgreSQL'i yapılandıracaktır. Bu bilgilerin backend ile uyumlu olması için `.env` dosyasında doğru ayarlandığından emin olun.

**✨ Not**: Sonraki çalıştırmalarda image'lar zaten mevcut olduğu için hızlı başlayacaktır.

### 4️⃣ Backend'i çalıştırın

🐍 Python backend'i çalıştırmak için önce sanal bir Python ortamı oluşturun (bu, sistem Python'unuzla karışmaması için önemlidir):

```bash
# Python sanal ortamı oluşturun (sadece ilk seferde yapılır)
python -m venv venv

# Sanal ortamı aktifleştirin
source venv/bin/activate  # 🐧 Linux/Mac kullanıcıları için
# venv\Scripts\activate   # 🪟 Windows kullanıcıları için
```

**✅ Sanal ortam aktif olduğunda** terminal/komut satırının başında `(venv)` yazısı görünecektir.

Şimdi gerekli Python paketlerini yükleyin:

```bash
# requirements.txt dosyasından tüm gerekli paketleri otomatik yükler
pip install -r requirements.txt
```

Bu komut çalışması biraz sürebilir, tüm Python kütüphanelerini indirecek. ⏳

Son olarak backend'i başlatın:

```bash
# Flask backend sunucusunu başlatır (genellikle port 5000'de çalışır)
python backendapi.py
```

**🚨 Bu terminal penceresi açık kalmalı!** Backend çalışırken bu pencereyi kapatmayın.

### 5️⃣ Frontend'i çalıştırın

**🆕 Yeni bir terminal/komut satırı penceresi açın** (backend çalışırken diğer pencere açık kalmalı).

⚛️ React frontend'i için gerekli Node.js paketlerini yükleyin:

```bash
# package.json dosyasından tüm gerekli Node.js paketlerini yükler
npm install
```

Bu komut `node_modules` klasörü oluşturacak ve gerekli tüm paketleri indirecek (biraz sürebilir). 📦

Frontend'i başlatın:

```bash
# React development server'ını başlatır (genellikle port 3000'de)
npm run dev
```

Bu komut çalıştıktan sonra otomatik olarak tarayıcınızda http://localhost:3000 açılacaktır. 🌐

**🚨 Bu terminal penceresi de açık kalmalı!** Frontend çalışırken bu pencereyi kapatmayın.

## 🌐 Erişim Noktaları

- **💻 Frontend**: http://localhost:3000
- **🔧 Backend API**: http://localhost:5000
- **🤖 GPT4Free API**: http://localhost:8080

## 🔧 Teknik Detaylar

### 🛠️ API Endpoints

- `POST /api/create-chat` - 🆕 Yeni sohbet oluştur
- `GET /api/chats` - 📋 Sohbet listesi
- `GET /api/chat/<chat_id>` - 💬 Sohbet mesajları
- `POST /api/ask-gpt` - 🤖 GPT'ye soru sor
- `POST /api/save-partial-message` - ⌨️ Typewriter mesaj kaydet
- `DELETE /api/delete-chat/<chat_id>` - 🗑️ Sohbet sil

## 🐳 Docker Compose Servisleri

Projede bulunan `docker-compose.yml` dosyası aşağıdaki servisleri içerir:

- **🗄️ PostgreSQL**: Sohbet geçmişi ve kullanıcı verilerini saklar
- **🤖 GPT4Free**: Ücretsiz AI model erişimi sağlar

## 📊 Veritabanı Yönetimi

Sohbet geçmişi PostgreSQL'de saklanır. Otomatik başlık oluşturma özelliği ile sohbetler anlamlı başlıklarla organize edilir. 📁

## ⚠️ Sorumluluk Reddi

Bu projede kullanılan yapay zeka çıktıları GPT4Free üzerinden sağlanmaktadır. Çıktıların doğruluğu, güvenilirliği ve kullanımıyla ilgili tüm sorumluluk GPT4Free'ye aittir. Bu projede kullanılan yapay zeka yanıtları GPT4Free altyapısı aracılığıyla elde edilmektedir. Her türlü doğruluk, güvenlik ve yasal uygunluk GPT4Free'nin kendi sorumluluğu altındadır.

## 🛠️ Sorun Giderme

### 🛑 Docker servislerini durdurma
```bash
docker-compose down
```

### 📝 Logları görüntüleme
```bash
docker-compose logs -f
```

### 🔄 Veritabanını sıfırlama
```bash
docker-compose down -v
docker-compose up -d
```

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

💡 **Artık kendi GPT sohbet uygulamanı kurmak için tek ihtiyacın bu proje!** Kur, çalıştır ve GPT gücünü özgürce kullan. 🚀