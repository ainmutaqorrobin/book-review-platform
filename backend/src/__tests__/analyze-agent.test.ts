import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const MODEL_REPLY = JSON.stringify({
  summary: "A short summary.",
  sentimentScore: 0.8,
  tags: ["design"],
});

function toEventStream(events: Array<Record<string, unknown>>) {
  return new Response(
    events
      .map(
        (event) => `event: ${event.type}\ndata: ${JSON.stringify(event)}\n\n`,
      )
      .join(""),
    { headers: { "content-type": "text/event-stream" } },
  );
}

function openAiReply() {
  const item = { type: "message", id: "m1" };

  return toEventStream([
    {
      type: "response.created",
      response: { id: "r1", created_at: 1, model: "test" },
    },
    { type: "response.output_item.added", output_index: 0, item },
    {
      type: "response.output_text.delta",
      item_id: "m1",
      output_index: 0,
      content_index: 0,
      delta: MODEL_REPLY,
    },
    { type: "response.output_item.done", output_index: 0, item },
    {
      type: "response.completed",
      response: { id: "r1", usage: { input_tokens: 5, output_tokens: 5 } },
    },
  ]);
}

function anthropicReply() {
  return toEventStream([
    {
      type: "message_start",
      message: {
        id: "m1",
        type: "message",
        role: "assistant",
        model: "test",
        content: [],
        stop_reason: null,
        stop_sequence: null,
        usage: { input_tokens: 5, output_tokens: 0 },
      },
    },
    {
      type: "content_block_start",
      index: 0,
      content_block: { type: "text", text: "" },
    },
    {
      type: "content_block_delta",
      index: 0,
      delta: { type: "text_delta", text: MODEL_REPLY },
    },
    { type: "content_block_stop", index: 0 },
    {
      type: "message_delta",
      delta: { stop_reason: "end_turn", stop_sequence: null },
      usage: { output_tokens: 5 },
    },
    { type: "message_stop" },
  ]);
}

describe("enrichReviewText", () => {
  const fetchMock = vi.fn();

  beforeEach(() => {
    vi.resetModules();
    vi.stubGlobal("fetch", fetchMock);
    vi.stubEnv("AI_ENRICHMENT_MODEL", "");
    vi.stubEnv("OPENAI_API_KEY", "");
    vi.stubEnv("ANTHROPIC_API_KEY", "");
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
    fetchMock.mockReset();
  });

  it.each([
    ["OPENAI_API_KEY", "api.openai.com", "gpt-6-luna", openAiReply],
    [
      "ANTHROPIC_API_KEY",
      "api.anthropic.com",
      "claude-haiku-5-5",
      anthropicReply,
    ],
  ])(
    "sends no sampling settings when using %s",
    async (keyName, host, model, reply) => {
      vi.stubEnv(keyName, "test-key");
      const requests: Array<{ url: string; body: Record<string, unknown> }> =
        [];
      fetchMock.mockImplementation(async (url, init) => {
        requests.push({ url: String(url), body: JSON.parse(init.body) });
        return reply();
      });

      const { enrichReviewText } =
        await import("../mastra/agents/analyze-agent");
      const result = await enrichReviewText("A useful book about design.");

      const request = requests.find(({ url }) => url.includes(host));
      expect(request?.body.model).toBe(model);
      expect(request?.body).not.toHaveProperty("temperature");
      expect(request?.body).not.toHaveProperty("top_p");
      expect(result).toEqual({
        summary: "A short summary.",
        sentimentScore: 0.8,
        tags: ["design"],
      });
    },
  );

  it("reports the provider's own error when it fails mid-stream", async () => {
    vi.stubEnv("OPENAI_API_KEY", "test-key");
    const error = {
      type: "insufficient_quota",
      code: "credit_balance_exhausted",
      message: "You have no credits remaining.",
      param: null,
    };
    fetchMock.mockImplementation(async () =>
      toEventStream([
        {
          type: "response.created",
          sequence_number: 0,
          response: { id: "r1", created_at: 1, model: "test" },
        },
        { type: "error", sequence_number: 1, error },
        {
          type: "response.failed",
          sequence_number: 2,
          response: { id: "r1", status: "failed", error },
        },
      ]),
    );

    const { enrichReviewText } = await import("../mastra/agents/analyze-agent");

    await expect(enrichReviewText("A useful book.")).rejects.toThrow(
      "You have no credits remaining.",
    );
  });

  it("says so when the reply has no text", async () => {
    vi.stubEnv("OPENAI_API_KEY", "test-key");
    fetchMock.mockImplementation(async () =>
      toEventStream([
        {
          type: "response.created",
          response: { id: "r1", created_at: 1, model: "test" },
        },
        {
          type: "response.incomplete",
          response: {
            incomplete_details: { reason: "max_output_tokens" },
            usage: { input_tokens: 5, output_tokens: 5 },
          },
        },
      ]),
    );

    const { enrichReviewText } = await import("../mastra/agents/analyze-agent");

    await expect(enrichReviewText("A useful book.")).rejects.toThrow(
      "AI provider returned no text (finish reason: length)",
    );
  });
});
