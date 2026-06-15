from sqlalchemy.orm import Session
from typing import List, Optional
from ..models.models import Owner, Lot, Instrument
from ..schemas.schemas import PositionSummary, PortfolioSummary
from .price_service import get_prices_batch, get_daily_change


def calculate_portfolio(db: Session, owner_id: Optional[int] = None) -> PortfolioSummary:
    """Calculate portfolio summary for an owner or combined."""
    if owner_id:
        lots = db.query(Lot).filter(Lot.owner_id == owner_id).all()
        owner = db.query(Owner).filter(Owner.id == owner_id).first()
        owner_name = owner.name if owner else "Bilinmiyor"
    else:
        lots = db.query(Lot).all()
        owner_name = "Birleşik"

    if not lots:
        return PortfolioSummary(
            owner_id=owner_id,
            owner_name=owner_name,
            gross_value=0,
            total_debt=0,
            net_equity=0,
            daily_pnl=0,
            total_pnl=0,
            total_pnl_percent=0,
            positions=[]
        )

    # Get unique tickers and fetch prices
    tickers = list(set(lot.ticker for lot in lots))
    prices = get_prices_batch(tickers)

    # Get instrument info
    instruments = {i.ticker: i for i in db.query(Instrument).filter(Instrument.ticker.in_(tickers)).all()}

    # Group lots by ticker
    ticker_lots = {}
    for lot in lots:
        if lot.ticker not in ticker_lots:
            ticker_lots[lot.ticker] = []
        ticker_lots[lot.ticker].append(lot)

    positions = []
    gross_value = 0
    total_debt = 0
    total_cost = 0

    for ticker, lots_group in ticker_lots.items():
        current_price = prices.get(ticker, 0) or 0
        total_quantity = sum(lot.quantity for lot in lots_group)
        total_lot_cost = sum(lot.quantity * lot.purchase_price for lot in lots_group)
        avg_cost = total_lot_cost / total_quantity if total_quantity > 0 else 0
        market_value = total_quantity * current_price
        debt = sum(lot.debt_amount for lot in lots_group if lot.financing in ("marj", "kredi"))
        pnl = market_value - total_lot_cost
        pnl_percent = (pnl / total_lot_cost * 100) if total_lot_cost > 0 else 0

        instrument = instruments.get(ticker)
        is_leveraged = instrument.is_leveraged if instrument else False
        leverage_ratio = instrument.leverage_ratio if instrument else None

        # Primary theme (from first lot)
        theme = lots_group[0].theme
        financing = "kredi" if any(l.financing in ("marj", "kredi") for l in lots_group) else "nakit"

        positions.append(PositionSummary(
            ticker=ticker,
            total_quantity=total_quantity,
            avg_cost=avg_cost,
            current_price=current_price,
            market_value=market_value,
            pnl=pnl,
            pnl_percent=pnl_percent,
            weight=0,  # calculated below
            theme=theme,
            financing=financing,
            debt_amount=debt,
            is_leveraged=is_leveraged,
            leverage_ratio=leverage_ratio
        ))

        gross_value += market_value
        total_debt += debt
        total_cost += total_lot_cost

    # Calculate weights
    for pos in positions:
        pos.weight = (pos.market_value / gross_value * 100) if gross_value > 0 else 0

    net_equity = gross_value - total_debt
    total_pnl = gross_value - total_cost
    total_pnl_percent = (total_pnl / total_cost * 100) if total_cost > 0 else 0

    # Daily P&L (simplified - based on price changes)
    daily_pnl = 0
    for pos in positions:
        change_data = get_daily_change(pos.ticker)
        if change_data:
            daily_pnl += pos.total_quantity * change_data["change"]

    return PortfolioSummary(
        owner_id=owner_id,
        owner_name=owner_name,
        gross_value=gross_value,
        total_debt=total_debt,
        net_equity=net_equity,
        daily_pnl=daily_pnl,
        total_pnl=total_pnl,
        total_pnl_percent=total_pnl_percent,
        positions=sorted(positions, key=lambda x: x.market_value, reverse=True)
    )


def get_theme_distribution(db: Session, owner_id: Optional[int] = None) -> dict:
    """Get portfolio distribution by theme."""
    if owner_id:
        lots = db.query(Lot).filter(Lot.owner_id == owner_id).all()
    else:
        lots = db.query(Lot).all()

    tickers = list(set(lot.ticker for lot in lots))
    prices = get_prices_batch(tickers)

    theme_values = {}
    for lot in lots:
        price = prices.get(lot.ticker, 0) or 0
        value = lot.quantity * price
        theme = lot.theme or "Diğer"
        theme_values[theme] = theme_values.get(theme, 0) + value

    total = sum(theme_values.values())
    return {theme: {"value": v, "percent": (v / total * 100) if total > 0 else 0}
            for theme, v in theme_values.items()}
