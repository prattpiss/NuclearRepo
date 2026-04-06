import { Network } from 'lucide-react';

export function KnowledgeGraphPage() {
  return (
    <div className="max-w-4xl mx-auto text-center py-16">
      <Network size={48} className="text-nuc-purple mx-auto mb-4 opacity-50" />
      <h1 className="text-2xl font-bold text-text-primary mb-2">Wissensgraph</h1>
      <p className="text-sm text-text-secondary max-w-md mx-auto">
        Der interaktive Wissensgraph zeigt die Verbindungen zwischen allen Konzepten und Formeln.
        Dieses Feature wird in Phase 2 implementiert.
      </p>
      <div className="mt-8 bg-bg-card border border-border rounded-lg p-8 max-w-md mx-auto">
        <p className="text-xs text-text-muted">Geplante Features:</p>
        <ul className="text-xs text-text-secondary mt-2 space-y-1 text-left max-w-xs mx-auto">
          <li>• Force-directed Graph mit D3.js</li>
          <li>• Kapitelweise und gesamtheitliche Ansicht</li>
          <li>• Klick navigiert zum Konzept</li>
          <li>• Vorwissen-Check: "Was muss ich wissen?"</li>
          <li>• Zoom &amp; Pan, Touch-Support</li>
        </ul>
      </div>
    </div>
  );
}
