import { Link } from 'react-router-dom';
import { chapters } from '../data/chapters';
import { useAppStore } from '../store/useAppStore';
import { FlaskConical, BookOpen, Calculator, ArrowRight, Atom } from 'lucide-react';

const difficultyBadge: Record<string, { label: string; className: string }> = {
  undergraduate: { label: 'Grundstudium', className: 'bg-nuc-green/20 text-nuc-green' },
  graduate: { label: 'Hauptstudium', className: 'bg-nuc-blue/20 text-nuc-blue-light' },
  advanced: { label: 'Fortgeschritten', className: 'bg-nuc-yellow/20 text-nuc-yellow' },
  research: { label: 'Forschung', className: 'bg-nuc-purple/20 text-nuc-purple' },
};

export function HomePage() {
  const progress = useAppStore((s) => s.progress);
  const totalFormulas = chapters.reduce((sum, ch) => sum + ch.formulas.length, 0);

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      {/* Hero */}
      <div className="relative overflow-hidden rounded-xl bg-gradient-to-br from-nuc-blue-dark/40 via-bg-secondary to-nuc-purple/20 border border-border p-8">
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-3">
            <Atom className="text-nuc-blue" size={36} />
            <div>
              <h1 className="text-3xl font-bold text-text-primary">NuklearLab</h1>
              <p className="text-sm text-text-secondary">Nukleartechnik Lern- &amp; Simulationssuite</p>
            </div>
          </div>
          <p className="text-text-secondary max-w-xl leading-relaxed mt-4">
            Interaktive Lernplattform mit <span className="text-nuc-blue-light font-semibold">440+ Formeln</span>,{' '}
            <span className="text-nuc-green font-semibold">30+ Simulationen</span> und einem{' '}
            <span className="text-nuc-purple font-semibold">Spaced-Repetition</span>-System.
            Von Quantenmechanik über Reaktortechnik bis Fusionsphysik.
          </p>
          <div className="flex gap-3 mt-6">
            <Link
              to="/chapters"
              className="flex items-center gap-2 px-4 py-2 bg-nuc-blue hover:bg-nuc-blue-light text-white text-sm font-medium rounded-lg transition-colors"
            >
              <BookOpen size={16} /> Kapitel entdecken
            </Link>
            <Link
              to="/simulations"
              className="flex items-center gap-2 px-4 py-2 bg-bg-card hover:bg-bg-hover text-text-primary text-sm font-medium rounded-lg border border-border transition-colors"
            >
              <FlaskConical size={16} /> Simulationen starten
            </Link>
          </div>
        </div>
        {/* Decorative atoms */}
        <div className="absolute top-4 right-8 opacity-5">
          <Atom size={200} />
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Kapitel', value: chapters.length, icon: BookOpen, color: 'text-nuc-blue' },
          { label: 'Formeln', value: `${totalFormulas}+`, icon: Calculator, color: 'text-nuc-green' },
          { label: 'Besucht', value: progress.chaptersVisited.length, icon: BookOpen, color: 'text-nuc-yellow' },
          { label: 'Simulationen', value: progress.simulationsUsed.length, icon: FlaskConical, color: 'text-nuc-purple' },
        ].map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="bg-bg-card border border-border rounded-lg p-4">
            <div className="flex items-center gap-2 mb-1">
              <Icon size={14} className={color} />
              <span className="text-xs text-text-muted">{label}</span>
            </div>
            <p className={`text-2xl font-bold ${color}`}>{value}</p>
          </div>
        ))}
      </div>

      {/* Chapters Grid */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-text-primary">Kapitel</h2>
          <Link to="/chapters" className="text-xs text-nuc-blue hover:text-nuc-blue-light flex items-center gap-1">
            Alle anzeigen <ArrowRight size={12} />
          </Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {chapters.map((ch) => {
            const badge = difficultyBadge[ch.difficulty];
            const visited = progress.chaptersVisited.includes(ch.id);
            return (
              <Link
                key={ch.id}
                to={`/chapters/${ch.id}`}
                className={`group bg-bg-card border rounded-lg p-4 transition-all duration-200 hover:border-border-light hover:bg-bg-hover ${
                  visited ? 'border-nuc-green/30' : 'border-border'
                }`}
              >
                <div className="flex items-start gap-3">
                  <span className="text-2xl" style={{ color: ch.color }}>{ch.icon}</span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs text-text-muted">Kap. {ch.number}</span>
                      <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${badge.className}`}>
                        {badge.label}
                      </span>
                    </div>
                    <h3 className="text-sm font-medium text-text-primary group-hover:text-nuc-blue-light transition-colors truncate">
                      {ch.titleDe}
                    </h3>
                    <p className="text-xs text-text-muted mt-1 line-clamp-2">{ch.descriptionDe}</p>
                    <div className="flex items-center gap-3 mt-2 text-[10px] text-text-muted">
                      <span>{ch.formulas.length} Formeln</span>
                      <span>{ch.simulations.length} Sims</span>
                    </div>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
