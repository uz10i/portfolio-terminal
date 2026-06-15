import { useState, useEffect } from 'react';
import { getDashboard, getAlerts } from '../services/api';

interface PortfolioSummary {
  owner_id: number | null;
  owner_name: string;
  gross_value: number;
  total_debt: number;
  net_equity: number;
  daily_pnl: number;
  total_pnl: number;
  total_pnl_percent: number;
  positions: any[];
}

interface Alert {
  ticker: string;
  type: string;
  message: string;
  current_price: number;
  severity: string;
}

export default function Dashboard() {
  const [dashboard, setDashboard] = useState<any>(null);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [selectedOwner, setSelectedOwner] = useState<string>('combined');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [dashRes, alertsRes] = await Promise.all([
        getDashboard(),
        getAlerts()
      ]);
      setDashboard(dashRes.data);
      setAlerts(alertsRes.data);
    } catch (error) {
      console.error('Dashboard load error:', error);
    } finally {
      setLoading(false);
    }
  };

  const getCurrentSummary = (): PortfolioSummary | null => {
    if (!dashboard) return null;
    if (selectedOwner === 'combined') return dashboard.combined;
    return dashboard.individual?.find((p: any) => p.owner_id === parseInt(selectedOwner));
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  const formatPercent = (value: number) => {
    const sign = value >= 0 ? '+' : '';
    return `${sign}${value.toFixed(2)}%`;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-[#d4a520] animate-pulse font-serif text-xl">Yükleniyor...</div>
      </div>
    );
  }

  const summary = getCurrentSummary();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-serif text-3xl font-semibold text-[#f0f0f0]">Genel Bakış</h1>
          <p className="text-[#6a6a72] mt-1">Portföy performansı ve uyarılar</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setSelectedOwner('combined')}
            className={`px-4 py-2 rounded-lg text-sm transition-all ${
              selectedOwner === 'combined'
                ? 'bg-[#d4a520] text-[#0d0d11] font-medium'
                : 'bg-[#1a1a1f] text-[#a0a0a8] hover:bg-[#222228]'
            }`}
          >
            Birleşik
          </button>
          {dashboard?.owners?.map((owner: any) => (
            <button
              key={owner.id}
              onClick={() => setSelectedOwner(String(owner.id))}
              className={`px-4 py-2 rounded-lg text-sm transition-all ${
                selectedOwner === String(owner.id)
                  ? 'bg-[#d4a520] text-[#0d0d11] font-medium'
                  : 'bg-[#1a1a1f] text-[#a0a0a8] hover:bg-[#222228]'
              }`}
            >
              {owner.name}
            </button>
          ))}
        </div>
      </div>

      {/* Summary Cards */}
      {summary && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-[#1a1a1f] border border-[#222228] rounded-xl p-6">
            <p className="text-[#6a6a72] text-sm">Net Özsermaye</p>
            <p className="font-mono text-2xl font-semibold text-[#f0f0f0] mt-2">
              {formatCurrency(summary.net_equity)}
            </p>
            <p className={`text-sm mt-1 ${summary.total_pnl >= 0 ? 'text-[#22c55e]' : 'text-[#ef4444]'}`}>
              {formatPercent(summary.total_pnl_percent)} toplam
            </p>
          </div>

          <div className="bg-[#1a1a1f] border border-[#222228] rounded-xl p-6">
            <p className="text-[#6a6a72] text-sm">Günlük P&L</p>
            <p className={`font-mono text-2xl font-semibold mt-2 ${
              summary.daily_pnl >= 0 ? 'text-[#22c55e]' : 'text-[#ef4444]'
            }`}>
              {formatCurrency(summary.daily_pnl)}
            </p>
            <p className="text-[#6a6a72] text-sm mt-1">Bugün</p>
          </div>

          <div className="bg-[#1a1a1f] border border-[#222228] rounded-xl p-6">
            <p className="text-[#6a6a72] text-sm">Brüt Değer</p>
            <p className="font-mono text-2xl font-semibold text-[#f0f0f0] mt-2">
              {formatCurrency(summary.gross_value)}
            </p>
            <p className="text-[#6a6a72] text-sm mt-1">{summary.positions.length} pozisyon</p>
          </div>

          <div className="bg-[#1a1a1f] border border-[#222228] rounded-xl p-6">
            <p className="text-[#6a6a72] text-sm">Marj Borcu</p>
            <p className="font-mono text-2xl font-semibold text-[#ef4444] mt-2">
              {formatCurrency(summary.total_debt)}
            </p>
            <p className="text-[#6a6a72] text-sm mt-1">
              {summary.gross_value > 0 ? ((summary.total_debt / summary.gross_value) * 100).toFixed(1) : '0'}% kaldıraç
            </p>
          </div>
        </div>
      )}

      {/* Alerts & Theme Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Alerts */}
        <div className="bg-[#1a1a1f] border border-[#222228] rounded-xl p-6">
          <h2 className="font-serif text-lg font-medium text-[#d4a520] mb-4">Uyarılar</h2>
          {alerts.length === 0 ? (
            <p className="text-[#6a6a72] text-sm">Henüz uyarı yok. Analiz ekleyerek hedef fiyat uyarıları alabilirsiniz.</p>
          ) : (
            <div className="space-y-3">
              {alerts.map((alert, i) => (
                <div key={i} className={`p-3 rounded-lg border ${
                  alert.severity === 'warning' 
                    ? 'bg-[#ef4444]/5 border-[#ef4444]/20' 
                    : 'bg-[#d4a520]/5 border-[#d4a520]/20'
                }`}>
                  <p className="text-sm text-[#f0f0f0]">{alert.message}</p>
                  <p className="text-xs text-[#6a6a72] mt-1">
                    Güncel: ${alert.current_price?.toFixed(2)}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Theme Distribution */}
        <div className="bg-[#1a1a1f] border border-[#222228] rounded-xl p-6">
          <h2 className="font-serif text-lg font-medium text-[#d4a520] mb-4">Tema Dağılımı</h2>
          {dashboard?.theme_distribution && Object.keys(dashboard.theme_distribution).length > 0 ? (
            <div className="space-y-3">
              {Object.entries(dashboard.theme_distribution).map(([theme, data]: [string, any]) => (
                <div key={theme} className="flex items-center justify-between">
                  <span className="text-sm text-[#a0a0a8]">{theme}</span>
                  <div className="flex items-center gap-3">
                    <div className="w-32 h-2 bg-[#222228] rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[#d4a520] rounded-full"
                        style={{ width: `${data.percent}%` }}
                      />
                    </div>
                    <span className="font-mono text-sm text-[#f0f0f0] w-16 text-right">
                      {data.percent.toFixed(1)}%
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-[#6a6a72] text-sm">Pozisyon ekleyerek tema dağılımını görün.</p>
          )}
        </div>
      </div>

      {/* Top Positions */}
      {summary && summary.positions.length > 0 && (
        <div className="bg-[#1a1a1f] border border-[#222228] rounded-xl p-6">
          <h2 className="font-serif text-lg font-medium text-[#d4a520] mb-4">En Büyük Pozisyonlar</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[#222228]">
                  <th className="text-left py-3 px-2 text-[#6a6a72] font-medium">Ticker</th>
                  <th className="text-right py-3 px-2 text-[#6a6a72] font-medium">Fiyat</th>
                  <th className="text-right py-3 px-2 text-[#6a6a72] font-medium">Değer</th>
                  <th className="text-right py-3 px-2 text-[#6a6a72] font-medium">P&L</th>
                  <th className="text-right py-3 px-2 text-[#6a6a72] font-medium">Ağırlık</th>
                  <th className="text-left py-3 px-2 text-[#6a6a72] font-medium">Tema</th>
                </tr>
              </thead>
              <tbody>
                {summary.positions.slice(0, 10).map((pos: any) => (
                  <tr key={pos.ticker} className="border-b border-[#222228]/50 hover:bg-[#222228]/30">
                    <td className="py-3 px-2 font-mono font-medium text-[#f0f0f0]">{pos.ticker}</td>
                    <td className="py-3 px-2 text-right font-mono text-[#a0a0a8]">
                      ${pos.current_price?.toFixed(2)}
                    </td>
                    <td className="py-3 px-2 text-right font-mono text-[#f0f0f0]">
                      {formatCurrency(pos.market_value)}
                    </td>
                    <td className={`py-3 px-2 text-right font-mono ${
                      pos.pnl >= 0 ? 'text-[#22c55e]' : 'text-[#ef4444]'
                    }`}>
                      {formatPercent(pos.pnl_percent)}
                    </td>
                    <td className="py-3 px-2 text-right font-mono text-[#a0a0a8]">
                      {pos.weight.toFixed(1)}%
                    </td>
                    <td className="py-3 px-2">
                      {pos.theme && (
                        <span className="px-2 py-1 rounded-md text-xs bg-[#d4a520]/10 text-[#d4a520] border border-[#d4a520]/20">
                          {pos.theme}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
