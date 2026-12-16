/**
 * Converts Quill's non-breaking spaces (&nbsp; / \u00A0) into normal breakable
 * spaces while keeping intentional blank paragraphs intact.
 */
export function normalizeRichTextHtml(html: string): string {
  return html
    .replace(/<p>(?:\s|&nbsp;|\u00A0)+<\/p>/gi, "<p><br /></p>")
    .replace(/(?:&nbsp;|\u00A0)+/g, " ");
}
