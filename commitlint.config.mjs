export default {
  extends: ['@commitlint/config-conventional'],
  ignores: [
    (commit) => commit.trim() === 'oke',
    // Legacy ultra work landed with task-ID style subjects; keep historical
    // commits parseable while new conventional commits stay enforced.
    (commit) => /^T\d+(\s|:)/.test(commit.trim()),
    // Historical merged work landed with literal \n escapes in the header,
    // making it exceed header-max-length. Ignore only that exact malformed
    // commit; all new commits stay fully linted.
    (commit) => commit.trim().startsWith('chore(assets): adopt 11 Z: ARTS PNGs'),
  ],
  rules: {
    'subject-case': [2, 'never', ['start-case', 'pascal-case', 'upper-case']],
    'body-max-line-length': [0],
    'footer-max-line-length': [0],
    'header-max-length': [2, 'always', 120],
  },
};
