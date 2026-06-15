import { useState, useEffect } from 'react';
import { getOwners, createLot, deleteLot, createOwner, getPortfolioSummary } from '../services/api';

const THEMES = ['AI Altyapı', 'Bitcoin/Mining', 'Otonom/EV', 'Güç Altyapısı', 'Fintech', 'Tech', 'Makro/Likidite', 'Diğer'];

export default function Portfolio() {
  const [owners, setOwners] = useState<any[]>([]);
  const [selectedOwner, setSelectedOwner] = useState<string>('all');
  const [summary, setSummary] = useState<any>(null);
  const [showAddLot, setShowAddLot] = useState(false);
  const [showAddOwner, setShowAddOwner] = useState(false);
  const [newOwnerName, setNewOwnerName] = useState('');
  const [lotForm, setLotForm] = useState({
    owner_id: 0,
    ticker: '',
    quantity: 0,
    purchase_price: 0,
    purchase_date: new Date().toISOString().split('T')[0],
    currency: 'USD',
    theme: '',
    financing: 'nakit',
    debt_amount: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, [selectedOwner]);

  const loadData = async () => {
    try {
      const ownersRes = await getOwners();
      setOwners(ownersRes.data);
      
      const ownerId = selectedOwner === 'all' ? undefined : parseInt(selectedOwner);
      const summaryRes = await getPortfolioSummary(ownerId);
      setSummary(summaryRes.data);
    } catch (error) {
      console.error('Error loading portfolio:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddOwner = async () => {
    if (!newOwnerName.trim()) return;
    await createOwner({ name: newOwnerName });
    setNewOwnerName('');
    setShowAddOwner(false);
    loadData();
  };

  const handleAddLot = async () => {
    if (!lotForm.ticker || !lotForm.quantity || !lotForm.purchase_price || !lotForm.owner_id) return;
    await createLot({
      ...lotForm,
      ticker: lotForm.ticker.toUpperCase(),
      debt_amount: lotForm.financing === 'marj' ? lotForm.debt_amount : 0,
    });
    setShowAddLot(false);
    setLotForm({
      owner_id: owners[0]?.id || 0,
      ticker: '',
      quantity: 0,
      purchase_price: 0,
      purchase_date: new Date().toISOString().split('T')[0],
      currency: 'USD',
      theme: '',
      financing: 'nakit',
      debt_amount: 0,
    });
    loadData();
  };

  const handleDeleteLot = async (lotId: number) => {
    if (confirm('Bu lotu silmek istediğinize emin misiniz?')) {
      await deleteLot(lotId);
      loadData();
    }
  };
  void handleDeleteLot;

  const formatCurrency = (value: number) =>
    new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 0 }).format(value);

  if (loading) {
    return <div className="flex items-center justify-center h-64">
      <div className="text-[#d4a520] animate-pulse font-serif text-xl">Yükleniyor...</div>
    </div>;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-serif text-3xl font-semibold text-[#f0f0f0]">Portföyler</h1>
          <p className="text-[#6a6a72] mt-1">Pozisyon yönetimi ve performans</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setShowAddOwner(true)}
            className="px-4 py-2 rounded-lg text-sm bg-[#1a1a1f] text-[#a0a0a8] hover:bg-[#222228] border border-[#333338]">
            + Sahip Ekle
          </button>
          <button onClick={() => { setShowAddLot(true); setLotForm(f => ({...f, owner_id: owners[0]?.id || 0})); }}
            className="px-4 py-2 rounded-lg text-sm bg-[#d4a520] text-[#0d0d11] font-medium hover:bg-[#e8bf4a]">
            + Lot Ekle
          </button>
        </div>
      </div>

      {/* Owner Filter */}
      <div className="flex gap-2">
        <button onClick={() => setSelectedOwner('all')}
          className={`px-4 py-2 rounded-lg text-sm transition-all ${
            selectedOwner === 'all' ? 'bg-[#d4a520] text-[#0d0d11] font-medium' : 'bg-[#1a1a1f] text-[#a0a0a8] hover:bg-[#222228]'
          }`}>Birleşik</button>
        {owners.map(owner => (
          <button key={owner.id} onClick={() => setSelectedOwner(String(owner.id))}
            className={`px-4 py-2 rounded-lg text-sm transition-all ${
              selectedOwner === String(owner.id) ? 'bg-[#d4a520] text-[#0d0d11] font-medium' : 'bg-[#1a1a1f] text-[#a0a0a8] hover:bg-[#222228]'
            }`}>{owner.name}</button>
        ))}
      </div>

      {/* Positions Table */}
      {summary && summary.positions.length > 0 && (
        <div className="bg-[#1a1a1f] border border-[#222228] rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-[#141418]">
                  <th className="text-left py-3 px-4 text-[#6a6a72] font-medium">Ticker</th>
                  <th className="text-right py-3 px-4 text-[#6a6a72] font-medium">Adet</th>
                  <th className="text-right py-3 px-4 text-[#6a6a72] font-medium">Maliyet</th>
                  <th className="text-right py-3 px-4 text-[#6a6a72] font-medium">Güncel</th>
                  <th className="text-right py-3 px-4 text-[#6a6a72] font-medium">Değer</th>
                  <th className="text-right py-3 px-4 text-[#6a6a72] font-medium">P&L</th>
                  <th className="text-right py-3 px-4 text-[#6a6a72] font-medium">Ağırlık</th>
                  <th className="text-left py-3 px-4 text-[#6a6a72] font-medium">Tema</th>
                  <th className="text-center py-3 px-4 text-[#6a6a72] font-medium">Finansman</th>
                </tr>
              </thead>
              <tbody>
                {summary.positions.map((pos: any) => (
                  <tr key={pos.ticker} className="border-t border-[#222228]/50 hover:bg-[#222228]/30">
                    <td className="py-3 px-4 font-mono font-medium text-[#f0f0f0]">
                      {pos.ticker}
                      {pos.is_leveraged && (
                        <span className="ml-2 text-xs px-1.5 py-0.5 rounded bg-[#ef4444]/10 text-[#ef4444] border border-[#ef4444]/20">
                          {pos.leverage_ratio}x
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-right font-mono text-[#a0a0a8]">{pos.total_quantity}</td>
                    <td className="py-3 px-4 text-right font-mono text-[#a0a0a8]">${pos.avg_cost.toFixed(2)}</td>
                    <td className="py-3 px-4 text-right font-mono text-[#f0f0f0]">${pos.current_price?.toFixed(2)}</td>
                    <td className="py-3 px-4 text-right font-mono text-[#f0f0f0]">{formatCurrency(pos.market_value)}</td>
                    <td className={`py-3 px-4 text-right font-mono ${pos.pnl >= 0 ? 'text-[#22c55e]' : 'text-[#ef4444]'}`}>
                      {pos.pnl >= 0 ? '+' : ''}{pos.pnl_percent.toFixed(2)}%
                    </td>
                    <td className="py-3 px-4 text-right font-mono text-[#a0a0a8]">{pos.weight.toFixed(1)}%</td>
                    <td className="py-3 px-4">
                      {pos.theme && <span className="px-2 py-1 rounded-md text-xs bg-[#d4a520]/10 text-[#d4a520]">{pos.theme}</span>}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <span className={`px-2 py-1 rounded-md text-xs ${
                        pos.financing === 'marj' ? 'bg-[#ef4444]/10 text-[#ef4444]' : 'bg-[#22c55e]/10 text-[#22c55e]'
                      }`}>{pos.financing}</span>
                      {pos.debt_amount > 0 && (
                        <p className="text-xs text-[#ef4444] mt-1">Borç: {formatCurrency(pos.debt_amount)}</p>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {(!summary || summary.positions.length === 0) && (
        <div className="bg-[#1a1a1f] border border-[#222228] rounded-xl p-12 text-center">
          <p className="text-[#6a6a72] text-lg">Henüz pozisyon yok</p>
          <p className="text-[#6a6a72] text-sm mt-2">Yukarıdaki "Lot Ekle" butonuyla pozisyon ekleyebilirsiniz.</p>
        </div>
      )}

      {/* Add Owner Modal */}
      {showAddOwner && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
          <div className="bg-[#1a1a1f] border border-[#222228] rounded-xl p-6 w-96">
            <h3 className="font-serif text-lg text-[#d4a520] mb-4">Yeni Sahip Ekle</h3>
            <input type="text" value={newOwnerName} onChange={e => setNewOwnerName(e.target.value)}
              placeholder="İsim" className="w-full px-4 py-2 rounded-lg bg-[#0d0d11] border border-[#333338] text-[#f0f0f0] text-sm focus:border-[#d4a520] outline-none" />
            <div className="flex gap-2 mt-4">
              <button onClick={() => setShowAddOwner(false)} className="flex-1 px-4 py-2 rounded-lg text-sm bg-[#222228] text-[#a0a0a8]">İptal</button>
              <button onClick={handleAddOwner} className="flex-1 px-4 py-2 rounded-lg text-sm bg-[#d4a520] text-[#0d0d11] font-medium">Ekle</button>
            </div>
          </div>
        </div>
      )}

      {/* Add Lot Modal */}
      {showAddLot && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
          <div className="bg-[#1a1a1f] border border-[#222228] rounded-xl p-6 w-[500px] max-h-[80vh] overflow-y-auto">
            <h3 className="font-serif text-lg text-[#d4a520] mb-4">Yeni Lot Ekle</h3>
            <div className="space-y-3">
              <div>
                <label className="text-xs text-[#6a6a72]">Sahip</label>
                <select value={lotForm.owner_id} onChange={e => setLotForm({...lotForm, owner_id: parseInt(e.target.value)})}
                  className="w-full px-4 py-2 rounded-lg bg-[#0d0d11] border border-[#333338] text-[#f0f0f0] text-sm focus:border-[#d4a520] outline-none">
                  {owners.map(o => <option key={o.id} value={o.id}>{o.name}</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-[#6a6a72]">Ticker</label>
                  <input type="text" value={lotForm.ticker} onChange={e => setLotForm({...lotForm, ticker: e.target.value})}
                    placeholder="AAPL" className="w-full px-4 py-2 rounded-lg bg-[#0d0d11] border border-[#333338] text-[#f0f0f0] text-sm focus:border-[#d4a520] outline-none" />
                </div>
                <div>
                  <label className="text-xs text-[#6a6a72]">Adet</label>
                  <input type="number" value={lotForm.quantity || ''} onChange={e => setLotForm({...lotForm, quantity: parseFloat(e.target.value)})}
                    className="w-full px-4 py-2 rounded-lg bg-[#0d0d11] border border-[#333338] text-[#f0f0f0] text-sm focus:border-[#d4a520] outline-none" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-[#6a6a72]">Alış Fiyatı ($)</label>
                  <input type="number" step="0.01" value={lotForm.purchase_price || ''} onChange={e => setLotForm({...lotForm, purchase_price: parseFloat(e.target.value)})}
                    className="w-full px-4 py-2 rounded-lg bg-[#0d0d11] border border-[#333338] text-[#f0f0f0] text-sm focus:border-[#d4a520] outline-none" />
                </div>
                <div>
                  <label className="text-xs text-[#6a6a72]">Tarih</label>
                  <input type="date" value={lotForm.purchase_date} onChange={e => setLotForm({...lotForm, purchase_date: e.target.value})}
                    className="w-full px-4 py-2 rounded-lg bg-[#0d0d11] border border-[#333338] text-[#f0f0f0] text-sm focus:border-[#d4a520] outline-none" />
                </div>
              </div>
              <div>
                <label className="text-xs text-[#6a6a72]">Tema</label>
                <select value={lotForm.theme} onChange={e => setLotForm({...lotForm, theme: e.target.value})}
                  className="w-full px-4 py-2 rounded-lg bg-[#0d0d11] border border-[#333338] text-[#f0f0f0] text-sm focus:border-[#d4a520] outline-none">
                  <option value="">Seçiniz</option>
                  {THEMES.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-[#6a6a72]">Finansman</label>
                  <select value={lotForm.financing} onChange={e => setLotForm({...lotForm, financing: e.target.value})}
                    className="w-full px-4 py-2 rounded-lg bg-[#0d0d11] border border-[#333338] text-[#f0f0f0] text-sm focus:border-[#d4a520] outline-none">
                    <option value="nakit">Nakit</option>
                    <option value="marj">Marj</option>
                  </select>
                </div>
                {lotForm.financing === 'marj' && (
                  <div>
                    <label className="text-xs text-[#6a6a72]">Borç Tutarı ($)</label>
                    <input type="number" step="0.01" value={lotForm.debt_amount || ''} onChange={e => setLotForm({...lotForm, debt_amount: parseFloat(e.target.value)})}
                      className="w-full px-4 py-2 rounded-lg bg-[#0d0d11] border border-[#333338] text-[#f0f0f0] text-sm focus:border-[#d4a520] outline-none" />
                  </div>
                )}
              </div>
            </div>
            <div className="flex gap-2 mt-6">
              <button onClick={() => setShowAddLot(false)} className="flex-1 px-4 py-2 rounded-lg text-sm bg-[#222228] text-[#a0a0a8]">İptal</button>
              <button onClick={handleAddLot} className="flex-1 px-4 py-2 rounded-lg text-sm bg-[#d4a520] text-[#0d0d11] font-medium">Ekle</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
