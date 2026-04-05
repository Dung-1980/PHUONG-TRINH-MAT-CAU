export interface Question {
  id: string;
  content: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
}

export interface GameState {
  score: number;
  currentQuestionIndex: number;
  questions: Question[];
  status: 'idle' | 'loading' | 'playing' | 'finished';
  difficulty: 'easy' | 'medium' | 'hard';
}
