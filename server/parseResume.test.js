import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseResume } from './parseResume.js';

const sample = `Aarav Sharma
aarav.sharma@example.com | +91 98765 43210 | Jaipur, Rajasthan
linkedin.com/in/aarav-sharma-demo | github.com/aarav-demo
Portfolio: aarav-demo.example.com
Address: 12 Sample Nagar, Jaipur 302000
Education
B.Tech in Computer Science, Example Institute of Technology
2023 - 2027 | CGPA: 8.4
Class XII, Demo Public School
2023 | 88.2%
Skills
React, Node.js, Express, MongoDB, JavaScript, Git
Projects
Todo app`;

test('reads basic details', () => {
  const r = parseResume(sample, new Date('2026-12-23'));
  assert.equal(r.fullName, 'Aarav Sharma');
  assert.equal(r.email, 'aarav.sharma@example.com');
  assert.equal(r.phone, '+919876543210');
  assert.equal(r.city, 'Jaipur');
  assert.equal(r.github, 'https://github.com/aarav-demo');
  assert.match(r.skills, /React/);
  assert.doesNotMatch(r.skills, /Java,|Java$/);
});

test('reads each qualification separately', () => {
  const [btech, school] = parseResume(sample, new Date('2026-12-23')).qualifications;
  assert.deepEqual(
    [btech.degree, btech.specialization, btech.year, btech.status, btech.score],
    ['B.Tech / B.E.', 'Computer Science', '2027', 'Pursuing', '8.4'],
  );
  assert.equal(btech.college, 'Example Institute of Technology');
  assert.deepEqual([school.degree, school.college, school.scoreSystem, school.score], ['Class XII', 'Demo Public School', 'Percentage', '88.2']);
});

test('leaves unknown fields empty', () => {
  const r = parseResume('Hello world');
  assert.equal(r.email, '');
  assert.equal(r.dob, '');
  assert.deepEqual(r.qualifications, []);
});
