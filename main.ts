// Log secret redactor: mask API keys, email addresses and card numbers.
// Plain JavaScript in a .ts file, CommonJS require on purpose: an import
// would make Node reparse this file as an ES module on every timed run,
// and plain syntax needs no type stripping either.
const { readFileSync, writeFileSync, readdirSync, mkdirSync } =
  require('node:fs');

// grade-local hands the directories over in these variables; in the
// grading container they point at /input and /output, which are also
// the fallbacks when the variables are unset.
const inDir = process.env.MAKEFUN_INPUT_DIR || '/input';
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

// Each run handles exactly one case: the only .in file in the input dir.
let name = '';
for (const entry of readdirSync(inDir)) {
  if (entry.endsWith('.in')) {
    name = entry;
    break;
  }
}

// The file is read and written as latin1, one character per byte. Every
// character the three patterns can match is ASCII, and every byte of a
// multi-byte UTF-8 character is >= 0x80, so no pattern can start, end or
// reach inside one: a non-ASCII letter is a non-word character for the
// card pattern's \b either way, and it is in none of the character
// classes. The matches are therefore exactly the ones the same regexes
// find on the decoded UTF-8 text, while every untouched byte - CR LF
// line ends, a missing final newline, emoji, accented letters - goes
// back out bit for bit. Skipping the UTF-8 decode/encode also keeps
// the string one-byte, which the regex engine scans faster; on the
// 1.8 MB practice log this measured about 12 ms quicker per run.
let text = readFileSync(inDir + '/' + name, 'latin1');

// The three passes run in the brief's exact order, each on the text the
// previous pass produced, so a key inside an email is masked first and
// a card glued to an email's tail becomes visible once the email goes.
// Order is load-bearing in both directions: john.sk_<key>@corp.com
// becomes john.[KEY]@corp.com, which is no longer an email, while
// alice@example.com4532111122223333 only exposes its card once the
// email has become [EMAIL] and the ] forms a word boundary. A single
// combined pass would get both of those wrong, so the passes stay
// separate even though three scans cost more than one.
//
// Edge cases the patterns themselves settle, kept as written rather
// than "improved": a key may start inside a word (disk_usage_... loses
// its tail), prefixes are lower-case only, an email's last part stops
// before a digit or a dot, and a card is any 16 digits in four groups
// of four with empty, space or dash gaps and a word boundary at both
// ends - no checksum, and a fifth group is left standing.
text = text.replace(/(?:sk|pk|mfk)_[A-Za-z0-9_-]{12,}/g, '[KEY]');
text = text.replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g, '[EMAIL]');
text = text.replace(/\b(?:\d{4}[- ]?){3}\d{4}\b/g, '[CARD]');

// The output directory exists in the grading container; creating it is
// only a fallback for local runs, so it sits in the catch where a
// successful write never pays for it.
const outPath = outDir + '/' + name.slice(0, -3) + '.out';
try {
  writeFileSync(outPath, text, 'latin1');
} catch {
  mkdirSync(outDir, { recursive: true });
  writeFileSync(outPath, text, 'latin1');
}
