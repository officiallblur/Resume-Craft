import React, { useState } from 'react';
import { User, Briefcase, School, TrendingUp, Plus, BrainCircuit, RefreshCw } from 'lucide-react';
import { ResumeData, PersonalInfo, WorkExperience, Education, Skill } from '../types';
import { cn } from '../lib/utils';
import { motion } from 'motion/react';
import { optimizeResume } from '../services/geminiService';

interface DetailsFormProps {
  data: ResumeData;
  onChange: (data: ResumeData) => void;
}

export default function DetailsForm({ data, onChange }: DetailsFormProps) {
  const [isOptimizing, setIsOptimizing] = useState(false);

  const updatePersonalInfo = (field: keyof PersonalInfo, value: string) => {
    onChange({
      ...data,
      personalInfo: { ...data.personalInfo, [field]: value },
    });
  };

  const addExperience = () => {
    const newExp: WorkExperience = {
      id: Math.random().toString(36).substr(2, 9),
      jobTitle: '',
      company: '',
      startDate: '',
      endDate: '',
      accomplishments: '',
    };
    onChange({ ...data, workExperience: [...data.workExperience, newExp] });
  };

  const updateExperience = (id: string, field: keyof WorkExperience, value: string) => {
    onChange({
      ...data,
      workExperience: data.workExperience.map((exp) =>
        exp.id === id ? { ...exp, [field]: value } : exp
      ),
    });
  };

  const addEducation = () => {
    const newEdu: Education = {
      id: Math.random().toString(36).substr(2, 9),
      degree: '',
      institution: '',
    };
    onChange({ ...data, education: [...data.education, newEdu] });
  };

  const updateEducation = (id: string, field: keyof Education, value: string) => {
    onChange({
      ...data,
      education: data.education.map((edu) =>
        edu.id === id ? { ...edu, [field]: value } : edu
      ),
    });
  };

  const addSkill = () => {
    const newSkill: Skill = {
      id: Math.random().toString(36).substr(2, 9),
      name: '',
      level: 50,
    };
    onChange({ ...data, skills: [...data.skills, newSkill] });
  };

  const updateSkill = (id: string, field: keyof Skill, value: string | number) => {
    onChange({
      ...data,
      skills: data.skills.map((skill) =>
        skill.id === id ? { ...skill, [field]: value } : skill
      ),
    });
  };

  const handleOptimize = async () => {
    setIsOptimizing(true);
    try {
      const optimized = await optimizeResume(data);
      onChange({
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

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-12"
    >
      {/* Hero Title */}
      <div className="mb-12">
        <h1 className="text-4xl md:text-5xl font-extrabold text-primary tracking-tight mb-4">
          Craft Your Executive Identity
        </h1>
        <p className="text-on-surface-variant max-w-2xl text-lg leading-relaxed">
          Fill in the pillars of your professional story. Our AI will transform these data points into an editorial-grade resume that captures your unique impact.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        {/* Personal Pillars */}
        <div className="md:col-span-12 lg:col-span-4 bg-surface-container-lowest rounded-xl p-8 shadow-[0_8px_24px_rgba(0,51,88,0.04)] h-full">
          <div className="flex items-center gap-3 mb-6">
            <User className="text-primary w-6 h-6" />
            <h2 className="text-xl font-bold font-headline">Personal Pillars</h2>
          </div>
          <div className="space-y-5">
            {[
              { label: 'Full Name', field: 'fullName', type: 'text', placeholder: 'Adaeze Okafor' },
              { label: 'Email Address', field: 'email', type: 'email', placeholder: 'adaeze.okafor@executive.ng' },
              { label: 'Phone Number', field: 'phone', type: 'tel', placeholder: '+234 803 456 7890' },
              { label: 'Location', field: 'location', type: 'text', placeholder: 'Lagos, Nigeria' },
              { label: 'Portfolio URL', field: 'portfolioUrl', type: 'url', placeholder: 'https://adaezeokafor.ng' },
            ].map((item) => (
              <div key={item.field} className="space-y-1.5">
                <label className="text-xs font-bold text-on-surface-variant/60 uppercase tracking-widest">
                  {item.label}
                </label>
                <input
                  type={item.type}
                  value={data.personalInfo[item.field as keyof PersonalInfo]}
                  onChange={(e) => updatePersonalInfo(item.field as keyof PersonalInfo, e.target.value)}
                  className="w-full bg-surface-container-low border-none rounded-lg focus:ring-2 focus:ring-primary/20 focus:bg-surface-container-lowest transition-all px-4 py-3 text-sm"
                  placeholder={item.placeholder}
                />
              </div>
            ))}
          </div>
        </div>

        {/* Strategic Impact (Work Experience) */}
        <div className="md:col-span-12 lg:col-span-8 bg-surface-container-lowest rounded-xl p-8 shadow-[0_8px_24px_rgba(0,51,88,0.04)]">
          <div className="flex justify-between items-center mb-6">
            <div className="flex items-center gap-3">
              <Briefcase className="text-primary w-6 h-6" />
              <h2 className="text-xl font-bold font-headline">Strategic Impact</h2>
            </div>
            <button 
              onClick={addExperience}
              className="flex items-center gap-2 text-primary text-sm font-bold hover:bg-primary/5 px-4 py-2 rounded-lg transition-colors"
            >
              <Plus className="w-4 h-4" /> Add Position
            </button>
          </div>
          
          <div className="space-y-10">
            {data.workExperience.map((exp, index) => (
              <div key={exp.id} className="relative pl-8 before:content-[''] before:absolute before:left-0 before:top-0 before:bottom-0 before:w-px before:bg-outline-variant/30">
                <div className="absolute left-[-4px] top-0 w-2 h-2 rounded-full bg-primary shadow-[0_0_0_4px_white]" />
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-on-surface-variant/60 uppercase tracking-widest">Job Title</label>
                    <input
                      type="text"
                      value={exp.jobTitle}
                      onChange={(e) => updateExperience(exp.id, 'jobTitle', e.target.value)}
                      className="w-full bg-surface-container-low border-none rounded-lg focus:ring-2 focus:ring-primary/20 focus:bg-surface-container-lowest transition-all px-4 py-3 text-sm"
                      placeholder="Chief Strategy Officer"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-on-surface-variant/60 uppercase tracking-widest">Company</label>
                    <input
                      type="text"
                      value={exp.company}
                      onChange={(e) => updateExperience(exp.id, 'company', e.target.value)}
                      className="w-full bg-surface-container-low border-none rounded-lg focus:ring-2 focus:ring-primary/20 focus:bg-surface-container-lowest transition-all px-4 py-3 text-sm"
                      placeholder="Interswitch Group"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-on-surface-variant/60 uppercase tracking-widest">Start Date</label>
                    <input
                      type="month"
                      value={exp.startDate}
                      onChange={(e) => updateExperience(exp.id, 'startDate', e.target.value)}
                      className="w-full bg-surface-container-low border-none rounded-lg focus:ring-2 focus:ring-primary/20 focus:bg-surface-container-lowest transition-all px-4 py-3 text-sm"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-on-surface-variant/60 uppercase tracking-widest">End Date</label>
                    <input
                      type="text"
                      value={exp.endDate}
                      onChange={(e) => updateExperience(exp.id, 'endDate', e.target.value)}
                      className="w-full bg-surface-container-low border-none rounded-lg focus:ring-2 focus:ring-primary/20 focus:bg-surface-container-lowest transition-all px-4 py-3 text-sm"
                      placeholder="Present"
                    />
                  </div>
                  <div className="md:col-span-2 space-y-1.5">
                    <label className="text-xs font-bold text-on-surface-variant/60 uppercase tracking-widest">Key Accomplishments</label>
                    <textarea
                      value={exp.accomplishments}
                      onChange={(e) => updateExperience(exp.id, 'accomplishments', e.target.value)}
                      className="w-full bg-surface-container-low border-none rounded-lg focus:ring-2 focus:ring-primary/20 focus:bg-surface-container-lowest transition-all px-4 py-3 text-sm resize-none"
                      placeholder="Describe how you led expansion, improved operations, or delivered measurable impact across Nigeria or West Africa..."
                      rows={3}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Skill Assessment */}
        <div className="md:col-span-12 lg:col-span-8 bg-surface-container-lowest rounded-xl p-8 shadow-[0_8px_24px_rgba(0,51,88,0.04)]">
          <div className="flex justify-between items-center mb-6">
            <div className="flex items-center gap-3">
              <TrendingUp className="text-primary w-6 h-6" />
              <h2 className="text-xl font-bold font-headline">Skill Assessment</h2>
            </div>
            <button 
              onClick={addSkill}
              className="flex items-center gap-2 text-primary text-sm font-bold hover:bg-primary/5 px-4 py-2 rounded-lg transition-colors"
            >
              <Plus className="w-4 h-4" /> Add Skill
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {data.skills.map((skill) => (
              <div key={skill.id} className="space-y-3 p-4 bg-surface-container-low rounded-lg">
                <div className="flex justify-between items-center">
                  <input
                    type="text"
                    value={skill.name}
                    onChange={(e) => updateSkill(skill.id, 'name', e.target.value)}
                    className="bg-transparent border-none text-xs font-bold text-on-surface uppercase tracking-wider focus:ring-0 p-0 w-full"
                    placeholder="Skill Name"
                  />
                  <span className="text-xs font-bold text-primary">{skill.level}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={skill.level}
                  onChange={(e) => updateSkill(skill.id, 'level', parseInt(e.target.value))}
                  className="w-full h-2 bg-outline-variant/30 rounded-full appearance-none cursor-pointer accent-primary"
                />
              </div>
            ))}
          </div>
        </div>

        {/* Academic Foundations */}
        <div className="md:col-span-12 lg:col-span-8 bg-surface-container-lowest rounded-xl p-8 shadow-[0_8px_24px_rgba(0,51,88,0.04)]">
          <div className="flex justify-between items-center mb-6">
            <div className="flex items-center gap-3">
              <School className="text-primary w-6 h-6" />
              <h2 className="text-xl font-bold font-headline">Academic Foundations</h2>
            </div>
            <button 
              onClick={addEducation}
              className="flex items-center gap-2 text-primary text-sm font-bold hover:bg-primary/5 px-4 py-2 rounded-lg transition-colors"
            >
              <Plus className="w-4 h-4" /> Add Degree
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {data.education.map((edu) => (
              <React.Fragment key={edu.id}>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-on-surface-variant/60 uppercase tracking-widest">Degree & Major</label>
                  <input
                    type="text"
                    value={edu.degree}
                    onChange={(e) => updateEducation(edu.id, 'degree', e.target.value)}
                    className="w-full bg-surface-container-low border-none rounded-lg focus:ring-2 focus:ring-primary/20 focus:bg-surface-container-lowest transition-all px-4 py-3 text-sm"
                    placeholder="MBA, Strategic Management"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-on-surface-variant/60 uppercase tracking-widest">Institution</label>
                  <input
                    type="text"
                    value={edu.institution}
                    onChange={(e) => updateEducation(edu.id, 'institution', e.target.value)}
                    className="w-full bg-surface-container-low border-none rounded-lg focus:ring-2 focus:ring-primary/20 focus:bg-surface-container-lowest transition-all px-4 py-3 text-sm"
                    placeholder="Lagos Business School"
                  />
                </div>
              </React.Fragment>
            ))}
          </div>
        </div>

        {/* AI Enhancement Card */}
        <div className="md:col-span-12 lg:col-span-4 editorial-gradient text-on-primary rounded-xl p-8 shadow-xl flex flex-col justify-between relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2 group-hover:scale-110 transition-transform duration-500" />
          <div className="relative z-10">
            <BrainCircuit className="w-12 h-12 mb-6" />
            <h3 className="text-2xl font-bold mb-4 font-headline">The AI Advantage</h3>
            <p className="text-primary-fixed-dim text-sm leading-relaxed mb-8">
              Your data is the raw material. Our proprietary Executive AI will refine the tone, highlight key metrics, and ensure your resume bypasses ATS filters while impressing human reviewers.
            </p>
          </div>
          <button 
            onClick={handleOptimize}
            disabled={isOptimizing}
            className="relative z-10 w-full bg-white text-primary font-bold py-4 rounded-lg hover:bg-surface transition-colors shadow-lg shadow-black/10 flex items-center justify-center gap-2 disabled:opacity-70"
          >
            {isOptimizing ? (
              <>
                <RefreshCw className="w-5 h-5 animate-spin" />
                Optimizing...
              </>
            ) : (
              'Run Optimization'
            )}
          </button>
        </div>
      </div>
    </motion.div>
  );
}
