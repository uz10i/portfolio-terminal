from pydantic import BaseModel
from typing import Optional, List
from datetime import date, datetime


# --- Owner ---
class OwnerCreate(BaseModel):
    name: str

class OwnerResponse(BaseModel):
    id: int
    name: str
    created_at: datetime

    class Config:
        from_attributes = True


# --- Lot ---
class LotCreate(BaseModel):
    owner_id: int
    ticker: str
    quantity: float
    purchase_price: float
    purchase_date: Optional[date] = None
    currency: str = "USD"
    theme: Optional[str] = None
    financing: str = "nakit"
    debt_amount: float = 0.0

class LotResponse(BaseModel):
    id: int
    owner_id: int
    ticker: str
    quantity: float
    purchase_price: float
    purchase_date: Optional[date]
    currency: str
    theme: Optional[str]
    financing: str
    debt_amount: float
    created_at: datetime

    class Config:
        from_attributes = True


# --- Instrument ---
class InstrumentCreate(BaseModel):
    ticker: str
    type: str = "hisse"
    is_leveraged: bool = False
    leverage_ratio: Optional[float] = None
    name: Optional[str] = None

class InstrumentResponse(BaseModel):
    id: int
    ticker: str
    type: str
    is_leveraged: bool
    leverage_ratio: Optional[float]
    name: Optional[str]

    class Config:
        from_attributes = True


# --- Option ---
class OptionCreate(BaseModel):
    owner_id: int
    underlying: str
    option_type: str
    strike: float
    expiry: date
    contracts: int
    premium_paid: float

class OptionResponse(BaseModel):
    id: int
    owner_id: int
    underlying: str
    option_type: str
    strike: float
    expiry: date
    contracts: int
    premium_paid: float
    created_at: datetime

    class Config:
        from_attributes = True


# --- Analysis ---
class AnalysisCreate(BaseModel):
    ticker: str
    rating: Optional[str] = None
    thesis: Optional[str] = None
    bull_target: Optional[float] = None
    bull_assumptions: Optional[str] = None
    base_target: Optional[float] = None
    base_assumptions: Optional[str] = None
    bear_target: Optional[float] = None
    bear_assumptions: Optional[str] = None
    thesis_breakers: Optional[str] = None
    checklist: Optional[str] = None
    markdown_body: Optional[str] = None

class AnalysisUpdate(BaseModel):
    rating: Optional[str] = None
    thesis: Optional[str] = None
    bull_target: Optional[float] = None
    bull_assumptions: Optional[str] = None
    base_target: Optional[float] = None
    base_assumptions: Optional[str] = None
    bear_target: Optional[float] = None
    bear_assumptions: Optional[str] = None
    thesis_breakers: Optional[str] = None
    checklist: Optional[str] = None
    markdown_body: Optional[str] = None

class AnalysisResponse(BaseModel):
    id: int
    ticker: str
    rating: Optional[str]
    thesis: Optional[str]
    bull_target: Optional[float]
    bull_assumptions: Optional[str]
    base_target: Optional[float]
    base_assumptions: Optional[str]
    bear_target: Optional[float]
    bear_assumptions: Optional[str]
    thesis_breakers: Optional[str]
    checklist: Optional[str]
    markdown_body: Optional[str]
    updated_at: datetime
    created_at: datetime

    class Config:
        from_attributes = True


# --- Watchlist ---
class WatchlistCreate(BaseModel):
    ticker: str
    theme: Optional[str] = None
    notes: Optional[str] = None

class WatchlistResponse(BaseModel):
    id: int
    ticker: str
    theme: Optional[str]
    notes: Optional[str]
    created_at: datetime

    class Config:
        from_attributes = True


# --- News Source ---
class NewsSourceCreate(BaseModel):
    name: str
    url: Optional[str] = None
    source_type: str = "x_account"
    priority: int = 5

class NewsSourceResponse(BaseModel):
    id: int
    name: str
    url: Optional[str]
    source_type: str
    priority: int
    created_at: datetime

    class Config:
        from_attributes = True


# --- News Item ---
class NewsItemResponse(BaseModel):
    id: int
    ticker: Optional[str]
    source: Optional[str]
    published_at: Optional[datetime]
    summary: Optional[str]
    signal_type: Optional[str]
    url: Optional[str]
    created_at: datetime

    class Config:
        from_attributes = True


# --- Portfolio Summary ---
class PositionSummary(BaseModel):
    ticker: str
    total_quantity: float
    avg_cost: float
    current_price: float
    market_value: float
    pnl: float
    pnl_percent: float
    weight: float
    theme: Optional[str]
    financing: str
    debt_amount: float
    is_leveraged: bool
    leverage_ratio: Optional[float]

class PortfolioSummary(BaseModel):
    owner_id: Optional[int]
    owner_name: str
    gross_value: float
    total_debt: float
    net_equity: float
    daily_pnl: float
    total_pnl: float
    total_pnl_percent: float
    positions: List[PositionSummary]

class DashboardData(BaseModel):
    owners: List[OwnerResponse]
    combined: PortfolioSummary
    individual: List[PortfolioSummary]
    theme_distribution: dict
    top_movers: List[dict]
