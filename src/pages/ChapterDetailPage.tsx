import { useParams, Link } from 'react-router-dom';
import { getChapter, chapters } from '../data/chapters';
import { FormulaCard } from '../components/FormulaCard';
import { useAppStore } from '../store/useAppStore';
import { useEffect } from 'react';
import { ArrowLeft, ArrowRight, FlaskConical } from 'lucide-react';

const difficultyBadge: Record<string, { label: string; className: string }> = {
  undergraduate: { label: 'Grundstudium', className: 'bg-nuc-green/20 text-nuc-green' },
  graduate: { label: 'Hauptstudium', className: 'bg-nuc-blue/20 text-nuc-blue-light' },
  advanced: { label: 'Fortgeschritten', className: 'bg-nuc-yellow/20 text-nuc-yellow' },
  research: { label: 'Forschung', className: 'bg-nuc-purple/20 text-nuc-purple' },
};

export function ChapterDetailPage() {
  const { id } = useParams<{ id: string }>();
  const chapter = getChapter(id ?? '');
  const visitChapter = useAppStore((s) => s.visitChapter);

  useEffect(() => {
    if (chapter) visitChapter(chapter.id);
  }, [chapter, visitChapter]);

  if (!chapter) {
    return (
      <div className="max-w-4xl mx-auto text-center py-12">
        <p className="text-text-muted">Kapitel nicht gefunden.</p>
        <Link to="/chapters" className="text-nuc-blue text-sm mt-2 inline-block">← Zurück zur Übersicht</Link>
      </div>
    );
  }

  const idx = chapters.findIndex((c) => c.id === chapter.id);
  const prev = idx > 0 ? chapters[idx - 1] : null;
  const next = idx < chapters.length - 1 ? chapters[idx + 1] : null;
  const badge = difficultyBadge[chapter.difficulty];

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-start gap-4">
        <div
          className="w-16 h-16 rounded-xl flex items-center justify-center text-3xl shrink-0"
          style={{ backgroundColor: chapter.color + '20' }}
        >
          {chapter.icon}
        </div>
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs text-text-muted font-mono">Kapitel {chapter.number}</span>
            <span className={`text-[10px] px-2 py-0.5 rounded-full ${badge.className}`}>{badge.label}</span>
          </div>
          <h1 className="text-2xl font-bold text-text-primary">{chapter.titleDe}</h1>
          <p className="text-sm text-text-secondary mt-1">{chapter.descriptionDe}</p>
          {chapter.prerequisites.length > 0 && (
            <div className="flex items-center gap-1 mt-2 text-xs text-text-muted">
              Voraussetzungen:
              {chapter.prerequisites.map((pid) => {
                const pre = chapters.find((c) => c.id === pid);
                return pre ? (
                  <Link key={pid} to={`/chapters/${pid}`} className="text-nuc-blue hover:underline">
                    Kap. {pre.number}
                  </Link>
                ) : null;
              })}
            </div>
          )}
        </div>
      </div>

      {/* Sections */}
      {chapter.sections.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {chapter.sections.map((s) => (
            <a
              key={s.id}
              href={`#section-${s.id}`}
              className="px-3 py-1.5 bg-bg-card border border-border rounded-md text-xs text-text-secondary hover:text-text-primary hover:border-border-light transition-colors"
            >
              {s.titleDe}
            </a>
          ))}
        </div>
      )}

      {/* Simulations Link */}
      {chapter.simulations.length > 0 && (
        <div className="bg-nuc-blue/10 border border-nuc-blue/30 rounded-lg p-4">
          <div className="flex items-center gap-2 mb-2">
            <FlaskConical size={16} className="text-nuc-blue" />
            <span className="text-sm font-medium text-text-primary">Interaktive Simulationen</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {chapter.simulations.map((simId) => (
              <Link
                key={simId}
                to={`/simulations/${simId}`}
                className="px-3 py-1 bg-nuc-blue/20 hover:bg-nuc-blue/30 text-nuc-blue-light text-xs rounded-md transition-colors"
              >
                {simId.replace(/-/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase())}
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Formulas */}
      {chapter.formulas.length > 0 ? (
        <div className="space-y-4">
          <h2 className="text-lg font-semibold text-text-primary">
            Formeln ({chapter.formulas.length})
          </h2>
          <div className="grid grid-cols-1 gap-3">
            {chapter.formulas.map((formula) => (
              <FormulaCard key={formula.id} formula={formula} />
            ))}
          </div>
        </div>
      ) : (
        <div className="bg-bg-card border border-border rounded-lg p-8 text-center">
          <p className="text-text-muted text-sm">Formeln werden in der nächsten Phase hinzugefügt.</p>
          <p className="text-text-muted text-xs mt-1">Dieses Kapitel wird sukzessiv mit Inhalten befüllt.</p>
        </div>
      )}

      {/* Navigation */}
      <div className="flex items-center justify-between pt-4 border-t border-border">
        {prev ? (
          <Link
            to={`/chapters/${prev.id}`}
            className="flex items-center gap-2 text-sm text-text-secondary hover:text-text-primary transition-colors"
          >
            <ArrowLeft size={14} />
            <span>Kap. {prev.number}: {prev.titleDe}</span>
          </Link>
        ) : <div />}
        {next ? (
          <Link
            to={`/chapters/${next.id}`}
            className="flex items-center gap-2 text-sm text-text-secondary hover:text-text-primary transition-colors"
          >
            <span>Kap. {next.number}: {next.titleDe}</span>
            <ArrowRight size={14} />
          </Link>
        ) : <div />}
      </div>
    </div>
  );
}
