'use client';

import { useState } from 'react';
import { useAuthStore } from '@/store/auth';
import { useProfileStore } from '@/store/profile';
import { Upload, CheckCircle, AlertCircle } from 'lucide-react';
import { extractTextFromPDF, validatePDFFile } from '@/lib/pdf-parser';
import { extractProfileFromResume } from '@/lib/api-client';

export default function ResumePage() {
  const [file, setFile] = useState<File | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [extractedData, setExtractedData] = useState<any>(null);

  const user = useAuthStore((state) => state.user);
  const addProfile = useProfileStore((state) => state.addProfile);
  const setCurrentProfile = useProfileStore((state) => state.setCurrentProfile);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    setError('');
    setSuccess('');
    setExtractedData(null);

    if (selectedFile) {
      if (selectedFile.type !== 'application/pdf') {
        setError('Please upload a PDF file');
        return;
      }
      if (selectedFile.size > 5 * 1024 * 1024) {
        setError('File size must be less than 5MB');
        return;
      }
      setFile(selectedFile);
    }
  };

  const handleProcessResume = async () => {
    if (!file || !user) {
      setError('Please select a file');
      return;
    }

    setIsProcessing(true);
    setError('');
    setSuccess('');

    try {
      // Extract text from PDF
      const resumeText = await extractTextFromPDF(file);
      if (!resumeText.trim()) {
        throw new Error('Could not extract text from PDF. Please try a different file.');
      }

      // Extract profile data from resume via the API
      const profileData = await extractProfileFromResume(resumeText);
      setExtractedData(profileData);

      // Sanitize and parse skills
      const skills = Array.isArray(profileData.skills)
        ? profileData.skills.filter((s: string) => typeof s === 'string' && s.length > 0 && s.length < 50)
        : typeof profileData.skills === 'string'
        ? profileData.skills
            .split(/[\n,|]+/)
            .map((skill: string) => skill.trim())
            .filter((s: string) => s.length > 0 && s.length < 50)
        : [];

      // Sanitize name - extract first 3-4 words only
      let cleanName = profileData.name || 'Untitled Profile';
      if (cleanName.length > 100 || cleanName.includes('SUMMARY') || cleanName.includes('Email')) {
        cleanName = cleanName.split(/\s+/).slice(0, 3).join(' ') || 'Untitled Profile';
      }

      // Sanitize current role - extract just the job title
      let cleanRole = profileData.currentRole || 'Not specified';
      if (cleanRole.length > 150 || cleanRole.includes('PROFESSIONAL')) {
        cleanRole = cleanRole.split(/,|-|SUMMARY/)[0].trim() || 'Not specified';
      }

      // Sanitize education - should be single line
      let cleanEducation = profileData.education || 'Not specified';
      if (cleanEducation.length > 200 || cleanEducation.includes('PROFESSIONAL')) {
        cleanEducation = cleanEducation.split(/\n/)[0].trim() || 'Not specified';
      }

      // Parse achievements
      const achievements = Array.isArray(profileData.achievements)
        ? profileData.achievements.filter((a: string) => typeof a === 'string' && a.length > 0)
        : typeof profileData.achievements === 'string'
        ? profileData.achievements
            .split(/[\n•\-]+/)
            .map((item: string) => item.trim())
            .filter((item: string) => item.length > 0 && item.length < 300)
        : [];

      const newProfile = {
        id: Date.now().toString(),
        userId: user.id,
        name: cleanName,
        email: profileData.email || user.email,
        currentRole: cleanRole,
        experience: Number(profileData.experience) || 0,
        skills: skills.slice(0, 25),
        education: cleanEducation,
        achievements: achievements.slice(0, 10),
        resumeText,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      addProfile(newProfile);
      setCurrentProfile(newProfile);

      setSuccess(`✅ Profile created! "${newProfile.name}" is ready to explore.`);
      setFile(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to process resume');
      console.error('Error processing resume:', err);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-bold text-gray-900 mb-2">Upload Your Resume</h2>
        <p className="text-gray-600">
          Upload a PDF resume to get started with your personalized career recommendations
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Upload Section */}
        <div className="lg:col-span-2">
          <div className="card">
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-12 text-center hover:border-primary-400 transition-colors">
              <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Drag and drop your PDF resume
              </h3>
              <p className="text-gray-600 mb-4">or click to browse</p>

              <input
                type="file"
                accept=".pdf"
                onChange={handleFileChange}
                disabled={isProcessing}
                className="hidden"
                id="file-input"
              />
              <label htmlFor="file-input" className="cursor-pointer">
                <button
                  type="button"
                  onClick={() => document.getElementById('file-input')?.click()}
                  disabled={isProcessing}
                  className="btn btn-primary"
                >
                  Choose File
                </button>
              </label>

              <p className="text-xs text-gray-500 mt-4">
                PDF up to 5MB • This data is only stored locally in your browser
              </p>
            </div>

            {file && (
              <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <div className="flex items-start gap-3">
                  <CheckCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-blue-900">File selected</p>
                    <p className="text-sm text-blue-700">{file.name}</p>
                  </div>
                </div>
              </div>
            )}

            {error && (
              <div className="mt-6 p-4 bg-red-50 border border-red-200 rounded-lg flex gap-3">
                <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-red-900">Error</p>
                  <p className="text-sm text-red-700">{error}</p>
                </div>
              </div>
            )}

            {success && (
              <div className="mt-6 p-4 bg-green-50 border border-green-200 rounded-lg flex gap-3">
                <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-green-900">Success</p>
                  <p className="text-sm text-green-700">{success}</p>
                </div>
              </div>
            )}

            {file && !extractedData && !isProcessing && (
              <button
                onClick={handleProcessResume}
                className="mt-6 btn btn-primary w-full"
              >
                Analyze Resume
              </button>
            )}

            {isProcessing && (
              <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg text-center">
                <div className="inline-block animate-spin">
                  <div className="w-5 h-5 border-3 border-blue-200 border-t-blue-600 rounded-full"></div>
                </div>
                <p className="text-blue-700 font-medium ml-3 inline">Processing your resume...</p>
              </div>
            )}
          </div>
        </div>

        {/* Info Sidebar */}
        <div className="space-y-4">
          <div className="card">
            <h3 className="font-semibold text-gray-900 mb-3">📋 What We Analyze</h3>
            <ul className="space-y-2 text-sm text-gray-600">
              <li className="flex gap-2">
                <span className="text-primary-600">✓</span>
                <span>Professional experience</span>
              </li>
              <li className="flex gap-2">
                <span className="text-primary-600">✓</span>
                <span>Technical & soft skills</span>
              </li>
              <li className="flex gap-2">
                <span className="text-primary-600">✓</span>
                <span>Education & certifications</span>
              </li>
              <li className="flex gap-2">
                <span className="text-primary-600">✓</span>
                <span>Key achievements</span>
              </li>
            </ul>
          </div>

          <div className="card bg-blue-50 border-blue-200">
            <h3 className="font-semibold text-blue-900 mb-2">🔒 Your Privacy</h3>
            <p className="text-sm text-blue-800">
              All your data is stored locally in your browser. We never upload your resume to any server.
            </p>
          </div>

          <div className="card">
            <h3 className="font-semibold text-gray-900 mb-3">💡 Pro Tips</h3>
            <ul className="space-y-2 text-sm text-gray-600">
              <li>• Use a single-page or two-page resume</li>
              <li>• Make sure text is selectable (not scanned)</li>
              <li>• Include your most recent role and skills</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Extracted Data Preview */}
      {extractedData && (
        <div className="card bg-green-50 border-green-200">
          <h3 className="text-lg font-semibold text-green-900 mb-4">Extracted Profile Preview</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-gray-600">Name</p>
              <p className="font-semibold text-gray-900">{extractedData.name}</p>
            </div>
            <div>
              <p className="text-gray-600">Current Role</p>
              <p className="font-semibold text-gray-900">{extractedData.currentRole}</p>
            </div>
            <div>
              <p className="text-gray-600">Experience</p>
              <p className="font-semibold text-gray-900">{extractedData.experience} years</p>
            </div>
            <div>
              <p className="text-gray-600">Education</p>
              <p className="font-semibold text-gray-900">{extractedData.education}</p>
            </div>
            <div className="md:col-span-2">
              <p className="text-gray-600">Skills</p>
              <div className="flex flex-wrap gap-2 mt-2">
                {(extractedData.skills || []).slice(0, 8).map((skill: string, idx: number) => (
                  <span key={idx} className="badge badge-primary">
                    {skill}
                  </span>
                ))}
                {extractedData.skills?.length > 8 && (
                  <span className="badge badge-secondary">+{extractedData.skills.length - 8} more</span>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
