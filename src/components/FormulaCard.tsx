import { useState } from 'react';
import { KaTeX } from './KaTeX';
import { ChevronDown, ChevronRight, Calculator, Play } from 'lucide-react';
import type { Formula } from '../types';
import { Link } from 'react-router-dom';

interface FormulaCardProps {
  formula: Formula;
  compact?: boolean;
}

const difficultyLabels = ['', 'Grundlagen', 'Aufbau', 'Fortgeschritten', 'Experte', 'Forschung'];
const difficultyColors = ['', 'bg-nuc-green', 'bg-nuc-blue', 'bg-nuc-yellow', 'bg-nuc-red', 'bg-nuc-purple'];

export function FormulaCard({ formula, compact = false }: FormulaCardProps) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="bg-bg-card border border-border rounded-lg p-4 hover:border-nuc-blue/50 transition-all duration-200 group">
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span className={`inline-block w-2 h-2 rounded-full ${difficultyColors[formula.difficulty]}`} />
            <span className="text-xs text-text-secondary">{difficultyLabels[formula.difficulty]}</span>
            {formula.tags.slice(0, 3).map((tag) => (
              <span key={tag} className="text-xs px-1.5 py-0.5 rounded bg-bg-hover text-text-muted">
                {tag}
              </span>
            ))}
          </div>
          <h3 className="text-sm font-semibold text-text-primary group-hover:text-nuc-blue-light transition-colors">
            {formula.nameDe}
          </h3>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          {formula.simulationId && (
            <Link
              to={`/simulations/${formula.simulationId}`}
              className="p-1.5 rounded hover:bg-bg-hover text-text-muted hover:text-nuc-green transition-colors"
              title="Simulation öffnen"
            >
              <Play size={14} />
            </Link>
          )}
          <Link
            to={`/explorer/${formula.id}`}
            className="p-1.5 rounded hover:bg-bg-hover text-text-muted hover:text-nuc-blue transition-colors"
            title="Berechnen"
          >
            <Calculator size={14} />
          </Link>
        </div>
      </div>

      {/* Formula Display */}
      <div className="mt-3 p-3 bg-bg-secondary rounded-md border border-border/50 overflow-x-auto">
        <KaTeX math={formula.katex} display />
      </div>

      {/* Description */}
      {!compact && (
        <p className="mt-2 text-sm text-text-secondary leading-relaxed">
          {formula.descriptionDe}
        </p>
      )}

      {/* Variables */}
      {!compact && formula.variables.length > 0 && (
        <button
          onClick={() => setExpanded(!expanded)}
          className="mt-2 flex items-center gap-1 text-xs text-text-muted hover:text-text-secondary transition-colors"
        >
          {expanded ? <ChevronDown size={12} /> : <ChevronRight size={12} />}
          {formula.variables.length} Variablen
        </button>
      )}

      {expanded && (
        <div className="mt-2 space-y-1">
          {formula.variables.map((v) => (
            <div key={v.symbol} className="flex items-center gap-2 text-xs">
              <KaTeX math={v.symbol} className="text-nuc-blue-light w-8" />
              <span className="text-text-secondary">–</span>
              <span className="text-text-secondary flex-1">{v.name}</span>
              <span className="text-text-muted font-mono">[{v.unit}]</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
