import { useState, useEffect } from 'react';
import { getNewsSources, addNewsSource, deleteNewsSource, getAlerts, getNewsItems } from '../services/api';

export default function News() {
  const [sources, setSources] = useState<any[]>([]);
  const [alerts, setAlerts] = useState<any[]>([]);
  const [newsItems, setNewsItems] = useState<any[]>([]);
  const [showAddSource, setShowAddSource] = useState(false);
  const [sourceForm, setSourceForm] = useState({ name: '', url: '', source_type: 'x_account', priority: 5 });
  const [loading, setLoading] = useState(true);

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    try {
      const [sourcesRes, alertsRes, newsRes] = await Promise.all([
        getNewsSources(),
        getAlerts(),
        getNewsItems()
      ]);
      setSources(sourcesRes.data);
      setAlerts(alertsRes.data);
      setNewsItems(newsRes.data);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  const handleAddSource = async () => {
    if (!sourceForm.name) return;
    await addNewsSource(sourceForm);
    setShowAddSource(false);
    setSourceForm({ name: '', url: '', source_type: 'x_account', priority: 5 });
    loadData();
  };

  const handleDeleteSource = async (id: number) => {
    await deleteNewsSource(id);
    loadData();
  };

  if (loading) {
    return <div className="flex items-center justify-center h-64">
      <div className="text-[#d4a520] animate-pulse font-serif text-xl">Yükleniyor...</div>
    </div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-serif text-3xl font-semibold text-[#f0f0f0]">Haber Bülteni & Takvim</h1>
          <p className="text-[#6a6a72] mt-1">Kişiselleştirilmiş analiz ve uyarılar</p>
        </div>
        <button onClick={() => setShowAddSource(true)}
          className="px-4 py-2 rounded-lg text-sm bg-[#d4a520] text-[#0d0d11] font-medium hover:bg-[#e8bf4a]">
          + Kaynak Ekle
        </button>
      </div>

      {/* Alerts Section */}
      <div className="bg-[#1a1a1f] border border-[#222228] rounded-xl p-6">
        <h2 className="font-serif text-lg font-medium text-[#d4a520] mb-4">Hedef Fiyat Uyarıları</h2>
        {alerts.length > 0 ? (
          <div className="space-y-3">
            {alerts.map((alert, i) => (
              <div key={i} className={`p-4 rounded-lg border ${
                alert.severity === 'warning'
                  ? 'bg-[#ef4444]/5 border-[#ef4444]/20'
                  : 'bg-[#d4a520]/5 border-[#d4a520]/20'
              }`}>
                <div className="flex items-center justify-between">
                  <p className="text-sm text-[#f0f0f0]">{alert.message}</p>
                  <span className={`text-xs px-2 py-0.5 rounded ${
                    alert.severity === 'warning' ? 'bg-[#ef4444]/10 text-[#ef4444]' : 'bg-[#d4a520]/10 text-[#d4a520]'
                  }`}>{alert.type}</span>
                </div>
                {alert.current_price && (
                  <p className="text-xs text-[#6a6a72] mt-1">Güncel: ${alert.current_price.toFixed(2)}</p>
                )}
              </div>
            ))}
          </div>
        ) : (
          <p className="text-[#6a6a72] text-sm">
            Uyarı oluşturmak için Hisse Analizleri sayfasından hedef fiyat girin.
          </p>
        )}
      </div>

      {/* News Items */}
      <div className="bg-[#1a1a1f] border border-[#222228] rounded-xl p-6">
        <h2 className="font-serif text-lg font-medium text-[#d4a520] mb-4">Son Haberler</h2>
        {newsItems.length > 0 ? (
          <div className="space-y-3">
            {newsItems.map(item => (
              <div key={item.id} className="p-4 rounded-lg bg-[#0d0d11] border border-[#222228]">
                <div className="flex items-center gap-2 mb-2">
                  {item.ticker && <span className="font-mono text-xs px-2 py-0.5 rounded bg-[#d4a520]/10 text-[#d4a520]">{item.ticker}</span>}
                  {item.source && <span className="text-xs text-[#6a6a72]">{item.source}</span>}
                </div>
                <p className="text-sm text-[#f0f0f0]">{item.summary}</p>
                {item.url && <a href={item.url} target="_blank" className="text-xs text-[#d4a520] hover:underline mt-2 inline-block">Kaynak →</a>}
              </div>
            ))}
          </div>
        ) : (
          <p className="text-[#6a6a72] text-sm">
            Henüz haber yok. X hesapları ekleyerek haber akışını başlatabilirsiniz.
          </p>
        )}
      </div>

      {/* News Sources */}
      <div className="bg-[#1a1a1f] border border-[#222228] rounded-xl p-6">
        <h2 className="font-serif text-lg font-medium text-[#d4a520] mb-4">Haber Kaynakları</h2>
        {sources.length > 0 ? (
          <div className="space-y-2">
            {sources.map(source => (
              <div key={source.id} className="flex items-center justify-between p-3 rounded-lg bg-[#0d0d11] border border-[#222228] group">
                <div className="flex items-center gap-3">
                  <span className={`text-xs px-2 py-0.5 rounded ${
                    source.source_type === 'x_account' ? 'bg-blue-500/10 text-blue-400' : 'bg-[#d4a520]/10 text-[#d4a520]'
                  }`}>{source.source_type}</span>
                  <span className="text-sm text-[#f0f0f0]">{source.name}</span>
                  {source.url && <span className="text-xs text-[#6a6a72]">{source.url}</span>}
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-[#6a6a72]">Öncelik: {source.priority}</span>
                  <button onClick={() => handleDeleteSource(source.id)}
                    className="opacity-0 group-hover:opacity-100 text-[#ef4444] text-xs transition-opacity">✕</button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-[#6a6a72] text-sm">Kaynak eklenmemiş.</p>
        )}
      </div>

      {/* Add Source Modal */}
      {showAddSource && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
          <div className="bg-[#1a1a1f] border border-[#222228] rounded-xl p-6 w-[450px]">
            <h3 className="font-serif text-lg text-[#d4a520] mb-4">Haber Kaynağı Ekle</h3>
            <div className="space-y-3">
              <div>
                <label className="text-xs text-[#6a6a72]">İsim / X Hesabı</label>
                <input type="text" value={sourceForm.name} onChange={e => setSourceForm({...sourceForm, name: e.target.value})}
                  placeholder="@elonmusk veya Bloomberg" className="w-full px-3 py-2 rounded-lg bg-[#0d0d11] border border-[#333338] text-[#f0f0f0] text-sm outline-none focus:border-[#d4a520]" />
              </div>
              <div>
                <label className="text-xs text-[#6a6a72]">URL (opsiyonel)</label>
                <input type="text" value={sourceForm.url} onChange={e => setSourceForm({...sourceForm, url: e.target.value})}
                  placeholder="https://x.com/..." className="w-full px-3 py-2 rounded-lg bg-[#0d0d11] border border-[#333338] text-[#f0f0f0] text-sm outline-none focus:border-[#d4a520]" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-[#6a6a72]">Tür</label>
                  <select value={sourceForm.source_type} onChange={e => setSourceForm({...sourceForm, source_type: e.target.value})}
                    className="w-full px-3 py-2 rounded-lg bg-[#0d0d11] border border-[#333338] text-[#f0f0f0] text-sm outline-none">
                    <option value="x_account">X Hesabı</option>
                    <option value="rss">RSS Feed</option>
                    <option value="api">API</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs text-[#6a6a72]">Öncelik (1=en yüksek)</label>
                  <input type="number" min="1" max="10" value={sourceForm.priority} onChange={e => setSourceForm({...sourceForm, priority: parseInt(e.target.value)})}
                    className="w-full px-3 py-2 rounded-lg bg-[#0d0d11] border border-[#333338] text-[#f0f0f0] text-sm outline-none" />
                </div>
              </div>
            </div>
            <div className="flex gap-2 mt-4">
              <button onClick={() => setShowAddSource(false)} className="flex-1 px-4 py-2 rounded-lg text-sm bg-[#222228] text-[#a0a0a8]">İptal</button>
              <button onClick={handleAddSource} className="flex-1 px-4 py-2 rounded-lg text-sm bg-[#d4a520] text-[#0d0d11] font-medium">Ekle</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
