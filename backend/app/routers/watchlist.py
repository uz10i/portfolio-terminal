from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List

from ..models.database import get_db
from ..models.models import WatchlistItem
from ..schemas.schemas import WatchlistCreate, WatchlistResponse
from ..services.price_service import get_prices_batch

router = APIRouter(prefix="/api/watchlist", tags=["watchlist"])


@router.get("/", response_model=List[WatchlistResponse])
def get_watchlist(db: Session = Depends(get_db)):
    return db.query(WatchlistItem).all()


@router.get("/with-prices")
def get_watchlist_with_prices(db: Session = Depends(get_db)):
    """Get watchlist items with current prices."""
    items = db.query(WatchlistItem).all()
    if not items:
        return []

    tickers = [item.ticker for item in items]
    prices = get_prices_batch(tickers)

    result = []
    for item in items:
        result.append({
            "id": item.id,
            "ticker": item.ticker,
            "theme": item.theme,
            "notes": item.notes,
            "current_price": prices.get(item.ticker),
            "created_at": item.created_at
        })
    return result


@router.post("/", response_model=WatchlistResponse)
def add_to_watchlist(item: WatchlistCreate, db: Session = Depends(get_db)):
    db_item = WatchlistItem(**item.model_dump())
    db_item.ticker = db_item.ticker.upper()
    db.add(db_item)
    db.commit()
    db.refresh(db_item)
    return db_item


@router.delete("/{item_id}")
def remove_from_watchlist(item_id: int, db: Session = Depends(get_db)):
    item = db.query(WatchlistItem).filter(WatchlistItem.id == item_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Item not found")
    db.delete(item)
    db.commit()
    return {"message": "Item removed from watchlist"}
