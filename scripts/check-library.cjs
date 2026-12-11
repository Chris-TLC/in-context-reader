const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

function readLibrary(name) {
  const source = fs.readFileSync(path.join(__dirname, '../app/reader', name + '.js'), 'utf8');
  return vm.runInNewContext(source + '\n' + name);
}

const articles = readLibrary('articles');
const vocabulary = readLibrary('vocabulary');
assert.equal(articles.length, 85);
assert.equal(new Set(vocabulary.map(entry => entry.word.toLowerCase())).size, 4250);
assert.equal(vocabulary.length, 4250);
const byId = new Map(articles.map(article => [article.id, article]));
for (const entry of vocabulary) {
  const paragraph = byId.get(entry.id)?.paragraphs[entry.para - 1];
  assert.ok(paragraph?.includes(entry.sentence), entry.word);
  assert.ok(entry.sentence.includes(entry.form), entry.word);
}
console.log('85 articles and all 4,250 source sentences verified.');
