// Resume text extraction from PDF and DOCX files

/**
 * Extract plain text from a PDF file using pdf.js
 */
export async function extractTextFromPDF(file) {
  const arrayBuffer = await file.arrayBuffer();

  // Dynamically import pdfjs-dist
  const pdfjsLib = await import('pdfjs-dist');

  // Set worker source
  pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
    'pdfjs-dist/build/pdf.worker.min.mjs',
    import.meta.url
  ).href;

  const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
  const numPages = pdf.numPages;
  const textParts = [];

  for (let i = 1; i <= numPages; i++) {
    const page = await pdf.getPage(i);
    const textContent = await page.getTextContent();
    const pageText = textContent.items
      .map((item) => item.str)
      .join(' ')
      .replace(/\s+/g, ' ')
      .trim();
    textParts.push(pageText);
  }

  return textParts.join('\n\n');
}

/**
 * Extract plain text from a DOCX file using mammoth
 */
export async function extractTextFromDOCX(file) {
  const arrayBuffer = await file.arrayBuffer();
  const mammoth = await import('mammoth');
  const result = await mammoth.extractRawText({ arrayBuffer });
  return result.value;
}

/**
 * Auto-detect file type and extract text
 */
export async function extractResumeText(file) {
  if (!file) throw new Error('No file provided');

  const name = file.name.toLowerCase();

  if (name.endsWith('.pdf')) {
    return extractTextFromPDF(file);
  } else if (name.endsWith('.docx')) {
    return extractTextFromDOCX(file);
  } else if (name.endsWith('.txt')) {
    return file.text();
  } else {
    throw new Error('Unsupported file type. Please upload PDF, DOCX, or TXT.');
  }
}

/**
 * Truncate text to a safe token limit (~12,000 chars ≈ 3,000 tokens)
 */
export function truncateText(text, maxChars = 12000) {
  if (text.length <= maxChars) return text;
  return text.slice(0, maxChars) + '\n\n[... content truncated for length ...]';
}
