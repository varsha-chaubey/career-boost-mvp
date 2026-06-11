import { create } from 'zustand';
import { persist } from 'zustand/middleware';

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
  careerGoals?: string;
  preferredIndustries?: string[];
  constraints?: string[];
  createdAt: string;
  updatedAt: string;
}

interface ProfileStore {
  profiles: Profile[];
  currentProfile: Profile | null;
  addProfile: (profile: Profile) => void;
  updateProfile: (id: string, profile: Partial<Profile>) => void;
  deleteProfile: (id: string) => void;
  setCurrentProfile: (profile: Profile | null) => void;
  getProfilesByUserId: (userId: string) => Profile[];
}

export const useProfileStore = create<ProfileStore>()(
  persist(
    (set, get) => ({
      profiles: [],
      currentProfile: null,
      addProfile: (profile) =>
        set((state) => ({
          profiles: [...state.profiles, profile],
          currentProfile: profile,
        })),
      updateProfile: (id, updatedData) =>
        set((state) => ({
          profiles: state.profiles.map((p) =>
            p.id === id ? { ...p, ...updatedData, updatedAt: new Date().toISOString() } : p
          ),
          currentProfile: state.currentProfile?.id === id
            ? { ...state.currentProfile, ...updatedData, updatedAt: new Date().toISOString() }
            : state.currentProfile,
        })),
      deleteProfile: (id) =>
        set((state) => ({
          profiles: state.profiles.filter((p) => p.id !== id),
          currentProfile: state.currentProfile?.id === id ? null : state.currentProfile,
        })),
      setCurrentProfile: (profile) => set({ currentProfile: profile }),
      getProfilesByUserId: (userId) => get().profiles.filter((p) => p.userId === userId),
    }),
    {
      name: 'profile-storage',
    }
  )
);
