import { useState, useMemo, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, ChevronDown, Plus, Copy, Download } from 'lucide-react';
import { KaTeX } from '../../components/KaTeX';
import { getAllFormulas } from '../../data/chapters';
import { useFormulaCompute, symbolToKey } from './useFormulaCompute';
import { VariablePanel } from './VariablePanel';
import { PlotPanel } from './PlotPanel';
import { TablePanel } from './TablePanel';
import { CodeEditor } from './CodeEditor';
import { OdePlotPanel } from './OdePlotPanel';
import { SchrodingerPanel } from './SchrodingerPanel';
import { odeMap } from '../../data/odeMap';
import type { Formula, Variable } from '../../types';

const SCHRODINGER_IDS = new Set(['schroedinger-td', 'schroedinger-ti', 'particle-in-box', 'harmonic-oscillator']);

type Tab = 'plot' | 'table' | 'ode' | 'schrodinger';

/* ── Custom formula builder ────────────────────────────────── */
function emptyCustomFormula(): Formula {
  return {
    id: `custom-${Date.now()}`,
    name: 'Custom Formula',
    nameDe: 'Eigene Formel',
    katex: 'y = f(x)',
    description: '',
    descriptionDe: '',
    variables: [
      { symbol: 'x', name: 'x', unit: '', typicalRange: [0, 10], description: 'Input' },
    ],
    chapter: 'custom',
    tags: ['custom'],
    difficulty: 1,
    compute: 'x^2',
    computeVar: 'y',
  };
}

/* ── Result display ───────────────────────────────────────── */
function ResultDisplay({ value, error }: { value: number | null; error: string | null }) {
  if (error) {
    return (
      <div className="bg-nuc-red/10 border border-nuc-red/30 rounded-lg p-3 text-sm text-nuc-red-light font-mono">
        ⚠ {error}
      </div>
    );
  }
  if (value === null) {
    return (
      <div className="bg-bg-secondary border border-border/50 rounded-lg p-3 text-sm text-text-muted italic">
        Kein Ausdruck definiert – schreibe eine Berechnungsformel unten
      </div>
    );
  }
  const formatted = Math.abs(value) >= 1e6 || (Math.abs(value) < 0.01 && value !== 0)
    ? value.toExponential(6)
    : value.toPrecision(7);
  return (
    <div className="bg-nuc-blue/10 border border-nuc-blue/30 rounded-lg p-3 flex items-center justify-between">
      <span className="text-xs text-text-muted">Ergebnis =</span>
      <span className="text-lg font-mono font-bold text-nuc-blue-light">{formatted}</span>
    </div>
  );
}

/* ── Formula Picker dropdown ──────────────────────────────── */
function FormulaPicker({
  currentId,
  onPick,
}: {
  currentId: string;
  onPick: (f: Formula) => void;
}) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const allFormulas = useMemo(() => getAllFormulas(), []);
  const filtered = useMemo(
    () =>
      allFormulas.filter(
        (f) =>
          !search ||
          f.nameDe.toLowerCase().includes(search.toLowerCase()) ||
          f.name.toLowerCase().includes(search.toLowerCase()) ||
          f.tags.some((t) => t.toLowerCase().includes(search.toLowerCase()))
      ),
    [allFormulas, search]
  );

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-1 px-2 py-1 text-xs bg-bg-card border border-border rounded hover:border-nuc-blue transition-colors text-text-secondary"
      >
        Formel wechseln <ChevronDown size={12} />
      </button>
      {open && (
        <div className="absolute left-0 top-full mt-1 w-80 max-h-72 bg-bg-card border border-border rounded-lg shadow-xl z-50 overflow-hidden flex flex-col">
          <input
            autoFocus
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Suchen…"
            className="px-3 py-2 bg-bg-secondary border-b border-border text-xs text-text-primary focus:outline-none"
          />
          <div className="overflow-y-auto flex-1">
            {filtered.map((f) => (
              <button
                key={f.id}
                onClick={() => {
                  onPick(f);
                  setOpen(false);
                  setSearch('');
                }}
                className={`w-full text-left px-3 py-2 text-xs hover:bg-bg-hover transition-colors
                  ${f.id === currentId ? 'bg-nuc-blue/10 text-nuc-blue-light' : 'text-text-secondary'}`}
              >
                <div className="font-medium">{f.nameDe}</div>
                <div className="text-[10px] text-text-muted truncate">{f.name}</div>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

/* ── Custom variable adder ───────────────────────────────── */
function AddVariableButton({ onAdd }: { onAdd: (v: Variable) => void }) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [unit, setUnit] = useState('');
  const [min, setMin] = useState(0);
  const [max, setMax] = useState(10);

  const handleAdd = () => {
    if (!name.trim()) return;
    const key = symbolToKey(name);
    onAdd({
      symbol: name,
      name: key,
      unit,
      typicalRange: [min, max],
      description: '',
    });
    setName('');
    setUnit('');
    setMin(0);
    setMax(10);
    setOpen(false);
  };

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="flex items-center gap-1 text-[10px] text-text-muted hover:text-nuc-blue transition-colors"
      >
        <Plus size={10} /> Variable hinzufügen
      </button>
    );
  }

  return (
    <div className="bg-bg-secondary border border-border/50 rounded-lg p-3 space-y-2">
      <div className="grid grid-cols-2 gap-2">
        <input
          placeholder="Symbol (z.B. T)"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="bg-bg-card border border-border rounded px-2 py-1 text-xs text-text-primary focus:border-nuc-blue focus:outline-none"
        />
        <input
          placeholder="Einheit (z.B. K)"
          value={unit}
          onChange={(e) => setUnit(e.target.value)}
          className="bg-bg-card border border-border rounded px-2 py-1 text-xs text-text-primary focus:border-nuc-blue focus:outline-none"
        />
        <input
          type="number"
          placeholder="Min"
          value={min}
          onChange={(e) => setMin(parseFloat(e.target.value) || 0)}
          className="bg-bg-card border border-border rounded px-2 py-1 text-xs text-text-primary focus:border-nuc-blue focus:outline-none"
        />
        <input
          type="number"
          placeholder="Max"
          value={max}
          onChange={(e) => setMax(parseFloat(e.target.value) || 10)}
          className="bg-bg-card border border-border rounded px-2 py-1 text-xs text-text-primary focus:border-nuc-blue focus:outline-none"
        />
      </div>
      <div className="flex gap-2">
        <button onClick={handleAdd} className="px-3 py-1 text-xs bg-nuc-blue text-white rounded hover:bg-nuc-blue-dark transition-colors">
          Hinzufügen
        </button>
        <button onClick={() => setOpen(false)} className="px-3 py-1 text-xs text-text-muted hover:text-text-primary transition-colors">
          Abbrechen
        </button>
      </div>
    </div>
  );
}

/* ── Main Formula Explorer ───────────────────────────────── */
export function FormulaExplorerPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const allFormulas = useMemo(() => getAllFormulas(), []);

  // resolve formula (built-in or custom)
  const [customFormula, setCustomFormula] = useState<Formula | null>(null);

  const formula = useMemo(() => {
    if (id === 'new') return customFormula ?? emptyCustomFormula();
    return allFormulas.find((f) => f.id === id) ?? null;
  }, [id, allFormulas, customFormula]);

  // initialise custom formula on first render for "new"
  useState(() => {
    if (id === 'new' && !customFormula) setCustomFormula(emptyCustomFormula());
  });

  const {
    vars,
    setVars,
    updateVar,
    updateVarRange,
    expression,
    setExpression,
    compute,
    sweepVar,
    sweepGrid,
    isExprValid,
    outputName,
  } = useFormulaCompute(formula);

  const result = useMemo(() => compute(), [compute]);
  const [tab, setTab] = useState<Tab>('plot');

  // Check if this formula has an ODE configuration
  const odeEntry = formula ? odeMap[formula.id] : undefined;
  const hasSchrodinger = formula ? SCHRODINGER_IDS.has(formula.id) : false;
  // Build ODE param scope from current variable values
  const odeParams = useMemo(() => {
    const p: Record<string, number> = {};
    for (const v of vars) p[v.key] = v.value;
    return p;
  }, [vars]);

  const handlePickFormula = useCallback(
    (f: Formula) => navigate(`/explorer/${f.id}`),
    [navigate]
  );

  const handleAddVariable = useCallback(
    (v: Variable) => {
      const key = symbolToKey(v.symbol);
      setVars((prev) => [
        ...prev,
        {
          key,
          symbol: v.symbol,
          name: v.name,
          unit: v.unit,
          value: (v.typicalRange[0] + v.typicalRange[1]) / 2,
          min: v.typicalRange[0],
          max: v.typicalRange[1],
          step: (v.typicalRange[1] - v.typicalRange[0]) / 100,
          description: v.description,
        },
      ]);
    },
    [setVars]
  );

  const handleExportJSON = useCallback(() => {
    const data = {
      formula: formula ? { id: formula.id, name: formula.nameDe, katex: formula.katex } : null,
      expression,
      variables: vars.map((v) => ({ key: v.key, symbol: v.symbol, value: v.value, unit: v.unit })),
      result: result.value,
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `formula-${formula?.id ?? 'custom'}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }, [formula, expression, vars, result]);

  const handleCopyResult = useCallback(() => {
    if (result.value !== null) {
      navigator.clipboard.writeText(String(result.value));
    }
  }, [result]);

  if (!formula) {
    return (
      <div className="max-w-4xl mx-auto px-6 py-8">
        <p className="text-text-secondary">Formel nicht gefunden.</p>
        <Link to="/formulas" className="text-nuc-blue hover:underline text-sm mt-2 inline-block">
          ← Zur Formelsammlung
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-6 py-6 space-y-6">
      {/* ─ Header ────────────────────────────────────── */}
      <div className="flex items-start gap-4 flex-wrap">
        <button
          onClick={() => navigate(-1)}
          className="p-2 rounded-lg hover:bg-bg-hover text-text-muted hover:text-text-primary transition-colors shrink-0"
        >
          <ArrowLeft size={18} />
        </button>

        <div className="flex-1 min-w-0">
          <h1 className="text-xl font-bold text-text-primary">{formula.nameDe}</h1>
          <p className="text-xs text-text-muted mt-0.5">{formula.name}</p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <FormulaPicker currentId={formula.id} onPick={handlePickFormula} />
          <Link
            to="/explorer/new"
            className="flex items-center gap-1 px-2 py-1 text-xs bg-nuc-green/20 text-nuc-green border border-nuc-green/30 rounded hover:bg-nuc-green/30 transition-colors"
          >
            <Plus size={12} /> Eigene Formel
          </Link>
        </div>
      </div>

      {/* ─ Formula display ───────────────────────────── */}
      <div className="bg-bg-card border border-border rounded-lg p-4 overflow-x-auto">
        <KaTeX math={formula.katex} display />
        {formula.descriptionDe && (
          <p className="text-xs text-text-secondary mt-2">{formula.descriptionDe}</p>
        )}
      </div>

      {/* ─ Result ────────────────────────────────────── */}
      <div className="flex items-center gap-2">
        <div className="flex-1">
          <ResultDisplay value={result.value} error={result.error} />
        </div>
        {result.value !== null && (
          <div className="flex gap-1 shrink-0">
            <button
              onClick={handleCopyResult}
              className="p-2 rounded-lg hover:bg-bg-hover text-text-muted hover:text-nuc-blue transition-colors"
              title="Ergebnis kopieren"
            >
              <Copy size={14} />
            </button>
            <button
              onClick={handleExportJSON}
              className="p-2 rounded-lg hover:bg-bg-hover text-text-muted hover:text-nuc-blue transition-colors"
              title="Als JSON exportieren"
            >
              <Download size={14} />
            </button>
          </div>
        )}
      </div>

      {/* ─ Main layout: sidebar + content ─────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-[320px_1fr] gap-6">
        {/* left: variables + code editor */}
        <div className="space-y-6">
          <VariablePanel vars={vars} updateVar={updateVar} updateVarRange={updateVarRange} />
          <AddVariableButton onAdd={handleAddVariable} />
          <CodeEditor
            expression={expression}
            setExpression={setExpression}
            isValid={isExprValid}
            varKeys={vars.map((v) => v.key)}
          />
        </div>

        {/* right: plot / table */}
        <div className="space-y-4">
          <div className="flex gap-1 bg-bg-secondary rounded-lg p-1 w-fit">
            <button
              onClick={() => setTab('plot')}
              className={`px-3 py-1.5 text-xs rounded-md transition-colors ${
                tab === 'plot'
                  ? 'bg-nuc-blue text-white'
                  : 'text-text-muted hover:text-text-primary'
              }`}
            >
              📈 Graph
            </button>
            <button
              onClick={() => setTab('table')}
              className={`px-3 py-1.5 text-xs rounded-md transition-colors ${
                tab === 'table'
                  ? 'bg-nuc-blue text-white'
                  : 'text-text-muted hover:text-text-primary'
              }`}
            >
              📋 Tabelle
            </button>
            {odeEntry && (
              <button
                onClick={() => setTab('ode')}
                className={`px-3 py-1.5 text-xs rounded-md transition-colors ${
                  tab === 'ode'
                    ? 'bg-nuc-blue text-white'
                    : 'text-text-muted hover:text-text-primary'
                }`}
              >
                ⏱ ODE-Lösung
              </button>
            )}
            {hasSchrodinger && (
              <button
                onClick={() => setTab('schrodinger')}
                className={`px-3 py-1.5 text-xs rounded-md transition-colors ${
                  tab === 'schrodinger'
                    ? 'bg-nuc-blue text-white'
                    : 'text-text-muted hover:text-text-primary'
                }`}
              >
                🔬 Schrödinger
              </button>
            )}
          </div>

          {tab === 'plot' && (
            <PlotPanel vars={vars} sweepVar={sweepVar} sweepGrid={sweepGrid} resultValue={result.value} outputName={outputName} />
          )}
          {tab === 'table' && <TablePanel vars={vars} sweepVar={sweepVar} outputName={outputName} />}
          {tab === 'ode' && odeEntry && <OdePlotPanel entry={odeEntry} params={odeParams} />}
          {tab === 'schrodinger' && hasSchrodinger && <SchrodingerPanel />}
        </div>
      </div>

      {/* ─ Related formulas ──────────────────────────── */}
      {formula.relatedFormulas && formula.relatedFormulas.length > 0 && (
        <div className="border-t border-border pt-4">
          <h3 className="text-sm font-semibold text-text-primary mb-2">Verwandte Formeln</h3>
          <div className="flex flex-wrap gap-2">
            {formula.relatedFormulas.map((rid) => {
              const related = allFormulas.find((f) => f.id === rid);
              return related ? (
                <Link
                  key={rid}
                  to={`/explorer/${rid}`}
                  className="px-3 py-1.5 text-xs bg-bg-card border border-border rounded-lg hover:border-nuc-blue transition-colors text-text-secondary hover:text-nuc-blue-light"
                >
                  {related.nameDe}
                </Link>
              ) : null;
            })}
          </div>
        </div>
      )}
    </div>
  );
}
