import { useState, useRef, useEffect, useMemo } from 'react';
import { City, ALL_CITIES } from '../data/cities';

interface MobileSearchBarProps {
  onCitySelect: (city: City) => void;
  selectedCity: City | null;
}

const ISLAND_GROUP_COLOR: Record<string, string> = {
  Luzon: '#3b82f6',
  Visayas: '#f59e0b',
  Mindanao: '#009865',
};

export function MobileSearchBar({ onCitySelect, selectedCity }: MobileSearchBarProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [animIn, setAnimIn] = useState(false);
  const [query, setQuery] = useState('');
  const [_isFocused, setIsFocused] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const filtered = useMemo(() => {
    if (!query.trim()) return [];
    const q = query.toLowerCase();
    return ALL_CITIES.filter(
      c =>
        c.name.toLowerCase().includes(q) ||
        c.province.toLowerCase().includes(q) ||
        c.region.toLowerCase().includes(q) ||
        c.island_group.toLowerCase().includes(q)
    ).slice(0, 25);
  }, [query]);

  // Close on outside click
  useEffect(() => {
    if (!isOpen) return;
    const handler = (e: MouseEvent | TouchEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        handleCloseSearch();
      }
    };
    document.addEventListener('mousedown', handler);
    document.addEventListener('touchstart', handler);
    return () => {
      document.removeEventListener('mousedown', handler);
      document.removeEventListener('touchstart', handler);
    };
  }, [isOpen]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleOpen = () => {
    setIsOpen(true);
    requestAnimationFrame(() => {
      requestAnimationFrame(() => setAnimIn(true));
    });
    setTimeout(() => inputRef.current?.focus(), 150);
  };

  const handleCloseSearch = () => {
    setAnimIn(false);
    setTimeout(() => {
      setIsOpen(false);
      setQuery('');
    }, 250);
  };

  const handleSelect = (city: City) => {
    onCitySelect(city);
    handleCloseSearch();
  };

  const handleQuickFilter = (term: string) => {
    setQuery(term);
    setTimeout(() => inputRef.current?.focus(), 50);
  };

  // Collapsed: show pill search button
  if (!isOpen) {
    return (
      <div className="mobile-search-bar" ref={containerRef}>
        <button
          onClick={handleOpen}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-2xl shadow-lg text-sm font-medium"
          style={{
            backgroundColor: 'white',
            border: '1.5px solid #e5e7eb',
            color: '#6b7280',
            fontFamily: "'Poppins', sans-serif",
          }}
        >
          <span className="text-base">🔍</span>
          <span className="flex-1 text-left truncate" style={{ color: selectedCity ? '#111827' : '#9ca3af' }}>
            {selectedCity ? `${selectedCity.name}, ${selectedCity.province}` : 'Search cities & municipalities…'}
          </span>
          {selectedCity && (
            <span
              className="text-xs font-bold px-2 py-0.5 rounded-full flex-shrink-0"
              style={{
                backgroundColor: ISLAND_GROUP_COLOR[selectedCity.island_group] + '20',
                color: ISLAND_GROUP_COLOR[selectedCity.island_group],
              }}
            >
              {selectedCity.island_group}
            </span>
          )}
        </button>
      </div>
    );
  }

  // Expanded: full search panel
  return (
    <div className="mobile-search-bar" ref={containerRef} style={{ top: 8, left: 8, right: 8 }}>
      <div
        className="rounded-2xl shadow-2xl overflow-hidden"
        style={{
          backgroundColor: 'white',
          border: '1.5px solid #009865',
          maxHeight: '82vh',
          opacity: animIn ? 1 : 0,
          transform: animIn ? 'translateY(0) scale(1)' : 'translateY(-12px) scale(0.97)',
          transition: 'opacity 0.28s cubic-bezier(0.32,0.72,0,1), transform 0.28s cubic-bezier(0.32,0.72,0,1)',
        }}
      >
        {/* Search Input */}
        <div className="flex items-center gap-2 px-4 py-3" style={{ borderBottom: '1px solid #f3f4f6' }}>
          <span className="text-base flex-shrink-0">🔍</span>
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={e => setQuery(e.target.value)}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            placeholder="Search cities, provinces, regions..."
            className="flex-1 text-sm outline-none bg-transparent"
            style={{
              fontFamily: "'Poppins', sans-serif",
              color: '#111827',
            }}
          />
          {query ? (
            <button
              onClick={() => setQuery('')}
              className="flex-shrink-0 w-6 h-6 flex items-center justify-center rounded-full text-xs font-bold"
              style={{ backgroundColor: '#e5e7eb', color: '#6b7280' }}
            >
              ✕
            </button>
          ) : (
            <button
              onClick={handleCloseSearch}
              className="flex-shrink-0 text-xs font-semibold"
              style={{ color: '#009865' }}
            >
              Cancel
            </button>
          )}
        </div>

        {/* Results / Default State */}
        <div className="overflow-y-auto momentum-scroll" style={{ maxHeight: 'calc(82vh - 60px)' }}>
          {!query.trim() ? (
            <div className="px-4 py-3">
              <p className="text-xs font-semibold text-gray-400 mb-3" style={{ fontFamily: "'Poppins', sans-serif" }}>
                Quick Browse
              </p>
              <div className="space-y-2">
                {[
                  { label: '🏙️ Luzon', term: 'Luzon', color: '#3b82f6' },
                  { label: '🌊 Visayas', term: 'Visayas', color: '#f59e0b' },
                  { label: '🌴 Mindanao', term: 'Mindanao', color: '#009865' },
                  { label: '🕌 BARMM Cities', term: 'BARMM', color: '#7c3aed' },
                ].map(({ label, term, color }) => (
                  <button
                    key={term}
                    onClick={() => handleQuickFilter(term)}
                    className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold text-left active:scale-95 transition-all"
                    style={{ backgroundColor: color + '12', color, border: `1px solid ${color}30`, fontFamily: "'Poppins', sans-serif" }}
                  >
                    {label}
                    <span className="ml-auto text-xs opacity-60">→</span>
                  </button>
                ))}
              </div>

              {selectedCity && (
                <div className="mt-4 pt-3" style={{ borderTop: '1px solid #f3f4f6' }}>
                  <p className="text-xs font-semibold text-gray-400 mb-2" style={{ fontFamily: "'Poppins', sans-serif" }}>
                    Currently Viewing
                  </p>
                  <div
                    className="flex items-center gap-3 px-3 py-2.5 rounded-xl"
                    style={{ backgroundColor: '#f0fdf4', border: '1px solid #bbf7d0' }}
                  >
                    <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: '#009865' }} />
                    <div className="flex-1">
                      <p className="text-sm font-bold" style={{ color: '#009865', fontFamily: "'Poppins', sans-serif" }}>
                        {selectedCity.name}
                      </p>
                      <p className="text-xs text-gray-500" style={{ fontFamily: "'Poppins', sans-serif" }}>
                        {selectedCity.province} · {selectedCity.region}
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ) : filtered.length === 0 ? (
            <div className="py-10 text-center">
              <div className="text-4xl mb-3">😕</div>
              <p className="text-sm font-semibold text-gray-500" style={{ fontFamily: "'Poppins', sans-serif" }}>
                No results for "{query}"
              </p>
              <p className="text-xs text-gray-400 mt-1" style={{ fontFamily: "'Poppins', sans-serif" }}>
                Try a different name or province
              </p>
            </div>
          ) : (
            <div className="px-3 py-2">
              <p className="text-xs text-gray-400 font-medium px-1 mb-2" style={{ fontFamily: "'Poppins', sans-serif" }}>
                {filtered.length} result{filtered.length !== 1 ? 's' : ''}
              </p>
              {filtered.map((city) => (
                <button
                  key={city.id}
                  onClick={() => handleSelect(city)}
                  className="w-full flex items-center gap-3 px-3 py-3 rounded-xl text-left active:scale-95 transition-all mb-1"
                  style={{
                    backgroundColor: selectedCity?.id === city.id ? '#f0fdf4' : '#fafafa',
                    border: `1px solid ${selectedCity?.id === city.id ? '#bbf7d0' : '#f3f4f6'}`,
                  }}
                >
                  <div
                    className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 text-sm font-bold text-white"
                    style={{ background: `linear-gradient(135deg, ${ISLAND_GROUP_COLOR[city.island_group]}, ${ISLAND_GROUP_COLOR[city.island_group]}bb)` }}
                  >
                    {city.name.charAt(0)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-gray-800 truncate" style={{ fontFamily: "'Poppins', sans-serif" }}>
                      {city.name}
                    </p>
                    <p className="text-xs text-gray-400 truncate" style={{ fontFamily: "'Poppins', sans-serif" }}>
                      {city.province} · {city.region}
                    </p>
                  </div>
                  <span
                    className="text-xs font-bold px-2 py-0.5 rounded-full flex-shrink-0"
                    style={{
                      backgroundColor: ISLAND_GROUP_COLOR[city.island_group] + '18',
                      color: ISLAND_GROUP_COLOR[city.island_group],
                    }}
                  >
                    {city.island_group}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
