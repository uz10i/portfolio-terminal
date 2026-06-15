import { useState, useEffect } from 'react';
import { getPortfolioSummary, getOwners } from '../services/api';

export default function Margin() {
  const [summary, setSummary] = useState<any>(null);
  const [, setOwners] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [summaryRes, ownersRes] = await Promise.all([
        getPortfolioSummary(),
        getOwners()
      ]);
      setSummary(summaryRes.data);
      setOwners(ownersRes.data);
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (value: number) =>
    new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 0 }).format(value);

  if (loading) {
    return <div className="flex items-center justify-center h-64">
      <div className="text-[#d4a520] animate-pulse font-serif text-xl">Yükleniyor...</div>
    </div>;
  }

  const marginPositions = summary?.positions?.filter((p: any) => p.financing === 'marj' || p.debt_amount > 0) || [];
  const leveragedPositions = summary?.positions?.filter((p: any) => p.is_leveraged) || [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-semibold text-[#f0f0f0]">Kredili İşlemler</h1>
        <p className="text-[#6a6a72] mt-1">Marj borçları ve kaldıraçlı pozisyonlar</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-[#1a1a1f] border border-[#222228] rounded-xl p-6">
          <p className="text-[#6a6a72] text-sm">Brüt Portföy Değeri</p>
          <p className="font-mono text-2xl font-semibold text-[#f0f0f0] mt-2">
            {formatCurrency(summary?.gross_value || 0)}
          </p>
        </div>
        <div className="bg-[#1a1a1f] border border-[#ef4444]/20 rounded-xl p-6">
          <p className="text-[#6a6a72] text-sm">Toplam Marj Borcu</p>
          <p className="font-mono text-2xl font-semibold text-[#ef4444] mt-2">
            {formatCurrency(summary?.total_debt || 0)}
          </p>
        </div>
        <div className="bg-[#1a1a1f] border border-[#22c55e]/20 rounded-xl p-6">
          <p className="text-[#6a6a72] text-sm">Net Özsermaye</p>
          <p className="font-mono text-2xl font-semibold text-[#22c55e] mt-2">
            {formatCurrency(summary?.net_equity || 0)}
          </p>
          <p className="text-xs text-[#6a6a72] mt-1">Brüt - Marj Borcu</p>
        </div>
      </div>

      {/* Margin Positions */}
      <div className="bg-[#1a1a1f] border border-[#222228] rounded-xl p-6">
        <h2 className="font-serif text-lg font-medium text-[#d4a520] mb-4">Marjla Alınan Pozisyonlar</h2>
        {marginPositions.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[#222228]">
                  <th className="text-left py-3 px-3 text-[#6a6a72] font-medium">Ticker</th>
                  <th className="text-right py-3 px-3 text-[#6a6a72] font-medium">Adet</th>
                  <th className="text-right py-3 px-3 text-[#6a6a72] font-medium">Güncel Fiyat</th>
                  <th className="text-right py-3 px-3 text-[#6a6a72] font-medium">Piyasa Değeri</th>
                  <th className="text-right py-3 px-3 text-[#6a6a72] font-medium">Borç Tutarı</th>
                  <th className="text-right py-3 px-3 text-[#6a6a72] font-medium">Net Değer</th>
                </tr>
              </thead>
              <tbody>
                {marginPositions.map((pos: any) => (
                  <tr key={pos.ticker} className="border-t border-[#222228]/50">
                    <td className="py-3 px-3 font-mono font-medium text-[#f0f0f0]">{pos.ticker}</td>
                    <td className="py-3 px-3 text-right font-mono text-[#a0a0a8]">{pos.total_quantity}</td>
                    <td className="py-3 px-3 text-right font-mono text-[#f0f0f0]">${pos.current_price?.toFixed(2)}</td>
                    <td className="py-3 px-3 text-right font-mono text-[#f0f0f0]">{formatCurrency(pos.market_value)}</td>
                    <td className="py-3 px-3 text-right font-mono text-[#ef4444]">-{formatCurrency(pos.debt_amount)}</td>
                    <td className="py-3 px-3 text-right font-mono text-[#22c55e]">{formatCurrency(pos.market_value - pos.debt_amount)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-[#6a6a72] text-sm">Marjla alınmış pozisyon bulunmuyor.</p>
        )}
      </div>

      {/* Leveraged ETFs */}
      <div className="bg-[#1a1a1f] border border-[#222228] rounded-xl p-6">
        <h2 className="font-serif text-lg font-medium text-[#d4a520] mb-4">Kaldıraçlı Ürünler</h2>
        <p className="text-xs text-[#6a6a72] mb-4">Kaldıraç fonun içinde — ayrı borç satırı yok.</p>
        {leveragedPositions.length > 0 ? (
          <div className="space-y-2">
            {leveragedPositions.map((pos: any) => (
              <div key={pos.ticker} className="flex items-center justify-between p-3 rounded-lg bg-[#0d0d11] border border-[#222228]">
                <div className="flex items-center gap-3">
                  <span className="font-mono font-medium text-[#f0f0f0]">{pos.ticker}</span>
                  <span className="px-2 py-0.5 rounded text-xs bg-[#ef4444]/10 text-[#ef4444] border border-[#ef4444]/20">
                    Kaldıraçlı ({pos.leverage_ratio}x)
                  </span>
                </div>
                <span className="font-mono text-[#f0f0f0]">{formatCurrency(pos.market_value)}</span>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-[#6a6a72] text-sm">Kaldıraçlı ürün bulunmuyor.</p>
        )}
      </div>
    </div>
  );
}
