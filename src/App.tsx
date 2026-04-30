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
    fullName: '',
    email: '',
    phone: '',
    location: '',
    portfolioUrl: '',
  },
  workExperience: [],
  education: [],
  skills: [],
  professionalSummary: '',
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
