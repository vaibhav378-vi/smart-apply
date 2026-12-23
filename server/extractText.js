import { getDocument } from 'pdfjs-dist/legacy/build/pdf.mjs';

// Rebuild visual lines from PDF text fragments using their vertical position.
export async function extractText(buffer) {
  const pdf = await getDocument({ data: new Uint8Array(buffer), verbosity: 0 }).promise;
  const lines = [];
  for (let p = 1; p <= Math.min(pdf.numPages, 5); p++) {
    const { items } = await (await pdf.getPage(p)).getTextContent();
    let y = null;
    let line = '';
    for (const item of items) {
      if (!('str' in item)) continue;
      const nextY = item.transform[5];
      if (y !== null && Math.abs(nextY - y) > 3) {
        lines.push(line);
        line = '';
      }
      line += (line && !line.endsWith(' ') ? ' ' : '') + item.str;
      y = nextY;
    }
    lines.push(line);
  }
  await pdf.loadingTask.destroy();
  return lines.join('\n');
}
