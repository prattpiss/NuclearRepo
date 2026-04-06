import { useState, useMemo } from 'react';
import { getAllFormulas } from '../data/chapters';
import { FormulaCard } from '../components/FormulaCard';
import { Search } from 'lucide-react';

export function FormulasPage() {
  const [query, setQuery] = useState('');
  const [difficultyFilter, setDifficultyFilter] = useState<number | null>(null);
  const allFormulas = useMemo(() => getAllFormulas(), []);

  const filtered = useMemo(() => {
    return allFormulas.filter((f) => {
      const matchesQuery = !query ||
        f.nameDe.toLowerCase().includes(query.toLowerCase()) ||
        f.name.toLowerCase().includes(query.toLowerCase()) ||
        f.tags.some((t) => t.toLowerCase().includes(query.toLowerCase())) ||
        f.descriptionDe.toLowerCase().includes(query.toLowerCase());
      const matchesDifficulty = difficultyFilter === null || f.difficulty === difficultyFilter;
      return matchesQuery && matchesDifficulty;
    });
  }, [allFormulas, query, difficultyFilter]);

  const difficulties = [
    { value: null, label: 'Alle' },
    { value: 1, label: 'Grundlagen' },
    { value: 2, label: 'Aufbau' },
    { value: 3, label: 'Fortgeschritten' },
    { value: 4, label: 'Experte' },
    { value: 5, label: 'Forschung' },
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-text-primary">Formelsammlung</h1>
        <p className="text-sm text-text-secondary mt-1">{allFormulas.length} Formeln durchsuchen und entdecken</p>
      </div>

      {/* Search & Filter */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
          <input
            type="text"
            placeholder="Formel, Konzept oder Tag suchen..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full bg-bg-card text-sm text-text-primary rounded-lg pl-10 pr-4 py-2.5
              border border-border focus:border-nuc-blue focus:outline-none placeholder:text-text-muted"
          />
        </div>
        <div className="flex gap-1">
          {difficulties.map(({ value, label }) => (
            <button
              key={label}
              onClick={() => setDifficultyFilter(value)}
              className={`px-3 py-2 text-xs rounded-lg border transition-colors ${
                difficultyFilter === value
                  ? 'bg-nuc-blue/20 border-nuc-blue/50 text-nuc-blue-light'
                  : 'bg-bg-card border-border text-text-muted hover:text-text-secondary'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Results */}
      <div className="space-y-3">
        {filtered.length > 0 ? (
          filtered.map((f) => <FormulaCard key={f.id} formula={f} />)
        ) : (
          <div className="text-center py-12">
            <p className="text-text-muted text-sm">
              {allFormulas.length === 0
                ? 'Formeln werden in der nächsten Phase hinzugefügt.'
                : 'Keine Formeln gefunden für diese Suche.'}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
