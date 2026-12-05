import { compile } from 'html-to-text';
import { decodeHTML } from 'entities';

// Compile conversion rules once, rather than rebuilding the parser for every listing.
const toText = compile({
    wordwrap: false,
    selectors: [
      { selector: 'a', options: { ignoreHref: true } },
      { selector: 'img', format: 'skip' },
      { selector: 'script', format: 'skip' },
      { selector: 'style', format: 'skip' },
      ...['h1', 'h2', 'h3', 'h4', 'h5', 'h6'].map(selector => ({ selector, options: { uppercase: false } })),
    ],
    limits: { maxInputLength: 200000 },
});

/** Store readable text only. Source HTML never becomes executable browser markup. */
export function descriptionText(html = '') {
  let decoded = html;
  // Greenhouse descriptions can be encoded twice. Bound decoding work for untrusted input.
  for (let pass = 0; pass < 3; pass++) {
    const next = decodeHTML(decoded);
    if (next === decoded) break;
    decoded = next;
  }
  const text = toText(decoded).replace(/\u00a0/g, ' ').trim();
  return { description: text.slice(0, 60000), descriptionTruncated: text.length > 60000 || decoded.length > 200000 };
}
