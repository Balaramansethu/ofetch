import { describe, beforeAll, afterAll, it, expect } from "vitest";
import { H3, serve } from "h3";
import { ofetch } from "../src/index.ts";

describe("repeated request headers with defaults", () => {
  let listener: ReturnType<typeof serve>;
  const getURL = (url: string = "/") =>
    listener.url! + (url.replace(/^\//, "") || "");

  beforeAll(async () => {
    const app = new H3({ debug: true }).all("/echo", (event) => ({
      headers: Object.fromEntries(event.req.headers),
    }));
    listener = await serve(app, { port: 0, hostname: "localhost" }).ready();
  });

  afterAll(() => {
    listener.close().catch(console.error);
  });

  it("sends all repeated header values when a default header is set", async () => {
    const client = ofetch.create({ headers: { "x-client": "demo" } });
    const { headers } = await client(getURL("echo"), {
      headers: [
        ["Accept", "application/json"],
        ["Accept", "text/plain"],
      ],
    });

    expect(headers.accept).to.equal("application/json, text/plain");
    expect(headers["x-client"]).to.equal("demo");
  });

  it("lets a request header still replace a default header with the same name", async () => {
    const client = ofetch.create({ headers: { "x-client": "demo" } });
    const { headers } = await client(getURL("echo"), {
      headers: [["x-client", "override"]],
    });

    expect(headers["x-client"]).to.equal("override");
  });

  it("still merges repeated headers without any default headers", async () => {
    const { headers } = await ofetch(getURL("echo"), {
      headers: [
        ["Accept", "application/json"],
        ["Accept", "text/plain"],
      ],
    });

    expect(headers.accept).to.equal("application/json, text/plain");
  });
});
