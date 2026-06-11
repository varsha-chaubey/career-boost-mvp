import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface CareerPath {
  id: string;
  title: string;
  description: string;
  rationale: string;
  nextSteps: string[];
  skillsToDevelop: string[];
  timeline: string;
  salaryRange: string;
  growthPotential: string;
  matchScore: number;
}

interface RecommendationStore {
  recommendations: Record<string, CareerPath[]>;
  setRecommendations: (profileId: string, paths: CareerPath[]) => void;
  getRecommendations: (profileId: string) => CareerPath[];
}

export const useRecommendationStore = create<RecommendationStore>()(
  persist(
    (set, get) => ({
      recommendations: {},
      setRecommendations: (profileId, paths) =>
        set((state) => ({
          recommendations: {
            ...state.recommendations,
            [profileId]: paths,
          },
        })),
      getRecommendations: (profileId) => get().recommendations[profileId] || [],
    }),
    {
      name: 'recommendations-storage',
    }
  )
);
