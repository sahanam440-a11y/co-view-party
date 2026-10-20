import { describe, it, expect } from "vitest";
import { extractYouTubeId } from "@/lib/youtubeUrl";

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
