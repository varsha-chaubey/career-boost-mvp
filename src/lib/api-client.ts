export async function extractProfileFromResume(resumeText: string) {
  const response = await fetch('/api/extract-profile', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ resumeText }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(errorText || 'Failed to extract profile from resume');
  }

  return response.json();
}

export async function generateCareerRecommendations(
  profileData: any,
  careerGoals: string,
  constraints: string[]
) {
  const response = await fetch('/api/recommendations', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ profileData, careerGoals, constraints }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(errorText || 'Failed to generate career recommendations');
  }

  return response.json();
}
