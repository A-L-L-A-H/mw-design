import { describe, expect, test } from "bun:test";
import {
  applyBump,
  classifyCommits,
  nextRelease,
  parseTag,
} from "../../.github/scripts/next-version.mjs";

describe("parseTag", () => {
  test("accepts v-prefixed and bare semver", () => {
    expect(parseTag("v2.0.2")).toEqual({ major: 2, minor: 0, patch: 2 });
    expect(parseTag(" 1.4.0 ")).toEqual({ major: 1, minor: 4, patch: 0 });
  });

  test("rejects prerelease and junk", () => {
    expect(parseTag("v1.0.0-rc.1")).toBeNull();
    expect(parseTag("latest")).toBeNull();
  });
});

describe("applyBump", () => {
  test("major resets minor and patch", () => {
    expect(applyBump("v2.3.4", "major")).toBe("3.0.0");
  });
  test("minor resets patch", () => {
    expect(applyBump("v2.3.4", "minor")).toBe("2.4.0");
  });
  test("patch advances patch", () => {
    expect(applyBump("v2.3.4", "patch")).toBe("2.3.5");
  });
});

describe("classifyCommits", () => {
  test("feat wins over fix", () => {
    expect(
      classifyCommits([{ subject: "fix(ui): x" }, { subject: "feat: y" }]),
    ).toBe("minor");
  });
  test("breaking marker wins over everything", () => {
    expect(
      classifyCommits([
        { subject: "feat: y" },
        { subject: "refactor(core)!: drop legacy" },
      ]),
    ).toBe("major");
  });
  test("BREAKING CHANGE footer counts", () => {
    expect(
      classifyCommits([
        { subject: "refactor: swap runtime", body: "BREAKING CHANGE: config moved" },
      ]),
    ).toBe("major");
  });
  test("fix, perf, refactor, deps bump patch", () => {
    for (const subject of [
      "fix(server): 404",
      "perf: cache",
      "refactor: split",
      "deps: bump sharp",
      "build(docker): copy server",
      "revert: undo",
    ]) {
      expect(classifyCommits([{ subject }])).toBe("patch");
    }
  });
  test("docs, ci, test, chore, style do not release", () => {
    for (const subject of [
      "docs: readme",
      "ci: add job",
      "test: add case",
      "chore: tidy",
      "style: format",
    ]) {
      expect(classifyCommits([{ subject }])).toBe("none");
    }
  });
  test("release promotion commits are ignored", () => {
    expect(
      classifyCommits([{ subject: "chore(release): promote dev to main (#41)" }]),
    ).toBe("none");
  });
  test("non-conventional commits do not release on their own", () => {
    expect(classifyCommits([{ subject: "Update README" }])).toBe("none");
  });
});

describe("nextRelease", () => {
  test("no releasable commits means no release", () => {
    expect(
      nextRelease("v2.0.2", [{ subject: "docs: typo" }, { subject: "ci: x" }]),
    ).toEqual({ bump: "none", version: "2.0.2", release: false });
  });

  test("feature produces the next minor", () => {
    expect(nextRelease("v2.0.2", [{ subject: "feat(ui): kanban role" }])).toEqual(
      { bump: "minor", version: "2.1.0", release: true },
    );
  });
});
