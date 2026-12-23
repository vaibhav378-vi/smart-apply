const REQUIRED = ['fullName', 'email', 'phone', 'whatsapp', 'dob', 'gender', 'noticePeriod', 'skills', 'city', 'address', 'portfolio', 'linkedin', 'statement'];
const Q_REQUIRED = ['level', 'degree', 'specialization', 'college', 'year', 'status', 'scoreSystem', 'score'];

const filled = (v) => typeof v === 'string' && v.trim().length > 0 && v.length <= 3000;

export function validate(body = {}) {
  const errors = {};
  for (const key of REQUIRED) if (!filled(body[key])) errors[key] = 'Required';

  if (!errors.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email)) errors.email = 'Enter a valid email';
  for (const key of ['phone', 'whatsapp']) {
    if (!errors[key] && !/^\+?\d[\d\s-]{8,15}$/.test(body[key])) errors[key] = 'Enter a valid number';
  }
  for (const key of ['portfolio', 'linkedin', 'github']) {
    if (body[key] && !/^https?:\/\/\S+\.\S+$/.test(body[key])) errors[key] = 'Enter a full link starting with https://';
  }

  const quals = Array.isArray(body.qualifications) ? body.qualifications : [];
  if (!quals.length) errors.qualifications = 'Add at least one qualification';
  quals.slice(0, 5).forEach((q, i) => {
    for (const key of Q_REQUIRED) if (!filled(q?.[key])) errors[`qualifications.${i}.${key}`] = 'Required';
    const max = q?.scoreSystem === 'CGPA' ? 10 : 100;
    if (filled(q?.score) && !(Number(q.score) >= 0 && Number(q.score) <= max)) {
      errors[`qualifications.${i}.score`] = `Must be between 0 and ${max}`;
    }
  });

  if (body.agreed !== true) errors.agreed = 'Please accept to continue';
  return errors;
}
