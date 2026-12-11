const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');

const root = path.resolve(__dirname, '..');
const reader = path.join(root, 'app', 'reader');
const read = name => fs.readFileSync(path.join(reader, name), 'utf8').replace(/\r\n/g, '\n');
const hash = text => "'sha256-" + createHash('sha256').update(text, 'utf8').digest('base64') + "'";
const scriptHashes = [];
let html = read('index.html').replace(/<script src="([^"]+)"><\/script>/g, (_, name) => {
  const script = read(name).replace(/<\/script/gi, '<\\/script');
  scriptHashes.push(hash(script));
  return '<script>' + script + '</script>';
});
const css = read('reader.css');
html = html.replace('<link rel="stylesheet" href="reader.css">', () => '<style>' + css + '</style>');
html = html.replace("script-src 'self'", 'script-src ' + scriptHashes.join(' '))
           .replace("style-src 'self'", 'style-src ' + hash(css));
const dest = path.join(root, 'dist', 'TOEFL-Reader.html');
fs.mkdirSync(path.dirname(dest), { recursive: true });
fs.writeFileSync(dest, html);
