import { Routes, Route } from 'react-router-dom';
import { Suspense, lazy } from 'react';
import { Layout } from './components/Layout';
import { HomePage } from './pages/HomePage';

const ChaptersPage = lazy(() => import('./pages/ChaptersPage').then(m => ({ default: m.ChaptersPage })));
const ChapterDetailPage = lazy(() => import('./pages/ChapterDetailPage').then(m => ({ default: m.ChapterDetailPage })));
const FormulasPage = lazy(() => import('./pages/FormulasPage').then(m => ({ default: m.FormulasPage })));
const SimulationsPage = lazy(() => import('./pages/SimulationsPage').then(m => ({ default: m.SimulationsPage })));
const RadioactiveDecaySim = lazy(() => import('./features/simulations/RadioactiveDecay').then(m => ({ default: m.RadioactiveDecaySim })));
const KnowledgeGraphPage = lazy(() => import('./pages/KnowledgeGraphPage').then(m => ({ default: m.KnowledgeGraphPage })));
const ProgressPage = lazy(() => import('./pages/ProgressPage').then(m => ({ default: m.ProgressPage })));

function Loading() {
  return (
    <div className="flex items-center justify-center h-64">
      <div className="w-6 h-6 border-2 border-nuc-blue border-t-transparent rounded-full animate-spin" />
    </div>
  );
}

function App() {
  return (
    <Suspense fallback={<Loading />}>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<HomePage />} />
          <Route path="chapters" element={<ChaptersPage />} />
          <Route path="chapters/:id" element={<ChapterDetailPage />} />
          <Route path="formulas" element={<FormulasPage />} />
          <Route path="simulations" element={<SimulationsPage />} />
          <Route path="simulations/radioactive-decay" element={<RadioactiveDecaySim />} />
          <Route path="knowledge-graph" element={<KnowledgeGraphPage />} />
          <Route path="progress" element={<ProgressPage />} />
        </Route>
      </Routes>
    </Suspense>
  );
}

export default App;
