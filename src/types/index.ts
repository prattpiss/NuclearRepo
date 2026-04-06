export interface Variable {
  symbol: string;
  name: string;
  unit: string;
  typicalRange: [number, number];
  description: string;
}

export interface Formula {
  id: string;
  name: string;
  nameDe: string;
  katex: string;
  katexDisplay?: string;
  description: string;
  descriptionDe: string;
  derivation?: string;
  variables: Variable[];
  units?: string;
  chapter: string;
  section?: string;
  tags: string[];
  relatedFormulas?: string[];
  simulationId?: string;
  difficulty: 1 | 2 | 3 | 4 | 5;
  /** math.js expression for computation, e.g. "delta_m * c^2" */
  compute?: string;
  /** variable key in the compute expression that is the output */
  computeVar?: string;
  /** map from compute expression variable names to display symbols */
  computeVars?: Record<string, string>;
}

export interface Section {
  id: string;
  title: string;
  titleDe: string;
  formulas: string[];
  content?: string;
}

export interface Chapter {
  id: string;
  number: number;
  title: string;
  titleDe: string;
  description: string;
  descriptionDe: string;
  icon: string;
  difficulty: 'undergraduate' | 'graduate' | 'advanced' | 'research';
  prerequisites: string[];
  sections: Section[];
  formulas: Formula[];
  simulations: string[];
  color: string;
}

export interface SimulationParameter {
  id: string;
  name: string;
  nameDe: string;
  symbol: string;
  unit: string;
  min: number;
  max: number;
  default: number;
  step: number;
  description: string;
}

export interface Simulation {
  id: string;
  title: string;
  titleDe: string;
  chapter: string;
  formulas: string[];
  parameters: SimulationParameter[];
  description: string;
  descriptionDe: string;
  difficulty: 1 | 2 | 3 | 4 | 5;
}

export interface KnowledgeNode {
  id: string;
  label: string;
  labelDe: string;
  chapter: string;
  type: 'concept' | 'formula' | 'experiment' | 'application';
  x?: number;
  y?: number;
  connections: { target: string; relation: string }[];
}

export interface QuizQuestion {
  id: string;
  chapter: string;
  type: 'formula-gap' | 'multiple-choice' | 'calculation' | 'matching';
  difficulty: 1 | 2 | 3 | 4 | 5;
  question: string;
  questionDe: string;
  options?: string[];
  correctAnswer: string | number;
  explanation: string;
  explanationDe: string;
  relatedFormulas?: string[];
}

export type LeitnerBox = 1 | 2 | 3 | 4 | 5;

export interface UserProgress {
  chaptersVisited: string[];
  formulasMastered: Record<string, { box: LeitnerBox; nextReview: string }>;
  quizHistory: { questionId: string; correct: boolean; date: string }[];
  simulationsUsed: string[];
  streak: number;
  lastActive: string;
  totalStudyTime: number;
}
