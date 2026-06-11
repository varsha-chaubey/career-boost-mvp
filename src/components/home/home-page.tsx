'use client';

import { useEffect, useState } from 'react';
import { useAuthStore } from '@/store/auth';
import { useProfileStore } from '@/store/profile';
import { LogOut, Menu, X, User, FileText, Lightbulb, Upload } from 'lucide-react';
import ResumePage from '@/components/resume/resume-page';
import ProfilePage from '@/components/profile/profile-page';
import RecommendationPage from '@/components/recommendations/recommendation-page';
import { Footer } from '@/components/footer/footer';

type Page = 'dashboard' | 'upload' | 'profile' | 'recommendations';

export default function HomePage() {
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  const currentProfile = useProfileStore((state) => state.currentProfile);
  const profiles = useProfileStore((state) => state.profiles);
  const userProfiles = profiles.filter((p) => p.userId === user?.id);
  const [currentPage, setCurrentPage] = useState<Page>(userProfiles.length === 0 ? 'upload' : 'dashboard');
  const [showMenu, setShowMenu] = useState(false);

  useEffect(() => {
    if (userProfiles.length > 0 && currentPage === 'upload') {
      setCurrentPage('dashboard');
    }
  }, [userProfiles.length, currentPage]);

  const handleLogout = () => {
    logout();
    setCurrentPage('dashboard');
  };

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: FileText },
    { id: 'upload', label: 'Upload Resume', icon: Upload },
    { id: 'profile', label: 'My Profiles', icon: User },
    { id:'recommendations', label: 'Recommendations', icon: Lightbulb, disabled: !currentProfile },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="bg-primary-600 rounded-lg p-2">
                <FileText className="w-5 h-5 text-white" />
              </div>
              <h1 className="text-2xl font-bold text-gray-900">Career Boost</h1>
            </div>

            {/* Desktop Navigation */}
            <nav className="hidden md:flex items-center gap-2">
              {navItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => setCurrentPage(item.id as Page)}
                  disabled={item.disabled}
                  className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                    currentPage === item.id
                      ? 'bg-primary-600 text-white'
                      : item.disabled
                      ? 'text-gray-400 cursor-not-allowed'
                      : 'text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  <item.icon className="w-4 h-4 inline mr-2" />
                  {item.label}
                </button>
              ))}
            </nav>

            {/* User Menu */}
            <div className="flex items-center gap-4">
              <div className="hidden sm:flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-primary-600 flex items-center justify-center text-white font-semibold">
                  {user?.name?.[0]?.toUpperCase() || 'U'}
                </div>
                <span className="text-sm text-gray-700">{user?.email}</span>
              </div>

              <button
                onClick={handleLogout}
                className="hidden sm:flex items-center gap-2 px-4 py-2 rounded-lg text-red-600 hover:bg-red-50 transition-colors"
              >
                <LogOut className="w-4 h-4" />
                Logout
              </button>

              {/* Mobile Menu Button */}
              <button
                onClick={() => setShowMenu(!showMenu)}
                className="md:hidden p-2 hover:bg-gray-100 rounded-lg"
              >
                {showMenu ? (
                  <X className="w-5 h-5" />
                ) : (
                  <Menu className="w-5 h-5" />
                )}
              </button>
            </div>
          </div>

          {/* Mobile Navigation */}
          {showMenu && (
            <nav className="md:hidden border-t border-gray-200 py-4 space-y-2">
              {navItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => {
                    setCurrentPage(item.id as Page);
                    setShowMenu(false);
                  }}
                  disabled={item.disabled}
                  className={`w-full text-left px-4 py-2 rounded-lg font-medium transition-colors ${
                    currentPage === item.id
                      ? 'bg-primary-600 text-white'
                      : item.disabled
                      ? 'text-gray-400 cursor-not-allowed'
                      : 'text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  <item.icon className="w-4 h-4 inline mr-2" />
                  {item.label}
                </button>
              ))}
              <button
                onClick={() => {
                  handleLogout();
                  setShowMenu(false);
                }}
                className="w-full text-left px-4 py-2 rounded-lg text-red-600 hover:bg-red-50 transition-colors font-medium"
              >
                <LogOut className="w-4 h-4 inline mr-2" />
                Logout
              </button>
            </nav>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {currentPage === 'dashboard' && <DashboardPage setCurrentPage={setCurrentPage} />}
        {currentPage === 'upload' && <ResumePage />}
        {currentPage === 'profile' && <ProfilePage />}
        {currentPage === 'recommendations' && <RecommendationPage />}
      </main>

      <Footer />
    </div>
  );
}

function DashboardPage({ setCurrentPage }: { setCurrentPage: (page: Page) => void }) {
  const user = useAuthStore((state) => state.user);
  const profiles = useProfileStore((state) => state.profiles);
  const userProfiles = profiles.filter((p) => p.userId === user?.id);

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-bold text-gray-900 mb-2">Welcome, {user?.name}!</h2>
        <p className="text-gray-600">
          Let's explore your next career opportunity.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <button
          onClick={() => setCurrentPage('profile')}
          className="card-hover text-left"
        >
          <div className="flex items-start gap-4">
            <div className="bg-blue-100 rounded-lg p-3">
              <FileText className="w-6 h-6 text-blue-600" />
            </div>
            <div className="flex-1">
              <h3 className="font-semibold text-gray-900 mb-1">Your Profiles</h3>
              <p className="text-2xl font-bold text-gray-900">{userProfiles.length}</p>
              <p className="text-sm text-gray-600">Resumes processed</p>
            </div>
          </div>
        </button>

        <button
          onClick={() => setCurrentPage('recommendations')}
          disabled={userProfiles.length === 0}
          className={`card-hover text-left ${userProfiles.length === 0 ? 'opacity-50 cursor-not-allowed' : ''}`}
        >
          <div className="flex items-start gap-4">
            <div className="bg-green-100 rounded-lg p-3">
              <Lightbulb className="w-6 h-6 text-green-600" />
            </div>
            <div className="flex-1">
              <h3 className="font-semibold text-gray-900 mb-1">Recommendations</h3>
              <p className="text-2xl font-bold text-gray-900">
                {userProfiles.length > 0 ? 'Ready' : '0'}
              </p>
              <p className="text-sm text-gray-600">Career paths suggested</p>
            </div>
          </div>
        </button>

        <button
          onClick={() => setCurrentPage('upload')}
          className="card-hover text-left"
        >
          <div className="flex items-start gap-4">
            <div className="bg-purple-100 rounded-lg p-3">
              <Upload className="w-6 h-6 text-purple-600" />
            </div>
            <div className="flex-1">
              <h3 className="font-semibold text-gray-900 mb-1">Quick Start</h3>
              <p className="text-sm text-gray-600 mt-2">
                {userProfiles.length === 0
                  ? 'Upload your resume to begin'
                  : 'Upload another resume'}
              </p>
            </div>
          </div>
        </button>
      </div>

      <div className="card">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">How it Works</h3>
        <ol className="space-y-3">
          <li className="flex gap-4">
            <span className="font-semibold text-primary-600 bg-primary-100 w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0">1</span>
            <span className="text-gray-700">Upload your resume (PDF)</span>
          </li>
          <li className="flex gap-4">
            <span className="font-semibold text-primary-600 bg-primary-100 w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0">2</span>
            <span className="text-gray-700">Answer career goal questions</span>
          </li>
          <li className="flex gap-4">
            <span className="font-semibold text-primary-600 bg-primary-100 w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0">3</span>
            <span className="text-gray-700">Get 3 personalized career paths</span>
          </li>
          <li className="flex gap-4">
            <span className="font-semibold text-primary-600 bg-primary-100 w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0">4</span>
            <span className="text-gray-700">Explore detailed recommendations</span>
          </li>
        </ol>
      </div>
    </div>
  );
}
