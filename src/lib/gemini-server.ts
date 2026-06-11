import { GoogleGenerativeAI } from '@google/generative-ai';
import { normalizeProfileData, ParsedResumeProfile } from '@/lib/resume-parser';

const apiKey = process.env.NEXT_PUBLIC_GEMINI_API_KEY || process.env.GEMINI_API_KEY || '';
const genAI = apiKey ? new GoogleGenerativeAI(apiKey) : null;

function parseJsonResponse(text: string) {
  const jsonMatch = text.match(/\{[\s\S]*\}/);
  if (!jsonMatch) {
    throw new Error('Could not parse JSON response from AI');
  }
  return JSON.parse(jsonMatch[0]);
}

function parseJsonArrayResponse(text: string) {
  const jsonMatch = text.match(/\[[\s\S]*\]/);
  if (!jsonMatch) {
    throw new Error('Could not parse JSON array response from AI');
  }
  return JSON.parse(jsonMatch[0]);
}

function fallbackRecommendations(profileData: any, careerGoals: string, constraints: string[]) {
  const { currentRole, experience, skills, education } = profileData;
  const skillList = Array.isArray(skills) ? skills : typeof skills === 'string' ? skills.split(/,\s*/) : [];
  const primarySkill = skillList[0] || 'your core skill set';

  const base = [
    {
      title: `Advance as a senior ${currentRole}`,
      description: `Build on your ${primarySkill} and experience to move into a stronger leadership or specialist role in your current field.`,
      rationale: `Your background in ${currentRole} with ${experience} years of experience makes this a natural next step.`,
      nextSteps: [
        `Strengthen ${primarySkill} with one or two advanced certifications`,
        'Take on leadership or mentorship opportunities at work',
        'Build a portfolio that highlights your most recent achievements',
      ],
      skillsToDevelop: skillList.slice(0, 4),
      timeline: '6-12 months',
      salaryRange: 'Competitive for your experience level',
      growthPotential: 'Strong, especially with cross-functional impact',
      matchScore: 80,
    },
    {
      title: `Move into a technical leadership path`,
      description: `Leverage your experience to target roles that combine domain knowledge with team leadership.`,
      rationale: `With ${experience} years in the field and a strong skill base, leadership or senior contributor roles are realistic.`,
      nextSteps: [
        'Develop soft leadership skills such as coaching and communication',
        'Lead a complex project or mentor junior teammates',
        'Document outcomes and results clearly in your resume',
      ],
      skillsToDevelop: ['leadership', 'communication', 'project management'],
      timeline: '9-18 months',
      salaryRange: 'Mid to high range depending on role',
      growthPotential: 'High, especially if you can manage teams or products',
      matchScore: 78,
    },
    {
      title: `Pivot toward a related high-growth role`,
      description: `Apply your core strengths in a nearby discipline where demand is strong.`,
      rationale: `Your experience and skills make a transition into an adjacent career path practical while preserving momentum.`,
      nextSteps: [
        `Identify one adjacent role that uses your ${primarySkill}`, `Fill any key skill gaps with focused learning`, 'Network with professionals in that target area'],
      skillsToDevelop: ['adaptability', 'business acumen', primarySkill],
      timeline: '12-24 months',
      salaryRange: 'Varies based on target field',
      growthPotential: 'Strong as you combine existing experience with new domain knowledge',
      matchScore: 75,
    },
  ]; 
  return base.map((item, index) => ({ id: `fallback-${Date.now()}-${index}`, ...item }));
}

export async function extractProfileFromResume(resumeText: string): Promise<ParsedResumeProfile> {
  if (!genAI) {
    return normalizeProfileData(resumeText);
  }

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
    const parsed = parseJsonResponse(responseText);
    return normalizeProfileData(parsed);
  } catch (error) {
    console.error('AI profile extraction failed, using local fallback:', error);
    return normalizeProfileData(resumeText);
  }
}

export async function generateCareerRecommendations(
  profileData: any,
  careerGoals: string,
  constraints: string[]
) {
  if (!genAI) {
    return fallbackRecommendations(profileData, careerGoals, constraints);
  }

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
  "matchScore": 85
}

Return a JSON array with exactly 3 path objects. Return ONLY valid JSON, no markdown.`;
    const result = await model.generateContent(prompt);
    const responseText = result.response.text();
    const rawRecommendations = parseJsonArrayResponse(responseText);
    return rawRecommendations.map((rec: any, idx: number) => ({
      id: `rec-${Date.now()}-${idx}`,
      ...rec,
    }));
  } catch (error) {
    console.error('AI recommendations failed, using local fallback:', error);
    return fallbackRecommendations(profileData, careerGoals, constraints);
  }
}
