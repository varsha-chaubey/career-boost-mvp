import { GoogleGenerativeAI } from '@google/generative-ai';

const genAI = new GoogleGenerativeAI(process.env.NEXT_PUBLIC_GEMINI_API_KEY || '');

export async function extractProfileFromResume(resumeText: string) {
  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

    const prompt = `Analyze this resume and extract the following information in JSON format:
{
  "name": "Full name",
  "email": "Email address if found",
  "currentRole": "Current or most recent job title",
  "experience": "Years of experience (number)",
  "skills": ["skill1", "skill2", ...],
  "education": "Educational background",
  "achievements": ["achievement1", "achievement2", ...]
}

Resume:
${resumeText}

Return ONLY valid JSON, no markdown formatting.`;

    const result = await model.generateContent(prompt);
    const responseText = result.response.text();
    
    // Parse JSON from response
    const jsonMatch = responseText.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error('Could not parse profile data');
    
    return JSON.parse(jsonMatch[0]);
  } catch (error) {
    console.error('Error extracting profile:', error);
    throw error;
  }
}

export async function generateCareerRecommendations(
  profileData: any,
  careerGoals: string,
  constraints: string[]
) {
  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

    const prompt = `Based on this professional profile, suggest exactly 3 diverse and realistic career paths that align with their goals and constraints.

Professional Profile:
- Current Role: ${profileData.currentRole}
- Experience: ${profileData.experience} years
- Skills: ${profileData.skills.join(', ')}
- Education: ${profileData.education}
- Career Goals: ${careerGoals}
- Constraints: ${constraints.join(', ')}

For each path, provide a JSON object with:
{
  "title": "Job title or career path",
  "description": "2-3 sentence description",
  "rationale": "Why this fits their profile",
  "nextSteps": ["step1", "step2", "step3"],
  "skillsToDevelop": ["skill1", "skill2"],
  "timeline": "Expected timeline (e.g., '6-12 months')",
  "salaryRange": "Expected salary range",
  "growthPotential": "Long-term growth potential",
  "matchScore": 85 (1-100 score)
}

Return a JSON array with exactly 3 path objects. Return ONLY valid JSON, no markdown.`;

    const result = await model.generateContent(prompt);
    const responseText = result.response.text();
    
    // Parse JSON array from response
    const jsonMatch = responseText.match(/\[[\s\S]*\]/);
    if (!jsonMatch) throw new Error('Could not parse recommendations');
    
    const recommendations = JSON.parse(jsonMatch[0]);
    
    return recommendations.map((rec: any, idx: number) => ({
      id: `rec-${Date.now()}-${idx}`,
      ...rec,
    }));
  } catch (error) {
    console.error('Error generating recommendations:', error);
    throw error;
  }
}

export async function generatePersonalizedMessage(profileData: any): Promise<string> {
  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

    const prompt = `Based on this professional profile, write a personalized, engaging opening message that identifies a real tension or opportunity in their career:

Name: ${profileData.name}
Current Role: ${profileData.currentRole}
Experience: ${profileData.experience} years
Skills: ${profileData.skills.join(', ')}
Education: ${profileData.education}

Write a 2-3 sentence message that:
1. Names something specific about their background
2. Identifies a tension (e.g., "You've spent 5 years in sales but your passion is product")
3. Or identifies an opportunity (e.g., "Your analytics skills + management experience is rare")

Be conversational and insightful.`;

    const result = await model.generateContent(prompt);
    return result.response.text();
  } catch (error) {
    console.error('Error generating message:', error);
    return 'Welcome! Let explore your next career move.';
  }
}
