import { useState, useEffect } from 'react';
import { getAnalyses, createAnalysis, updateAnalysis, deleteAnalysis } from '../services/api';
import ReactMarkdown from 'react-markdown';

export default function Analysis() {
  const [analyses, setAnalyses] = useState<any[]>([]);
  const [selected, setSelected] = useState<any>(null);
  const [editing, setEditing] = useState(false);
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState({
    ticker: '',
    rating: '',
    thesis: '',
    bull_target: 0,
    bull_assumptions: '',
    base_target: 0,
    base_assumptions: '',
    bear_target: 0,
    bear_assumptions: '',
    thesis_breakers: '',
    checklist: '',
    markdown_body: '',
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    try {
      const res = await getAnalyses();
      setAnalyses(res.data);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  const handleCreate = async () => {
    if (!form.ticker) return;
    await createAnalysis({ ...form, ticker: form.ticker.toUpperCase() });
    setShowCreate(false);
    resetForm();
    loadData();
  };

  const handleUpdate = async () => {
    if (!selected) return;
    await updateAnalysis(selected.id, form);
    setEditing(false);
    loadData();
    setSelected({ ...selected, ...form });
  };

  const handleDelete = async (id: number) => {
    if (confirm('Bu analizi silmek istediğinize emin misiniz?')) {
      await deleteAnalysis(id);
      setSelected(null);
      loadData();
    }
  };

  const resetForm = () => setForm({
    ticker: '', rating: '', thesis: '',
    bull_target: 0, bull_assumptions: '',
    base_target: 0, base_assumptions: '',
    bear_target: 0, bear_assumptions: '',
    thesis_breakers: '', checklist: '', markdown_body: '',
  });

  const selectAnalysis = (a: any) => {
    setSelected(a);
    setForm({
      ticker: a.ticker,
      rating: a.rating || '',
      thesis: a.thesis || '',
      bull_target: a.bull_target || 0,
      bull_assumptions: a.bull_assumptions || '',
      base_target: a.base_target || 0,
      base_assumptions: a.base_assumptions || '',
      bear_target: a.bear_target || 0,
      bear_assumptions: a.bear_assumptions || '',
      thesis_breakers: a.thesis_breakers || '',
      checklist: a.checklist || '',
      markdown_body: a.markdown_body || '',
    });
    setEditing(false);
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
          <h1 className="font-serif text-3xl font-semibold text-[#f0f0f0]">Hisse Analizleri</h1>
          <p className="text-[#6a6a72] mt-1">Üç Senaryo, tez ve checklist</p>
        </div>
        <button onClick={() => { setShowCreate(true); resetForm(); }}
          className="px-4 py-2 rounded-lg text-sm bg-[#d4a520] text-[#0d0d11] font-medium hover:bg-[#e8bf4a]">
          + Yeni Analiz
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* List */}
        <div className="space-y-2">
          {analyses.map(a => (
            <button key={a.id} onClick={() => selectAnalysis(a)}
              className={`w-full text-left p-4 rounded-lg border transition-all ${
                selected?.id === a.id
                  ? 'bg-[#d4a520]/10 border-[#d4a520]/30'
                  : 'bg-[#1a1a1f] border-[#222228] hover:border-[#333338]'
              }`}>
              <div className="flex items-center justify-between">
                <span className="font-mono font-medium text-[#f0f0f0]">{a.ticker}</span>
                {a.rating && <span className="text-xs px-2 py-0.5 rounded bg-[#d4a520]/10 text-[#d4a520]">{a.rating}</span>}
              </div>
              {a.thesis && <p className="text-xs text-[#6a6a72] mt-1 line-clamp-2">{a.thesis}</p>}
            </button>
          ))}
          {analyses.length === 0 && (
            <p className="text-[#6a6a72] text-sm text-center py-8">Henüz analiz yok.</p>
          )}
        </div>

        {/* Detail */}
        <div className="lg:col-span-2">
          {selected && !editing && (
            <div className="bg-[#1a1a1f] border border-[#222228] rounded-xl p-6 space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="font-serif text-xl text-[#d4a520]">
                  {selected.ticker} {selected.rating && `(${selected.rating})`}
                </h2>
                <div className="flex gap-2">
                  <button onClick={() => setEditing(true)}
                    className="px-3 py-1.5 rounded-lg text-xs bg-[#222228] text-[#a0a0a8] hover:bg-[#333338]">Düzenle</button>
                  <button onClick={() => handleDelete(selected.id)}
                    className="px-3 py-1.5 rounded-lg text-xs bg-[#ef4444]/10 text-[#ef4444] hover:bg-[#ef4444]/20">Sil</button>
                </div>
              </div>

              {selected.thesis && (
                <div>
                  <h3 className="text-sm font-medium text-[#a0a0a8] mb-2">Tez</h3>
                  <p className="text-sm text-[#f0f0f0]">{selected.thesis}</p>
                </div>
              )}

              {/* Three Scenarios */}
              <div className="grid grid-cols-3 gap-3">
                <div className="p-4 rounded-lg bg-[#22c55e]/5 border border-[#22c55e]/20">
                  <p className="text-xs text-[#22c55e] font-medium">BULL</p>
                  <p className="font-mono text-lg text-[#22c55e] mt-1">${selected.bull_target || '—'}</p>
                  {selected.bull_assumptions && <p className="text-xs text-[#6a6a72] mt-2">{selected.bull_assumptions}</p>}
                </div>
                <div className="p-4 rounded-lg bg-[#d4a520]/5 border border-[#d4a520]/20">
                  <p className="text-xs text-[#d4a520] font-medium">BASE</p>
                  <p className="font-mono text-lg text-[#d4a520] mt-1">${selected.base_target || '—'}</p>
                  {selected.base_assumptions && <p className="text-xs text-[#6a6a72] mt-2">{selected.base_assumptions}</p>}
                </div>
                <div className="p-4 rounded-lg bg-[#ef4444]/5 border border-[#ef4444]/20">
                  <p className="text-xs text-[#ef4444] font-medium">BEAR</p>
                  <p className="font-mono text-lg text-[#ef4444] mt-1">${selected.bear_target || '—'}</p>
                  {selected.bear_assumptions && <p className="text-xs text-[#6a6a72] mt-2">{selected.bear_assumptions}</p>}
                </div>
              </div>

              {selected.thesis_breakers && (
                <div>
                  <h3 className="text-sm font-medium text-[#ef4444] mb-2">Tez Kırıcı Sinyaller</h3>
                  <p className="text-sm text-[#a0a0a8] whitespace-pre-wrap">{selected.thesis_breakers}</p>
                </div>
              )}

              {selected.checklist && (
                <div>
                  <h3 className="text-sm font-medium text-[#a0a0a8] mb-2">Çeyreklik Checklist</h3>
                  <p className="text-sm text-[#a0a0a8] whitespace-pre-wrap">{selected.checklist}</p>
                </div>
              )}

              {selected.markdown_body && (
                <div className="prose prose-invert prose-sm max-w-none">
                  <h3 className="text-sm font-medium text-[#a0a0a8] mb-2">Detaylı Analiz</h3>
                  <div className="text-sm text-[#a0a0a8] bg-[#0d0d11] p-4 rounded-lg">
                    <ReactMarkdown>{selected.markdown_body}</ReactMarkdown>
                  </div>
                </div>
              )}
            </div>
          )}

          {selected && editing && (
            <div className="bg-[#1a1a1f] border border-[#222228] rounded-xl p-6 space-y-4">
              <h2 className="font-serif text-xl text-[#d4a520]">Düzenle: {form.ticker}</h2>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-[#6a6a72]">Rating</label>
                  <input type="text" value={form.rating} onChange={e => setForm({...form, rating: e.target.value})}
                    className="w-full px-3 py-2 rounded-lg bg-[#0d0d11] border border-[#333338] text-[#f0f0f0] text-sm outline-none focus:border-[#d4a520]" />
                </div>
              </div>
              <div>
                <label className="text-xs text-[#6a6a72]">Tez</label>
                <textarea value={form.thesis} onChange={e => setForm({...form, thesis: e.target.value})} rows={2}
                  className="w-full px-3 py-2 rounded-lg bg-[#0d0d11] border border-[#333338] text-[#f0f0f0] text-sm outline-none focus:border-[#d4a520]" />
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="text-xs text-[#22c55e]">Bull Hedef ($)</label>
                  <input type="number" value={form.bull_target || ''} onChange={e => setForm({...form, bull_target: parseFloat(e.target.value)})}
                    className="w-full px-3 py-2 rounded-lg bg-[#0d0d11] border border-[#333338] text-[#f0f0f0] text-sm outline-none focus:border-[#d4a520]" />
                </div>
                <div>
                  <label className="text-xs text-[#d4a520]">Base Hedef ($)</label>
                  <input type="number" value={form.base_target || ''} onChange={e => setForm({...form, base_target: parseFloat(e.target.value)})}
                    className="w-full px-3 py-2 rounded-lg bg-[#0d0d11] border border-[#333338] text-[#f0f0f0] text-sm outline-none focus:border-[#d4a520]" />
                </div>
                <div>
                  <label className="text-xs text-[#ef4444]">Bear Hedef ($)</label>
                  <input type="number" value={form.bear_target || ''} onChange={e => setForm({...form, bear_target: parseFloat(e.target.value)})}
                    className="w-full px-3 py-2 rounded-lg bg-[#0d0d11] border border-[#333338] text-[#f0f0f0] text-sm outline-none focus:border-[#d4a520]" />
                </div>
              </div>
              <div>
                <label className="text-xs text-[#6a6a72]">Tez Kırıcı Sinyaller</label>
                <textarea value={form.thesis_breakers} onChange={e => setForm({...form, thesis_breakers: e.target.value})} rows={3}
                  className="w-full px-3 py-2 rounded-lg bg-[#0d0d11] border border-[#333338] text-[#f0f0f0] text-sm outline-none focus:border-[#d4a520]" />
              </div>
              <div>
                <label className="text-xs text-[#6a6a72]">Markdown Gövde</label>
                <textarea value={form.markdown_body} onChange={e => setForm({...form, markdown_body: e.target.value})} rows={8}
                  className="w-full px-3 py-2 rounded-lg bg-[#0d0d11] border border-[#333338] text-[#f0f0f0] text-sm font-mono outline-none focus:border-[#d4a520]" />
              </div>
              <div className="flex gap-2">
                <button onClick={() => setEditing(false)} className="px-4 py-2 rounded-lg text-sm bg-[#222228] text-[#a0a0a8]">İptal</button>
                <button onClick={handleUpdate} className="px-4 py-2 rounded-lg text-sm bg-[#d4a520] text-[#0d0d11] font-medium">Kaydet</button>
              </div>
            </div>
          )}

          {!selected && (
            <div className="bg-[#1a1a1f] border border-[#222228] rounded-xl p-12 text-center">
              <p className="text-[#6a6a72]">Bir analiz seçin veya yeni oluşturun.</p>
            </div>
          )}
        </div>
      </div>

      {/* Create Modal */}
      {showCreate && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
          <div className="bg-[#1a1a1f] border border-[#222228] rounded-xl p-6 w-[600px] max-h-[80vh] overflow-y-auto">
            <h3 className="font-serif text-lg text-[#d4a520] mb-4">Yeni Analiz Oluştur</h3>
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-[#6a6a72]">Ticker</label>
                  <input type="text" value={form.ticker} onChange={e => setForm({...form, ticker: e.target.value})}
                    placeholder="META" className="w-full px-3 py-2 rounded-lg bg-[#0d0d11] border border-[#333338] text-[#f0f0f0] text-sm outline-none focus:border-[#d4a520]" />
                </div>
                <div>
                  <label className="text-xs text-[#6a6a72]">Rating</label>
                  <input type="text" value={form.rating} onChange={e => setForm({...form, rating: e.target.value})}
                    placeholder="Strong Buy" className="w-full px-3 py-2 rounded-lg bg-[#0d0d11] border border-[#333338] text-[#f0f0f0] text-sm outline-none focus:border-[#d4a520]" />
                </div>
              </div>
              <div>
                <label className="text-xs text-[#6a6a72]">Tez</label>
                <textarea value={form.thesis} onChange={e => setForm({...form, thesis: e.target.value})} rows={2}
                  className="w-full px-3 py-2 rounded-lg bg-[#0d0d11] border border-[#333338] text-[#f0f0f0] text-sm outline-none focus:border-[#d4a520]" />
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="text-xs text-[#22c55e]">Bull ($)</label>
                  <input type="number" value={form.bull_target || ''} onChange={e => setForm({...form, bull_target: parseFloat(e.target.value)})}
                    className="w-full px-3 py-2 rounded-lg bg-[#0d0d11] border border-[#333338] text-[#f0f0f0] text-sm outline-none" />
                </div>
                <div>
                  <label className="text-xs text-[#d4a520]">Base ($)</label>
                  <input type="number" value={form.base_target || ''} onChange={e => setForm({...form, base_target: parseFloat(e.target.value)})}
                    className="w-full px-3 py-2 rounded-lg bg-[#0d0d11] border border-[#333338] text-[#f0f0f0] text-sm outline-none" />
                </div>
                <div>
                  <label className="text-xs text-[#ef4444]">Bear ($)</label>
                  <input type="number" value={form.bear_target || ''} onChange={e => setForm({...form, bear_target: parseFloat(e.target.value)})}
                    className="w-full px-3 py-2 rounded-lg bg-[#0d0d11] border border-[#333338] text-[#f0f0f0] text-sm outline-none" />
                </div>
              </div>
              <div>
                <label className="text-xs text-[#6a6a72]">Tez Kırıcı Sinyaller</label>
                <textarea value={form.thesis_breakers} onChange={e => setForm({...form, thesis_breakers: e.target.value})} rows={2}
                  className="w-full px-3 py-2 rounded-lg bg-[#0d0d11] border border-[#333338] text-[#f0f0f0] text-sm outline-none" />
              </div>
              <div>
                <label className="text-xs text-[#6a6a72]">Markdown Gövde</label>
                <textarea value={form.markdown_body} onChange={e => setForm({...form, markdown_body: e.target.value})} rows={5}
                  className="w-full px-3 py-2 rounded-lg bg-[#0d0d11] border border-[#333338] text-[#f0f0f0] text-sm font-mono outline-none" />
              </div>
            </div>
            <div className="flex gap-2 mt-4">
              <button onClick={() => setShowCreate(false)} className="flex-1 px-4 py-2 rounded-lg text-sm bg-[#222228] text-[#a0a0a8]">İptal</button>
              <button onClick={handleCreate} className="flex-1 px-4 py-2 rounded-lg text-sm bg-[#d4a520] text-[#0d0d11] font-medium">Oluştur</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
