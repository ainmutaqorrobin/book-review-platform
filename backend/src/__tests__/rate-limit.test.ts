import request from "supertest";
import { describe, expect, it, vi } from "vitest";

vi.hoisted(() => {
  process.env.JWT_SECRET = "test-secret";
  process.env.JWT_EXPIRES_IN = "3600000";
  process.env.NODE_ENV = "test";
  process.env.REDIS_URL = "redis://127.0.0.1:6379";
  process.env.GLOBAL_RATE_LIMIT_MAX = "2";
});

vi.mock("../config/db", () => ({
  default: { query: vi.fn(), on: vi.fn() },
}));

vi.mock("../mastra/agents/analyze-agent", () => ({
  analyzeAgents: {},
  enrichReviewText: vi.fn(),
}));

vi.mock("../queues/reviewEnrichment", () => ({
  enqueueReviewEnrichment: vi.fn(),
}));

vi.mock("@mastra/core", () => ({
  Mastra: class {
    constructor(_: unknown) {}
  },
}));

import { app } from "../app";

const CLOUDFLARE_EDGE = "172.67.10.20";
const CLOUDFLARE_EDGE_V6 = "2606:4700:10::1";

// The header as the API receives it: nginx adds the address that connected to
// it, on the right.
async function statusFor(...forwardedFor: string[]) {
  const response = await request(app)
    .get("/")
    .set("X-Forwarded-For", forwardedFor.join(", "));

  return response.status;
}

describe("Rate limit by visitor", () => {
  it("counts visitors behind the same Cloudflare address separately", async () => {
    expect(await statusFor("203.0.113.1", CLOUDFLARE_EDGE)).toBe(200);
    expect(await statusFor("203.0.113.1", CLOUDFLARE_EDGE)).toBe(200);
    expect(await statusFor("203.0.113.1", CLOUDFLARE_EDGE)).toBe(429);

    expect(await statusFor("203.0.113.2", CLOUDFLARE_EDGE)).toBe(200);
  });

  it("counts one visitor together across Cloudflare addresses", async () => {
    expect(await statusFor("203.0.113.3", CLOUDFLARE_EDGE)).toBe(200);
    expect(await statusFor("203.0.113.3", CLOUDFLARE_EDGE_V6)).toBe(200);
    expect(await statusFor("203.0.113.3", "104.16.0.9")).toBe(429);
  });

  it("ignores an address the visitor puts in the header", async () => {
    expect(await statusFor("1.1.1.1", "203.0.113.4", CLOUDFLARE_EDGE)).toBe(
      200,
    );
    expect(await statusFor("2.2.2.2", "203.0.113.4", CLOUDFLARE_EDGE)).toBe(
      200,
    );
    expect(await statusFor("3.3.3.3", "203.0.113.4", CLOUDFLARE_EDGE)).toBe(
      429,
    );
  });

  it("ignores a made-up chain on requests that skip Cloudflare", async () => {
    expect(await statusFor("1.1.1.1", CLOUDFLARE_EDGE, "203.0.113.5")).toBe(
      200,
    );
    expect(await statusFor("2.2.2.2", CLOUDFLARE_EDGE, "203.0.113.5")).toBe(
      200,
    );
    expect(await statusFor("3.3.3.3", CLOUDFLARE_EDGE, "203.0.113.5")).toBe(
      429,
    );
  });
});
