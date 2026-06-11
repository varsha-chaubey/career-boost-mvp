import { GlobalWorkerOptions, getDocument, PDFDocumentProxy } from 'pdfjs-dist/legacy/build/pdf';

GlobalWorkerOptions.workerSrc = '/pdfjs/pdf.worker.min.mjs';

async function loadPDF(file: File): Promise<PDFDocumentProxy> {
  const arrayBuffer = await file.arrayBuffer();
  return getDocument({ data: arrayBuffer }).promise;
}

export async function extractTextFromPDF(file: File): Promise<string> {
  try {
    const pdf = await loadPDF(file);
    let fullText = '';

    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const textContent = await page.getTextContent();
      const pageText = textContent.items.map((item: any) => item.str).join(' ');
      fullText += pageText + '\n';
    }

    return fullText;
  } catch (error) {
    console.error('Error extracting text from PDF:', error);
    throw new Error('Failed to extract text from PDF');
  }
}

export async function validatePDFFile(file: File): Promise<boolean> {
  try {
    const pdf = await loadPDF(file);
    return pdf.numPages > 0;
  } catch (error) {
    console.error('PDF validation failure:', error);
    return false;
  }
}
