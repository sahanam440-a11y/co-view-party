import { describe, it, expect } from "vitest";
import { extractYouTubeId } from "@/lib/youtubeUrl";
import { isSecretVideo, stripSecretMarker, SECRET_VIDEO_PASSWORD } from "@/lib/proposalConfig";
import { detectLoveEffects } from "@/lib/loveEffects";
import { formatMessageTime } from "@/lib/messageTime";

describe("formatMessageTime", () => {
  const UTC_TS = "2026-10-24T14:52:32.339165+00:00";

  it("shows the same moment as different phone times in different timezones", () => {
    // 14:52 UTC reads as 8:22 pm on a phone in India and 9:52 am in Chicago (CDT).
    expect(formatMessageTime(UTC_TS, "Asia/Kolkata")).toMatch(/8:22/);
    expect(formatMessageTime(UTC_TS, "America/Chicago")).toMatch(/9:52/);
  });

  it("returns empty text for invalid timestamps instead of a wrong time", () => {
    expect(formatMessageTime("not a time")).toBe("");
  });
});

describe("secret proposal video", () => {
  it("treats a [SECRET]-prefixed title as locked, case-insensitively", () => {
    expect(isSecretVideo("[SECRET] Our song")).toBe(true);
    expect(isSecretVideo("  [secret] Our song")).toBe(true);
  });

  it("leaves normal titles unlocked", () => {
    expect(isSecretVideo("Our song")).toBe(false);
    expect(isSecretVideo("")).toBe(false);
  });

  it("strips the [SECRET] marker from the title", () => {
    expect(stripSecretMarker("[SECRET] Our song")).toBe("Our song");
  });

  it("has a password configured for the gate", () => {
    expect(SECRET_VIDEO_PASSWORD.length).toBeGreaterThan(0);
  });
});

describe("example", () => {
  it("should pass", () => {
    expect(true).toBe(true);
  });
});

describe("extractYouTubeId", () => {
  it("accepts a standard YouTube watch link with extra query parameters", () => {
    expect(extractYouTubeId("https://www.youtube.com/watch?feature=share&v=dQw4w9WgXcQ")).toBe("dQw4w9WgXcQ");
  });

  it("accepts short, live, and mobile YouTube links", () => {
    expect(extractYouTubeId("https://youtu.be/dQw4w9WgXcQ?t=10")).toBe("dQw4w9WgXcQ");
    expect(extractYouTubeId("https://m.youtube.com/shorts/dQw4w9WgXcQ")).toBe("dQw4w9WgXcQ");
    expect(extractYouTubeId("https://youtube.com/live/dQw4w9WgXcQ?feature=share")).toBe("dQw4w9WgXcQ");
  });

  it("rejects non-YouTube links and malformed video IDs", () => {
    expect(extractYouTubeId("https://instagram.com/reel/dQw4w9WgXcQ")).toBeNull();
    expect(extractYouTubeId("https://youtube.com/watch?v=short")).toBeNull();
    expect(extractYouTubeId("not a video link")).toBeNull();
  });
});

describe("detectLoveEffects", () => {
  it("triggers kisses for kiss words", () => {
    expect(detectLoveEffects("kiss me")).toContain("kisses");
  });

  it("triggers love words for love messages", () => {
    expect(detectLoveEffects("I love you so much")).toContain("loveWords");
  });

  it("triggers flowers for rose messages", () => {
    expect(detectLoveEffects("a rose for you")).toContain("flowers");
  });

  it("triggers kisses and hearts from emojis", () => {
    const effects = detectLoveEffects("😘❤️");
    expect(effects).toContain("kisses");
    expect(effects).toContain("hearts");
  });

  it("does not match plain messages", () => {
    expect(detectLoveEffects("are you coming to the room?")).toEqual([]);
  });

  it("does not match love inside unrelated words", () => {
    expect(detectLoveEffects("I wear gloves in winter")).toEqual([]);
  });
});
