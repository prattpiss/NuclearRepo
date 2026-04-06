import { CheckCircle, AlertTriangle } from 'lucide-react';

interface CodeEditorProps {
  expression: string;
  setExpression: (expr: string) => void;
  isValid: boolean;
  varKeys: string[];
}

export function CodeEditor({ expression, setExpression, isValid, varKeys }: CodeEditorProps) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-text-primary flex items-center gap-2">
          <span className="text-nuc-blue">✏️</span> Berechnungsausdruck
        </h3>
        {expression.trim() && (
          <span className={`flex items-center gap-1 text-[10px] ${isValid ? 'text-nuc-green' : 'text-nuc-red'}`}>
            {isValid ? <CheckCircle size={10} /> : <AlertTriangle size={10} />}
            {isValid ? 'Gültig' : 'Syntaxfehler'}
          </span>
        )}
      </div>

      <textarea
        value={expression}
        onChange={(e) => setExpression(e.target.value)}
        spellCheck={false}
        rows={3}
        placeholder="z.B. delta_m * c^2"
        className="w-full bg-bg-card border border-border rounded-lg px-3 py-2 text-sm font-mono text-text-primary
          placeholder:text-text-muted/50 focus:border-nuc-blue focus:outline-none resize-y
          leading-relaxed"
      />

      <div className="text-[10px] text-text-muted space-y-1">
        <p>
          <span className="text-nuc-blue-light">Verfügbare Variablen:</span>{' '}
          {varKeys.length > 0 ? varKeys.join(', ') : '—'}
        </p>
        <p>
          <span className="text-nuc-blue-light">Funktionen:</span>{' '}
          sin, cos, tan, exp, log, log10, sqrt, abs, pow, pi, e
        </p>
        <p>
          <span className="text-nuc-blue-light">Operatoren:</span>{' '}
          +, -, *, /, ^, (, )
        </p>
      </div>
    </div>
  );
}
