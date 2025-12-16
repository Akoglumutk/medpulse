"use client";

import { useState, useEffect } from "react";
import { savePDF, getAllPDFs, getPDF } from "../src/lib/db";
import { getTextFromPDF } from "../src/lib/pdfLoader";
import NoteEditor from "../src/components/NoteEditor";
import QuizArea, { Question } from "../src/components/QuizArea";
import MermaidChart from "../src/components/MermaidChart";
import { Upload, FileText, BookOpen, Plus, Sparkles, ChevronRight, Clock, MoreVertical, LayoutDashboard, BrainCircuit } from "lucide-react";

export default function Home() {
  const [pdfs, setPdfs] = useState<any[]>([]);
  const [activePdf, setActivePdf] = useState<any>(null);
  const [aiResponse, setAiResponse] = useState("");
  const [quizQuestions, setQuizQuestions] = useState<Question[]>([]);
  const [mindMapCode, setMindMapCode] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [viewMode, setViewMode] = useState<'editor' | 'quiz' | 'mindmap'>('editor');
  const [loadingMessage, setLoadingMessage] = useState(""); 

  useEffect(() => { loadFiles(); }, []);

  async function loadFiles() {
    const files = await getAllPDFs();
    setPdfs(files ? files.reverse() : []);
  }

  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    if (e.target.files?.[0]) {
      setIsLoading(true);
      setLoadingMessage("PDF Kütüphaneye Ekleniyor...");
      try {
        await savePDF(e.target.files[0]);
        await loadFiles();
      } finally { setIsLoading(false); }
    }
  }

  async function handleSelectPdf(id: number) {
    const pdf = await getPDF(id);
    setActivePdf(pdf);
    setAiResponse(""); setQuizQuestions([]); setMindMapCode(""); setViewMode('editor');
  }

  async function generateNotes() {
    if (!activePdf) return;
    setIsLoading(true); setLoadingMessage("AI Notları Analiz Ediyor..."); setViewMode('editor');
    try {
      const text = await getTextFromPDF(activePdf.data);
      const response = await fetch("/api/chat", { // (localhost yerine relative path kullanabiliriz artık)
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: text.substring(0, 15000),
          systemPrompt: `
            Sen tıp fakültesi not grubunun kurallarına sıkı sıkıya uyan bir asistansın.
            Verilen metni analiz et ve şu kurallara göre HTML formatında ders notu çıkar:
            
            1. Başlıklar için <h1> ve <h2> kullan.
            2. Normal metinleri <p> ile yaz.
            3. Hocanın derste söylediği veya eklediği yerleri MUTLAKA <blockquote> etiketi içine al. (CSS bunu Mavi ve # ile yapacak).
            4. "Sınavda çıkar", "önemli", "yıldız koyun" denilen yerleri MUTLAKA <mark> etiketi içine al. (CSS bunu Kırmızı ve # ile yapacak).
            5. Başka kaynaklardan gelen ek bilgileri <em> etiketi içine al (CSS bunu Yeşil yapacak).
            6. Listeler için <ul> ve <li> kullan.
            
            Sadece HTML gövdesini döndür (html veya body tagi kullanma).
          `
        }),
      });
      const data = await response.json();
      if (!data.error) setAiResponse(data.result);
    } finally { setIsLoading(false); }
  }

  async function generateQuestions() {
    if (!activePdf) return;
    setIsLoading(true); setLoadingMessage("Vakalar Hazırlanıyor...");
    try {
      const text = await getTextFromPDF(activePdf.data);
      const response = await fetch("https://medpulse-api.onrender.com/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: text.substring(0, 20000),
          systemPrompt: `TUS formatında 5 adet zor, vaka bazlı çoktan seçmeli soru hazırla. JSON formatında döndür: [{id, text, options:[], correctAnswer:number, explanation}]`
        }),
      });
      const data = await response.json();
      if (!data.error) {
        let clean = data.result.replace(/```json/g, "").replace(/```/g, "").trim();
        setQuizQuestions(JSON.parse(clean));
        setViewMode('quiz');
      }
    } finally { setIsLoading(false); }
  }

  async function generateMindMap() {
    if (!activePdf) return;
    setIsLoading(true); setLoadingMessage("Zihin Haritası Çiziliyor...");
    try {
      const text = await getTextFromPDF(activePdf.data);
      const response = await fetch("https://medpulse-api.onrender.com/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: text.substring(0, 15000),
          systemPrompt: `Mermaid.js grafiği kodu oluştur (graph TD). Sadece saf kod döndür.`
        }),
      });
      const data = await response.json();
      if (!data.error) {
        setMindMapCode(data.result.replace(/```mermaid/g, "").replace(/```/g, "").trim());
        setViewMode('mindmap');
      }
    } finally { setIsLoading(false); }
  }

  return (
    <div className="flex h-screen w-full overflow-hidden font-sans selection:bg-indigo-500 selection:text-white">
      
      {/* --- DARK SIDEBAR --- */}
      <aside className="w-72 bg-slate-900/90 backdrop-blur-2xl border-r border-slate-800 flex flex-col z-20">
        <div className="p-6 pb-4">
          <div className="flex items-center gap-3 text-indigo-400">
            <div className="p-2 bg-indigo-500/20 rounded-xl ring-1 ring-indigo-500/50">
              <BrainCircuit size={24} />
            </div>
            <div>
              <h1 className="font-bold text-xl tracking-tight text-slate-100">MedPulse</h1>
              <p className="text-[10px] text-slate-400 font-medium tracking-wide">PRO VERSION</p>
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-2 space-y-2">
          <div className="text-[11px] font-bold text-slate-500 uppercase tracking-widest px-3 py-2">Kaynaklar</div>
          {pdfs.map((pdf) => (
            <button
              key={pdf.id}
              onClick={() => handleSelectPdf(pdf.id)}
              className={`group w-full text-left p-3 rounded-xl text-sm flex items-center gap-3 transition-all duration-200 border
                ${activePdf?.id === pdf.id 
                    ? "bg-slate-800 border-indigo-500/30 text-white shadow-lg shadow-black/20" 
                    : "border-transparent hover:bg-slate-800/50 text-slate-400 hover:text-slate-200"
                }`}
            >
              <div className={`p-2 rounded-lg ${activePdf?.id === pdf.id ? "bg-indigo-600" : "bg-slate-800 group-hover:bg-slate-700"}`}>
                <FileText size={16} />
              </div>
              <div className="flex-1 truncate">
                <div className="font-medium truncate">{pdf.name}</div>
                <div className="text-[10px] text-slate-500 mt-0.5">{new Date(pdf.date).toLocaleDateString("tr-TR")}</div>
              </div>
            </button>
          ))}
        </div>

        <div className="p-5 border-t border-slate-800 bg-slate-900/50">
          <label className="flex items-center justify-center w-full gap-2 p-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white cursor-pointer transition-all shadow-lg shadow-indigo-900/40">
             <Upload size={18} />
             <span className="font-bold text-sm">PDF Yükle</span>
             <input type="file" accept=".pdf" className="hidden" onChange={handleFileUpload} disabled={isLoading} />
          </label>
        </div>
      </aside>

      {/* --- ANA EKRAN --- */}
      <main className="flex-1 flex flex-col h-full overflow-hidden relative">
        {/* Header */}
        <header className="h-16 flex items-center justify-between px-8 bg-slate-900/50 backdrop-blur-md sticky top-0 z-10 border-b border-slate-800">
          <div className="flex items-center gap-2 text-slate-400 text-sm">
            <LayoutDashboard size={16} />
            <ChevronRight size={12} />
            <span className="font-medium text-slate-200 truncate max-w-md">
              {activePdf ? activePdf.name : "Dashboard"}
            </span>
          </div>
          <div className="w-8 h-8 rounded-full bg-indigo-500/20 ring-1 ring-indigo-500 text-indigo-400 flex items-center justify-center font-bold text-xs">DR</div>
        </header>

        <div className="flex-1 p-6 overflow-y-auto">
          {activePdf ? (
            <div className="max-w-6xl mx-auto h-full flex flex-col gap-6">
              
              {/* Üst Butonlar (Sadece Editör Modu) */}
              {viewMode === 'editor' && (
                <div className="animate-in fade-in slide-in-from-top-4 duration-500">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-2">
                        {[
                          { title: "Not Çıkar (AI)", icon: Sparkles, color: "text-amber-400", bg: "bg-amber-500/10", action: generateNotes },
                          { title: "Soru Üret", icon: BookOpen, color: "text-emerald-400", bg: "bg-emerald-500/10", action: generateQuestions },
                          { title: "Mind Map", icon: BrainCircuit, color: "text-blue-400", bg: "bg-blue-500/10", action: generateMindMap },
                        ].map((btn, i) => (
                          <button key={i} onClick={btn.action} disabled={isLoading} className="p-4 bg-slate-800 rounded-2xl border border-slate-700 hover:border-slate-600 hover:bg-slate-750 transition-all text-left group">
                              <div className={`w-10 h-10 rounded-xl ${btn.bg} ${btn.color} flex items-center justify-center mb-3 group-hover:scale-110 transition-transform`}>
                                  <btn.icon size={20} />
                              </div>
                              <h3 className="font-bold text-slate-200">{btn.title}</h3>
                          </button>
                        ))}
                    </div>
                </div>
              )}

              {/* ÇALIŞMA ALANI */}
              <div className="flex-1 min-h-0 relative">
                
                {isLoading && (
                  <div className="absolute inset-0 bg-slate-900/80 backdrop-blur-sm z-50 flex flex-col items-center justify-center rounded-2xl">
                    <div className="animate-spin w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full mb-4"/>
                    <p className="text-indigo-400 font-bold text-lg animate-pulse">{loadingMessage}</p>
                  </div>
                )}

                {viewMode === 'quiz' && quizQuestions.length > 0 ? (
                  <div className="h-full bg-slate-800 rounded-2xl border border-slate-700 overflow-hidden flex flex-col">
                     <div className="p-4 border-b border-slate-700 flex justify-between items-center bg-slate-800">
                        <h3 className="font-bold text-slate-200">Deneme Sınavı</h3>
                        <button onClick={() => setViewMode('editor')} className="text-xs text-slate-400 hover:text-white">Kapat</button>
                     </div>
                     <QuizArea questions={quizQuestions} onClose={() => setViewMode('editor')} />
                  </div>
                ) : viewMode === 'mindmap' && mindMapCode ? (
                   <div className="h-full bg-white rounded-2xl overflow-hidden p-4"> {/* Mindmap beyaz olmalı yoksa okunmaz */}
                      <button onClick={() => setViewMode('editor')} className="mb-2 text-xs text-slate-500 underline">Kapat</button>
                      <MermaidChart chart={mindMapCode} />
                   </div>
                ) : (
                  <NoteEditor content={aiResponse} />
                )}
              </div>

            </div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-center">
              <div className="w-32 h-32 bg-slate-800 rounded-full flex items-center justify-center mb-6 ring-1 ring-slate-700 shadow-2xl">
                  <Plus size={48} className="text-slate-600" />
              </div>
              <h1 className="text-3xl font-bold text-slate-200 mb-2">Çalışma Alanı Boş</h1>
              <p className="text-slate-500">Sol menüden bir PDF seçerek başla.</p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}