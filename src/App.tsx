/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Brain, 
  Trophy, 
  RefreshCw, 
  ChevronRight, 
  CheckCircle2, 
  XCircle, 
  HelpCircle,
  Sparkles,
  ArrowLeft,
  GraduationCap
} from 'lucide-react';
import Markdown from 'react-markdown';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import { generateQuestions } from './services/geminiService';
import { Question, GameState } from './types';
import { cn } from './lib/utils';

export default function App() {
  const [gameState, setGameState] = useState<GameState>({
    score: 0,
    currentQuestionIndex: 0,
    questions: [],
    status: 'idle',
    difficulty: 'medium'
  });

  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [showExplanation, setShowExplanation] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState("Đang chuẩn bị thử thách...");

  const startGame = async (difficulty: 'easy' | 'medium' | 'hard') => {
    setGameState(prev => ({ ...prev, status: 'loading', difficulty }));
    setLoadingMessage("Gemini đang soạn thảo các câu hỏi cho bạn...");
    
    try {
      const questions = await generateQuestions(difficulty);
      setGameState(prev => ({
        ...prev,
        questions,
        status: 'playing',
        currentQuestionIndex: 0,
        score: 0
      }));
    } catch (error) {
      alert("Có lỗi xảy ra khi tải câu hỏi. Vui lòng thử lại!");
      setGameState(prev => ({ ...prev, status: 'idle' }));
    }
  };

  const handleOptionSelect = (index: number) => {
    if (selectedOption !== null) return;
    setSelectedOption(index);
    setShowExplanation(true);

    if (index === gameState.questions[gameState.currentQuestionIndex].correctAnswer) {
      setGameState(prev => ({ ...prev, score: prev.score + 1 }));
    }
  };

  const nextQuestion = () => {
    if (gameState.currentQuestionIndex + 1 < gameState.questions.length) {
      setGameState(prev => ({
        ...prev,
        currentQuestionIndex: prev.currentQuestionIndex + 1
      }));
      setSelectedOption(null);
      setShowExplanation(false);
    } else {
      setGameState(prev => ({ ...prev, status: 'finished' }));
    }
  };

  const resetGame = () => {
    setGameState({
      score: 0,
      currentQuestionIndex: 0,
      questions: [],
      status: 'idle',
      difficulty: 'medium'
    });
    setSelectedOption(null);
    setShowExplanation(false);
  };

  const currentQuestion = gameState.questions[gameState.currentQuestionIndex];

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center py-8 px-4">
      <header className="w-full max-w-2xl mb-8 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="bg-brand-600 p-2 rounded-lg text-white">
            <Brain size={24} />
          </div>
          <h1 className="text-2xl font-display font-bold text-slate-800">MathSphere AI</h1>
        </div>
        {gameState.status === 'playing' && (
          <div className="flex items-center gap-4">
            <div className="text-sm font-medium text-slate-500">
              Câu {gameState.currentQuestionIndex + 1}/{gameState.questions.length}
            </div>
            <div className="bg-white px-3 py-1 rounded-full border border-slate-200 text-brand-600 font-bold flex items-center gap-1">
              <Trophy size={16} />
              {gameState.score}
            </div>
          </div>
        )}
      </header>

      <main className="w-full max-w-2xl">
        <AnimatePresence mode="wait">
          {gameState.status === 'idle' && (
            <motion.div
              key="idle"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="math-card text-center space-y-6 py-12"
            >
              <div className="flex justify-center">
                <div className="relative">
                  <div className="absolute -inset-4 bg-brand-100 rounded-full blur-xl animate-pulse"></div>
                  <GraduationCap size={64} className="text-brand-600 relative" />
                </div>
              </div>
              <div className="space-y-2">
                <h2 className="text-3xl font-display font-bold">Chinh phục Mặt cầu</h2>
                <p className="text-slate-500">Ôn tập kiến thức Toán 12 KNTT với sự hỗ trợ từ AI Gemini</p>
              </div>
              
              <div className="grid grid-cols-1 gap-3 pt-4">
                <button onClick={() => startGame('easy')} className="btn-secondary flex items-center justify-between group">
                  <span>Cơ bản (Nhận biết)</span>
                  <ChevronRight size={18} className="group-hover:translate-x-1 transition-transform" />
                </button>
                <button onClick={() => startGame('medium')} className="btn-primary flex items-center justify-between group">
                  <span>Trung bình (Thông hiểu)</span>
                  <ChevronRight size={18} className="group-hover:translate-x-1 transition-transform" />
                </button>
                <button onClick={() => startGame('hard')} className="btn-secondary flex items-center justify-between group border-orange-200 text-orange-700 hover:bg-orange-50">
                  <span>Nâng cao (Vận dụng)</span>
                  <ChevronRight size={18} className="group-hover:translate-x-1 transition-transform" />
                </button>
              </div>
            </motion.div>
          )}

          {gameState.status === 'loading' && (
            <motion.div
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="math-card flex flex-col items-center justify-center py-20 space-y-6"
            >
              <RefreshCw size={48} className="text-brand-600 animate-spin" />
              <p className="text-lg font-medium text-slate-600">{loadingMessage}</p>
            </motion.div>
          )}

          {gameState.status === 'playing' && currentQuestion && (
            <motion.div
              key={currentQuestion.id}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-6"
            >
              <div className="math-card">
                <div className="flex items-center gap-2 text-brand-600 mb-4">
                  <HelpCircle size={20} />
                  <span className="text-sm font-bold uppercase tracking-wider">Câu hỏi</span>
                </div>
                <div className="text-xl font-medium leading-relaxed text-slate-800 mb-8">
                  <Markdown remarkPlugins={[remarkMath]} rehypePlugins={[rehypeKatex]}>
                    {currentQuestion.content}
                  </Markdown>
                </div>

                <div className="space-y-3">
                  {currentQuestion.options.map((option, idx) => {
                    const isSelected = selectedOption === idx;
                    const isCorrect = idx === currentQuestion.correctAnswer;
                    const showResult = selectedOption !== null;

                    return (
                      <button
                        key={idx}
                        onClick={() => handleOptionSelect(idx)}
                        disabled={showResult}
                        className={cn(
                          "option-btn",
                          showResult && isCorrect && "correct",
                          showResult && isSelected && !isCorrect && "wrong"
                        )}
                      >
                        <div className={cn(
                          "w-8 h-8 rounded-lg flex items-center justify-center font-bold text-sm border transition-colors",
                          showResult && isCorrect ? "bg-emerald-500 text-white border-emerald-500" : 
                          showResult && isSelected && !isCorrect ? "bg-rose-500 text-white border-rose-500" :
                          "bg-slate-50 text-slate-500 border-slate-200"
                        )}>
                          {String.fromCharCode(65 + idx)}
                        </div>
                        <span className="flex-1">
                          <Markdown remarkPlugins={[remarkMath]} rehypePlugins={[rehypeKatex]}>
                            {option}
                          </Markdown>
                        </span>
                        {showResult && isCorrect && <CheckCircle2 size={20} className="text-emerald-500" />}
                        {showResult && isSelected && !isCorrect && <XCircle size={20} className="text-rose-500" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              {showExplanation && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  className="math-card border-brand-100 bg-brand-50/30"
                >
                  <div className="flex items-center gap-2 text-brand-700 mb-3 font-bold">
                    <Sparkles size={18} />
                    <span>Giải thích từ AI</span>
                  </div>
                  <div className="text-slate-700 prose prose-slate max-w-none">
                    <Markdown remarkPlugins={[remarkMath]} rehypePlugins={[rehypeKatex]}>
                      {currentQuestion.explanation}
                    </Markdown>
                  </div>
                  <button
                    onClick={nextQuestion}
                    className="btn-primary w-full mt-6 flex items-center justify-center gap-2"
                  >
                    {gameState.currentQuestionIndex + 1 === gameState.questions.length ? "Xem kết quả" : "Câu tiếp theo"}
                    <ChevronRight size={20} />
                  </button>
                </motion.div>
              )}
            </motion.div>
          )}

          {gameState.status === 'finished' && (
            <motion.div
              key="finished"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="math-card text-center space-y-8 py-12"
            >
              <div className="relative inline-block">
                <div className="absolute -inset-4 bg-yellow-100 rounded-full blur-xl"></div>
                <Trophy size={80} className="text-yellow-500 relative" />
              </div>
              
              <div className="space-y-2">
                <h2 className="text-3xl font-display font-bold">Hoàn thành thử thách!</h2>
                <p className="text-slate-500">Bạn đã trả lời đúng {gameState.score}/{gameState.questions.length} câu hỏi.</p>
              </div>

              <div className="bg-slate-50 rounded-2xl p-6 flex justify-around">
                <div className="text-center">
                  <div className="text-sm text-slate-500 mb-1">Độ chính xác</div>
                  <div className="text-2xl font-bold text-slate-800">
                    {Math.round((gameState.score / gameState.questions.length) * 100)}%
                  </div>
                </div>
                <div className="w-px bg-slate-200"></div>
                <div className="text-center">
                  <div className="text-sm text-slate-500 mb-1">Độ khó</div>
                  <div className="text-2xl font-bold text-slate-800 capitalize">
                    {gameState.difficulty === 'easy' ? 'Dễ' : gameState.difficulty === 'medium' ? 'Vừa' : 'Khó'}
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-3">
                <button onClick={() => startGame(gameState.difficulty)} className="btn-primary flex items-center justify-center gap-2">
                  <RefreshCw size={20} />
                  Làm lại lượt này
                </button>
                <button onClick={resetGame} className="btn-secondary flex items-center justify-center gap-2">
                  <ArrowLeft size={20} />
                  Quay về trang chủ
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <footer className="mt-auto pt-8 text-slate-400 text-sm flex items-center gap-2">
        <span>Powered by Gemini 3.1 Flash</span>
        <div className="w-1 h-1 bg-slate-300 rounded-full"></div>
        <span>Toán 12 KNTT</span>
      </footer>
    </div>
  );
}
