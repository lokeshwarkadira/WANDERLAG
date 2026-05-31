import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Search, LogOut, Compass, MapPin, CheckCircle, Globe } from 'lucide-react';

export const Dashboard = () => {
  const { logout, userEmail } = useAuth();
  const [countries, setCountries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [searchTerm, setSearchTerm] = useState('');
  const [regionFilter, setRegionFilter] = useState('All');
  const [sortBy, setSortBy] = useState('name');

  const [bucketList, setBucketList] = useState(() => JSON.parse(localStorage.getItem('wl_bucket')) || []);
  const [visitedList, setVisitedList] = useState(() => JSON.parse(localStorage.getItem('wl_visited')) || []);
  const [selectedCountry, setSelectedCountry] = useState(null);

  useEffect(() => {
    fetch('https://restcountries.com/v3.1/all?fields=name,cca3,flags,region,population,capital,languages,timezones,currencies,borders')
      .then((res) => {
        if (!res.ok) throw new Error('Failed to retrieve world data.');
        return res.json();
      })
      .then((data) => {
        setCountries(data.sort((a, b) => a.name.common.localeCompare(b.name.common)));
        if (data.length > 0) setSelectedCountry(data[0]);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });
  }, []);

  useEffect(() => { localStorage.setItem('wl_bucket', JSON.stringify(bucketList)); }, [bucketList]);
  useEffect(() => { localStorage.setItem('wl_visited', JSON.stringify(visitedList)); }, [visitedList]);

  const toggleBucket = (id) => {
    setBucketList((prev) => (prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id]));
    setVisitedList((prev) => prev.filter((c) => c !== id));
  };

  const toggleVisited = (id) => {
    setVisitedList((prev) => (prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id]));
    setBucketList((prev) => prev.filter((c) => c !== id));
  };

  const filteredCountries = countries
    .filter((c) => {
      const matchesSearch = c.name.common.toLowerCase().includes(searchTerm.toLowerCase()) || c.cca3.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesRegion = regionFilter === 'All' || c.region === regionFilter;
      return matchesSearch && matchesRegion;
    })
    .sort((a, b) => {
      if (sortBy === 'name') return a.name.common.localeCompare(b.name.common);
      if (sortBy === 'population') return b.population - a.population;
      return 0;
    });

  const renderNeighborChips = () => {
    if (!selectedCountry?.borders?.length) {
      return <span className="text-xs text-slate-400">No neighboring countries available.</span>;
    }

    return selectedCountry.borders.slice(0, 4).map((border) => {
      const neighbor = countries.find((country) => country.cca3 === border);
      return (
        <span key={border} className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs text-slate-700">
          {neighbor?.name.common || border}
        </span>
      );
    });
  };

  if (loading) return <div className="flex h-screen items-center justify-center text-xl font-bold animate-pulse">Mapping out the world...</div>;
  if (error) return <div className="text-center text-red-500 mt-12 p-4 bg-red-50 border max-w-xl mx-auto rounded">{error}</div>;

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900">
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white shadow-sm">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-4 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-3">
            <div className="rounded-3xl bg-slate-100 p-3 text-teal-600 shadow-sm">
              <Compass className="h-6 w-6" />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.3em] text-teal-600">WanderLog</p>
              <h1 className="text-2xl font-black tracking-tight">Your Travel Bucket List</h1>
            </div>
          </div>

          <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center">
            <div className="relative w-full max-w-md">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search countries..."
                className="w-full rounded-full border border-slate-200 bg-slate-50 py-3 pl-10 pr-4 text-sm text-slate-900 outline-none transition focus:border-teal-500 focus:ring-2 focus:ring-teal-100"
              />
            </div>
            <div className="flex items-center gap-3 rounded-full border border-slate-200 bg-white px-4 py-2 shadow-sm">
              <div className="h-10 w-10 rounded-full bg-slate-200" />
              <div className="text-sm">
                <p className="font-semibold text-slate-900">{userEmail}</p>
                <p className="text-xs text-slate-500">Traveler</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6">
        <div className="flex flex-col gap-4 lg:flex-row">
          <section className="space-y-4 lg:w-[60%]">
            <div className="rounded-3xl bg-white p-5 shadow-sm border border-slate-200">
              <div className="flex flex-wrap gap-3">
                {['All', 'Africa', 'Americas', 'Asia', 'Europe', 'Oceania'].map((region) => (
                  <button
                    key={region}
                    onClick={() => setRegionFilter(region)}
                    className={`rounded-full px-4 py-2 text-sm font-semibold transition ${regionFilter === region ? 'bg-teal-600 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}`}
                  >
                    {region}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              {filteredCountries.map((country) => {
                const isPinned = bucketList.includes(country.cca3);
                const isChecked = visitedList.includes(country.cca3);

                return (
                  <div
                    key={country.cca3}
                    onClick={() => setSelectedCountry(country)}
                    className="group cursor-pointer overflow-hidden rounded-[32px] border border-slate-200 bg-white shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-md"
                  >
                    <img src={country.flags.svg} alt={country.name.common} className="h-32 w-full object-cover" />
                    <div className="p-4">
                      <h3 className="text-lg font-bold text-slate-900">{country.name.common}</h3>
                      <p className="mt-2 text-sm text-slate-500">{country.capital?.[0] || 'No capital'}</p>
                      <div className="mt-4 flex items-center justify-between text-xs text-slate-500">
                        <span>{country.region}</span>
                        <span>{country.population.toLocaleString()} people</span>
                      </div>
                      <div className="mt-4 flex gap-2">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleBucket(country.cca3);
                          }}
                          className={`flex-1 rounded-3xl border px-3 py-2 text-xs font-semibold transition ${isPinned ? 'border-teal-600 bg-teal-600 text-white' : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'}`}
                        >
                          Bucket
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleVisited(country.cca3);
                          }}
                          className={`flex-1 rounded-3xl border px-3 py-2 text-xs font-semibold transition ${isChecked ? 'border-emerald-600 bg-emerald-600 text-white' : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'}`}
                        >
                          Visited
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          <aside className="lg:w-[40%]">
            <div className="rounded-[32px] border border-slate-200 bg-white p-6 shadow-sm">
              {selectedCountry ? (
                <>
                  <img src={selectedCountry.flags.svg} alt={selectedCountry.name.common} className="mb-6 h-48 w-full rounded-[32px] object-cover" />
                  <div className="mb-4">
                    <p className="text-sm uppercase tracking-[0.18em] text-slate-400">Country</p>
                    <h2 className="mt-2 text-3xl font-black text-slate-900">{selectedCountry.name.common}</h2>
                    <p className="mt-2 flex items-center gap-2 text-sm text-slate-500">{selectedCountry.capital?.[0] || 'N/A'}</p>
                  </div>

                  <div className="grid gap-3">
                    <div className="rounded-3xl border border-slate-200 bg-slate-50 p-4">
                      <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Capital</p>
                      <p className="mt-3 font-semibold text-slate-900">{selectedCountry.capital?.[0] || 'N/A'}</p>
                    </div>
                    <div className="rounded-3xl border border-slate-200 bg-slate-50 p-4">
                      <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Population</p>
                      <p className="mt-3 font-semibold text-slate-900">{selectedCountry.population.toLocaleString()}</p>
                    </div>
                    <div className="rounded-3xl border border-slate-200 bg-slate-50 p-4">
                      <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Languages</p>
                      <p className="mt-3 font-semibold text-slate-900">{Object.values(selectedCountry.languages || {}).join(', ') || 'N/A'}</p>
                    </div>
                    <div className="rounded-3xl border border-slate-200 bg-slate-50 p-4">
                      <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Currencies</p>
                      <p className="mt-3 font-semibold text-slate-900">{Object.values(selectedCountry.currencies || {}).map((item) => item.name).join(', ') || 'N/A'}</p>
                    </div>
                    <div className="rounded-3xl border border-slate-200 bg-slate-50 p-4">
                      <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Timezone</p>
                      <p className="mt-3 font-semibold text-slate-900">{selectedCountry.timezones?.[0] || 'N/A'}</p>
                    </div>
                  </div>

                  <div className="mt-6">
                    <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Neighboring Countries</p>
                    <div className="mt-3 flex flex-wrap gap-2">{renderNeighborChips()}</div>
                  </div>

                  <div className="mt-8 space-y-3">
                    <button
                      onClick={() => toggleBucket(selectedCountry.cca3)}
                      className={`w-full rounded-3xl py-3 text-sm font-semibold transition ${bucketList.includes(selectedCountry.cca3) ? 'bg-slate-900 text-white hover:bg-slate-800' : 'bg-rose-500 text-white hover:bg-rose-600'}`}
                    >
                      {bucketList.includes(selectedCountry.cca3) ? 'Added to Bucket List' : 'Add to Bucket List'}
                    </button>
                    <button
                      onClick={() => toggleVisited(selectedCountry.cca3)}
                      className={`w-full rounded-3xl py-3 text-sm font-semibold transition ${visitedList.includes(selectedCountry.cca3) ? 'bg-emerald-600 text-white hover:bg-emerald-500' : 'bg-slate-900 text-white hover:bg-slate-800'}`}
                    >
                      {visitedList.includes(selectedCountry.cca3) ? 'Marked as Visited' : 'Mark as Visited'}
                    </button>
                  </div>
                </>
              ) : (
                <div className="flex h-72 flex-col items-center justify-center text-center text-slate-400">
                  <Globe className="mb-4 h-12 w-12" />
                  <p>Select a country to view details.</p>
                </div>
              )}
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
};
