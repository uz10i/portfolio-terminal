# Portfolio Terminal — Kişisel Portföy & Analiz Platformu

Koyu/premium temalı, altın aksanlı kişisel yatırım portföyü yönetim ve analiz terminali. Lokal çalışır, ileride çok kullanıcılı bir ürüne dönüştürülebilir mimaride tasarlanmıştır.

---

## Özellikler (MVP)

- **Genel Bakış (Dashboard):** Net özsermaye, günlük P&L, toplam getiri, marj borcu, tema dağılımı
- **Portföyler:** Sahip bazlı + birleşik pozisyon tablosu, lot bazlı giriş
- **Kredili İşlemler (Marj):** Brüt değer, marj borcu, net özsermaye hesaplama, kaldıraçlı ETF desteği
- **Hisse Analizleri:** CRUD, Üç Senaryo (bull/base/bear), tez kırıcı sinyaller, Markdown editör
- **İzleme Listesi:** Tema bazlı gruplu, canlı fiyat
- **Haber Bülteni:** X hesapları/RSS kaynak yönetimi, hedef fiyat uyarıları

---

## Teknoloji

| Katman | Teknoloji |
|--------|-----------|
| Frontend | React + TypeScript + Vite + TailwindCSS |
| Backend | Python FastAPI |
| Veritabanı | SQLite + SQLAlchemy ORM |
| Fiyat Verisi | yfinance (ücretsiz, ~15dk gecikme) |
| Stil | Koyu premium tema, Fraunces (serif), JetBrains Mono |

---

## Kurulum

### Gereksinimler

- Python 3.10+
- Node.js 18+
- pnpm (veya npm/yarn)

### 1. Backend Kurulumu

```bash
cd backend

# Sanal ortam (opsiyonel ama önerilir)
python3 -m venv venv
source venv/bin/activate

# Bağımlılıklar
pip install fastapi uvicorn sqlalchemy yfinance python-dotenv aiohttp pydantic

# .env dosyasını düzenle (gerekirse)
cp .env.example .env

# Çalıştır
uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

### 2. Frontend Kurulumu

```bash
cd frontend

# Bağımlılıklar
pnpm install

# Geliştirme sunucusu
pnpm dev
```

### 3. Erişim

- Frontend: http://localhost:3000
- Backend API: http://localhost:8000
- API Docs (Swagger): http://localhost:8000/docs

---

## Kullanım

### İlk Adımlar

1. Uygulama açıldığında "Ben" ve "Annem" sahipleri otomatik oluşturulmuştur.
2. **Portföyler** sayfasından "Lot Ekle" ile pozisyon girin.
3. **Hisse Analizleri** sayfasından analiz oluşturup hedef fiyat girin.
4. **İzleme Listesi**'ne takip etmek istediğiniz tickerları ekleyin.
5. **Haber Bülteni** sayfasından X hesaplarınızı kaynak olarak ekleyin.

### Lot Ekleme

Her alım bir "lot" olarak tutulur:
- **Sahip:** Ben veya Annem
- **Ticker:** Hisse sembolü (örn. META, NVDA)
- **Adet:** Kaç adet alındı
- **Alış Fiyatı:** Birim fiyat
- **Tema:** AI Altyapı, Bitcoin/Mining, Otonom/EV, Güç Altyapısı, Fintech, Tech, Makro/Likidite
- **Finansman:** Nakit veya Marj (marjsa borç tutarı girilir)

### Marj Mantığı

- Marjla alınan pozisyonlar güncel fiyatıyla gösterilir
- Borç tutarı ayrı satırda gösterilir
- Net özsermaye = Brüt değer - Toplam marj borcu
- Kaldıraçlı ETF'ler (örn. METU 2x): borç satırı YOK, sadece etiket

---

## API Endpoints

| Endpoint | Metod | Açıklama |
|----------|-------|----------|
| `/api/owners/` | GET, POST | Sahip yönetimi |
| `/api/lots/` | GET, POST | Lot yönetimi |
| `/api/lots/{id}` | PUT, DELETE | Lot güncelleme/silme |
| `/api/portfolio/summary` | GET | Portföy özeti |
| `/api/portfolio/dashboard` | GET | Dashboard verisi |
| `/api/portfolio/fx-rate` | GET | Döviz kuru |
| `/api/analyses/` | GET, POST | Analiz CRUD |
| `/api/analyses/{id}` | GET, PUT, DELETE | Tekil analiz |
| `/api/watchlist/` | GET, POST | İzleme listesi |
| `/api/watchlist/with-prices` | GET | Fiyatlı izleme listesi |
| `/api/news/sources` | GET, POST | Haber kaynakları |
| `/api/news/items` | GET | Haber öğeleri |
| `/api/news/alerts` | GET | Hedef fiyat uyarıları |
| `/api/instruments/` | GET, POST | Enstrüman yönetimi |

---

## Proje Yapısı

```
portfolio-terminal/
├── backend/
│   ├── app/
│   │   ├── main.py              # FastAPI uygulama
│   │   ├── models/
│   │   │   ├── database.py      # DB bağlantısı
│   │   │   └── models.py        # SQLAlchemy modelleri
│   │   ├── routers/
│   │   │   ├── owners.py        # Sahip API
│   │   │   ├── lots.py          # Lot API
│   │   │   ├── portfolio.py     # Portföy hesaplamaları
│   │   │   ├── analysis.py      # Analiz CRUD
│   │   │   ├── watchlist.py     # İzleme listesi
│   │   │   ├── news.py          # Haber motoru
│   │   │   └── instruments.py   # Enstrüman yönetimi
│   │   ├── services/
│   │   │   ├── price_service.py # Fiyat çekme (yfinance)
│   │   │   └── portfolio_service.py # Portföy hesaplama
│   │   └── schemas/
│   │       └── schemas.py       # Pydantic şemaları
│   ├── .env                     # Ortam değişkenleri
│   └── portfolio.db             # SQLite veritabanı
├── frontend/
│   ├── src/
│   │   ├── App.tsx              # Router
│   │   ├── components/
│   │   │   └── Layout.tsx       # Sol menü layout
│   │   ├── pages/
│   │   │   ├── Dashboard.tsx    # Genel bakış
│   │   │   ├── Portfolio.tsx    # Portföyler
│   │   │   ├── Margin.tsx       # Kredili işlemler
│   │   │   ├── Analysis.tsx     # Hisse analizleri
│   │   │   ├── Watchlist.tsx    # İzleme listesi
│   │   │   └── News.tsx         # Haber bülteni
│   │   └── services/
│   │       └── api.ts           # API client
│   └── vite.config.ts           # Vite yapılandırma
└── README.md
```

---

## Gelecek Geliştirmeler

- [ ] EUR görünümü (USD→EUR FX toggle)
- [ ] Opsiyon mark otomasyonu
- [ ] Zamanlanmış bülten yenileme (cron)
- [ ] LLM ile haber sentezi (OpenAI entegrasyonu)
- [ ] Broker otomatik içe aktarma
- [ ] Çok kullanıcı + JWT auth
- [ ] Dağıtım (Docker, cloud deploy)
- [ ] Notion göçü (tek seferlik import)

---

## Lisans

Kişisel kullanım. Ticarileştirme hakları saklıdır.
