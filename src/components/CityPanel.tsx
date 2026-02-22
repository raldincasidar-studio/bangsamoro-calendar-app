import { useState, useMemo, useRef, useEffect } from 'react';
import { City, ALL_CITIES } from '../data/cities';
import type { DailyPrayerTimes } from '../utils/prayerTimes';

interface CityPanelProps {
  city: City | null;
  schedule: DailyPrayerTimes[];
  onOpenModal: () => void;
  onCitySelect: (city: City) => void;
}

const PRAYER_ICONS: Record<string, string> = {
  fajr: '🌙',
  dhuhr: '☀️',
  asr: '🌤️',
  maghrib: '🌅',
  isha: '🌃',
};

const PRAYER_COLORS: Record<string, string> = {
  fajr: '#4338ca',
  dhuhr: '#d97706',
  asr: '#ea580c',
  maghrib: '#dc2626',
  isha: '#7c3aed',
};

const PRAYER_BG: Record<string, string> = {
  fajr: '#eef2ff',
  dhuhr: '#fef3c7',
  asr: '#ffedd5',
  maghrib: '#fee2e2',
  isha: '#f3e8ff',
};

const ISLAND_GROUP_COLOR: Record<string, string> = {
  Luzon: '#3b82f6',
  Visayas: '#f59e0b',
  Mindanao: '#009865',
};

export function CityPanel({ city, schedule, onOpenModal, onCitySelect }: CityPanelProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);

  const filteredCities = useMemo(() => {
    if (!searchQuery.trim()) return [];
    const q = searchQuery.toLowerCase();
    return ALL_CITIES.filter(
      c =>
        c.name.toLowerCase().includes(q) ||
        c.province.toLowerCase().includes(q) ||
        c.region.toLowerCase().includes(q) ||
        c.island_group.toLowerCase().includes(q)
    ).slice(0, 30);
  }, [searchQuery]);

  useEffect(() => {
    if (showSearch && searchRef.current) {
      searchRef.current.focus();
    }
  }, [showSearch]);

  const handleCityClick = (c: City) => {
    onCitySelect(c);
    setSearchQuery('');
    setShowSearch(false);
  };

  const handleSearchToggle = () => {
    setShowSearch(v => !v);
    setSearchQuery('');
  };

  if (!city && !showSearch) {
    return (
      <div className="flex flex-col h-full" style={{ fontFamily: "'Poppins', sans-serif" }}>
        {/* Search Button */}
        <div className="px-4 pt-4 pb-2">
          <button
            onClick={handleSearchToggle}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-semibold transition-all hover:opacity-90 active:scale-95 shadow-md"
            style={{ background: 'linear-gradient(135deg, #009865, #006b46)', color: 'white', fontFamily: "'Poppins', sans-serif" }}
          >
            <span className="text-lg">🔍</span>
            <span>Search Cities & Municipalities</span>
          </button>
        </div>

        <div className="flex flex-col items-center justify-center flex-1 px-6 py-8 text-center">
          <div className="text-6xl mb-4">🕌</div>
          <h3 className="text-lg font-bold mb-2" style={{ color: '#009865', fontFamily: "'Poppins', sans-serif" }}>
            Select a City
          </h3>
          <p className="text-sm text-gray-500 leading-relaxed" style={{ fontFamily: "'Poppins', sans-serif" }}>
            Click on any marker on the map or search for a city to view the Ramadhan 1447H fasting and prayer schedule.
          </p>
          <div className="mt-6 p-4 rounded-2xl text-left w-full" style={{ backgroundColor: '#f0fdf4', border: '1px solid #bbf7d0' }}>
            <p className="text-xs font-bold mb-2" style={{ color: '#009865', fontFamily: "'Poppins', sans-serif" }}>📅 Ramadhan 2026</p>
            <p className="text-xs text-gray-600" style={{ fontFamily: "'Poppins', sans-serif" }}>Start: <span className="font-semibold">February 18, 2026</span></p>
            <p className="text-xs text-gray-600" style={{ fontFamily: "'Poppins', sans-serif" }}>End: <span className="font-semibold">March 20, 2026</span></p>
            <p className="text-xs text-gray-600" style={{ fontFamily: "'Poppins', sans-serif" }}>Duration: <span className="font-semibold">31 Days</span></p>
          </div>
          <div className="mt-4 p-4 rounded-2xl text-left w-full" style={{ backgroundColor: '#fefce8', border: '1px solid #fde68a' }}>
            <p className="text-xs font-bold mb-1" style={{ color: '#92400e', fontFamily: "'Poppins', sans-serif" }}>🗺️ Coverage</p>
            <p className="text-xs text-gray-600" style={{ fontFamily: "'Poppins', sans-serif" }}>
              All cities and municipalities across the Philippines — Luzon, Visayas, and Mindanao including the full BARMM region.
            </p>
          </div>
        </div>
      </div>
    );
  }

  // Search Panel
  if (showSearch) {
    return (
      <div className="flex flex-col h-full" style={{ fontFamily: "'Poppins', sans-serif" }}>
        {/* Search Header */}
        <div className="px-4 pt-4 pb-3" style={{ borderBottom: '1px solid #e5e7eb' }}>
          <div className="flex items-center gap-2 mb-3">
            <button
              onClick={handleSearchToggle}
              className="w-8 h-8 flex items-center justify-center rounded-xl transition-all hover:bg-gray-100 flex-shrink-0"
              style={{ color: '#009865' }}
            >
              ←
            </button>
            <span className="text-sm font-bold" style={{ color: '#009865', fontFamily: "'Poppins', sans-serif" }}>Search</span>
          </div>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-base pointer-events-none">🔍</span>
            <input
              ref={searchRef}
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              onFocus={() => setIsSearchFocused(true)}
              onBlur={() => setIsSearchFocused(false)}
              placeholder="City, municipality, province..."
              className="w-full pl-9 pr-4 py-2.5 rounded-xl text-sm outline-none transition-all"
              style={{
                border: `2px solid ${isSearchFocused ? '#009865' : '#e5e7eb'}`,
                fontFamily: "'Poppins', sans-serif",
                backgroundColor: '#f9fafb',
              }}
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors text-sm font-bold"
              >
                ✕
              </button>
            )}
          </div>
        </div>

        {/* Results */}
        <div className="flex-1 overflow-y-auto">
          {!searchQuery.trim() && (
            <div className="px-4 py-8 text-center">
              <div className="text-4xl mb-3">🗺️</div>
              <p className="text-sm font-semibold text-gray-500" style={{ fontFamily: "'Poppins', sans-serif" }}>
                Type to search cities
              </p>
              <p className="text-xs text-gray-400 mt-1" style={{ fontFamily: "'Poppins', sans-serif" }}>
                Search by city name, province, or region
              </p>
              {/* Quick Region filters */}
              <div className="mt-4 space-y-2">
                {['Luzon', 'Visayas', 'Mindanao'].map(ig => (
                  <button
                    key={ig}
                    onClick={() => setSearchQuery(ig)}
                    className="w-full px-4 py-2.5 rounded-xl text-sm font-semibold transition-all hover:opacity-90 active:scale-95"
                    style={{
                      backgroundColor: ISLAND_GROUP_COLOR[ig] + '15',
                      border: `1px solid ${ISLAND_GROUP_COLOR[ig]}40`,
                      color: ISLAND_GROUP_COLOR[ig],
                      fontFamily: "'Poppins', sans-serif"
                    }}
                  >
                    🏝️ Browse {ig}
                  </button>
                ))}
                <button
                  onClick={() => setSearchQuery('BARMM')}
                  className="w-full px-4 py-2.5 rounded-xl text-sm font-semibold transition-all hover:opacity-90 active:scale-95"
                  style={{
                    backgroundColor: '#f0fdf4',
                    border: '1px solid #bbf7d0',
                    color: '#009865',
                    fontFamily: "'Poppins', sans-serif"
                  }}
                >
                  🕌 Browse BARMM Cities
                </button>
              </div>
            </div>
          )}

          {searchQuery.trim() && filteredCities.length === 0 && (
            <div className="px-4 py-8 text-center">
              <div className="text-4xl mb-3">😕</div>
              <p className="text-sm font-semibold text-gray-500" style={{ fontFamily: "'Poppins', sans-serif" }}>
                No results found
              </p>
              <p className="text-xs text-gray-400 mt-1" style={{ fontFamily: "'Poppins', sans-serif" }}>
                Try a different city or province name
              </p>
            </div>
          )}

          {filteredCities.length > 0 && (
            <div className="px-3 py-2">
              <p className="text-xs text-gray-400 font-medium px-1 mb-2" style={{ fontFamily: "'Poppins', sans-serif" }}>
                {filteredCities.length} result{filteredCities.length !== 1 ? 's' : ''} found
              </p>
              <div className="space-y-1">
                {filteredCities.map(c => (
                  <button
                    key={c.id}
                    onClick={() => handleCityClick(c)}
                    className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition-all hover:opacity-90 active:scale-95"
                    style={{ backgroundColor: '#f9fafb', border: '1px solid #e5e7eb' }}
                  >
                    <div
                      className="w-2 h-2 rounded-full flex-shrink-0"
                      style={{ backgroundColor: ISLAND_GROUP_COLOR[c.island_group] || '#009865' }}
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-gray-800 truncate" style={{ fontFamily: "'Poppins', sans-serif" }}>
                        {c.name}
                      </p>
                      <p className="text-xs text-gray-500 truncate" style={{ fontFamily: "'Poppins', sans-serif" }}>
                        {c.province} · {c.region}
                      </p>
                    </div>
                    <span
                      className="text-xs font-bold px-2 py-0.5 rounded-full flex-shrink-0"
                      style={{
                        backgroundColor: ISLAND_GROUP_COLOR[c.island_group] + '15',
                        color: ISLAND_GROUP_COLOR[c.island_group],
                        fontFamily: "'Poppins', sans-serif"
                      }}
                    >
                      {c.island_group}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // City Detail Panel — city is guaranteed non-null here (early returns handle null above)
  if (!city) return null;

  const firstDay = schedule[0];
  const lastDay = schedule[schedule.length - 1];

  return (
    <div className="flex flex-col h-full overflow-y-auto" style={{ fontFamily: "'Poppins', sans-serif" }}>
      {/* Search Button top */}
      <div className="px-4 pt-3 pb-2 flex-shrink-0" style={{ borderBottom: '1px solid #f0fdf4' }}>
        <button
          onClick={handleSearchToggle}
          className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold transition-all hover:opacity-90"
          style={{ backgroundColor: '#f0fdf4', color: '#009865', border: '1px solid #bbf7d0', fontFamily: "'Poppins', sans-serif" }}
        >
          <span>🔍</span>
          <span>Search another city…</span>
        </button>
      </div>

      {/* City Header */}
      <div className="px-5 py-4 text-white flex-shrink-0" style={{ background: 'linear-gradient(135deg, #009865 0%, #006b46 100%)' }}>
        <div className="flex items-start gap-2">
          <span className="text-2xl mt-0.5">📍</span>
          <div>
            <h2 className="text-lg font-bold leading-tight" style={{ fontFamily: "'Poppins', sans-serif" }}>{city.name}</h2>
            <p className="text-xs opacity-80 mt-0.5" style={{ fontFamily: "'Poppins', sans-serif" }}>{city.province}</p>
            <div className="flex items-center gap-2 mt-1">
              <span
                className="text-xs font-bold px-2 py-0.5 rounded-full"
                style={{ backgroundColor: 'rgba(254,215,0,0.3)', color: '#fed700', fontFamily: "'Poppins', sans-serif" }}
              >
                {city.region}
              </span>
              <span
                className="text-xs font-semibold px-2 py-0.5 rounded-full"
                style={{ backgroundColor: 'rgba(255,255,255,0.15)', color: 'rgba(255,255,255,0.85)', fontFamily: "'Poppins', sans-serif" }}
              >
                {city.island_group}
              </span>
            </div>
          </div>
        </div>
        <div className="mt-3 flex gap-3 text-xs opacity-75" style={{ fontFamily: "'Poppins', sans-serif" }}>
          <span>🌐 {city.lat.toFixed(4)}°N</span>
          <span>📏 {city.lng.toFixed(4)}°E</span>
        </div>
      </div>

      {/* Ramadhan Banner */}
      <div className="px-5 py-3 flex items-center justify-between flex-shrink-0" style={{ backgroundColor: '#fed700' }}>
        <div>
          <p className="text-xs font-bold text-gray-800" style={{ fontFamily: "'Poppins', sans-serif" }}>🌙 Ramadhan 1447H</p>
          <p className="text-xs text-gray-700" style={{ fontFamily: "'Poppins', sans-serif" }}>Feb 18 – Mar 20, 2026 · 31 Days</p>
        </div>
        <button
          onClick={onOpenModal}
          className="px-3 py-1.5 rounded-lg text-xs font-bold text-white shadow-md transition-all hover:opacity-90 active:scale-95"
          style={{ backgroundColor: '#009865', fontFamily: "'Poppins', sans-serif" }}
        >
          Full Calendar
        </button>
      </div>

      {/* Prayer Times Preview */}
      <div className="px-5 py-4 flex-1">
        <p className="text-xs font-bold mb-1" style={{ color: '#009865', fontFamily: "'Poppins', sans-serif" }}>
          🕌 Prayer Times — Day 1 of Ramadhan
        </p>
        <p className="text-xs text-gray-400 mb-3" style={{ fontFamily: "'Poppins', sans-serif" }}>
          {firstDay?.date.toLocaleDateString('en-PH', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
        </p>

        <div className="space-y-2">
          {firstDay && [
            { name: 'Fajr (Suhoor ends)', key: 'fajr', time: firstDay.fajr },
            { name: 'Dhuhr', key: 'dhuhr', time: firstDay.dhuhr },
            { name: 'Asr', key: 'asr', time: firstDay.asr },
            { name: 'Maghrib (Iftar)', key: 'maghrib', time: firstDay.maghrib },
            { name: 'Isha', key: 'isha', time: firstDay.isha },
          ].map(({ name, key, time }) => (
            <div
              key={key}
              className="flex items-center justify-between px-3 py-2.5 rounded-xl"
              style={{ backgroundColor: PRAYER_BG[key], border: `1px solid ${PRAYER_COLORS[key]}22` }}
            >
              <div className="flex items-center gap-2">
                <span className="text-base">{PRAYER_ICONS[key]}</span>
                <span className="text-xs font-semibold" style={{ color: PRAYER_COLORS[key], fontFamily: "'Poppins', sans-serif" }}>{name}</span>
              </div>
              <span className="text-sm font-bold" style={{ color: PRAYER_COLORS[key], fontFamily: "'Poppins', sans-serif" }}>{time}</span>
            </div>
          ))}
        </div>

        {/* Last Day Preview */}
        <div className="mt-4 p-3 rounded-2xl" style={{ backgroundColor: '#f0fdf4', border: '1px solid #bbf7d0' }}>
          <p className="text-xs font-bold mb-2" style={{ color: '#009865', fontFamily: "'Poppins', sans-serif" }}>
            📅 Last Day (Day 31) — {lastDay?.date.toLocaleDateString('en-PH', { month: 'short', day: 'numeric', year: 'numeric' })}
          </p>
          <div className="grid grid-cols-2 gap-1 text-xs">
            <span className="text-gray-500" style={{ fontFamily: "'Poppins', sans-serif" }}>Fajr: <span className="font-semibold text-indigo-600">{lastDay?.fajr}</span></span>
            <span className="text-gray-500" style={{ fontFamily: "'Poppins', sans-serif" }}>Dhuhr: <span className="font-semibold text-yellow-600">{lastDay?.dhuhr}</span></span>
            <span className="text-gray-500" style={{ fontFamily: "'Poppins', sans-serif" }}>Asr: <span className="font-semibold text-orange-600">{lastDay?.asr}</span></span>
            <span className="text-gray-500" style={{ fontFamily: "'Poppins', sans-serif" }}>Maghrib: <span className="font-semibold text-red-600">{lastDay?.maghrib}</span></span>
            <span className="text-gray-500" style={{ fontFamily: "'Poppins', sans-serif" }}>Isha: <span className="font-semibold text-purple-600">{lastDay?.isha}</span></span>
          </div>
        </div>

        <button
          onClick={onOpenModal}
          className="mt-4 w-full py-3 rounded-xl font-bold text-white text-sm shadow-lg transition-all hover:opacity-90 active:scale-95 flex items-center justify-center gap-2"
          style={{ background: 'linear-gradient(135deg, #009865 0%, #006b46 100%)', fontFamily: "'Poppins', sans-serif" }}
        >
          <span>📋</span> View Full Ramadhan Calendar
        </button>

        <p className="mt-3 text-center text-xs text-gray-400" style={{ fontFamily: "'Poppins', sans-serif" }}>
          Method: Muslim World League · Timezone: UTC+8
        </p>
      </div>
    </div>
  );
}
