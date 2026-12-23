import { useState } from 'react';

const emptyQualification = { level: '', degree: '', specialization: '', college: '', year: '', status: '', scoreSystem: '', score: '' };
const initial = {
  fullName: '', email: '', phone: '', whatsapp: '', dob: '', gender: '',
  qualifications: [{ ...emptyQualification }],
  noticePeriod: '', skills: '', city: '', address: '',
  portfolio: '', linkedin: '', github: '', statement: '', agreed: false,
};

const LEVELS = ["Bachelor's Degree", "Master's Degree", 'Diploma', '12th / Senior Secondary', '10th / Secondary'];
const DEGREES = ['B.Tech / B.E.', 'M.Tech / M.E.', 'BCA', 'MCA', 'BBA', 'MBA', 'B.Sc', 'M.Sc', 'B.Com', 'Diploma', 'Class XII', 'Class X'];
const YEARS = Array.from({ length: 21 }, (_, i) => String(2031 - i));

function Field({ label, name, value, onChange, error, auto, options, textarea, optional, wide, ...rest }) {
  const props = { id: name, name, value, onChange: (e) => onChange(e.target.value), 'aria-invalid': !!error, ...rest };
  return (
    <div className={`field${wide ? ' wide' : ''}${auto ? ' auto' : ''}`}>
      <label htmlFor={name}>
        {label} {optional ? <small>(optional)</small> : <b>*</b>}
        {auto && <em>Autofilled · please check</em>}
      </label>
      {options ? (
        <select {...props}>
          <option value="">Select</option>
          {options.map((o) => <option key={o}>{o}</option>)}
        </select>
      ) : textarea ? <textarea rows="4" {...props} /> : <input {...props} />}
      {error && <span className="error">{error}</span>}
    </div>
  );
}

export default function App() {
  const [form, setForm] = useState(initial);
  const [auto, setAuto] = useState(new Set());
  const [errors, setErrors] = useState({});
  const [resume, setResume] = useState({ state: 'idle', message: '' });
  const [sameNumber, setSameNumber] = useState(false);
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState('');
  const [submitError, setSubmitError] = useState('');

  const unmark = (key) => setAuto((a) => { const next = new Set(a); next.delete(key); return next; });

  const set = (key) => (value) => {
    setForm((f) => ({ ...f, [key]: value, ...(key === 'phone' && sameNumber ? { whatsapp: value } : {}) }));
    unmark(key);
  };

  const setQ = (i, key) => (value) => {
    setForm((f) => ({ ...f, qualifications: f.qualifications.map((q, n) => (n === i ? { ...q, [key]: value } : q)) }));
    unmark(`qualifications.${i}.${key}`);
  };

  const bind = (key) => ({ name: key, value: form[key], onChange: set(key), error: errors[key], auto: auto.has(key) });

  // Fill only empty fields, so nothing the user typed is overwritten.
  function applyParsed(data) {
    const next = { ...form, qualifications: form.qualifications.map((q) => ({ ...q })) };
    const marked = new Set(auto);
    let count = 0;
    for (const [key, value] of Object.entries(data)) {
      if (key !== 'qualifications' && value && key in next && !next[key]) {
        next[key] = value;
        marked.add(key);
        count++;
      }
    }
    (data.qualifications || []).slice(0, 5).forEach((parsed, i) => {
      next.qualifications[i] ||= { ...emptyQualification };
      for (const [key, value] of Object.entries(parsed)) {
        if (value && !next.qualifications[i][key]) {
          next.qualifications[i][key] = value;
          marked.add(`qualifications.${i}.${key}`);
          count++;
        }
      }
    });
    if (sameNumber && !next.whatsapp) next.whatsapp = next.phone;
    setForm(next);
    setAuto(marked);
    setErrors({});
    return count;
  }

  async function onResume(e) {
    const file = e.target.files[0];
    e.target.value = '';
    if (!file) return;
    if (file.type !== 'application/pdf' || file.size > 2 * 1024 * 1024) {
      return setResume({ state: 'error', message: 'Please choose a PDF under 2 MB.' });
    }
    setResume({ state: 'loading', message: 'Reading your resume…' });
    try {
      const res = await fetch('/api/parse-resume', { method: 'POST', headers: { 'Content-Type': 'application/pdf' }, body: file });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      const count = applyParsed(data);
      setResume({ state: 'ok', message: count ? `${count} fields filled from your resume. Please check them and complete the rest.` : 'No new details found. Please fill the form manually.' });
    } catch (err) {
      setResume({ state: 'error', message: err.message || 'Upload failed. Please try again.' });
    }
  }

  async function onSubmit(e) {
    e.preventDefault();
    setSending(true);
    setSubmitError('');
    try {
      const res = await fetch('/api/applications', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
      const data = await res.json();
      if (res.ok) return setDone(data.id);
      setErrors(data.errors || {});
      setSubmitError(data.errors ? 'Please fix the highlighted fields.' : data.message);
      setTimeout(() => document.querySelector('[aria-invalid="true"]')?.focus(), 0);
    } catch {
      setSubmitError('Network error. Please try again.');
    } finally {
      setSending(false);
    }
  }

  if (done) {
    return (
      <main className="card success">
        <h1>Application received</h1>
        <p>Demo reference: <code>{done}</code></p>
        <p>This is a prototype. Nothing was sent to Cynbit.</p>
      </main>
    );
  }

  const q0 = form.qualifications;
  const required = [...Object.entries(form).filter(([k]) => !['qualifications', 'github', 'agreed'].includes(k)).map(([, v]) => v), ...q0.flatMap(Object.values), form.agreed];
  const progress = Math.round((required.filter(Boolean).length / required.length) * 100);

  return (
    <>
      <div className="banner">Unofficial prototype for a technical assessment. Please use sample data.</div>
      <div className="progress" role="progressbar" aria-valuenow={progress} aria-valuemin="0" aria-valuemax="100"><span style={{ width: `${progress}%` }} /><small>{progress}% complete</small></div>
      <main>
        <h1>Submit your blueprint</h1>
        <p className="sub">Complete the required fields (<b>*</b>).</p>

        <section className="card upload">
          <div>
            <h2>Autofill with resume</h2>
            <p>PDF, max 2 MB. The file is read once and not stored.</p>
          </div>
          <label className="button">
            {resume.state === 'loading' ? 'Reading…' : 'Upload resume'}
            <input type="file" accept="application/pdf" onChange={onResume} disabled={resume.state === 'loading'} />
          </label>
          {resume.message && <p className={`status ${resume.state}`} role="status">{resume.message}</p>}
        </section>

        <form className="card" onSubmit={onSubmit} noValidate>
          <h2><i>1</i> Basic information</h2>
          <div className="grid">
            <Field label="Full name" placeholder="e.g. Alex Rivera" autoComplete="name" {...bind('fullName')} />
            <Field label="Email address" type="email" placeholder="alex@domain.com" autoComplete="email" {...bind('email')} />
            <Field label="Phone number" type="tel" placeholder="+91..." autoComplete="tel" {...bind('phone')} />
            <div>
              <Field label="WhatsApp number" type="tel" placeholder="+91..." disabled={sameNumber} {...bind('whatsapp')} />
              <label className="check">
                <input type="checkbox" checked={sameNumber} onChange={(e) => { setSameNumber(e.target.checked); if (e.target.checked) set('whatsapp')(form.phone); }} />
                Same as phone number
              </label>
            </div>
            <Field label="Date of birth" type="date" {...bind('dob')} />
            <Field label="Gender" options={['Female', 'Male', 'Other', 'Prefer not to say']} {...bind('gender')} />
          </div>

          <h2><i>2</i> Academic &amp; professional background</h2>
          {form.qualifications.map((q, i) => {
            const b = (key) => ({ name: `qualifications.${i}.${key}`, value: q[key], onChange: setQ(i, key), error: errors[`qualifications.${i}.${key}`], auto: auto.has(`qualifications.${i}.${key}`) });
            return (
              <fieldset key={i}>
                <legend>Qualification {i + 1}{i === 0 ? ' (highest / latest)' : ''}</legend>
                <div className="grid">
                  <Field label="Highest qualification" options={LEVELS} {...b('level')} />
                  <Field label="Degree / qualification" options={DEGREES} {...b('degree')} />
                  <Field label="Specialization / major" placeholder="e.g. Computer Science" {...b('specialization')} />
                  <Field label="College / university" placeholder="e.g. XYZ University" {...b('college')} />
                  <Field label="Graduation year" options={YEARS} {...b('year')} />
                  <Field label="Education status" options={['Completed', 'Pursuing']} {...b('status')} />
                  <Field label="Score system" options={['CGPA', 'Percentage']} {...b('scoreSystem')} />
                  <Field label="Score value" inputMode="decimal" placeholder="e.g. 8.4" {...b('score')} />
                </div>
                {i > 0 && i === form.qualifications.length - 1 && (
                  <button type="button" className="link" onClick={() => setForm((f) => ({ ...f, qualifications: f.qualifications.slice(0, -1) }))}>Remove</button>
                )}
              </fieldset>
            );
          })}
          {form.qualifications.length < 5 && (
            <button type="button" className="ghost" onClick={() => setForm((f) => ({ ...f, qualifications: [...f.qualifications, { ...emptyQualification }] }))}>+ Add another qualification</button>
          )}
          <div className="grid">
            <Field label="Notice period" placeholder="e.g. Immediate / 30 days" {...bind('noticePeriod')} />
            <Field label="Key technical skills" placeholder="e.g. React, Node.js" {...bind('skills')} />
          </div>

          <h2><i>3</i> Location &amp; presence</h2>
          <div className="grid">
            <Field label="Current city" placeholder="e.g. Bangalore" wide {...bind('city')} />
            <Field label="Permanent address" placeholder="Full residential address..." textarea wide {...bind('address')} />
            <Field label="Portfolio / resume link" type="url" placeholder="https://drive.google.com/..." {...bind('portfolio')} />
            <Field label="LinkedIn profile URL" type="url" placeholder="https://linkedin.com/in/..." {...bind('linkedin')} />
            <Field label="GitHub / Behance" type="url" placeholder="https://github.com/..." optional wide {...bind('github')} />
          </div>

          <h2><i>4</i> Architectural narrative</h2>
          <div className="grid">
            <Field label="Why Cynbit? / Application statement" placeholder="What drives your engineering goals?" textarea wide {...bind('statement')} />
          </div>

          <label className="check agree">
            <input type="checkbox" checked={form.agreed} aria-invalid={!!errors.agreed} onChange={(e) => set('agreed')(e.target.checked)} />
            I agree that this demo data is processed for testing and deleted within 24 hours. <b>*</b>
          </label>
          {errors.agreed && <span className="error">{errors.agreed}</span>}
          {submitError && <p className="status error" role="alert">{submitError}</p>}
          <button className="button full" disabled={sending}>{sending ? 'Submitting…' : 'Submit application blueprint →'}</button>
        </form>
      </main>
    </>
  );
}
