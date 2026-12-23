// Creates a fictional resume PDF for demos. Needs: npm i -D pdf-lib
import { PDFDocument, StandardFonts } from 'pdf-lib';
import { writeFile } from 'node:fs/promises';

const lines = ['Aarav Sharma', 'aarav.sharma@example.com | +91 98765 43210 | Jaipur, Rajasthan', 'linkedin.com/in/aarav-sharma-demo | github.com/aarav-demo', 'Portfolio: aarav-demo.example.com', 'Address: 12 Sample Nagar, Jaipur 302000', '', 'Education', 'B.Tech in Computer Science, Example Institute of Technology', '2023 - 2027 | CGPA: 8.4', 'Class XII, Demo Public School', '2023 | 88.2%', '', 'Skills', 'React, Node.js, Express, MongoDB, JavaScript, Git', '', 'Projects', 'Task tracker with REST API'];
const doc = await PDFDocument.create();
const page = doc.addPage();
const font = await doc.embedFont(StandardFonts.Helvetica);
lines.forEach((text, i) => text && page.drawText(text, { x: 50, y: 780 - i * 22, size: i === 0 ? 20 : 11, font }));
await writeFile('samples/sample-resume.pdf', await doc.save());
