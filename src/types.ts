export interface PersonalInfo {
  fullName: string;
  email: string;
  phone: string;
  location: string;
  portfolioUrl?: string;
}

export interface WorkExperience {
  id: string;
  jobTitle: string;
  company: string;
  startDate: string;
  endDate: string;
  accomplishments: string;
  isDraft?: boolean;
}

export interface Education {
  id: string;
  degree: string;
  institution: string;
}

export interface Skill {
  id: string;
  name: string;
  level: number; // 0-100
}

export interface ResumeData {
  personalInfo: PersonalInfo;
  workExperience: WorkExperience[];
  education: Education[];
  skills: Skill[];
  professionalSummary: string;
}

export type AppScreen = 'details' | 'ai-writer' | 'preview' | 'cover-letter';
