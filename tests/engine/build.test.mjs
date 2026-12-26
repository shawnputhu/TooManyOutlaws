// Build tests: the comment stripping used for the version players download.  node --test tests/engine
import test from 'node:test';
import assert from 'node:assert/strict';
import { stripComments } from '../../build/build.mjs';

/** Runs a piece of code and returns what it hands back (to check the stripped code still behaves the same). */
const run = code => new Function(code + '\nreturn result;')();

test('comments go, everything else stays', () => {
  const src = '/** a note */\nconst a = 1; // another note\n/* one\n   more */\nconst result = a + 1;\n';
  const out = stripComments(src);
  assert.ok(!out.includes('note') && !out.includes('more'), 'no comment text left');
  assert.equal(run(out), 2, 'the code still gives the same answer');
});

test('// and /* inside text and patterns are not mistaken for comments', () => {
  // A web address in a string, comment-like text in a template, and a pattern with slashes must all survive.
  const src = "const u = 'https://example.com/a'; const t = `/* not a comment */`; const r = /\\/\\//.test('//');\nconst result = [u, t, r].join('|');";
  assert.equal(run(stripComments(src)), 'https://example.com/a|/* not a comment */|true');
});

test('a comment between two lines keeps them apart', () => {
  // Without the line break, "a = 1" and "b = 2" could run together into one broken statement.
  const src = 'let a = 1/* gone\n*/let b = 2\nconst result = a + b';
  assert.equal(run(stripComments(src)), 3);
});

test('multi-line template text keeps its blank lines and spaces', () => {
  // Tidying removes blank lines and line-end spaces, but never inside text between backticks.
  const src = 'const result = `line one  \n\n\nline four`; // note';
  assert.equal(run(stripComments(src)), 'line one  \n\n\nline four');
});
