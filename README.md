# 🚀 Career Boost MVP

A complete, production-ready MVP built with Next.js and TypeScript. Get personalized career recommendations by uploading your resume.

## ✨ Features

### ✅ What's Included (MVP)

- **Authentication System**
  - Email-based login with OTP verification
  - Local storage (no server required)
  - User profiles with multiple careers tracking

- **Resume Processing**
  - PDF upload and parsing
  - AI-powered profile extraction from resume
  - Extracts: name, role, experience, skills, education, achievements

- **Profile Management**
  - Create multiple profiles from different resumes
  - Edit profile information
  - Switch between profiles
  - Delete profiles with confirmation

- **Personalized Recommendations**
  - Career goals questionnaire
  - Constraints/preferences collection
  - AI generates 3 tailored career paths
  - Each path includes:
    - Job title & description
    - Match score (1-100%)
    - Why it fits their profile
    - Timeline to transition
    - Expected salary range
    - Growth potential
    - Skills to develop
    - Next steps

- **User Experience**
  - Beautiful, responsive UI with Tailwind CSS
  - Mobile-friendly design
  - Loading states and error handling
  - Data persistence in browser storage
  - Professional dashboard

## 🛠️ Tech Stack

- **Frontend Framework**: Next.js 15+ (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS v4
- **State Management**: Zustand with persistence
- **PDF Processing**: pdfjs-dist
- **AI/ML**: Google Generative AI (Gemini)
- **Icons**: Lucide React
- **Storage**: localStorage (no backend needed)

## 📋 Project Structure

```
career-bot-mvp/
├── src/
│   ├── app/
│   │   ├── layout.tsx           # Root layout
│   │   ├── page.tsx             # Main page (auth/home router)
│   │   └── globals.css          # Global styles
│   ├── components/
│   │   ├── auth/
│   │   │   └── auth-page.tsx    # Login & OTP verification
│   │   ├── home/
│   │   │   └── home-page.tsx    # Dashboard & navigation
│   │   ├── resume/
│   │   │   └── resume-page.tsx  # Upload & processing
│   │   ├── profile/
│   │   │   └── profile-page.tsx # Profile management
│   │   └── recommendations/
│   │       └── recommendation-page.tsx  # Career paths
│   ├── lib/
│   │   ├── pdf-parser.ts        # PDF extraction
│   │   └── gemini.ts            # AI integration
│   ├── store/
│   │   ├── auth.ts              # Auth state
│   │   ├── profile.ts           # Profile data
│   │   └── recommendations.ts   # Recommendations cache
│   └── types/
│       └── index.ts             # TypeScript types
├── public/                      # Static assets
├── package.json
├── tsconfig.json
├── tailwind.config.ts
├── next.config.ts
└── .env.local.example
```


**Built with ❤️ for Career Advancement**

Start exploring career opportunities today! 🚀
