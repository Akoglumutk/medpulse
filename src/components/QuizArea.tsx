"use client";

import { useState } from "react";
import { CheckCircle, XCircle, AlertCircle, ArrowRight } from "lucide-react";

export interface Question {
  id: number;
  text: string;
  options: string[];
  correctAnswer: number; 
  explanation: string;
}

interface QuizAreaProps {
  questions: Question[];
  onClose: () => void;
}

export default function QuizArea({ questions, onClose }: QuizAreaProps) {
  const [currentQIndex, setCurrentQIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [showExplanation, setShowExplanation] = useState(false);
  const [score, setScore] = useState(0);

  const currentQuestion = questions[currentQIndex];
  const isFinished = currentQIndex >= questions.length;

  const handleOptionClick = (index: number) => {
    if (selectedOption !== null) return; 
    setSelectedOption(index);
    setShowExplanation(true);
    if (index === currentQuestion.correctAnswer) {
      setScore(score + 1);
    }
  };

  const nextQuestion = () => {
    if (currentQIndex < questions.length - 1) {
      setCurrentQIndex(currentQIndex + 1);
      setSelectedOption(null);
      setShowExplanation(false);
    } else {
      setCurrentQIndex(currentQIndex + 1);
    }
  };

  if (isFinished) {
    return (
      <div className="flex flex-col items-center justify-center h-full p-8 text-center animate-in fade-in zoom-in duration-300 bg-slate-800 rounded-3xl border border-slate-700 shadow-sm">
        <div className="w-24 h-24 bg-indigo-900/50 rounded-full flex items-center justify-center mb-6 ring-1 ring-indigo-500">
          <CheckCircle size={48} className="text-indigo-400" />
        </div>
        <h2 className="text-3xl font-bold text-white mb-2">Sınav Tamamlandı!</h2>
        <p className="text-slate-400 mb-8 text-lg">
          Sonuç: <span className="font-bold text-indigo-400">{questions.length}</span> soruda <span className="font-bold text-emerald-400">{score}</span> doğru.
        </p>
        <button 
          onClick={onClose}
          className="px-8 py-3 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-500 transition-colors shadow-lg shadow-indigo-900/40"
        >
          Çalışma Masasına Dön
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto h-full flex flex-col p-4 bg-slate-900 rounded-xl">
      {/* İlerleme */}
      <div className="w-full bg-slate-700 h-2 rounded-full mb-6 overflow-hidden">
        <div 
          className="bg-indigo-500 h-full transition-all duration-500 ease-out" 
          style={{ width: `${((currentQIndex + 1) / questions.length) * 100}%` }}
        />
      </div>

      {/* Soru Kartı */}
      <div className="bg-slate-800 p-8 rounded-2xl shadow-lg border border-slate-700 mb-6">
        <div className="flex justify-between items-center mb-4">
            <span className="text-xs font-bold text-indigo-300 uppercase tracking-wider bg-indigo-900/50 px-3 py-1 rounded-full border border-indigo-700">
            Soru {currentQIndex + 1} / {questions.length}
            </span>
        </div>
        <h3 className="text-xl md:text-2xl font-semibold text-slate-100 leading-relaxed">
          {currentQuestion.text}
        </h3>
      </div>

      {/* Şıklar */}
      <div className="space-y-3 flex-1 overflow-y-auto pr-2 custom-scrollbar">
        {currentQuestion.options.map((option, index) => {
          let stateStyle = "border-slate-700 bg-slate-800 hover:border-indigo-500 hover:bg-slate-750 text-slate-300"; 
          
          if (selectedOption !== null) {
            if (index === currentQuestion.correctAnswer) {
              stateStyle = "border-emerald-500 bg-emerald-900/20 text-emerald-300 font-medium ring-1 ring-emerald-500/50"; 
            } else if (index === selectedOption) {
              stateStyle = "border-red-500 bg-red-900/20 text-red-300"; 
            } else {
              stateStyle = "border-slate-800 opacity-50"; 
            }
          }

          return (
            <button
              key={index}
              onClick={() => handleOptionClick(index)}
              disabled={selectedOption !== null}
              className={`w-full text-left p-4 rounded-xl border-2 transition-all duration-200 flex items-center justify-between group ${stateStyle}`}
            >
              <div className="flex items-center gap-4">
                <span className={`w-8 h-8 flex-shrink-0 rounded-full flex items-center justify-center text-sm font-bold border ${
                   selectedOption !== null && index === currentQuestion.correctAnswer ? 'bg-emerald-600 border-emerald-500 text-white' : 
                   selectedOption === index ? 'bg-red-500 border-red-500 text-white' : 'bg-slate-700 border-slate-600 text-slate-400'
                }`}>
                  {["A", "B", "C", "D", "E"][index]}
                </span>
                <span className="text-base">{option}</span>
              </div>
              
              {selectedOption !== null && index === currentQuestion.correctAnswer && <CheckCircle size={24} className="text-emerald-500" />}
              {selectedOption === index && index !== currentQuestion.correctAnswer && <XCircle size={24} className="text-red-500" />}
            </button>
          );
        })}
      </div>

      {/* Açıklama */}
      {showExplanation && (
        <div className="mt-6 animate-in slide-in-from-bottom-2 fade-in">
          <div className="bg-blue-900/30 p-6 rounded-xl border border-blue-800 text-blue-200 mb-4 shadow-sm">
            <div className="flex items-center gap-2 font-bold mb-2 text-blue-400">
              <AlertCircle size={20} />
              <span>Klinik Açıklama:</span>
            </div>
            <p className="text-sm leading-relaxed opacity-90">{currentQuestion.explanation}</p>
          </div>
          
          <button 
            onClick={nextQuestion}
            className="w-full py-4 bg-indigo-600 text-white rounded-xl font-bold text-lg hover:bg-indigo-500 transition-transform active:scale-[0.99] flex items-center justify-center gap-2 shadow-lg shadow-indigo-900/40"
          >
            <span>{currentQIndex < questions.length - 1 ? "Sonraki Soruya Geç" : "Sonucu Gör"}</span>
            <ArrowRight size={20} />
          </button>
        </div>
      )}
    </div>
  );
}