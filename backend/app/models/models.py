from sqlalchemy import Column, Integer, String, Float, Boolean, Date, DateTime, Text, ForeignKey, Enum as SQLEnum
from sqlalchemy.orm import relationship
from datetime import datetime, date
import enum

from .database import Base


class FinancingType(str, enum.Enum):
    CASH = "nakit"
    MARGIN = "marj"


class InstrumentType(str, enum.Enum):
    STOCK = "hisse"
    ETF = "ETF"
    OPTION = "opsiyon"


class Owner(Base):
    __tablename__ = "owners"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    lots = relationship("Lot", back_populates="owner")
    options = relationship("Option", back_populates="owner")


class Lot(Base):
    __tablename__ = "lots"

    id = Column(Integer, primary_key=True, index=True)
    owner_id = Column(Integer, ForeignKey("owners.id"), nullable=False)
    ticker = Column(String(20), nullable=False, index=True)
    quantity = Column(Float, nullable=False)
    purchase_price = Column(Float, nullable=False)
    purchase_date = Column(Date, default=date.today)
    currency = Column(String(10), default="USD")
    theme = Column(String(50), nullable=True)
    financing = Column(String(10), default="nakit")  # nakit | marj
    debt_amount = Column(Float, default=0.0)
    created_at = Column(DateTime, default=datetime.utcnow)

    owner = relationship("Owner", back_populates="lots")


class Instrument(Base):
    __tablename__ = "instruments"

    id = Column(Integer, primary_key=True, index=True)
    ticker = Column(String(20), unique=True, nullable=False, index=True)
    type = Column(String(20), default="hisse")  # hisse | ETF | opsiyon
    is_leveraged = Column(Boolean, default=False)
    leverage_ratio = Column(Float, nullable=True)
    name = Column(String(200), nullable=True)


class Option(Base):
    __tablename__ = "options"

    id = Column(Integer, primary_key=True, index=True)
    owner_id = Column(Integer, ForeignKey("owners.id"), nullable=False)
    underlying = Column(String(20), nullable=False)
    option_type = Column(String(10), nullable=False)  # call | put
    strike = Column(Float, nullable=False)
    expiry = Column(Date, nullable=False)
    contracts = Column(Integer, nullable=False)
    premium_paid = Column(Float, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    owner = relationship("Owner", back_populates="options")


class Analysis(Base):
    __tablename__ = "analyses"

    id = Column(Integer, primary_key=True, index=True)
    ticker = Column(String(20), nullable=False, index=True)
    rating = Column(String(20), nullable=True)
    thesis = Column(Text, nullable=True)
    bull_target = Column(Float, nullable=True)
    bull_assumptions = Column(Text, nullable=True)
    base_target = Column(Float, nullable=True)
    base_assumptions = Column(Text, nullable=True)
    bear_target = Column(Float, nullable=True)
    bear_assumptions = Column(Text, nullable=True)
    thesis_breakers = Column(Text, nullable=True)  # JSON string
    checklist = Column(Text, nullable=True)  # JSON string
    markdown_body = Column(Text, nullable=True)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    created_at = Column(DateTime, default=datetime.utcnow)


class WatchlistItem(Base):
    __tablename__ = "watchlist"

    id = Column(Integer, primary_key=True, index=True)
    ticker = Column(String(20), nullable=False, index=True)
    theme = Column(String(50), nullable=True)
    notes = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)


class NewsSource(Base):
    __tablename__ = "news_sources"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(200), nullable=False)
    url = Column(String(500), nullable=True)
    source_type = Column(String(50), default="x_account")  # x_account | rss | api
    priority = Column(Integer, default=5)  # 1=highest
    created_at = Column(DateTime, default=datetime.utcnow)


class NewsItem(Base):
    __tablename__ = "news_items"

    id = Column(Integer, primary_key=True, index=True)
    ticker = Column(String(20), nullable=True, index=True)
    source = Column(String(200), nullable=True)
    published_at = Column(DateTime, nullable=True)
    summary = Column(Text, nullable=True)
    signal_type = Column(String(50), nullable=True)
    url = Column(String(500), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
