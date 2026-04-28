import React, { useState } from 'react';
import { Sparkles, RefreshCw, Edit, History, MoreVertical, CheckCircle2, BrainCircuit, Wand2, Target, BarChart3, Undo2, Redo2 } from 'lucide-react';
import { ResumeData } from '../types';
import { cn } from '../lib/utils';
import { motion } from 'motion/react';
import { optimizeResume, enhanceContent, suggestNewContent } from '../services/geminiService';

interface AIWriterProps {
  data: ResumeData;
  onChange: (data: ResumeData) => void;
}

export default function AIWriter({ data, onChange }: AIWriterProps) {
  const [isOptimizing, setIsOptimizing] = useState(false);
  const [isEnhancing, setIsEnhancing] = useState(false);
  const [isSuggesting, setIsSuggesting] = useState(false);
  const [isGeneralSuggestion, setIsGeneralSuggestion] = useState(false);
  const [progress, setProgress] = useState(70);
  const [selectedBlockId, setSelectedBlockId] = useState<string>('summary');
  const [enhancementResult, setEnhancementResult] = useState<string>('');
  
  // Undo/Redo History
  const [history, setHistory] = useState<ResumeData[]>([data]);
  const [historyIndex, setHistoryIndex] = useState(0);

  const saveChange = (newData: ResumeData) => {
    const newHistory = history.slice(0, historyIndex + 1);
    setHistory([...newHistory, newData]);
    setHistoryIndex(newHistory.length);
    onChange(newData);
  };

  const undo = () => {
    if (historyIndex > 0) {
      const prevIndex = historyIndex - 1;
      setHistoryIndex(prevIndex);
      onChange(history[prevIndex]);
    }
  };

  const redo = () => {
    if (historyIndex < history.length - 1) {
      const nextIndex = historyIndex + 1;
      setHistoryIndex(nextIndex);
      onChange(history[nextIndex]);
    }
  };

  const handleOptimize = async () => {
    setIsOptimizing(true);
    try {
      const optimized = await optimizeResume(data);
      saveChange({
        ...data,
        professionalSummary: optimized.professionalSummary,
        workExperience: optimized.workExperience,
        skills: optimized.skills,
      });
    } catch (error) {
      console.error('Optimization failed:', error);
    } finally {
      setIsOptimizing(false);
    }
  };

  const handleEnhance = async (type: 'rephrase' | 'optimize' | 'metrics') => {
    setIsEnhancing(true);
    setIsGeneralSuggestion(false);
    try {
      let content = '';
      if (selectedBlockId === 'summary') {
        content = data.professionalSummary;
      } else {
        const exp = data.workExperience.find(e => e.id === selectedBlockId);
        content = exp ? exp.accomplishments : '';
      }

      if (!content) return;

      const result = await enhanceContent(content, type);
      setEnhancementResult(result);
    } catch (error) {
      console.error('Enhancement failed:', error);
    } finally {
      setIsEnhancing(false);
    }
  };

  const handleSuggestContent = async () => {
    setIsSuggesting(true);
    setIsGeneralSuggestion(true);
    try {
      const result = await suggestNewContent(data);
      setEnhancementResult(result);
    } catch (error) {
      console.error('Content suggestion failed:', error);
    } finally {
      setIsSuggesting(false);
    }
  };

  const applyEnhancement = () => {
    if (!enhancementResult) return;

    let newData: ResumeData;
    if (selectedBlockId === 'summary') {
      newData = { ...data, professionalSummary: enhancementResult };
    } else {
      newData = {
        ...data,
        workExperience: data.workExperience.map(exp => 
          exp.id === selectedBlockId ? { ...exp, accomplishments: enhancementResult } : exp
        )
      };
    }
    saveChange(newData);
    setEnhancementResult('');
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-12"
    >
      {/* AI Intelligence Header */}
      <header className="mb-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <span className="text-tertiary bg-tertiary-fixed px-3 py-1 rounded-full text-xs font-bold tracking-widest uppercase mb-4 inline-block">
              Engine v4.2 Active
            </span>
            <h1 className="text-4xl md:text-5xl font-extrabold text-primary tracking-tight mb-4 leading-tight">
              Crafting Your <span className="text-transparent bg-clip-text editorial-gradient">Strategic Narrative</span>
            </h1>
            <p className="text-on-surface-variant text-lg leading-relaxed font-light">
              Our AI is synthesizing your career achievements into an authoritative editorial format. Reviewing 15 years of leadership and high-impact strategic transitions.
            </p>
          </div>
          
          <div className="flex items-center gap-6">
            {/* Undo/Redo Controls */}
            <div className="flex items-center gap-2 bg-surface-container-low p-2 rounded-lg border border-outline-variant/10 shadow-sm">
              <button 
                onClick={undo}
                disabled={historyIndex === 0}
                className="p-2 hover:bg-white rounded-md transition-all disabled:opacity-30 disabled:hover:bg-transparent text-primary"
                title="Undo AI Change"
              >
                <Undo2 className="w-5 h-5" />
              </button>
              <div className="w-[1px] h-6 bg-outline-variant/20" />
              <button 
                onClick={redo}
                disabled={historyIndex === history.length - 1}
                className="p-2 hover:bg-white rounded-md transition-all disabled:opacity-30 disabled:hover:bg-transparent text-primary"
                title="Redo AI Change"
              >
                <Redo2 className="w-5 h-5" />
              </button>
            </div>

            <div className="flex items-center gap-4 bg-surface-container-low p-4 rounded-xl shadow-sm">
            <div className="relative flex items-center justify-center w-14 h-14">
              <svg className="absolute w-full h-full transform -rotate-90">
                <circle className="text-outline-variant/20" cx="28" cy="28" fill="transparent" r="24" stroke="currentColor" strokeWidth="4" />
                <circle 
                  className="text-primary transition-all duration-1000" 
                  cx="28" cy="28" fill="transparent" r="24" stroke="currentColor" 
                  strokeDasharray="150" 
                  strokeDashoffset={150 - (150 * progress) / 100} 
                  strokeWidth="4" 
                />
              </svg>
              <span className="font-headline font-bold text-primary">{progress}%</span>
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-on-surface-variant/60">Current Status</p>
              <p className="text-sm font-semibold text-primary">Refining Professional Summary</p>
            </div>
          </div>
        </div>
      </div>
    </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Main Content: AI Suggestions */}
        <div className="lg:col-span-8 space-y-8">
          {/* Summary Section */}
          <section className="bg-surface-container-lowest rounded-xl p-8 shadow-[0_32px_48px_rgba(0,51,88,0.04)] relative group border-l-4 border-primary">
            <div className="flex justify-between items-start mb-6">
              <div className="flex items-center gap-3">
                <BrainCircuit className="text-primary w-6 h-6" />
                <h2 className="text-xl font-bold text-primary font-headline">Professional Summary</h2>
              </div>
              <button 
                onClick={handleOptimize}
                disabled={isOptimizing}
                className="flex items-center gap-1 px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-primary bg-secondary-container rounded-full hover:bg-primary-fixed transition-all disabled:opacity-50"
              >
                <RefreshCw className={cn("w-3 h-3", isOptimizing && "animate-spin")} />
                Regenerate
              </button>
            </div>
            <div className="bg-surface-container-low p-6 rounded-lg text-on-surface-variant leading-relaxed text-lg border border-primary/5 italic">
              "{data.professionalSummary}"
            </div>
            <div className="mt-4 flex gap-4">
              <button className="text-primary text-sm font-bold flex items-center gap-1 hover:underline">
                <Edit className="w-4 h-4" /> Edit Content
              </button>
              <button className="text-on-surface-variant/60 text-sm font-bold flex items-center gap-1 hover:text-primary transition-colors">
                <History className="w-4 h-4" /> View Variations
              </button>
            </div>
          </section>

          {/* Experience Item (Editorial Style) */}
          {data.workExperience.map((exp) => (
            <section key={exp.id} className="bg-surface-container-lowest rounded-xl p-8 shadow-sm border-l-4 border-primary">
              <div className="flex justify-between items-start mb-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="text-primary w-5 h-5" />
                    <h2 className="text-xl font-extrabold text-primary font-headline tracking-tight">{exp.jobTitle}</h2>
                  </div>
                  <div className="flex items-center gap-2 text-sm font-bold text-on-surface-variant">
                    <span>{exp.company}</span>
                    <span className="w-1 h-1 rounded-full bg-outline-variant" />
                    <span className="text-primary/60">{exp.startDate} — {exp.endDate}</span>
                  </div>
                </div>
                <button className="text-primary hover:bg-surface-container-low p-2 rounded-full transition-colors">
                  <MoreVertical className="w-5 h-5" />
                </button>
              </div>
              
              <div className="pl-7">
                <ul className="space-y-3">
                  {exp.accomplishments.split('. ').filter(Boolean).map((bullet, i) => (
                    <li key={i} className="text-on-surface-variant leading-relaxed text-sm flex gap-3">
                      <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-primary shrink-0" />
                      <span>{bullet.trim()}{bullet.endsWith('.') ? '' : '.'}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-8 flex justify-end gap-3 border-t border-outline-variant/10 pt-6">
                <button 
                  onClick={() => {
                    setSelectedBlockId(exp.id);
                    document.getElementById('enhancement-section')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="px-5 py-2 border border-outline-variant text-sm font-bold text-on-surface-variant rounded-md hover:bg-surface-container-low transition-colors"
                >
                  Improve Phrasing
                </button>
                <button className="px-5 py-2 editorial-gradient text-sm font-bold text-white rounded-md shadow-lg shadow-primary/20">
                  Finalize Section
                </button>
              </div>
            </section>
          ))}

          {/* Content Enhancement Section */}
          <section id="enhancement-section" className="bg-surface-container-lowest rounded-xl p-8 shadow-[0_32px_48px_rgba(0,51,88,0.04)] border-l-4 border-tertiary">
            <div className="flex items-center gap-3 mb-8">
              <Wand2 className="text-tertiary w-6 h-6" />
              <h2 className="text-xl font-bold text-tertiary font-headline">AI Content Enhancement</h2>
            </div>

            <div className="space-y-8">
              {/* Block Selection */}
              <div className="space-y-3">
                <label className="text-xs font-bold text-on-surface-variant/60 uppercase tracking-widest">Select Content Block</label>
                <select 
                  value={selectedBlockId}
                  onChange={(e) => setSelectedBlockId(e.target.value)}
                  className="w-full bg-surface-container-low border-none rounded-lg focus:ring-2 focus:ring-tertiary/20 focus:bg-surface-container-lowest transition-all px-4 py-3 text-sm"
                >
                  <option value="summary">Professional Summary</option>
                  {data.workExperience.map(exp => (
                    <option key={exp.id} value={exp.id}>Experience: {exp.jobTitle} at {exp.company}</option>
                  ))}
                </select>
              </div>

              {/* Enhancement Actions */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <button 
                  onClick={() => handleEnhance('rephrase')}
                  disabled={isEnhancing}
                  className="flex flex-col items-center justify-center p-6 bg-surface-container-low rounded-xl hover:bg-tertiary/5 transition-all group disabled:opacity-50"
                >
                  <RefreshCw className={cn("w-6 h-6 text-tertiary mb-3", isEnhancing && "animate-spin")} />
                  <span className="font-bold text-sm text-primary">Rephrase</span>
                  <span className="text-[10px] text-on-surface-variant mt-1 text-center">More authoritative tone</span>
                </button>

                <button 
                  onClick={() => handleEnhance('optimize')}
                  disabled={isEnhancing}
                  className="flex flex-col items-center justify-center p-6 bg-surface-container-low rounded-xl hover:bg-tertiary/5 transition-all group disabled:opacity-50"
                >
                  <Target className="w-6 h-6 text-tertiary mb-3" />
                  <span className="font-bold text-sm text-primary">Optimize</span>
                  <span className="text-[10px] text-on-surface-variant mt-1 text-center">Keyword alignment</span>
                </button>

                <button 
                  onClick={() => handleEnhance('metrics')}
                  disabled={isEnhancing}
                  className="flex flex-col items-center justify-center p-6 bg-surface-container-low rounded-xl hover:bg-tertiary/5 transition-all group disabled:opacity-50"
                >
                  <BarChart3 className="w-6 h-6 text-tertiary mb-3" />
                  <span className="font-bold text-sm text-primary">Suggest Metrics</span>
                  <span className="text-[10px] text-on-surface-variant mt-1 text-center">Quantifiable impact</span>
                </button>

                <button 
                  onClick={handleSuggestContent}
                  disabled={isSuggesting}
                  className="flex flex-col items-center justify-center p-6 bg-surface-container-low rounded-xl hover:bg-tertiary/5 transition-all group disabled:opacity-50"
                >
                  <Sparkles className={cn("w-6 h-6 text-tertiary mb-3", isSuggesting && "animate-pulse")} />
                  <span className="font-bold text-sm text-primary">Suggest Content</span>
                  <span className="text-[10px] text-on-surface-variant mt-1 text-center">New sections & bullets</span>
                </button>
              </div>

              {/* Result Display */}
              {enhancementResult && (
                <motion.div 
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  className="space-y-4"
                >
                  <div className="p-6 bg-tertiary/5 border border-tertiary/10 rounded-xl relative">
                    <p className="text-on-surface-variant leading-relaxed italic whitespace-pre-wrap">
                      {enhancementResult}
                    </p>
                  </div>
                  <div className="flex justify-end gap-3">
                    <button 
                      onClick={() => setEnhancementResult('')}
                      className="px-5 py-2 text-sm font-bold text-on-surface-variant hover:underline"
                    >
                      {isGeneralSuggestion ? 'Close' : 'Discard'}
                    </button>
                    {!isGeneralSuggestion && (
                      <button 
                        onClick={applyEnhancement}
                        className="px-6 py-2 bg-tertiary text-white font-bold text-sm rounded-md shadow-lg shadow-tertiary/20"
                      >
                        Apply Improvement
                      </button>
                    )}
                  </div>
                </motion.div>
              )}
            </div>
          </section>
        </div>

        {/* Sidebar: Analysis & Insights */}
        <div className="lg:col-span-4 space-y-8">
          {/* Career Path Visualizer */}
          <div className="bg-surface-container-high rounded-xl p-6 shadow-sm">
            <h3 className="font-bold text-lg text-primary mb-6 font-headline">Career Trajectory Analysis</h3>
            <div className="relative py-4 pl-8">
              <div className="absolute left-3 top-0 bottom-0 w-0.5 bg-outline-variant/30" />
              <div className="relative mb-10 pl-8">
                <div className="absolute -left-10 top-0 w-5 h-5 rounded-full border-4 border-surface-container-high bg-tertiary-fixed-dim" />
                <p className="text-xs font-bold uppercase tracking-widest text-on-surface-variant/60">2020 — Present</p>
                <p className="font-bold text-primary">Strategic Authority</p>
                <p className="text-sm text-on-surface-variant">Current Focus: AI Governance</p>
              </div>
              <div className="relative mb-10 pl-8">
                <div className="absolute -left-10 top-0 w-5 h-5 rounded-full border-4 border-surface-container-high bg-primary shadow-[0_0_12px_rgba(0,51,88,0.3)]" />
                <p className="text-xs font-bold uppercase tracking-widest text-on-surface-variant/60">2016 — 2020</p>
                <p className="font-bold text-primary">Operational Scaling</p>
                <p className="text-sm text-on-surface-variant">Major Milestone: Global Expansion</p>
              </div>
            </div>
          </div>

          {/* AI Tips Card */}
          <div className="editorial-gradient rounded-xl p-8 text-white relative overflow-hidden group">
            <div className="absolute -right-12 -top-12 opacity-10 group-hover:scale-110 transition-transform duration-700">
              <BrainCircuit className="w-40 h-40" />
            </div>
            <h3 className="text-xl font-bold mb-4 relative z-10 font-headline">Executive Tip</h3>
            <p className="text-primary-fixed-dim font-light leading-relaxed mb-6 relative z-10">
              "Your profile currently lacks specific quantitative metrics for the 2018 period. Adding data points like 'Managed $4M budget' will increase your authority score by 15%."
            </p>
            <button className="bg-white text-primary px-6 py-2.5 rounded-md font-bold text-sm tracking-wide relative z-10 hover:shadow-xl transition-all">
              Add Metrics Now
            </button>
          </div>

          {/* Strength Meter */}
          <div className="bg-surface-container-lowest rounded-xl p-6 shadow-sm border-t-4 border-tertiary-fixed-dim">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold text-primary">Resume Authority</h3>
              <span className="text-2xl font-extrabold text-primary">82</span>
            </div>
            <div className="w-full bg-surface-container-low h-3 rounded-full overflow-hidden">
              <div className="bg-primary h-full rounded-full" style={{ width: '82%' }} />
            </div>
            <div className="mt-6 space-y-4">
              <div className="flex items-center justify-between text-sm">
                <span className="text-on-surface-variant">Readability Index</span>
                <span className="font-bold text-tertiary">Excellent</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-on-surface-variant">Action Verb Density</span>
                <span className="font-bold text-tertiary">High</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
