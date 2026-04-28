import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import DetailsForm from './components/DetailsForm';
import AIWriter from './components/AIWriter';
import PreviewExport from './components/PreviewExport';
import CoverLetterGenerator from './components/CoverLetterGenerator';
import ResumesPage from './components/ResumesPage';
import AIHistoryPage from './components/AIHistoryPage';
import SettingsPage from './components/SettingsPage';
import { ResumeData } from './types';
import { AuthProvider, useAuth } from './lib/AuthContext';

const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { user, loading } = useAuth();
  if (loading) return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  if (!user) return <Navigate to="/" />;
  return <>{children}</>;
};

const initialData: ResumeData = {
  personalInfo: {
    fullName: 'Chidi Okoro',
    email: 'c.okoro@executive.ng',
    phone: '+234 803 000 0000',
    location: 'Lagos, Nigeria',
    portfolioUrl: 'https://chidiokoro.me',
  },
  workExperience: [
    {
      id: '1',
      jobTitle: 'Chief Operating Officer',
      company: 'Sterling Fintech Solutions',
      startDate: '2019-05',
      endDate: 'Present',
      accomplishments: 'Spearheaded the digital transformation of core banking operations, resulting in a 45% increase in transaction volume. Led a cross-functional team of 150+ to deploy AI-driven fraud detection systems, saving $12M annually. Orchestrated market expansion into 4 West African countries, securing $25M in Series B funding.',
    },
  ],
  education: [
    {
      id: '1',
      degree: 'MBA, Strategic Management',
      institution: 'Lagos Business School',
    },
  ],
  skills: [
    { id: '1', name: 'Strategic Leadership', level: 98 },
    { id: '2', name: 'Operational Excellence', level: 95 },
    { id: '3', name: 'Digital Transformation', level: 92 },
  ],
  professionalSummary: 'Visionary Executive Leader with 15+ years of experience driving large-scale digital innovation and strategic transformation within the African fintech landscape. Expert in orchestrating high-stakes operational overhauls, scaling pan-African businesses, and delivering quantifiable ROI through disruptive technology integration and agile leadership.',
};

export default function App() {
  const [resumeData, setResumeData] = useState<ResumeData>(initialData);

  return (
    <AuthProvider>
      <Router>
        <Layout>
          <Routes>
            <Route path="/" element={<DetailsForm data={resumeData} onChange={setResumeData} />} />
            <Route path="/ai-writer" element={
              <ProtectedRoute>
                <AIWriter data={resumeData} onChange={setResumeData} />
              </ProtectedRoute>
            } />
            <Route path="/preview" element={
              <ProtectedRoute>
                <PreviewExport data={resumeData} />
              </ProtectedRoute>
            } />
            <Route path="/cover-letter" element={
              <ProtectedRoute>
                <CoverLetterGenerator data={resumeData} />
              </ProtectedRoute>
            } />
            <Route path="/resumes" element={
              <ProtectedRoute>
                <ResumesPage />
              </ProtectedRoute>
            } />
            <Route path="/ai-history" element={
              <ProtectedRoute>
                <AIHistoryPage />
              </ProtectedRoute>
            } />
            <Route path="/settings" element={
              <ProtectedRoute>
                <SettingsPage />
              </ProtectedRoute>
            } />
          </Routes>
        </Layout>
      </Router>
    </AuthProvider>
  );
}
