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

  // The promote workflow squash-merges the dev→main PR, and GitHub concatenates
  // every squashed commit message into the merge commit body. A BREAKING CHANGE
  // footer from a long-merged commit therefore re-appears in every later
  // promotion squash. The squash itself is an aggregate: it must never carry
  // semver weight of its own, because the real signal is the dev history the
  // promote workflow reads directly.
  test("promotion squash commits are inert regardless of their body", () => {
    const squash = {
      subject: "release: promote dev to main (#107)",
      body: "* fix: old work\n\nBREAKING CHANGE: Removed Google Fonts CDN dependency, replaced with local fonts.css\n\n* feat(ui): add tab Button variant with aria-pressed state",
    };
    expect(classifyCommits([squash])).toBe("none");
    // The promotion commits keep no semver weight even with real commits around
    // them: the derived bump must come only from the genuine dev commits.
    expect(
      classifyCommits([
        squash,
        { subject: "feat(ui): tab variant" },
        { subject: "fix(ui): kicker floor" },
      ]),
    ).toBe("minor");
  });

  // Dev history keeps the original commit objects forever even after their
  // content shipped through a promotion squash, so tag..dev re-lists old
  // commits. Their BREAKING CHANGE lines sit mid-body (narrative text), not in
  // the trailer block. Conventional Commits places footers in the final
  // paragraph, so only that block may trigger a major bump.
  test("BREAKING CHANGE only counts inside the trailer block", () => {
    const shippedDuplicate = {
      subject: "fix: complete audit fixes T01-T10 and resolve critical issues",
      body: "- T01-T05: Config & docs fixes\n- T09-T10: UI fixes\n\nBREAKING CHANGE: Removed Google Fonts CDN dependency, replaced with local fonts.css\n- Added @moonwitness/assets/fonts.css import in main.tsx\n\nNote: Visual audit identified runtime errors that require follow-up work.",
    };
    expect(classifyCommits([shippedDuplicate])).toBe("patch");

    // A genuine trailer-block footer still forces a major bump.
    const genuine = {
      subject: "refactor: swap runtime",
      body: "Some prose.\n\nBREAKING CHANGE: config moved",
    };
    expect(classifyCommits([genuine])).toBe("major");
  });
});
