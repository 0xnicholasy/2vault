import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const root = new URL("../../", import.meta.url).pathname;
const tracked = (...patterns: string[]): string[] =>
  execFileSync("git", ["ls-files", ...patterns], { cwd: root, encoding: "utf8" })
    .split("\n")
    .filter(Boolean);
const read = (file: string): string => readFileSync(root + file, "utf8");

describe("repo rules", () => {
  it("tracks no claude-mem activity logs in CLAUDE.md files", () => {
    const bad = tracked("CLAUDE.md", "**/CLAUDE.md").filter((f) =>
      read(f).includes("<claude-mem-context>"),
    );
    expect(bad).toEqual([]);
  });

  it("uses react-icons, not inline SVG, in the UI", () => {
    const bad = tracked("src/**/*.tsx").filter((f) => /<svg[\s>]/.test(read(f)));
    expect(bad).toEqual([]);
  });

  it("has no emoji in source code", () => {
    const emoji = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B50}]/u;
    const bad = tracked("src/**/*.ts", "src/**/*.tsx").filter((f) => emoji.test(read(f)));
    expect(bad).toEqual([]);
  });
});
