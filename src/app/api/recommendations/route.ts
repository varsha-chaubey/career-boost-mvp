import { NextResponse } from 'next/server';
import { generateCareerRecommendations } from '@/lib/gemini-server';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { profileData, careerGoals, constraints } = body;

    if (!profileData || typeof careerGoals !== 'string' || !Array.isArray(constraints)) {
      return NextResponse.json({ error: 'profileData, careerGoals, and constraints are required' }, { status: 400 });
    }

    const recommendations = await generateCareerRecommendations(profileData, careerGoals, constraints);
    return NextResponse.json(recommendations);
  } catch (error) {
    console.error('Recommendations API error:', error);
    return NextResponse.json({ error: error instanceof Error ? error.message : 'Unable to generate recommendations' }, { status: 500 });
  }
}
