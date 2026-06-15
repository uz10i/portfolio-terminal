from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List

from ..models.database import get_db
from ..models.models import NewsSource, NewsItem
from ..schemas.schemas import NewsSourceCreate, NewsSourceResponse, NewsItemResponse

router = APIRouter(prefix="/api/news", tags=["news"])


# --- News Sources ---
@router.get("/sources", response_model=List[NewsSourceResponse])
def get_news_sources(db: Session = Depends(get_db)):
    return db.query(NewsSource).order_by(NewsSource.priority).all()


@router.post("/sources", response_model=NewsSourceResponse)
def add_news_source(source: NewsSourceCreate, db: Session = Depends(get_db)):
    db_source = NewsSource(**source.model_dump())
    db.add(db_source)
    db.commit()
    db.refresh(db_source)
    return db_source


@router.delete("/sources/{source_id}")
def delete_news_source(source_id: int, db: Session = Depends(get_db)):
    source = db.query(NewsSource).filter(NewsSource.id == source_id).first()
    if not source:
        raise HTTPException(status_code=404, detail="Source not found")
    db.delete(source)
    db.commit()
    return {"message": "Source deleted"}


# --- News Items ---
@router.get("/items", response_model=List[NewsItemResponse])
def get_news_items(ticker: str = None, limit: int = 50, db: Session = Depends(get_db)):
    query = db.query(NewsItem).order_by(NewsItem.created_at.desc())
    if ticker:
        query = query.filter(NewsItem.ticker == ticker.upper())
    return query.limit(limit).all()


@router.get("/alerts")
def get_alerts(db: Session = Depends(get_db)):
    """Get price alerts based on analysis targets."""
    from ..models.models import Analysis, Lot
    from ..services.price_service import get_prices_batch

    # Get all analyses with targets
    analyses = db.query(Analysis).filter(Analysis.base_target.isnot(None)).all()
    if not analyses:
        return []

    tickers = [a.ticker for a in analyses]
    prices = get_prices_batch(tickers)

    alerts = []
    for analysis in analyses:
        current = prices.get(analysis.ticker)
        if not current or not analysis.base_target:
            continue

        discount = ((analysis.base_target - current) / analysis.base_target) * 100

        if discount > 5:
            alerts.append({
                "ticker": analysis.ticker,
                "type": "discount",
                "message": f"{analysis.ticker} base hedefin ${analysis.base_target:.0f}'e göre %{discount:.0f} iskontolu",
                "current_price": current,
                "target": analysis.base_target,
                "severity": "info" if discount < 15 else "warning"
            })

        # Check thesis breakers
        if analysis.thesis_breakers:
            alerts.append({
                "ticker": analysis.ticker,
                "type": "thesis_breaker",
                "message": f"{analysis.ticker} - Tez kırıcı sinyaller mevcut",
                "current_price": current,
                "severity": "warning"
            })

    return alerts
