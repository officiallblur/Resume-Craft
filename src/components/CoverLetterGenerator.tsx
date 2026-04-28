import React, { useState } from 'react';
import { Mail, Bolt, Edit, SpellCheck, CheckCircle2, User, History, RotateCcw, Trash2 } from 'lucide-react';
import { ResumeData } from '../types';
import { cn } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';
import { generateCoverLetter } from '../services/geminiService';

interface HistoryEntry {
  id: string;
  timestamp: string;
  company: string;
  content: string;
  tone: string;
}

interface CoverLetterGeneratorProps {
  data: ResumeData;
}

export default function CoverLetterGenerator({ data }: CoverLetterGeneratorProps) {
  const [targetCompany, setTargetCompany] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [tone, setTone] = useState('Professional');
  const [generatedLetter, setGeneratedLetter] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [isEditing, setIsEditing] = useState(false);
  const [showHistory, setShowHistory] = useState(false);

  const handleGenerate = async () => {
    setIsGenerating(true);
    setIsEditing(false);
    try {
      const letter = await generateCoverLetter(data, targetCompany, jobDescription, tone);
      setGeneratedLetter(letter);
      
      const newEntry: HistoryEntry = {
        id: Math.random().toString(36).substr(2, 9),
        timestamp: new Date().toLocaleString(),
        company: targetCompany,
        content: letter,
        tone: tone,
      };
      setHistory([newEntry, ...history]);
    } catch (error) {
      console.error('Generation failed:', error);
    } finally {
      setIsGenerating(false);
    }
  };

  const revertToVersion = (entry: HistoryEntry) => {
    setGeneratedLetter(entry.content);
    setTargetCompany(entry.company);
    setTone(entry.tone);
    setShowHistory(false);
    setIsEditing(false);
  };

  const deleteHistoryEntry = (id: string) => {
    setHistory(history.filter(entry => entry.id !== id));
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-12"
    >
      <div className="flex flex-col md:flex-row gap-8">
        {/* Input Section */}
        <section className="w-full md:w-[40%] space-y-8">
          <div className="space-y-2">
            <h1 className="text-4xl font-extrabold font-headline tracking-tight text-primary">Cover Letter Generator</h1>
            <p className="text-on-surface-variant font-body leading-relaxed max-w-md">
              Craft an authoritative first impression tailored to your next executive role using our proprietary Editorial AI.
            </p>
          </div>

          <div className="bg-surface-container-lowest p-8 rounded-xl executive-shadow border border-outline-variant/10">
            <div className="space-y-6">
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-widest text-on-surface-variant/60 font-headline">Target Company</label>
                <input 
                  type="text"
                  value={targetCompany}
                  onChange={(e) => setTargetCompany(e.target.value)}
                  className="w-full bg-surface-container-low border-none rounded-lg p-4 focus:ring-2 focus:ring-primary focus:bg-white transition-all text-on-surface placeholder:text-slate-400"
                  placeholder="e.g. Goldman Sachs, Tesla"
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-widest text-on-surface-variant/60 font-headline">Job Description</label>
                <textarea 
                  value={jobDescription}
                  onChange={(e) => setJobDescription(e.target.value)}
                  className="w-full bg-surface-container-low border-none rounded-lg p-4 focus:ring-2 focus:ring-primary focus:bg-white transition-all text-on-surface placeholder:text-slate-400 resize-none"
                  placeholder="Paste the specific job requirements here..."
                  rows={6}
                />
              </div>

              <div className="space-y-3">
                <label className="text-xs font-bold uppercase tracking-widest text-on-surface-variant/60 font-headline">Persona Tone</label>
                <div className="grid grid-cols-3 gap-2 p-1.5 bg-surface-container-low rounded-lg">
                  {['Professional', 'Creative', 'Enthusiastic'].map((t) => (
                    <button
                      key={t}
                      onClick={() => setTone(t)}
                      className={cn(
                        "py-2.5 px-1 text-xs font-bold rounded-md transition-all",
                        tone === t ? "bg-white text-primary shadow-sm border border-outline-variant/10" : "text-on-surface-variant/60 hover:bg-slate-100"
                      )}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              <button 
                onClick={handleGenerate}
                disabled={isGenerating || !targetCompany || !jobDescription}
                className="w-full bg-primary text-on-primary py-5 rounded-lg font-headline font-extrabold text-lg flex items-center justify-center gap-3 shadow-lg hover:shadow-primary/20 transition-all active:scale-95 group disabled:opacity-50"
              >
                <span>{isGenerating ? 'Generating...' : 'Generate Cover Letter'}</span>
                <Bolt className={cn("w-5 h-5 group-hover:translate-x-1 transition-transform", isGenerating && "animate-pulse")} />
              </button>
            </div>
          </div>

          {/* History Toggle */}
          <div className="pt-4">
            <button 
              onClick={() => setShowHistory(!showHistory)}
              className="flex items-center gap-2 text-on-surface-variant hover:text-primary transition-colors font-bold text-sm"
            >
              <History className="w-4 h-4" />
              {showHistory ? 'Hide History' : 'View Generation History'}
              {history.length > 0 && (
                <span className="bg-primary/10 text-primary px-2 py-0.5 rounded-full text-[10px]">
                  {history.length}
                </span>
              )}
            </button>

            <AnimatePresence>
              {showHistory && (
                <motion.div 
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="mt-4 space-y-3 overflow-hidden"
                >
                  {history.length === 0 ? (
                    <p className="text-xs text-on-surface-variant italic p-4 bg-surface-container-low rounded-lg">
                      No history yet. Generate your first cover letter to see it here.
                    </p>
                  ) : (
                    history.map((entry) => (
                      <div 
                        key={entry.id}
                        className="p-4 bg-surface-container-low rounded-lg border border-outline-variant/10 group relative"
                      >
                        <div className="flex justify-between items-start mb-2">
                          <div>
                            <p className="font-bold text-sm text-primary">{entry.company}</p>
                            <p className="text-[10px] text-on-surface-variant">{entry.timestamp}</p>
                          </div>
                          <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button 
                              onClick={() => revertToVersion(entry)}
                              className="p-1.5 hover:bg-primary/10 rounded-md text-primary transition-colors"
                              title="Revert to this version"
                            >
                              <RotateCcw className="w-3.5 h-3.5" />
                            </button>
                            <button 
                              onClick={() => deleteHistoryEntry(entry.id)}
                              className="p-1.5 hover:bg-red-50 rounded-md text-red-500 transition-colors"
                              title="Delete entry"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                        <p className="text-[11px] text-on-surface-variant line-clamp-2 italic">
                          "{entry.content.substring(0, 100)}..."
                        </p>
                        <div className="mt-2">
                          <span className="text-[9px] font-bold uppercase tracking-widest bg-white px-2 py-0.5 rounded border border-outline-variant/10">
                            {entry.tone}
                          </span>
                        </div>
                      </div>
                    ))
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </section>

        {/* Output Section */}
        <section className="w-full md:w-[60%]">
          <div className="bg-surface-container-low rounded-xl overflow-hidden flex flex-col h-[740px] executive-shadow">
            {/* Preview Toolbar */}
            <div className="bg-white/50 backdrop-blur-md px-6 py-4 flex justify-between items-center border-b border-white/40">
              <div className="flex items-center gap-4">
                <button 
                  onClick={() => setIsEditing(!isEditing)}
                  className={cn("p-2 hover:bg-slate-100 rounded transition-colors text-on-surface-variant", isEditing && "bg-primary/10 text-primary")}
                >
                  <Edit className="w-4 h-4" />
                </button>
                <button className="p-2 hover:bg-slate-100 rounded transition-colors text-on-surface-variant"><SpellCheck className="w-4 h-4" /></button>
              </div>
              <button 
                onClick={() => setIsEditing(!isEditing)}
                disabled={!generatedLetter}
                className={cn(
                  "flex items-center gap-2 px-4 py-2 font-bold text-xs rounded-md transition-all uppercase tracking-wider disabled:opacity-30",
                  isEditing 
                    ? "bg-primary text-white hover:bg-primary/90 shadow-md"
                    : "bg-secondary-container text-on-secondary-container hover:bg-slate-200"
                )}
              >
                {isEditing ? (
                  <>
                    <CheckCircle2 className="w-3 h-3" />
                    Save Edits
                  </>
                ) : (
                  <>
                    <Edit className="w-3 h-3" />
                    Edit
                  </>
                )}
              </button>
            </div>

            {/* Letter Content */}
            <div className="flex-1 overflow-y-auto p-12 bg-white relative">
              {generatedLetter ? (
                <div className="max-w-2xl mx-auto space-y-8 leading-[1.8] text-on-surface">
                  <div className="space-y-1">
                    <p className="font-bold">{data.personalInfo.fullName}</p>
                    <p className="text-sm text-on-surface-variant">{data.personalInfo.location}</p>
                    <p className="text-sm text-on-surface-variant">{new Date().toLocaleDateString()}</p>
                  </div>
                  
                  {isEditing ? (
                    <textarea
                      value={generatedLetter}
                      onChange={(e) => setGeneratedLetter(e.target.value)}
                      className="w-full min-h-[400px] p-0 border-none focus:ring-0 text-on-surface leading-[1.8] resize-none font-sans"
                      autoFocus
                    />
                  ) : (
                    <div className="pt-4 whitespace-pre-wrap">
                      {generatedLetter}
                    </div>
                  )}

                  <div className="pt-8">
                    <p className="font-bold font-headline text-xl italic">Sincerely,</p>
                    <p className="font-bold font-headline text-xl">{data.personalInfo.fullName}</p>
                    <div className="h-[2px] w-24 bg-primary mt-2" />
                  </div>
                </div>
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-on-surface-variant/40 space-y-4">
                  <Mail className="w-16 h-16 opacity-20" />
                  <p className="font-medium">Your generated cover letter will appear here.</p>
                </div>
              )}
              
              {/* Subtle watermark */}
              <div className="absolute bottom-8 right-8 opacity-20 select-none">
                <span className="text-[10px] font-bold tracking-widest uppercase text-primary">Executive Lens Draft</span>
              </div>
            </div>
          </div>
        </section>
      </div>
    </motion.div>
  );
}
