// Read a .txt / .md / .docx file into plain text, entirely in the browser.

const MAX = 5 * 1024 * 1024;

function decodeEntities(s: string): string {
  return s
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&amp;/g, '&');
}

/** Paragraph text from word/document.xml (good enough for checking; formatting is dropped). */
export function docxXmlToText(xml: string): string {
  const body = xml
    .replace(/<w:tab\/>/g, '\t')
    .replace(/<w:br[^>]*\/>/g, '\n')
    .replace(/<\/w:p>/g, '\n')
    .replace(/<w:delText[^>]*>[\s\S]*?<\/w:delText>/g, '')
    .replace(/<[^>]+>/g, '');
  return decodeEntities(body).replace(/\n{3,}/g, '\n\n').trim();
}

export async function readTextFile(file: File): Promise<string> {
  if (file.size > MAX) throw new Error('too-big');
  const name = file.name.toLowerCase();
  if (name.endsWith('.docx')) {
    const { unzipSync, strFromU8 } = await import('fflate');
    const files = unzipSync(new Uint8Array(await file.arrayBuffer()), { filter: (f) => f.name === 'word/document.xml' });
    const xml = files['word/document.xml'];
    if (!xml) throw new Error('bad-docx');
    return docxXmlToText(strFromU8(xml));
  }
  if (name.endsWith('.doc') || name.endsWith('.pdf')) throw new Error('unsupported');
  return (await file.text()).replace(/\r\n?/g, '\n');
}
