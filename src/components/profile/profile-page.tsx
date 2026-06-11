'use client';

import { useState } from 'react';
import { useAuthStore } from '@/store/auth';
import { useProfileStore, type Profile } from '@/store/profile';
import { Trash2, Edit2, Eye } from 'lucide-react';

export default function ProfilePage() {
  const user = useAuthStore((state) => state.user);
  const profiles = useProfileStore((state) => state.profiles);
  const currentProfile = useProfileStore((state) => state.currentProfile);
  const deleteProfile = useProfileStore((state) => state.deleteProfile);
  const updateProfile = useProfileStore((state) => state.updateProfile);
  const setCurrentProfile = useProfileStore((state) => state.setCurrentProfile);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editData, setEditData] = useState<Partial<Profile>>({});

  const userProfiles = profiles.filter((p) => p.userId === user?.id);

  const handleEdit = (profile: Profile) => {
    setEditingId(profile.id);
    setEditData(profile);
  };

  const handleSaveEdit = () => {
    if (editingId && editData) {
      updateProfile(editingId, editData);
      setEditingId(null);
      setEditData({});
    }
  };

  const handleDeleteProfile = (id: string) => {
    if (confirm('Are you sure you want to delete this profile?')) {
      deleteProfile(id);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-bold text-gray-900 mb-2">My Profiles</h2>
        <p className="text-gray-600">
          Manage your career profiles and resume data
        </p>
      </div>

      {userProfiles.length === 0 ? (
        <div className="card text-center py-12">
          <p className="text-gray-600 mb-4">No profiles yet</p>
          <p className="text-sm text-gray-500">Upload a resume to create your first profile</p>
        </div>
      ) : (
        <div className="space-y-4">
          {userProfiles.map((profile) =>{
            console.log(
              'Rendering profile:',
              profile,
            )
          return (
            <div
              key={profile.id}
              className={`card ${currentProfile?.id === profile.id ? 'bg-blue-50 border-blue-200' : ''}`}
            >
              {editingId === profile.id ? (
                // Edit Mode
                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Name
                      </label>
                      <input
                        type="text"
                        value={editData.name || ''}
                        onChange={(e) => setEditData({ ...editData, name: e.target.value })}
                        className="input"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Current Role
                      </label>
                      <input
                        type="text"
                        value={editData.currentRole || ''}
                        onChange={(e) => setEditData({ ...editData, currentRole: e.target.value })}
                        className="input"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Years of Experience
                      </label>
                      <input
                        type="number"
                        value={editData.experience || 0}
                        onChange={(e) => setEditData({ ...editData, experience: parseInt(e.target.value) })}
                        className="input"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Education
                      </label>
                      <input
                        type="text"
                        value={editData.education || ''}
                        onChange={(e) => setEditData({ ...editData, education: e.target.value })}
                        className="input"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Skills (comma-separated)
                    </label>
                    <textarea
                      value={(editData.skills || []).join(', ')}
                      onChange={(e) =>
                        setEditData({
                          ...editData,
                          skills: e.target.value.split(',').map((s) => s.trim()),
                        })
                      }
                      rows={3}
                      className="input resize-none"
                    />
                  </div>

                  <div className="flex gap-3">
                    <button onClick={handleSaveEdit} className="btn btn-primary">
                      Save Changes
                    </button>
                    <button
                      onClick={() => setEditingId(null)}
                      className="btn btn-outline"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                // View Mode
                <>
                  {/* Header with Name, Role and Actions */}
                  <div className="flex items-start justify-between mb-6">
                    <div className="flex-1">
                      <h3 className="text-3xl font-bold text-gray-900">{profile.name}</h3>
                      <p className="text-xl text-blue-600 font-semibold mt-1">{profile.currentRole}</p>
                      {currentProfile?.id === profile.id && (
                        <span className="inline-block mt-2 badge badge-primary">
                          Currently Selected
                        </span>
                      )}
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleEdit(profile)}
                        className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                        title="Edit profile"
                      >
                        <Edit2 className="w-5 h-5 text-gray-600" />
                      </button>
                      <button
                        onClick={() => handleDeleteProfile(profile.id)}
                        className="p-2 hover:bg-red-50 rounded-lg transition-colors"
                        title="Delete profile"
                      >
                        <Trash2 className="w-5 h-5 text-red-600" />
                      </button>
                    </div>
                  </div>

                  {/* Summary Section */}
                  {(profile as any).summary && (
                    <div className="bg-blue-50 p-4 rounded-lg mb-6 border border-blue-200">
                      <h4 className="font-semibold text-gray-900 mb-2">Professional Summary</h4>
                      <p className="text-sm text-gray-700 leading-relaxed">{(profile as any).summary}</p>
                    </div>
                  )}

                  {/* Contact & Quick Info */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                    {profile.email && (
                      <div className="bg-gray-50 p-3 rounded-lg">
                        <p className="text-xs text-gray-600 uppercase font-semibold">Email</p>
                        <p className="text-sm text-gray-900 mt-1">{profile.email}</p>
                      </div>
                    )}
                    {(profile as any).phoneNumber && (
                      <div className="bg-gray-50 p-3 rounded-lg">
                        <p className="text-xs text-gray-600 uppercase font-semibold">Phone</p>
                        <p className="text-sm text-gray-900 mt-1">{(profile as any).phoneNumber}</p>
                      </div>
                    )}
                    {(profile as any).location && (
                      <div className="bg-gray-50 p-3 rounded-lg">
                        <p className="text-xs text-gray-600 uppercase font-semibold">Location</p>
                        <p className="text-sm text-gray-900 mt-1">{(profile as any).location}</p>
                      </div>
                    )}
                    <div className="bg-gray-50 p-3 rounded-lg">
                      <p className="text-xs text-gray-600 uppercase font-semibold">Experience</p>
                      <p className="text-sm text-gray-900 mt-1">{profile.experience} years</p>
                    </div>
                  </div>

                  {/* Education Section */}
                  {profile.education && profile.education !== 'Not specified' && (
                    <div className="mb-6 p-4 border-l-4 border-blue-600">
                      <h4 className="font-semibold text-gray-900 mb-2">Education</h4>
                      <p className="text-sm text-gray-700">{profile.education}</p>
                    </div>
                  )}

                  {/* Skills Section */}
                  {profile.skills.length > 0 && (
                    <div className="mb-6">
                      <h4 className="font-semibold text-gray-900 mb-3">Skills ({profile.skills.length})</h4>
                      <div className="flex flex-wrap gap-2">
                        {profile.skills.map((skill, idx) => (
                          <span key={idx} className="badge badge-primary">
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Achievements Section */}
                  {profile.achievements && profile.achievements.length > 0 && (
                    <div className="mb-6">
                      <h4 className="font-semibold text-gray-900 mb-3">Key Achievements ({profile.achievements.length})</h4>
                      <ul className="space-y-2">
                        {profile.achievements.map((achievement, idx) => (
                          <li key={idx} className="flex gap-3 text-sm text-gray-700">
                            <span className="text-blue-600 font-bold flex-shrink-0">•</span>
                            <span>{achievement}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Quick Stats */}
                  <div className="grid grid-cols-3 gap-4 pt-4 border-t border-gray-200">
                    <div className="text-center">
                      <p className="text-2xl font-bold text-blue-600">{profile.experience}</p>
                      <p className="text-xs text-gray-600">Years Experience</p>
                    </div>
                    <div className="text-center">
                      <p className="text-2xl font-bold text-blue-600">{profile.skills.length}</p>
                      <p className="text-xs text-gray-600">Skills</p>
                    </div>
                    <div className="text-center">
                      <p className="text-2xl font-bold text-blue-600">{profile.achievements?.length || 0}</p>
                      <p className="text-xs text-gray-600">Achievements</p>
                    </div>
                  </div>

                  {currentProfile?.id !== profile.id && (
                    <button
                      onClick={() => setCurrentProfile(profile)}
                      className="mt-4 btn btn-primary w-full"
                    >
                      <Eye className="w-4 h-4 inline mr-2" />
                      Select This Profile
                    </button>
                  )}
                </>
              )}
            </div>
          )})}
        </div>
      )}
    </div>
  );
}
