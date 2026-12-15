// Isolate Latin names and international phone numbers inside RTL prose.
// Keep attributes, links and escaped entities intact; only wrap text nodes.
const latin = /\d*\p{Script=Latin}[\p{Script=Latin}\p{M}\d]*(?:[.@+_:/–-][\p{Script=Latin}\p{M}\d]+)*(?:(?:[ \u00a0]+|[ \u00a0]*→[ \u00a0]*)[\p{Script=Latin}\p{M}\d]+(?:[.@+_:/–-][\p{Script=Latin}\p{M}\d]+)*)*|\+\d{7,15}/gu;
export const bidiText = (text, rtl) => rtl ? text.replace(latin, value => '\u2066' + value + '\u2069') : text;
export function bidiHtml(html, rtl) {
  if (!rtl) return html;
  let option = false;
  return html.split(/(<[^>]*>)/g).map(part => {
    if (part.startsWith('<')) {
      if (/^<option\b/i.test(part)) option = true;
      if (/^<\/option\b/i.test(part)) option = false;
      return part;
    }
    return part.split(/(&(?:#\d+|#x[\da-f]+|[a-z]+);)/gi).map(text => text.startsWith('&') ? text :
      option ? bidiText(text, true) : text.replace(latin, value => `<bdi dir="ltr">${value}</bdi>`)).join('');
  }).join('');
}
