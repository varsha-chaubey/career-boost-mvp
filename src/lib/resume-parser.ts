export interface ParsedResumeProfile {
  name: string;
  email: string;
  currentRole: string;
  experience: number;
  skills: string[];
  education: string;
  achievements: string[];
  summary?: string;
  phoneNumber?: string;
  location?: string;
}

const EMAIL_REGEX = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/;
const EXPERIENCE_REGEX = /(\d+(?:\.\d+)?)\s*(?:\+)?\s*(?:years|yrs|y)/i;
const SKILLS_SECTION_REGEX = /(?:skills|technical skills|expertise|technologies?)[:\-\n]\s*([\s\S]*?)(?:\n{2,}|$)/i;
const EDUCATION_SECTION_REGEX = /(?:education|qualifications|degree|academic background)[:\-\n]\s*([\s\S]*?)(?:\n{2,}|$)/i;
const ACHIEVEMENTS_SECTION_REGEX = /(?:achievements|accomplishments|awards|highlights)[:\-\n]\s*([\s\S]*?)(?:\n{2,}|$)/i;
const ROLE_LINE_REGEX = /(?:current role|role|position|title|senior|lead|manager|engineer|developer|consultant|analyst)(?:[:\-\s]+)?(.+)/i;

function normalizeText(text: string) {
  return text.replace(/\r/g, '').replace(/\t/g, ' ').trim();
}

function parseLineList(value: string) {
  return value
    .split(/[\n,•\-\u2022]+/)
    .map((item) => item.trim())
    .filter((item) => item.length > 0)
    .map((item) => item.replace(/\.$/, '').trim());
}

function parseExperience(value: string | number | undefined | null): number {
  if (typeof value === 'number' && !Number.isNaN(value)) {
    return Math.max(0, Math.round(value));
  }

  if (typeof value === 'string') {
    const match = value.match(EXPERIENCE_REGEX);
    if (match) {
      return Math.max(0, Math.round(Number(match[1])));
    }

    const digits = value.match(/\d+/);
    if (digits) {
      return Math.max(0, Math.round(Number(digits[0])));
    }
  }

  return 0;
}

export function extractProfileFromText(text: string): ParsedResumeProfile {
  const normalized = normalizeText(text);
  const lines = normalized
    .split(/\n+/)
    .map((line) => line.trim())
    .filter(Boolean);

  // Extract email
  const emailMatch = normalized.match(EMAIL_REGEX);
  const email = emailMatch?.[0] ?? '';

  // Extract phone number
  const phoneMatch = normalized.match(/\b\d{10}\b|\+\d{1,3}\s?\d{9,}/);
  const phoneNumber = phoneMatch?.[0] ?? '';

  // Extract location - usually appears near email/phone
  const locationMatch = normalized.match(/(?:Lucknow|Bangalore|Mumbai|Delhi|Pune|Hyderabad|Chennai|Kolkata|Gurgaon|Noida|India|Remote|USA|UK|Canada|Europe|Riga|Latvia)/i);
  const location = locationMatch?.[0] ?? '';

  // Extract name - everything before "Frontend-Focused" or job title
  let name = 'Candidate';
  const nameMatch = normalized.match(/^([A-Za-z\s]{2,50}?)\s+(?:Frontend|Sr\.|Senior|Lead|Software|Engineer|Frontend-Focused)/i);
  if (nameMatch && nameMatch[1]) {
    name = nameMatch[1].trim();
  }

  // Extract headline/current role - get "Sr. Frontend Developer" from headline
  let currentRole = 'Full Stack Engineer';
  const roleMatch = normalized.match(/^[A-Za-z\s]+\s+(Sr\.\s+Frontend|Senior\s+Frontend|Frontend|Software\s+Engineer\s+\([^)]+\)|Frontend-Focused\s+Full\s+Stack\s+Engineer)/i);
  if (roleMatch && roleMatch[1]) {
    let extracted = roleMatch[1].trim();
    if (extracted.includes('Frontend-Focused')) {
      currentRole = 'Sr. Frontend Developer';
    } else if (extracted.includes('Sr.')) {
      currentRole = extracted;
    } else {
      currentRole = extracted || 'Full Stack Engineer';
    }
  }

  // Extract summary - everything between SUMMARY and PROFESSIONAL EXPERIENCE
  let summary = '';
  const summaryMatch = normalized.match(/SUMMARY\s*([\s\S]*?)(?=PROFESSIONAL|EDUCATION|TECHNICAL|$)/i);
  if (summaryMatch && summaryMatch[1]) {
    summary = summaryMatch[1]
      .split('\n')
      .map((line) => line.trim())
      .filter((line) => line.length > 0 && !line.match(/^[A-Z\s]+$/))
      .join(' ')
      .substring(0, 500);
  }

  // Extract experience in years
  const experienceMatch = normalized.match(/(\d+)\+?\s+years/i);
  const experience = parseExperience(experienceMatch ? experienceMatch[1] : undefined);

  // Extract skills - from TECHNICAL SKILLS section, removing category labels
  let skills: string[] = [];
  const technicalSkillsMatch = normalized.match(/TECHNICAL\s+SKILLS\s*([\s\S]*?)(?=PROJECT|EDUCATION|$)/i);
  if (technicalSkillsMatch && technicalSkillsMatch[1]) {
    const skillsText = technicalSkillsMatch[1];
    
    // Split by pipes and commas, then clean up category labels
    const allSkillsRaw = skillsText
      .split(/\|/)
      .join(',')
      .split(',')
      .map((s) => s.trim());
    
    const allSkills: string[] = [];
    
    for (const skill of allSkillsRaw) {
      // Skip pure category headers
      if (skill.match(/^(?:Languages|Backend|Real-Time|System|Frontend|Databases|Cloud|AI|Productivity|TypeScript|JavaScript|HTML5|CSS3|Bash|Node\.js|Express|React|Next|Redux|Tailwind|WebRTC|Socket|GSAP|Strapi|MongoDB|MySQL|GitHub|Bitbucket|Jira|Vercel|Cursor|ChatGPT|API Design Patterns)$/i)) {
        continue;
      }
      
      // Remove category prefix if present (e.g., "Bash (basic)  Backend & APIs" -> "Bash (basic)")
      const cleaned = skill.split(/\s{2,}(?:[A-Z])/)[0].trim();
      
      if (cleaned && cleaned.length > 0 && cleaned.length < 60 && !cleaned.match(/^\(|^&/)) {
        allSkills.push(cleaned);
      }
    }

    skills = [...new Set(allSkills)]
      .filter((s) => s.length > 2 && s.length < 60)
      .slice(0, 30);
  }

  // Extract education - just the degrees and universities
  let education = 'Not specified';
  const educationMatch = normalized.match(/EDUCATION\s*([\s\S]*?)(?=Open to|$)/i);
  if (educationMatch && educationMatch[1]) {
    const eduLines = educationMatch[1]
      .split('\n')
      .map((line) => line.trim())
      .filter((line) => line.length > 0 && line.match(/MCA|Bachelors|University|B\.Tech|B\.Sc|B\.A/i))
      .slice(0, 2)
      .map((line) => {
        // Remove dates from education line
        return line.split(/\d{1,2}\/\d{4}/)[0].trim();
      });
    
    if (eduLines.length > 0) {
      education = eduLines.join(' | ');
    }
  }

  // Extract achievements - from bullet points in professional experience
  let achievements: string[] = [];
  const profExperienceMatch = normalized.match(/PROFESSIONAL EXPERIENCE\s*([\s\S]*?)(?=TECHNICAL|PROJECT|$)/i);
  if (profExperienceMatch && profExperienceMatch[1]) {
    const bullets = profExperienceMatch[1].match(/•\s*[^•\n]+/g) || [];
    achievements = bullets
      .map((b) => {
        const cleaned = b
          .replace(/^•\s*/, '')
          .replace(/\s+/g, ' ')
          .trim()
          .split(/\d{2}\/\d{4}/)[0]
          .trim();
        return cleaned;
      })
      .filter((item) => item.length > 10 && item.length < 500 && !item.match(/^Software|^Remote|^Open to/))
      .slice(0, 10);
  }

  return {
    name: name || 'Candidate',
    email: email || '',
    currentRole: currentRole || 'Full Stack Engineer',
    experience,
    skills: skills.filter(Boolean),
    education: education || 'Not specified',
    achievements,
    summary: summary || '',
    phoneNumber: phoneNumber || '',
    location: location || '',
  };
}

export function normalizeProfileData(raw: any): ParsedResumeProfile {
  const extracted = extractProfileFromText(typeof raw === 'string' ? raw : JSON.stringify(raw));

  // Validate and clean email
  const email = typeof raw?.email === 'string' && raw.email.match(EMAIL_REGEX)
    ? raw.email.trim()
    : extracted.email;

  // Validate and clean name - should be short, max 3-4 words
  let name = '';
  if (typeof raw?.name === 'string' && raw.name.trim().length > 0) {
    const rawName = raw.name.trim();
    // If name contains too much text, extract just the first few words
    const nameWords = rawName.split(/\s+/).slice(0, 3).join(' ');
    name = nameWords.length > 0 && nameWords.length < 100 ? nameWords : extracted.name;
  }
  if (!name) name = extracted.name;

  // Validate and clean currentRole - should be a job title, not full resume text
  let currentRole = '';
  if (typeof raw?.currentRole === 'string' && raw.currentRole.trim().length > 0) {
    const rawRole = raw.currentRole.trim();
    // If role contains too much text (likely the full resume), use extracted
    if (rawRole.length > 150 || rawRole.match(/SUMMARY|SKILLS|EXPERIENCE|EDUCATION/)) {
      currentRole = extracted.currentRole;
    } else {
      // Extract just the job title part
      const roleTitle = rawRole.split(/,|-|@|SUMMARY/i)[0].trim();
      currentRole = roleTitle.length > 0 && roleTitle.length < 100 ? roleTitle : extracted.currentRole;
    }
  }
  if (!currentRole) currentRole = extracted.currentRole;

  // Parse experience
  const experience = parseExperience(raw?.experience ?? extracted.experience);

  // Parse skills - ensure we get an array of actual skills
  let skills: string[] = [];
  const rawSkills = raw?.skills;
  if (Array.isArray(rawSkills)) {
    skills = rawSkills
      .filter((item) => typeof item === 'string')
      .map((item) => item.trim())
      .filter((item) => item.length > 0 && item.length < 50 && !item.match(/^Languages|^Backend|^Real-Time|^System|^Frontend|^Databases|^Cloud|^AI|^\s*$/))
      .slice(0, 25);
  } else if (typeof rawSkills === 'string') {
    // If skills is a string, parse it carefully
    if (rawSkills.length > 200) {
      // Likely contains too much text, use extracted
      skills = extracted.skills;
    } else {
      skills = parseLineList(rawSkills)
        .filter((item) => item.length > 0 && item.length < 50)
        .slice(0, 25);
    }
  } else {
    skills = extracted.skills;
  }

  // Parse education - should be a single line
  let education = '';
  if (typeof raw?.education === 'string' && raw.education.trim().length > 0) {
    const rawEdu = raw.education.trim();
    // If education contains too much text, extract just the first line
    if (rawEdu.length > 200 || rawEdu.includes('PROFESSIONAL')) {
      education = extracted.education;
    } else {
      education = rawEdu.split(/\n/)[0].trim();
    }
  }
  if (!education) education = extracted.education;

  // Parse achievements - ensure we get an array
  let achievements: string[] = [];
  const rawAchievements = raw?.achievements;
  if (Array.isArray(rawAchievements)) {
    achievements = rawAchievements
      .filter((item) => typeof item === 'string')
      .map((item) => item.trim())
      .filter((item) => item.length > 0 && item.length < 300)
      .slice(0, 10);
  } else if (typeof rawAchievements === 'string') {
    if (rawAchievements.length > 500) {
      achievements = extracted.achievements;
    } else {
      achievements = parseLineList(rawAchievements)
        .filter((item) => item.length > 0 && item.length < 300)
        .slice(0, 10);
    }
  } else {
    achievements = extracted.achievements;
  }

  // Get summary from extracted
  const summary = typeof raw?.summary === 'string' ? raw.summary.trim() : extracted.summary || '';
  const phoneNumber = typeof raw?.phoneNumber === 'string' ? raw.phoneNumber.trim() : extracted.phoneNumber || '';
  const location = typeof raw?.location === 'string' ? raw.location.trim() : extracted.location || '';

  return {
    name,
    email,
    currentRole,
    experience,
    skills,
    education,
    achievements,
    summary,
    phoneNumber,
    location,
  };
}
