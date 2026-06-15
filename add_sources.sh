#!/bin/bash
API="http://127.0.0.1:8000/api/news/sources"

# Fotoğraflardan tespit edilen X hesapları (sıralı)
declare -a accounts=(
  "Ali Korkmaz|@korkmazali08|1"
  "Kaya Finance|@ProfKayaFinance|2"
  "Duhan Samet Akdag|@DSAkdag|3"
  "The Earnings Correspondent|@earnings_guy|4"
  "Wall St Engine|@wallstengine|5"
  "unusual_whales|@unusual_whales|6"
  "Shay Boloor|@StockSavvyShay|7"
  "TrendSpider|@TrendSpider|8"
  "Yunus Paksoy|@yunuspaksoy|9"
  "The Kobeissi Letter|@KobeissiLetter|10"
  "Walter Bloomberg|@DeItaone|11"
  "Bora Özkent|@BoraOzkent|12"
  "Meta Newsroom|@MetaNewsroom|13"
  "Bloomberg Markets|@markets|14"
)

for entry in "${accounts[@]}"; do
  IFS='|' read -r name handle priority <<< "$entry"
  url="https://x.com/${handle#@}"
  curl -s -X POST "$API" \
    -H "Content-Type: application/json" \
    -d "{\"name\": \"$name ($handle)\", \"url\": \"$url\", \"source_type\": \"x_account\", \"priority\": $priority}" \
    && echo ""
done
