import { describe, expect, it } from "vitest";
import {
  assertRequiredEnvironment,
  collectEnvironmentStatus,
  getAiEnrichmentModel,
} from "../config/env";

describe("environment configuration", () => {
  it("reports set, fallback, and missing env values", () => {
    const entries = collectEnvironmentStatus({
      DATABASE_URL: "postgresql://db",
      JWT_SECRET: "secret",
      JWT_EXPIRES_IN: "3600000",
      REDIS_URL: "redis://127.0.0.1:6379",
      OPENAI_API_KEY: "sk-test",
    } as NodeJS.ProcessEnv);

    const byName = new Map(entries.map((entry) => [entry.name, entry]));

    expect(byName.get("DATABASE_URL")?.status).toBe("set");
    expect(byName.get("PORT")?.status).toBe("fallback");
    expect(byName.get("S3_ENDPOINT")?.status).toBe("missing");
    expect(byName.get("S3_ENDPOINT")?.requirement).toBe("feature");
  });

  it("accepts configuration when at least one AI provider key exists", () => {
    const entries = collectEnvironmentStatus({
      DATABASE_URL: "postgresql://db",
      JWT_SECRET: "secret",
      JWT_EXPIRES_IN: "3600000",
      REDIS_URL: "redis://127.0.0.1:6379",
      OPENAI_API_KEY: "sk-test",
    } as NodeJS.ProcessEnv);

    expect(() => assertRequiredEnvironment(entries)).not.toThrow();
  });

  it("rejects missing required runtime configuration", () => {
    const entries = collectEnvironmentStatus({
      JWT_SECRET: "secret",
      JWT_EXPIRES_IN: "3600000",
    } as NodeJS.ProcessEnv);

    expect(() => assertRequiredEnvironment(entries)).toThrow(
      /DATABASE_URL is required/i,
    );
  });
});

describe("AI enrichment model", () => {
  const getModel = (env: Record<string, string>) =>
    getAiEnrichmentModel(env as unknown as NodeJS.ProcessEnv);

  it.each([
    [{ OPENAI_API_KEY: "sk-test" }, "openai/gpt-6-luna"],
    [{ ANTHROPIC_API_KEY: "sk-ant" }, "anthropic/claude-haiku-5-5"],
    [
      { OPENAI_API_KEY: "sk-test", ANTHROPIC_API_KEY: "sk-ant" },
      "openai/gpt-6-luna",
    ],
    [
      {
        OPENAI_API_KEY: "your_openai_secret_key",
        ANTHROPIC_API_KEY: "sk-ant",
      },
      "anthropic/claude-haiku-5-5",
    ],
  ])("picks a model the available key can use: %o", (env, expected) => {
    expect(getModel(env)).toBe(expected);
  });

  it("prefers the configured model", () => {
    expect(
      getModel({
        AI_ENRICHMENT_MODEL: "openai/other-model",
        ANTHROPIC_API_KEY: "sk-ant",
      }),
    ).toBe("openai/other-model");
  });

  it("rejects a model without a provider", () => {
    expect(() => getModel({ AI_ENRICHMENT_MODEL: "gpt-6-luna" })).toThrow(
      /provider\/model/,
    );
  });
});
