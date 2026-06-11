'use client';

import { useState } from 'react';
import { useProfileStore } from '@/store/profile';
import { useRecommendationStore, type CareerPath } from '@/store/recommendations';
import { generateCareerRecommendations } from '@/lib/api-client';
import { Lightbulb, RefreshCw, TrendingUp, Clock, DollarSign, Target, AlertCircle } from 'lucide-react';

const CAREER_GOALS_OPTIONS = [
  'Career Advancement',
  'Increase Salary',
  'Lead a Team',
  'Switch Industries',
  'Start a Business',
  'Work-Life Balance',
  'Learn New Skills',
  'Specialization',
  'Geographic Relocation',
  'Remote Work',
];

const CONSTRAINTS_OPTIONS = [
  'Remote Work Only',
  'Relocation Willing',
  'No Relocation',
  'High Salary Required',
  'Flexible Hours',
  'Leadership Role',
  'Technical Role',
  'Contract/Freelance',
  'Full-Time Only',
  'Part-Time Option',
];

export default function RecommendationPage() {
  const currentProfile = useProfileStore((state) => state.currentProfile);
  const recommendations = useRecommendationStore((state) => state.recommendations);
  const setRecommendations = useRecommendationStore((state) => state.setRecommendations);

  const [selectedGoals, setSelectedGoals] = useState<string[]>([]);
  const [selectedConstraints, setSelectedConstraints] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [showQuestions, setShowQuestions] = useState(!currentProfile?.careerGoals);
  const [step, setStep] = useState<'questions' | 'generating' | 'results'>('questions');

  const currentRecommendations = currentProfile ? recommendations[currentProfile.id] || [] : [];

  if (!currentProfile) {
    return (
      <div className="card text-center py-12 bg-blue-50 border-blue-200">
        <AlertCircle className="w-12 h-12 text-blue-600 mx-auto mb-4" />
        <p className="text-gray-900 font-semibold mb-2">No Profile Selected</p>
        <p className="text-gray-600">Please select or create a profile first to get recommendations</p>
      </div>
    );
  }

  const handleGenerateRecommendations = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    setStep('generating');

    try {
      const goalsText = selectedGoals.length > 0 ? selectedGoals.join(', ') : 'Career advancement and growth';

      const paths = await generateCareerRecommendations(
        {
          currentRole: currentProfile.currentRole,
          experience: currentProfile.experience,
          skills: currentProfile.skills,
          education: currentProfile.education,
        },
        goalsText,
        selectedConstraints
      );

      setRecommendations(currentProfile.id, paths);
      setStep('results');
      setShowQuestions(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate recommendations');
      setStep('questions');
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegenerateRecommendations = async () => {
    setShowQuestions(true);
    setStep('questions');
  };

  const toggleGoal = (goal: string) => {
    setSelectedGoals((prev) =>
      prev.includes(goal) ? prev.filter((g) => g !== goal) : [...prev, goal]
    );
  };

  const toggleConstraint = (constraint: string) => {
    setSelectedConstraints((prev) =>
      prev.includes(constraint) ? prev.filter((c) => c !== constraint) : [...prev, constraint]
    );
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-bold text-gray-900 mb-2">Career Recommendations</h2>
        <p className="text-gray-600">
          Personalized career paths based on {currentProfile.name}'s profile
        </p>
      </div>

      {/* Questions Form */}
      {showQuestions && step !== 'results' && (
        <div className="card max-w-4xl">
          <h3 className="text-xl font-semibold text-gray-900 mb-6">
            {currentRecommendations.length > 0 ? 'Refine Your Recommendations' : 'Let\'s Get Started!'}
          </h3>

          <form onSubmit={handleGenerateRecommendations} className="space-y-6">
            {/* Career Goals Checkboxes */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">
                What are your career goals? 🎯
              </label>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {CAREER_GOALS_OPTIONS.map((goal) => (
                  <label
                    key={goal}
                    className="flex items-center gap-2 p-3 border border-gray-300 rounded-lg hover:bg-blue-50 cursor-pointer transition-colors"
                  >
                    <input
                      type="checkbox"
                      checked={selectedGoals.includes(goal)}
                      onChange={() => toggleGoal(goal)}
                      disabled={isLoading}
                      className="w-4 h-4 text-primary-600 rounded cursor-pointer"
                    />
                    <span className="text-sm text-gray-700">{goal}</span>
                  </label>
                ))}
              </div>
              <p className="text-xs text-gray-500 mt-2">Select all that apply</p>
            </div>

            {/* Constraints Checkboxes */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">
                Any constraints or preferences? 🛑
              </label>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {CONSTRAINTS_OPTIONS.map((constraint) => (
                  <label
                    key={constraint}
                    className="flex items-center gap-2 p-3 border border-gray-300 rounded-lg hover:bg-red-50 cursor-pointer transition-colors"
                  >
                    <input
                      type="checkbox"
                      checked={selectedConstraints.includes(constraint)}
                      onChange={() => toggleConstraint(constraint)}
                      disabled={isLoading}
                      className="w-4 h-4 text-primary-600 rounded cursor-pointer"
                    />
                    <span className="text-sm text-gray-700">{constraint}</span>
                  </label>
                ))}
              </div>
              <p className="text-xs text-gray-500 mt-2">Select constraints that matter to you</p>
            </div>

            {error && (
              <div className="p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading || selectedGoals.length === 0}
              className="btn btn-primary w-full"
            >
              {isLoading ? (
                <>
                  <span className="inline-block animate-spin mr-2">⚙️</span>
                  Generating Paths...
                </>
              ) : currentRecommendations.length > 0 ? (
                <>
                  <RefreshCw className="w-4 h-4 inline mr-2" />
                  Generate New Paths
                </>
              ) : (
                <>
                  <Lightbulb className="w-4 h-4 inline mr-2" />
                  Generate Recommendations
                </>
              )}
            </button>
          </form>
        </div>
      )}

      {/* Results */}
      {step === 'results' && currentRecommendations.length > 0 && (
        <>
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
            <p className="text-blue-900 font-medium">
              ✨ We found 3 career paths that match your profile and goals!
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {currentRecommendations.map((path) => (
              <RecommendationCard key={path.id} path={path} />
            ))}
          </div>

          <div className="flex flex-col sm:flex-row gap-4">
            <button
              onClick={handleRegenerateRecommendations}
              className="btn btn-primary flex-1"
            >
              <RefreshCw className="w-4 h-4 inline mr-2" />
              Generate Different Paths
            </button>
            <button
              onClick={() => setShowQuestions(true)}
              className="btn btn-outline flex-1"
            >
              Edit Goals & Constraints
            </button>
          </div>

          <div className="card bg-gradient-to-r from-purple-50 to-pink-50 border-purple-200">
            <h3 className="font-semibold text-gray-900 mb-3">💡 Next Steps</h3>
            <ol className="space-y-2 text-sm text-gray-700">
              <li className="flex gap-3">
                <span className="font-semibold text-purple-600 flex-shrink-0">1.</span>
                <span>Review each recommended path carefully</span>
              </li>
              <li className="flex gap-3">
                <span className="font-semibold text-purple-600 flex-shrink-0">2.</span>
                <span>Click on skills to learn what you need to develop</span>
              </li>
              <li className="flex gap-3">
                <span className="font-semibold text-purple-600 flex-shrink-0">3.</span>
                <span>Check out online courses or certifications for new skills</span>
              </li>
              <li className="flex gap-3">
                <span className="font-semibold text-purple-600 flex-shrink-0">4.</span>
                <span>Start building your network in the chosen field</span>
              </li>
            </ol>
          </div>
        </>
      )}

      {isLoading && step === 'generating' && (
        <div className="card text-center py-12">
          <div className="inline-block mb-4">
            <div className="animate-spin">
              <Lightbulb className="w-12 h-12 text-primary-600" />
            </div>
          </div>
          <p className="text-gray-900 font-semibold mb-2">Analyzing your profile...</p>
          <p className="text-gray-600 text-sm">This may take a moment as we find the best career paths for you</p>
        </div>
      )}
    </div>
  );
}

function RecommendationCard({ path }: { path: CareerPath }) {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <div
      className="card-hover relative overflow-hidden group"
      onClick={() => setIsExpanded(!isExpanded)}
    >
      {/* Match Score Badge */}
      <div className="absolute top-4 right-4 bg-gradient-to-br from-primary-600 to-primary-700 rounded-full w-12 h-12 flex items-center justify-center text-white font-bold text-sm shadow-lg">
        {path.matchScore}%
      </div>

      <div className="pr-16">
        <h3 className="text-xl font-bold text-gray-900 mb-2">{path.title}</h3>
        <p className="text-gray-600 mb-4 text-sm">{path.description}</p>

        {/* Key Info */}
        <div className="space-y-3 mb-4">
          <div className="flex items-start gap-3 text-sm">
            <Target className="w-4 h-4 text-primary-600 flex-shrink-0 mt-0.5" />
            <span className="text-gray-700">
              <span className="font-medium">Why it fits:</span> {path.rationale}
            </span>
          </div>

          <div className="flex items-start gap-3 text-sm">
            <Clock className="w-4 h-4 text-blue-600 flex-shrink-0 mt-0.5" />
            <span className="text-gray-700">
              <span className="font-medium">Timeline:</span> {path.timeline}
            </span>
          </div>

          <div className="flex items-start gap-3 text-sm">
            <DollarSign className="w-4 h-4 text-green-600 flex-shrink-0 mt-0.5" />
            <span className="text-gray-700">
              <span className="font-medium">Salary:</span> {path.salaryRange}
            </span>
          </div>

          <div className="flex items-start gap-3 text-sm">
            <TrendingUp className="w-4 h-4 text-purple-600 flex-shrink-0 mt-0.5" />
            <span className="text-gray-700">
              <span className="font-medium">Growth:</span> {path.growthPotential}
            </span>
          </div>
        </div>

        {/* Skills to Develop */}
        {isExpanded && (
          <div className="mt-4 pt-4 border-t border-gray-200 animate-slideIn">
            <h4 className="font-semibold text-gray-900 mb-3 text-sm">Skills to Develop:</h4>
            <div className="flex flex-wrap gap-2 mb-4">
              {path.skillsToDevelop.map((skill, idx) => (
                <span key={idx} className="badge badge-primary text-xs">
                  {skill}
                </span>
              ))}
            </div>

            <h4 className="font-semibold text-gray-900 mb-3 text-sm">Next Steps:</h4>
            <ol className="space-y-2 text-xs text-gray-700">
              {path.nextSteps.map((step, idx) => (
                <li key={idx} className="flex gap-2">
                  <span className="font-semibold text-primary-600 flex-shrink-0">{idx + 1}.</span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </div>
        )}

        <button
          onClick={(e) => {
            e.stopPropagation();
            setIsExpanded(!isExpanded);
          }}
          className="mt-4 text-primary-600 font-medium text-sm hover:text-primary-700"
        >
          {isExpanded ? '← Collapse' : 'Expand →'}
        </button>
      </div>
    </div>
  );
}
