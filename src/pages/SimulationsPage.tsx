import { Link } from 'react-router-dom';
import { FlaskConical, ArrowRight } from 'lucide-react';

interface SimInfo {
  id: string;
  title: string;
  chapter: string;
  chapterNum: number;
  description: string;
  difficulty: number;
  ready: boolean;
}

const simulations: SimInfo[] = [
  { id: 'radioactive-decay', title: 'Radioaktiver Zerfall', chapter: 'Kernphysik', chapterNum: 4, description: 'Exponentielles Zerfallsgesetz, Halbwertszeit, Bateman-Gleichungen', difficulty: 2, ready: true },
  { id: 'particle-in-box', title: 'Teilchen im Kasten', chapter: 'Quantenmechanik', chapterNum: 2, description: 'Wellenfunktionen und Energieniveaus im unendlichen Potentialtopf', difficulty: 2, ready: true },
  { id: 'tunneling-effect', title: 'Tunneleffekt', chapter: 'Quantenmechanik', chapterNum: 2, description: 'Quantenmechanisches Tunneln durch eine Potentialbarriere', difficulty: 3, ready: true },
  { id: 'bragg-peak', title: 'Bethe-Bloch / Bragg-Peak', chapter: 'Strahlung', chapterNum: 5, description: 'Energieverlust geladener Teilchen in Materie', difficulty: 3, ready: true },
  { id: 'compton-scattering', title: 'Compton-Streuung', chapter: 'Strahlung', chapterNum: 5, description: 'Wellenlängenverschiebung und Klein-Nishina Wirkungsquerschnitt', difficulty: 2, ready: true },
  { id: 'neutron-diffusion', title: 'Neutronendiffusion', chapter: 'Kernphysik', chapterNum: 4, description: '1D/2D Neutronenflusslösung mit Quellen und Absorption', difficulty: 4, ready: false },
  { id: 'reactor-kinetics', title: 'Reaktorkinetik', chapter: 'Kernphysik', chapterNum: 4, description: 'Punkt-Kinetik mit verzögerten Neutronen und Reaktivitätssprung', difficulty: 4, ready: false },
  { id: 'xenon-poisoning', title: 'Xenon-Vergiftung', chapter: 'Kernphysik', chapterNum: 4, description: 'Xe-135 Aufbau und Iod-Grube nach Reaktorabschaltung', difficulty: 3, ready: false },
  { id: 'rankine-cycle', title: 'Rankine-Kreislauf', chapter: 'Thermodynamik', chapterNum: 8, description: 'T-s Diagramm und Wirkungsgradberechnung', difficulty: 2, ready: false },
  { id: 'dose-calculator', title: 'Dosisrechner', chapter: 'Strahlung', chapterNum: 5, description: 'Aktivität → Dosis mit Abstandsgesetz und Abschirmung', difficulty: 2, ready: false },
];

const diffColors = ['', 'text-nuc-green', 'text-nuc-blue-light', 'text-nuc-yellow', 'text-nuc-red', 'text-nuc-purple'];

export function SimulationsPage() {
  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-text-primary">Interaktive Simulationen</h1>
        <p className="text-sm text-text-secondary mt-1">
          Physikalische Zusammenhänge visuell erleben und verstehen
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {simulations.map((sim) => (
          <div
            key={sim.id}
            className={`bg-bg-card border rounded-lg p-4 transition-all ${
              sim.ready
                ? 'border-nuc-green/30 hover:border-nuc-green/50 hover:bg-bg-hover cursor-pointer'
                : 'border-border opacity-60'
            }`}
          >
            {sim.ready ? (
              <Link to={`/simulations/${sim.id}`} className="block">
                <SimContent sim={sim} />
              </Link>
            ) : (
              <SimContent sim={sim} />
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

function SimContent({ sim }: { sim: SimInfo }) {
  return (
    <>
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-2 mb-2">
          <FlaskConical size={16} className={sim.ready ? 'text-nuc-green' : 'text-text-muted'} />
          <span className="text-[10px] text-text-muted">Kap. {sim.chapterNum} – {sim.chapter}</span>
        </div>
        {sim.ready ? (
          <span className="flex items-center gap-1 text-[10px] text-nuc-green">
            Bereit <ArrowRight size={10} />
          </span>
        ) : (
          <span className="text-[10px] text-text-muted px-1.5 py-0.5 bg-bg-hover rounded">Bald</span>
        )}
      </div>
      <h3 className="text-sm font-semibold text-text-primary">{sim.title}</h3>
      <p className="text-xs text-text-muted mt-1">{sim.description}</p>
      <div className="flex items-center gap-1 mt-2">
        {Array.from({ length: 5 }, (_, i) => (
          <div
            key={i}
            className={`w-1.5 h-1.5 rounded-full ${
              i < sim.difficulty ? diffColors[sim.difficulty] : 'bg-border'
            }`}
            style={i < sim.difficulty ? { backgroundColor: 'currentColor' } : {}}
          />
        ))}
        <span className="text-[10px] text-text-muted ml-1">Schwierigkeit</span>
      </div>
    </>
  );
}
