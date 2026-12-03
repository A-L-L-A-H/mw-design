export default {
  extends: ['@commitlint/config-conventional'],
  ignores: [(commit) => commit.trim() === 'oke'],
  rules: {
    'subject-case': [2, 'never', ['start-case', 'pascal-case', 'upper-case']],
    'body-max-line-length': [0],
  },
};
