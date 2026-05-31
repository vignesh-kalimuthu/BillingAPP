"use client";

interface Item { nameTa: string; nameEn: string; qty: number; revenue: number }
interface Props { items: Item[] }

export default function TopItems({ items }: Props) {
  const maxRevenue = Math.max(...items.map(i => i.revenue), 1);

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5">
      <div className="mb-4">
        <h3 className="font-semibold text-gray-900 text-sm">Top Selling Items</h3>
        <p className="text-xs text-gray-400 mt-0.5">Best performers today by revenue</p>
      </div>

      {items.length === 0 ? (
        <div className="text-center py-10">
          <div className="w-12 h-12 bg-gray-100 rounded-xl flex items-center justify-center mx-auto mb-3">
            <svg className="w-6 h-6 text-gray-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/>
            </svg>
          </div>
          <p className="text-sm font-medium text-gray-400">No sales data for this date</p>
        </div>
      ) : (
        <div className="space-y-4">
          {items.map((item, idx) => {
            const pct = (item.revenue / maxRevenue) * 100;
            return (
              <div key={item.nameEn + idx}>
                <div className="flex items-center gap-3 mb-1.5">
                  <span className={`text-xs font-bold w-5 shrink-0 text-center rounded ${
                    idx === 0 ? "text-amber-600" : idx === 1 ? "text-gray-500" : "text-gray-400"
                  }`}>
                    #{idx + 1}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-gray-900 truncate">{item.nameEn}</p>
                    <p className="text-xs text-gray-400 truncate">{item.nameTa}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-sm font-bold text-gray-900">₹{item.revenue.toFixed(2)}</p>
                    <p className="text-xs text-gray-400">{item.qty} sold</p>
                  </div>
                </div>
                <div className="h-1 bg-gray-100 rounded-full overflow-hidden ml-8">
                  <div className="h-full bg-indigo-400 rounded-full transition-all duration-500" style={{ width: `${pct}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
