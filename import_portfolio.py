import requests

API = "http://127.0.0.1:8000/api/lots/"

# Schema: owner_id, ticker, quantity, purchase_price, purchase_date, currency, theme, financing, debt_amount

lots = [
    # META - nakit alımlar (10 adet, ortalama Feb 18 tarihli)
    {"owner_id": 1, "ticker": "META", "quantity": 10, "purchase_price": 595.82, "purchase_date": "2026-02-18", "theme": "Tech", "financing": "nakit", "debt_amount": 0},
    # META - krediyle alımlar (fotoğraftan)
    {"owner_id": 1, "ticker": "META", "quantity": 2, "purchase_price": 567.0, "purchase_date": "2026-06-11", "theme": "Tech", "financing": "kredi", "debt_amount": 1134.0},
    {"owner_id": 1, "ticker": "META", "quantity": 1, "purchase_price": 594.5, "purchase_date": "2026-06-08", "theme": "Tech", "financing": "kredi", "debt_amount": 594.5},
    {"owner_id": 1, "ticker": "META", "quantity": 1, "purchase_price": 632.5, "purchase_date": "2026-06-01", "theme": "Tech", "financing": "kredi", "debt_amount": 632.5},
    {"owner_id": 1, "ticker": "META", "quantity": 1, "purchase_price": 618.8, "purchase_date": "2026-06-01", "theme": "Tech", "financing": "kredi", "debt_amount": 618.8},
    {"owner_id": 1, "ticker": "META", "quantity": 1, "purchase_price": 601.3, "purchase_date": "2026-06-01", "theme": "Tech", "financing": "kredi", "debt_amount": 601.3},
    {"owner_id": 1, "ticker": "META", "quantity": 1, "purchase_price": 611.0, "purchase_date": "2026-05-27", "theme": "Tech", "financing": "kredi", "debt_amount": 611.0},
    
    # TSLA - 8 adet
    {"owner_id": 1, "ticker": "TSLA", "quantity": 8, "purchase_price": 343.69, "purchase_date": "2026-02-18", "theme": "Otonom/EV", "financing": "nakit", "debt_amount": 0},
    
    # BTC-USD - ~0.034 BTC
    {"owner_id": 1, "ticker": "BTC-USD", "quantity": 0.034, "purchase_price": 72444.53, "purchase_date": "2026-02-18", "theme": "Bitcoin/Mining", "financing": "nakit", "debt_amount": 0},
    
    # NVDA - 9 adet
    {"owner_id": 1, "ticker": "NVDA", "quantity": 9, "purchase_price": 182.64, "purchase_date": "2026-03-05", "theme": "AI Altyapı", "financing": "nakit", "debt_amount": 0},
    
    # IREN - 20 adet
    {"owner_id": 1, "ticker": "IREN", "quantity": 20, "purchase_price": 41.52, "purchase_date": "2026-03-05", "theme": "Bitcoin/Mining", "financing": "nakit", "debt_amount": 0},
    
    # ETH-USD - 0.639 ETH
    {"owner_id": 1, "ticker": "ETH-USD", "quantity": 0.639, "purchase_price": 2900.0, "purchase_date": "2026-02-18", "theme": "Bitcoin/Mining", "financing": "nakit", "debt_amount": 0},
    
    # METU - 49 adet (2x kaldıraçlı ETF)
    {"owner_id": 1, "ticker": "METU", "quantity": 49, "purchase_price": 24.92, "purchase_date": "2026-05-18", "theme": "Tech", "financing": "nakit", "debt_amount": 0},
    
    # AMZN - 4 adet
    {"owner_id": 1, "ticker": "AMZN", "quantity": 4, "purchase_price": 200.0, "purchase_date": "2026-02-18", "theme": "Tech", "financing": "nakit", "debt_amount": 0},
    
    # NVDL - 8 adet (1.5x kaldıraçlı ETF)
    {"owner_id": 1, "ticker": "NVDL", "quantity": 8, "purchase_price": 105.5, "purchase_date": "2026-06-01", "theme": "AI Altyapı", "financing": "nakit", "debt_amount": 0},
    
    # KLAR - 47 adet
    {"owner_id": 1, "ticker": "KLAR", "quantity": 47, "purchase_price": 14.7, "purchase_date": "2026-05-07", "theme": "Fintech", "financing": "nakit", "debt_amount": 0},
    
    # DUOL - 5 adet
    {"owner_id": 1, "ticker": "DUOL", "quantity": 5, "purchase_price": 108.46, "purchase_date": "2026-05-07", "theme": "Tech", "financing": "nakit", "debt_amount": 0},
    
    # EOSE - 85 adet
    {"owner_id": 1, "ticker": "EOSE", "quantity": 85, "purchase_price": 6.17, "purchase_date": "2026-03-04", "theme": "Güç Altyapısı", "financing": "nakit", "debt_amount": 0},
]

print(f"Toplam {len(lots)} lot ekleniyor...\n")

success = 0
for i, lot in enumerate(lots, 1):
    resp = requests.post(API, json=lot)
    if resp.status_code == 200:
        success += 1
        fin = "💳 KREDİ" if lot['financing'] == 'kredi' else "💵 Nakit"
        print(f"  [{i:2d}] ✓ {lot['ticker']:8s} {lot['quantity']:>6} adet @ ${lot['purchase_price']:>10,.2f}  {fin}")
    else:
        print(f"  [{i:2d}] ✗ {lot['ticker']:8s} - HATA: {resp.status_code} {resp.text[:100]}")

print(f"\n{'='*60}")
print(f"Başarılı: {success}/{len(lots)}")
print(f"Toplam marj borcu: ${sum(l['debt_amount'] for l in lots):,.2f}")
print(f"Toplam yatırım maliyeti: ${sum(l['quantity'] * l['purchase_price'] for l in lots):,.2f}")
