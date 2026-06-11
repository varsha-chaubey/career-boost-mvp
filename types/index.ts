export interface User {
  id: string;
  email: string;
  name?: string;
  createdAt: Date;
}

export interface Profile {
  id: string;
  userId: string;
  name: string;
  email: string;
  currentRole: string;
  experience: number;
  skills: string[];
  education: string;
  achievements: string[];
  resumeText: string;
  careerGoals: string;
  preferredIndustries: string[];
  constraints: string[];
  createdAt: Date;
  updatedAt: Date;
}

export interface CareerPath {
  id: string;
  title: string;
  description: string;
  rationale: string;
  nextSteps: string[];
  skills_to_develop: string[];
  timeline: string;
  salary_range: string;
  growth_potential: string;
  matching_score: number;
}

export interface Recommendation {
  id: string;
  profileId: string;
  paths: CareerPath[];
  generatedAt: Date;
}

export interface AuthState {
  user: User | null;
  isLoading: boolean;
  error: string | null;
}

export interface ExtractedProfile {
  name: string;
  email?: string;
  currentRole: string;
  experience: number;
  skills: string[];
  education: string;
  achievements: string[];
}
