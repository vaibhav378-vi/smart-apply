// Rule-based resume parser: plain text in, form fields out.
// Anything it is not sure about is left empty so the user types it.

const SECTION = /^(education|academics?|academic (background|qualifications?)|skills|technical skills|key skills|projects?|experience|work experience|internships?|certifications?|achievements|summary|profile|objective|languages|interests|hobbies)\s*:?$/i;

const SKILLS = ['JavaScript', 'TypeScript', 'React', 'Next.js', 'Node.js', 'Express', 'MongoDB', 'MySQL', 'PostgreSQL', 'SQL', 'HTML', 'CSS', 'Tailwind', 'Bootstrap', 'Redux', 'Python', 'Java', 'C++', 'PHP', 'Django', 'Flask', 'Git', 'Docker', 'AWS', 'Firebase', 'REST API', 'GraphQL', 'Figma'];

const DEGREES = [
  [/\bM\.?\s?Tech\b|\bM\.E\.|master of (technology|engineering)/i, 'M.Tech / M.E.', "Master's Degree"],
  [/\bB\.?\s?Tech\b|\bB\.E\.|bachelor of (technology|engineering)/i, 'B.Tech / B.E.', "Bachelor's Degree"],
  [/\bMCA\b|master of computer applications/i, 'MCA', "Master's Degree"],
  [/\bBCA\b|bachelor of computer applications/i, 'BCA', "Bachelor's Degree"],
  [/\bMBA\b/i, 'MBA', "Master's Degree"],
  [/\bBBA\b/i, 'BBA', "Bachelor's Degree"],
  [/\bM\.?Sc\b/i, 'M.Sc', "Master's Degree"],
  [/\bB\.?Sc\b/i, 'B.Sc', "Bachelor's Degree"],
  [/\bB\.?Com\b/i, 'B.Com', "Bachelor's Degree"],
  [/\bdiploma\b/i, 'Diploma', 'Diploma'],
  [/\b(class\s*(XII|12)|12th|XIIth|senior secondary|intermediate)\b/i, 'Class XII', '12th / Senior Secondary'],
  [/\b(class\s*(X|10)|10th|Xth|matriculation|secondary school)\b/i, 'Class X', '10th / Secondary'],
];

const MAJORS = ['Computer Science and Engineering', 'Computer Science', 'Information Technology', 'Artificial Intelligence', 'Data Science', 'Electronics and Communication', 'Electronics', 'Electrical', 'Mechanical', 'Civil', 'Finance', 'Marketing', 'Science', 'Commerce'];

const CITIES = ['Jaipur', 'Delhi', 'New Delhi', 'Gurugram', 'Gurgaon', 'Noida', 'Mumbai', 'Pune', 'Bangalore', 'Bengaluru', 'Hyderabad', 'Chennai', 'Kolkata', 'Ahmedabad', 'Indore', 'Bhopal', 'Lucknow', 'Kanpur', 'Chandigarh', 'Jodhpur', 'Udaipur', 'Kota', 'Ajmer', 'Alwar', 'Sikar', 'Bikaner'];

const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const hasWord = (text, word) => new RegExp(`(^|[^A-Za-z0-9+])${escapeRe(word)}($|[^A-Za-z0-9+])`, 'i').test(text);

function labelled(lines, label) {
  for (const line of lines) {
    const m = line.match(new RegExp(`(?:${label})\\s*[:\\-]\\s*(.+)`, 'i'));
    if (m) return m[1].split('|')[0].trim();
  }
  return '';
}

function section(lines, heading) {
  const start = lines.findIndex((l) => SECTION.test(l) && heading.test(l));
  if (start < 0) return [];
  const rest = lines.slice(start + 1);
  const end = rest.findIndex((l) => SECTION.test(l));
  return end < 0 ? rest : rest.slice(0, end);
}

function toIsoDate(value) {
  const m = value.match(/^(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{4})/);
  return m ? `${m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}` : '';
}

function parseQualifications(lines, currentYear) {
  const found = [];
  lines.forEach((line, i) => {
    const d = DEGREES.find(([re]) => re.test(line));
    if (d) found.push({ i, degree: d[1], level: d[2] });
  });

  return found.map((q, n) => {
    // A block runs from this degree line to the next one.
    const nextStart = found[n + 1]?.i ?? lines.length;
    const block = lines.slice(q.i, nextStart);
    const isCollege = (l) => /university|college|institute|school|academy|vidyalaya/i.test(l) && !/^(senior )?secondary school/i.test(l);
    // Some resumes put the college above the degree line.
    const prevLine = q.i > 0 ? lines[q.i - 1] : '';
    const above = n === 0 && isCollege(prevLine) ? prevLine : '';
    const text = block.join(' ');
    const college = (above || block.find(isCollege) || '')
      .split(/\s*[|,–—]\s*|\s+-\s+/)
      .find(isCollege) || '';
    const years = (text.match(/\b(19|20)\d{2}\b/g) || []).map(Number);
    const year = years.length ? Math.max(...years) : '';
    const cgpa = text.match(/(?:CGPA|GPA|SGPA)\s*[:\-]?\s*(\d{1,2}(?:\.\d+)?)/i);
    const percent = text.match(/(\d{2}(?:\.\d+)?)\s*%/);
    const pursuing = /pursuing|present|expected|ongoing/i.test(text) || (year && year > currentYear);
    return {
      level: q.level,
      degree: q.degree,
      specialization: MAJORS.find((m) => hasWord(block[0], m)) || '',
      college: college.trim(),
      year: year ? String(year) : '',
      status: pursuing ? 'Pursuing' : year ? 'Completed' : '',
      scoreSystem: cgpa ? 'CGPA' : percent ? 'Percentage' : '',
      score: cgpa?.[1] || percent?.[1] || '',
    };
  });
}

export function parseResume(text, now = new Date()) {
  const lines = text.split('\n').map((l) => l.replace(/\s+/g, ' ').trim()).filter(Boolean);
  const all = lines.join('\n');
  const header = lines.slice(0, 6);

  const email = all.match(/[\w.+-]+@[\w-]+(\.[\w-]+)+/)?.[0] || '';
  const phoneMatch = all.match(/(?<!\d)(?:\+?91[\s-]?)?([6-9]\d{4})[\s-]?(\d{5})(?!\d)/);
  const phone = phoneMatch ? `+91${phoneMatch[1]}${phoneMatch[2]}` : '';
  const url = (re) => {
    const m = all.match(re)?.[0];
    return m ? `https://${m.replace(/^https?:\/\//i, '').replace(/[.,)]+$/, '')}` : '';
  };

  const fullName = header.find((l) => /^[A-Za-z][A-Za-z.' ]{2,40}$/.test(l) && l.split(' ').length <= 4 && !SECTION.test(l) && !/resume|curriculum|developer|engineer|student|intern/i.test(l)) || '';

  const skillText = section(lines, /skills/i).join(' ') || all;
  const headerText = header.join(' ');

  return {
    fullName,
    email,
    phone,
    dob: toIsoDate(labelled(lines, 'date of birth|d\\.?o\\.?b\\.?')),
    linkedin: url(/(https?:\/\/)?(www\.)?linkedin\.com\/in\/[\w%-]+\/?/i),
    github: url(/(https?:\/\/)?(www\.)?github\.com\/[\w-]+/i),
    portfolio: labelled(lines, 'portfolio').match(/\S+\.\S+/)?.[0]?.replace(/^(?!https?:)/, 'https://') || '',
    city: CITIES.find((c) => hasWord(headerText, c)) || '',
    address: labelled(lines, '(?:permanent )?address'),
    noticePeriod: labelled(lines, 'notice period'),
    skills: SKILLS.filter((s) => hasWord(skillText, s)).join(', '),
    qualifications: parseQualifications(section(lines, /education|academic/i), now.getFullYear()),
  };
}
