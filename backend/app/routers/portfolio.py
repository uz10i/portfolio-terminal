from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from typing import Optional, List

from ..models.database import get_db
from ..models.models import Owner
from ..schemas.schemas import PortfolioSummary, DashboardData, OwnerResponse
from ..services.portfolio_service import calculate_portfolio, get_theme_distribution
from ..services.price_service import get_fx_rate

router = APIRouter(prefix="/api/portfolio", tags=["portfolio"])


@router.get("/summary", response_model=PortfolioSummary)
def get_portfolio_summary(owner_id: Optional[int] = Query(None), db: Session = Depends(get_db)):
    """Get portfolio summary. If owner_id is None, returns combined."""
    return calculate_portfolio(db, owner_id)


@router.get("/dashboard")
def get_dashboard(db: Session = Depends(get_db)):
    """Get full dashboard data."""
    owners = db.query(Owner).all()
    combined = calculate_portfolio(db, None)
    individual = [calculate_portfolio(db, owner.id) for owner in owners]
    theme_dist = get_theme_distribution(db, None)

    # Top movers
    top_movers = []
    for pos in combined.positions[:5]:
        top_movers.append({
            "ticker": pos.ticker,
            "price": pos.current_price,
            "pnl_percent": pos.pnl_percent,
            "market_value": pos.market_value
        })

    return {
        "owners": [OwnerResponse.model_validate(o) for o in owners],
        "combined": combined,
        "individual": individual,
        "theme_distribution": theme_dist,
        "top_movers": top_movers
    }


@router.get("/fx-rate")
def get_fx(from_curr: str = "USD", to_curr: str = "EUR"):
    """Get FX rate."""
    rate = get_fx_rate(from_curr, to_curr)
    return {"from": from_curr, "to": to_curr, "rate": rate}
