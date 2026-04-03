import { beforeEach, describe, expect, it } from "vitest";

import { readHistory, saveHistoryEntry } from "@/lib/history/local-history";

describe("local history", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("stores and reads entries", () => {
    const history = saveHistoryEntry({
      mode: "latex",
      input: "x+1",
    });

    expect(history).toHaveLength(1);
    expect(readHistory()).toHaveLength(1);
  });

  it("deduplicates by mode and input", () => {
    saveHistoryEntry({
      mode: "latex",
      input: "x+1",
    });

    const history = saveHistoryEntry({
      mode: "latex",
      input: "x+1",
    });

    expect(history).toHaveLength(1);
    expect(history[0]?.input).toBe("x+1");
  });
});
