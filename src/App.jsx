import { useState, useEffect } from 'react';
import { Search, CreditCard, ChevronRight, Sparkles, Loader2, AlertCircle, X } from 'lucide-react';

function App() {
  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [history, setHistory] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('searchHistory') || '[]');
    } catch {
      return [];
    }
  });

  // Debounce logic
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(query);
    }, 500);
    return () => clearTimeout(timer);
  }, [query]);

  // Fetch logic
  useEffect(() => {
    if (!debouncedQuery.trim()) {
      setResults([]);
      return;
    }

    const fetchResults = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await fetch(`/api/search?q=${encodeURIComponent(debouncedQuery)}`);
        if (!response.ok) {
          throw new Error('查詢失敗，請稍後再試。');
        }
        const data = await response.json();
        const newResults = data.results || [];
        setResults(newResults);

        // 有找到結果才存入搜尋紀錄
        if (newResults.length > 0) {
          setHistory(prev => {
            const newHistory = [debouncedQuery, ...prev.filter(q => q !== debouncedQuery)].slice(0, 5);
            localStorage.setItem('searchHistory', JSON.stringify(newHistory));
            return newHistory;
          });
        }
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchResults();
  }, [debouncedQuery]);

  // Helper function to get the official link for a card
  const getCardUrl = (cardName) => {
    if (cardName.includes('CUBE')) return 'https://www.cathay-cube.com.tw/cathaybk/personal/product/credit-card/cards/cube-list';
    if (cardName.includes('GoGo') || cardName.includes('Richart')) return 'https://www.taishinbank.com.tw/TSB/personal/credit/intro/overview/future/ab46dfa7-5d88-11f1-b50f-0050568c09e3';
    return '#';
  };

  return (
    <div className="min-h-screen bg-neutral-50 text-neutral-900 antialiased selection:bg-purple-200 font-sans flex flex-col">
      {/* Header Background Gradient */}
      <div className="absolute top-0 inset-x-0 h-[400px] bg-gradient-to-b from-purple-500/15 via-purple-500/5 to-transparent pointer-events-none" />

      <main className="relative w-full max-w-2xl mx-auto px-4 pt-20 flex-1 flex flex-col">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center p-3 bg-white rounded-2xl mb-5 text-purple-600 shadow-sm ring-1 ring-black/5">
            <CreditCard size={32} strokeWidth={1.5} />
          </div>
          <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight text-neutral-900 mb-2">
            神卡雷達
          </h1>
          <h2 className="text-lg md:text-xl font-bold text-purple-600/90 mb-4">
            Richart, CUBE 權益切換快速查
          </h2>
          <p className="text-neutral-500 text-sm md:text-base max-w-sm mx-auto leading-relaxed">
            輸入你要消費的通路（例如：蝦皮、高鐵、星巴克），幫你找出最高回饋的信用卡與權益方案。
          </p>
        </div>

        {/* Search Input */}
        <div className="relative group mb-10 w-full max-w-xl mx-auto">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="搜尋品牌或通路..."
            className="w-full px-6 pr-20 py-4 bg-white/80 backdrop-blur-md border border-neutral-200/80 rounded-2xl shadow-sm text-lg focus:outline-none focus:ring-4 focus:ring-purple-500/15 focus:border-purple-400 transition-all duration-300 placeholder:text-neutral-400"
          />
          <div className="absolute inset-y-0 right-4 flex items-center gap-2">
            {loading && <Loader2 className="h-5 w-5 text-purple-500 animate-spin" />}
            {query && (
              <button
                onClick={() => {
                  setQuery('');
                  setDebouncedQuery('');
                  setResults([]);
                }}
                className="p-1 rounded-full hover:bg-neutral-100 text-neutral-400 hover:text-neutral-600 transition-colors focus:outline-none"
                aria-label="清除搜尋"
              >
                <X className="h-5 w-5" />
              </button>
            )}
          </div>

          {/* Search History */}
          {history.length > 0 && !query && (
            <div className="pt-6 flex flex-wrap gap-2 justify-center items-center">
              <span className="text-sm text-neutral-400 py-1.5 px-1">
                最近搜尋：
              </span>
              {history.map((h, i) => (
                <button
                  key={i}
                  onClick={() => setQuery(h)}
                  className="px-4 py-1.5 bg-white/80 backdrop-blur-md border border-neutral-200/80 rounded-full text-sm text-neutral-600 hover:border-purple-300 hover:text-purple-600 shadow-sm transition-all duration-300 hover:-translate-y-0.5"
                >
                  {h}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Error State */}
        {error && (
          <div className="flex items-center gap-3 p-4 mb-6 text-red-600 bg-red-50 rounded-2xl border border-red-100 max-w-xl mx-auto">
            <AlertCircle className="h-5 w-5 shrink-0" />
            <p className="text-sm font-medium">{error}</p>
          </div>
        )}

        {/* Results */}
        <div className="space-y-4 w-full max-w-xl mx-auto">
          {!loading && debouncedQuery && results.length === 0 && !error && (
            <div className="text-center py-16 px-4 rounded-3xl bg-white/50 backdrop-blur-sm border border-neutral-200 border-dashed">
              <Search className="h-8 w-8 text-neutral-300 mx-auto mb-3" />
              <p className="text-neutral-500 font-medium">找不到包含「{debouncedQuery}」的相關回饋方案</p>
            </div>
          )}

          {Object.values(results.reduce((acc, curr) => {
            const key = `${curr.card_name}-${curr.plan_name}`;
            if (!acc[key]) {
              acc[key] = { ...curr, matched_merchants: [curr.merchant_name] };
            } else {
              if (!acc[key].matched_merchants.includes(curr.merchant_name)) {
                acc[key].matched_merchants.push(curr.merchant_name);
              }
            }
            return acc;
          }, {})).map((result, index) => (
            <a
              key={index}
              href={getCardUrl(result.card_name)}
              target="_blank"
              rel="noopener noreferrer"
              className="group block bg-white p-5 md:p-6 rounded-3xl border border-neutral-100 shadow-sm hover:shadow-md hover:-translate-y-1 hover:border-purple-200 transition-all duration-300 relative overflow-hidden"
            >
              {/* Background Accent for highest reward (optional logic, applying to all for now) */}
              <div className="absolute top-0 right-0 -mr-16 -mt-16 w-32 h-32 rounded-full bg-purple-50/50 blur-2xl group-hover:bg-purple-100/50 transition-colors" />

              {/* Top Label */}
              <div className="flex justify-between items-start mb-4 relative z-10">
                <div>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-neutral-100 text-neutral-600 text-xs font-semibold tracking-wide mb-3">
                    {result.bank_name}
                  </span>
                  <div className="flex items-center gap-2">
                    <h3 className="text-xl md:text-2xl font-bold text-neutral-900 group-hover:text-purple-600 transition-colors">
                      {result.card_name}
                    </h3>
                  </div>
                </div>
                <div className="flex flex-col items-end">
                  <div className="flex items-baseline gap-1 text-purple-600">
                    <span className="text-3xl md:text-4xl font-black tracking-tighter">{result.reward_rate}</span>
                    <span className="text-lg font-bold">%</span>
                  </div>
                  <span className="text-xs font-semibold text-purple-600/70 tracking-wider uppercase mt-1">
                    {result.reward_type}
                  </span>
                </div>
              </div>

              {/* Action / Plan */}
              <div className="mt-6 pt-5 border-t border-neutral-50 relative z-10">
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded bg-purple-50 text-purple-700 text-xs font-bold border border-purple-100">
                    權益
                  </span>
                  <span className="text-neutral-900 font-bold text-sm">{result.plan_name}</span>
                </div>
                {result.condition_note && (
                  <p className="mt-2 text-xs text-neutral-400 leading-relaxed">
                    {result.condition_note}
                  </p>
                )}
                
                {result.matched_merchants && result.matched_merchants.length > 0 && (
                  <div className="mt-4 pt-3 border-t border-neutral-100">
                    <p className="text-xs text-neutral-500 mb-2 font-medium">符合的指定通路：</p>
                    <div className="flex flex-wrap gap-1.5">
                      {result.matched_merchants.map((m, i) => (
                        <span key={i} className="inline-flex items-center px-2 py-1 bg-neutral-100 text-neutral-600 rounded-md text-xs">
                          {m}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </a>
          ))}
        </div>

        {/* Expiration Dates Footer */}
        <div className="mt-auto pt-16 pb-8 text-center text-xs text-neutral-400 space-y-1.5">
          <p>國泰世華 CUBE 卡目前權益到期日：2026 / 12 / 31</p>
          <p>台新銀行 @GoGo 卡目前權益到期日：2026 / 11 / 30</p>
        </div>
      </main>
    </div>
  );
}

export default App;
