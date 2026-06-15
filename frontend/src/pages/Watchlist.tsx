import { useState, useEffect } from 'react';
import { getWatchlistWithPrices, addToWatchlist, removeFromWatchlist } from '../services/api';

const THEMES = ['AI Altyapı', 'Bitcoin/Mining', 'Otonom/EV', 'Güç Altyapısı', 'Fintech', 'Tech', 'Makro/Likidite', 'Diğer'];

export default function Watchlist() {
  const [items, setItems] = useState<any[]>([]);
  const [showAdd, setShowAdd] = useState(false);
  const [filterTheme, setFilterTheme] = useState('all');
  const [form, setForm] = useState({ ticker: '', theme: '', notes: '' });
  const [loading, setLoading] = useState(true);

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    try {
      const res = await getWatchlistWithPrices();
      setItems(res.data);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  const handleAdd = async () => {
    if (!form.ticker) return;
    await addToWatchlist({ ticker: form.ticker.toUpperCase(), theme: form.theme, notes: form.notes });
    setShowAdd(false);
    setForm({ ticker: '', theme: '', notes: '' });
    loadData();
  };

  const handleRemove = async (id: number) => {
    await removeFromWatchlist(id);
    loadData();
  };

  const filteredItems = filterTheme === 'all' ? items : items.filter(i => i.theme === filterTheme);
  const themes = [...new Set(items.map(i => i.theme).filter(Boolean))];

  if (loading) {
    return <div className="flex items-center justify-center h-64">
      <div className="text-[#d4a520] animate-pulse font-serif text-xl">Yükleniyor...</div>
    </div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-serif text-3xl font-semibold text-[#f0f0f0]">İzleme Listesi</h1>
          <p className="text-[#6a6a72] mt-1">{items.length} ticker izleniyor</p>
        </div>
        <button onClick={() => setShowAdd(true)}
          className="px-4 py-2 rounded-lg text-sm bg-[#d4a520] text-[#0d0d11] font-medium hover:bg-[#e8bf4a]">
          + Ekle
        </button>
      </div>

      {/* Theme Filter */}
      <div className="flex gap-2 flex-wrap">
        <button onClick={() => setFilterTheme('all')}
          className={`px-3 py-1.5 rounded-lg text-xs transition-all ${
            filterTheme === 'all' ? 'bg-[#d4a520] text-[#0d0d11]' : 'bg-[#1a1a1f] text-[#a0a0a8] hover:bg-[#222228]'
          }`}>Tümü</button>
        {themes.map(theme => (
          <button key={theme} onClick={() => setFilterTheme(theme)}
            className={`px-3 py-1.5 rounded-lg text-xs transition-all ${
              filterTheme === theme ? 'bg-[#d4a520] text-[#0d0d11]' : 'bg-[#1a1a1f] text-[#a0a0a8] hover:bg-[#222228]'
            }`}>{theme}</button>
        ))}
      </div>

      {/* Watchlist Grid */}
      {filteredItems.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
          {filteredItems.map(item => (
            <div key={item.id} className="bg-[#1a1a1f] border border-[#222228] rounded-xl p-4 hover:border-[#333338] transition-all group">
              <div className="flex items-center justify-between">
                <span className="font-mono font-medium text-[#f0f0f0]">{item.ticker}</span>
                <button onClick={() => handleRemove(item.id)}
                  className="opacity-0 group-hover:opacity-100 text-[#ef4444] text-xs transition-opacity">✕</button>
              </div>
              {item.current_price && (
                <p className="font-mono text-lg text-[#f0f0f0] mt-2">${item.current_price.toFixed(2)}</p>
              )}
              {item.theme && (
                <span className="inline-block mt-2 px-2 py-0.5 rounded text-xs bg-[#d4a520]/10 text-[#d4a520]">{item.theme}</span>
              )}
              {item.notes && <p className="text-xs text-[#6a6a72] mt-2">{item.notes}</p>}
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-[#1a1a1f] border border-[#222228] rounded-xl p-12 text-center">
          <p className="text-[#6a6a72]">İzleme listesi boş. Ticker ekleyerek başlayın.</p>
        </div>
      )}

      {/* Add Modal */}
      {showAdd && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
          <div className="bg-[#1a1a1f] border border-[#222228] rounded-xl p-6 w-96">
            <h3 className="font-serif text-lg text-[#d4a520] mb-4">İzleme Listesine Ekle</h3>
            <div className="space-y-3">
              <div>
                <label className="text-xs text-[#6a6a72]">Ticker</label>
                <input type="text" value={form.ticker} onChange={e => setForm({...form, ticker: e.target.value})}
                  placeholder="NVDA" className="w-full px-3 py-2 rounded-lg bg-[#0d0d11] border border-[#333338] text-[#f0f0f0] text-sm outline-none focus:border-[#d4a520]" />
              </div>
              <div>
                <label className="text-xs text-[#6a6a72]">Tema</label>
                <select value={form.theme} onChange={e => setForm({...form, theme: e.target.value})}
                  className="w-full px-3 py-2 rounded-lg bg-[#0d0d11] border border-[#333338] text-[#f0f0f0] text-sm outline-none focus:border-[#d4a520]">
                  <option value="">Seçiniz</option>
                  {THEMES.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs text-[#6a6a72]">Not</label>
                <input type="text" value={form.notes} onChange={e => setForm({...form, notes: e.target.value})}
                  className="w-full px-3 py-2 rounded-lg bg-[#0d0d11] border border-[#333338] text-[#f0f0f0] text-sm outline-none focus:border-[#d4a520]" />
              </div>
            </div>
            <div className="flex gap-2 mt-4">
              <button onClick={() => setShowAdd(false)} className="flex-1 px-4 py-2 rounded-lg text-sm bg-[#222228] text-[#a0a0a8]">İptal</button>
              <button onClick={handleAdd} className="flex-1 px-4 py-2 rounded-lg text-sm bg-[#d4a520] text-[#0d0d11] font-medium">Ekle</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
