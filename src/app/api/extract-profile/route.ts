import { NextResponse } from 'next/server';
import { extractProfileFromResume } from '@/lib/gemini-server';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { resumeText } = body;

    if (!resumeText || typeof resumeText !== 'string') {
      return NextResponse.json({ error: 'resumeText is required' }, { status: 400 });
    }

    const profile = await extractProfileFromResume(resumeText);
    return NextResponse.json(profile);
  } catch (error) {
    console.error('Extract profile API error:', error);
    return NextResponse.json({ error: error instanceof Error ? error.message : 'Unable to extract profile' }, { status: 500 });
  }
}
