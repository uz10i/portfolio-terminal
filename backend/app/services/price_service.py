import yfinance as yf
from typing import Dict, Optional, List
import time
import math
import threading
import json
import os

# In-memory price cache - persisted to disk
_price_cache: Dict[str, dict] = {}
_CACHE_TTL = 300  # 5 minutes
_CACHE_FILE = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), "price_cache.json")
_refresh_lock = threading.Lock()
_bg_thread_started = False


def _load_cache_from_disk():
    """Load cached prices from disk on startup."""
    global _price_cache
    try:
        if os.path.exists(_CACHE_FILE):
            with open(_CACHE_FILE, 'r') as f:
                _price_cache = json.load(f)
    except Exception:
        _price_cache = {}


def _save_cache_to_disk():
    """Persist cache to disk."""
    try:
        with open(_CACHE_FILE, 'w') as f:
            json.dump(_price_cache, f)
    except Exception:
        pass


def _is_cache_valid(ticker: str) -> bool:
    if ticker not in _price_cache:
        return False
    return (time.time() - _price_cache[ticker].get("timestamp", 0)) < _CACHE_TTL


def _is_cache_available(ticker: str) -> bool:
    """Check if we have ANY cached price (even expired)."""
    return ticker in _price_cache and _price_cache[ticker].get("price") is not None


def get_current_price(ticker: str) -> Optional[float]:
    """Get current price - returns cache immediately, refreshes in background if stale."""
    # Return cached price immediately (even if stale)
    if _is_cache_available(ticker):
        # Trigger background refresh if stale
        if not _is_cache_valid(ticker):
            _trigger_background_refresh([ticker])
        return _price_cache[ticker]["price"]

    # No cache at all - must fetch synchronously (first time only)
    try:
        stock = yf.Ticker(ticker)
        hist = stock.history(period="5d")
        if not hist.empty:
            price = float(hist["Close"].dropna().iloc[-1])
            if not math.isnan(price):
                _price_cache[ticker] = {"price": price, "timestamp": time.time()}
                _save_cache_to_disk()
                return price
    except Exception as e:
        print(f"Error fetching price for {ticker}: {e}")

    return None


def get_prices_batch(tickers: list) -> Dict[str, Optional[float]]:
    """Get prices for multiple tickers - instant from cache, background refresh if stale."""
    results = {}
    stale_tickers = []

    for t in tickers:
        if _is_cache_available(t):
            results[t] = _price_cache[t]["price"]
            if not _is_cache_valid(t):
                stale_tickers.append(t)
        else:
            stale_tickers.append(t)

    # For tickers with no cache at all, fetch synchronously (first load only)
    no_cache_tickers = [t for t in stale_tickers if not _is_cache_available(t)]
    bg_refresh_tickers = [t for t in stale_tickers if _is_cache_available(t)]

    if no_cache_tickers:
        fresh_prices = _fetch_prices_sync(no_cache_tickers)
        results.update(fresh_prices)

    # Trigger background refresh for stale ones
    if bg_refresh_tickers:
        _trigger_background_refresh(bg_refresh_tickers)

    # Ensure all tickers have a result
    for t in tickers:
        if t not in results:
            results[t] = None

    return results


def _fetch_prices_sync(tickers: List[str]) -> Dict[str, Optional[float]]:
    """Synchronously fetch prices for tickers that have no cache."""
    results = {}
    if not tickers:
        return results

    try:
        data = yf.download(tickers, period="5d", progress=False, threads=True)
        if not data.empty:
            if len(tickers) == 1:
                ticker = tickers[0]
                close_col = data["Close"].dropna()
                if not close_col.empty:
                    price = float(close_col.iloc[-1])
                    if not math.isnan(price):
                        _price_cache[ticker] = {"price": price, "timestamp": time.time()}
                        results[ticker] = price
            else:
                for ticker in tickers:
                    try:
                        close_data = data["Close"][ticker].dropna()
                        if not close_data.empty:
                            price = float(close_data.iloc[-1])
                            if not math.isnan(price):
                                _price_cache[ticker] = {"price": price, "timestamp": time.time()}
                                results[ticker] = price
                    except (KeyError, IndexError):
                        pass
    except Exception as e:
        print(f"Batch download error: {e}")
        # Fallback: fetch individually
        for ticker in tickers:
            try:
                stock = yf.Ticker(ticker)
                hist = stock.history(period="5d")
                if not hist.empty:
                    price = float(hist["Close"].dropna().iloc[-1])
                    if not math.isnan(price):
                        _price_cache[ticker] = {"price": price, "timestamp": time.time()}
                        results[ticker] = price
            except Exception:
                pass

    _save_cache_to_disk()
    return results


def _trigger_background_refresh(tickers: List[str]):
    """Trigger a background thread to refresh prices."""
    def _refresh():
        with _refresh_lock:
            _fetch_prices_sync(tickers)

    thread = threading.Thread(target=_refresh, daemon=True)
    thread.start()


def start_background_price_updater(get_all_tickers_fn):
    """Start a background thread that refreshes all portfolio prices every 5 minutes."""
    global _bg_thread_started
    if _bg_thread_started:
        return
    _bg_thread_started = True

    def _updater():
        while True:
            time.sleep(_CACHE_TTL)
            try:
                tickers = get_all_tickers_fn()
                if tickers:
                    _fetch_prices_sync(tickers)
            except Exception as e:
                print(f"Background price update error: {e}")

    thread = threading.Thread(target=_updater, daemon=True)
    thread.start()


def get_daily_change(ticker: str) -> Optional[dict]:
    """Get daily price change - uses cache to avoid slow calls."""
    # For daily P&L, we use a simplified approach based on cached data
    # This avoids the slow per-ticker history call
    if _is_cache_available(ticker):
        # Return a simplified change based on cache
        # Real daily change would need previous close which is expensive
        return None  # Skip daily change calculation to keep it fast
    return None


def get_fx_rate(from_currency: str = "USD", to_currency: str = "EUR") -> Optional[float]:
    """Get FX rate."""
    ticker = f"{from_currency}{to_currency}=X"
    return get_current_price(ticker)


# Load cache from disk on module import
_load_cache_from_disk()
