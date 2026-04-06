import { useAppStore } from '../store/useAppStore';
import { chapters } from '../data/chapters';
import { BookOpen, FlaskConical, Trophy, Flame } from 'lucide-react';

export function ProgressPage() {
  const progress = useAppStore((s) => s.progress);
  const totalChapters = chapters.length;
  const visitedCount = progress.chaptersVisited.length;
  const simCount = progress.simulationsUsed.length;
  const percentage = Math.round((visitedCount / totalChapters) * 100);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold text-text-primary">Lernfortschritt</h1>

      {/* Overview Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard icon={BookOpen} color="text-nuc-blue" label="Kapitel besucht" value={`${visitedCount}/${totalChapters}`} />
        <StatCard icon={FlaskConical} color="text-nuc-green" label="Simulationen" value={String(simCount)} />
        <StatCard icon={Trophy} color="text-nuc-yellow" label="Formeln gelernt" value={String(Object.keys(progress.formulasMastered).length)} />
        <StatCard icon={Flame} color="text-nuc-red" label="Streak" value={`${progress.streak} Tage`} />
      </div>

      {/* Chapter Progress */}
      <div className="bg-bg-card border border-border rounded-lg p-6">
        <h2 className="text-sm font-semibold text-text-primary mb-4">Kapitelfortschritt</h2>
        <div className="mb-4">
          <div className="flex justify-between text-xs text-text-muted mb-1">
            <span>{visitedCount} von {totalChapters} Kapiteln</span>
            <span>{percentage}%</span>
          </div>
          <div className="h-2 bg-bg-secondary rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-nuc-blue to-nuc-blue-light rounded-full transition-all duration-500"
              style={{ width: `${percentage}%` }}
            />
          </div>
        </div>

        <div className="space-y-2">
          {chapters.map((ch) => {
            const visited = progress.chaptersVisited.includes(ch.id);
            return (
              <div
                key={ch.id}
                className={`flex items-center gap-3 px-3 py-2 rounded-md ${
                  visited ? 'bg-nuc-green/10' : 'bg-bg-secondary/50'
                }`}
              >
                <span className="text-lg" style={{ color: ch.color }}>{ch.icon}</span>
                <span className="text-sm text-text-primary flex-1">
                  {ch.number}. {ch.titleDe}
                </span>
                {visited ? (
                  <span className="text-[10px] text-nuc-green bg-nuc-green/20 px-2 py-0.5 rounded-full">Besucht</span>
                ) : (
                  <span className="text-[10px] text-text-muted">Offen</span>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function StatCard({ icon: Icon, color, label, value }: { icon: typeof BookOpen; color: string; label: string; value: string }) {
  return (
    <div className="bg-bg-card border border-border rounded-lg p-4">
      <div className="flex items-center gap-2 mb-2">
        <Icon size={16} className={color} />
        <span className="text-xs text-text-muted">{label}</span>
      </div>
      <p className={`text-xl font-bold ${color}`}>{value}</p>
    </div>
  );
}
