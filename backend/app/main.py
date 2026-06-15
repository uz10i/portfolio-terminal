from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
from .models.database import Base, engine, SessionLocal
from .models.models import Lot
from .routers import owners, lots, portfolio, analysis, watchlist, news, instruments
from .services.price_service import start_background_price_updater, get_prices_batch

# Create tables
Base.metadata.create_all(bind=engine)


def get_all_portfolio_tickers():
    """Get all unique tickers from the database."""
    db = SessionLocal()
    try:
        tickers = list(set(lot.ticker for lot in db.query(Lot).all()))
        return tickers
    finally:
        db.close()


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup: pre-warm cache and start background updater
    tickers = get_all_portfolio_tickers()
    if tickers:
        get_prices_batch(tickers)  # Initial fetch
    start_background_price_updater(get_all_portfolio_tickers)
    yield
    # Shutdown


app = FastAPI(
    title="Portföy Terminali API",
    description="Kişisel Portföy & Analiz Terminali Backend",
    version="1.0.0",
    lifespan=lifespan
)

# CORS - allow frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(owners.router)
app.include_router(lots.router)
app.include_router(portfolio.router)
app.include_router(analysis.router)
app.include_router(watchlist.router)
app.include_router(news.router)
app.include_router(instruments.router)


@app.get("/")
def root():
    return {"message": "Portföy Terminali API", "version": "1.0.0"}


@app.get("/api/health")
def health():
    return {"status": "ok"}
