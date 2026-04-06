import { Link } from 'react-router-dom';
import { chapters } from '../data/chapters';

const difficultyBadge: Record<string, { label: string; className: string }> = {
  undergraduate: { label: 'Grundstudium', className: 'bg-nuc-green/20 text-nuc-green' },
  graduate: { label: 'Hauptstudium', className: 'bg-nuc-blue/20 text-nuc-blue-light' },
  advanced: { label: 'Fortgeschritten', className: 'bg-nuc-yellow/20 text-nuc-yellow' },
  research: { label: 'Forschung', className: 'bg-nuc-purple/20 text-nuc-purple' },
};

export function ChaptersPage() {
  return (
    <div className="max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold text-text-primary mb-2">Kapitel</h1>
      <p className="text-sm text-text-secondary mb-6">
        15 Kapitel – von fundamentaler Physik bis zu offenen Forschungsfragen
      </p>

      <div className="space-y-3">
        {chapters.map((ch) => {
          const badge = difficultyBadge[ch.difficulty];
          return (
            <Link
              key={ch.id}
              to={`/chapters/${ch.id}`}
              className="flex items-center gap-4 p-4 bg-bg-card border border-border rounded-lg hover:border-border-light hover:bg-bg-hover transition-all group"
            >
              <div
                className="w-12 h-12 rounded-lg flex items-center justify-center text-2xl shrink-0"
                style={{ backgroundColor: ch.color + '20' }}
              >
                {ch.icon}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-0.5">
                  <span className="text-xs text-text-muted font-mono">Kap. {ch.number}</span>
                  <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${badge.className}`}>
                    {badge.label}
                  </span>
                  {ch.prerequisites.length > 0 && (
                    <span className="text-[10px] text-text-muted">
                      Voraussetzungen: {ch.prerequisites.map((p) => {
                        const pre = chapters.find((c) => c.id === p);
                        return pre ? `Kap. ${pre.number}` : p;
                      }).join(', ')}
                    </span>
                  )}
                </div>
                <h3 className="text-sm font-semibold text-text-primary group-hover:text-nuc-blue-light transition-colors">
                  {ch.titleDe}
                </h3>
                <p className="text-xs text-text-muted mt-0.5">{ch.descriptionDe}</p>
              </div>
              <div className="text-right shrink-0">
                <p className="text-lg font-bold" style={{ color: ch.color }}>{ch.formulas.length}</p>
                <p className="text-[10px] text-text-muted">Formeln</p>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
