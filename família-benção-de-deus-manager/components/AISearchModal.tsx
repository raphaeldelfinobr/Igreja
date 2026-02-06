import React, { useState, useEffect } from 'react';
import { Sparkles, Send, X, Bot, Mic, MicOff } from 'lucide-react';
import { useChurch } from '../context/ChurchContext';
import { askChurchAI } from '../services/aiService';

interface AISearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  contextTitle?: string;
}

export const AISearchModal: React.FC<AISearchModalProps> = ({ isOpen, onClose, contextTitle = "Geral" }) => {
  const { members, visitors, events, attendance } = useChurch();
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [recognition, setRecognition] = useState<any>(null);

  useEffect(() => {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
        const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
        const recog = new SpeechRecognition();
        recog.continuous = false;
        recog.interimResults = false;
        recog.lang = 'pt-BR';
        
        recog.onstart = () => setIsListening(true);
        recog.onend = () => setIsListening(false);
        recog.onresult = (event: any) => {
            const transcript = event.results[0][0].transcript;
            setQuestion(transcript);
        };
        
        setRecognition(recog);
    }
  }, []);

  if (!isOpen) return null;

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!question.trim()) return;

    setIsLoading(true);
    setAnswer('');

    const dataContext = { members, visitors, events, attendance };
    
    const response = await askChurchAI(question, dataContext);
    
    setAnswer(response);
    setIsLoading(false);
  };

  const toggleListening = () => {
      if (!recognition) {
          alert("Seu navegador não suporta reconhecimento de voz.");
          return;
      }
      if (isListening) {
          recognition.stop();
      } else {
          recognition.start();
      }
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[80vh]">
        
        {/* Header */}
        <div className="bg-gradient-to-r from-indigo-600 to-purple-600 p-6 flex justify-between items-center text-white">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-white/20 rounded-lg backdrop-blur-md">
                <Sparkles size={24} className="text-yellow-300" />
            </div>
            <div>
                <h3 className="text-xl font-bold">Assistente Inteligente</h3>
                <p className="text-indigo-100 text-xs opacity-90">Pesquisa em {contextTitle}</p>
            </div>
          </div>
          <button onClick={onClose} className="text-white/80 hover:text-white transition-colors">
            <X size={24} />
          </button>
        </div>

        {/* Chat Area */}
        <div className="flex-1 overflow-y-auto p-6 bg-slate-50 min-h-[300px]">
          {!answer && !isLoading && (
            <div className="flex flex-col items-center justify-center h-full text-slate-400 space-y-4">
                <Bot size={48} className="opacity-20" />
                <p className="text-center max-w-xs">
                    Pergunte sobre membros, visitantes, eventos ou estatísticas. <br/>
                    <span className="text-xs italic opacity-70">Ex: "Quantos membros ativos temos?", "Quem faz aniversário em Março?"</span>
                </p>
            </div>
          )}

          {isLoading && (
            <div className="flex flex-col items-center justify-center h-full space-y-4">
                <div className="w-10 h-10 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin"></div>
                <p className="text-indigo-600 font-medium animate-pulse">Analisando dados...</p>
            </div>
          )}

          {answer && (
            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 prose prose-slate max-w-none">
                <div className="flex items-center gap-2 mb-4 text-indigo-600 font-semibold border-b border-slate-100 pb-2">
                    <Sparkles size={16} /> Resposta:
                </div>
                <div className="text-slate-700 whitespace-pre-wrap leading-relaxed">
                    {answer}
                </div>
            </div>
          )}
        </div>

        {/* Input Area */}
        <div className="p-4 bg-white border-t border-slate-100">
            <form onSubmit={handleSearch} className="flex gap-2 items-center">
                <div className="relative flex-1">
                    <input 
                        type="text" 
                        value={question}
                        onChange={(e) => setQuestion(e.target.value)}
                        placeholder="Digite ou fale sua pergunta..."
                        className="w-full p-3 pr-10 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-slate-50"
                    />
                    <button
                        type="button"
                        onClick={toggleListening}
                        className={`absolute right-2 top-1/2 -translate-y-1/2 p-1.5 rounded-lg transition-colors ${isListening ? 'bg-red-100 text-red-600 animate-pulse' : 'text-slate-400 hover:text-indigo-600'}`}
                        title="Comando de voz"
                    >
                        {isListening ? <MicOff size={18} /> : <Mic size={18} />}
                    </button>
                </div>
                <button 
                    type="submit" 
                    disabled={isLoading || !question.trim()}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white p-3 rounded-xl disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                >
                    <Send size={20} />
                </button>
            </form>
        </div>
      </div>
    </div>
  );
};