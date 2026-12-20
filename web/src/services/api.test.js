import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

// A tiny stand-in for the browser bits api.js uses.
function fakeBrowser() {
  const store = new Map();
  globalThis.localStorage = {
    getItem: (key) => (store.has(key) ? store.get(key) : null),
    setItem: (key, value) => store.set(key, String(value)),
    removeItem: (key) => store.delete(key),
  };
  globalThis.document = {
    visibilityState: "visible",
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  };
}

function reply(status, body) {
  return Promise.resolve({
    ok: status >= 200 && status < 300,
    status,
    json: () => (body === undefined ? Promise.reject(new Error("no body")) : Promise.resolve(body)),
  });
}

let api;

beforeEach(async () => {
  fakeBrowser();
  vi.resetModules();
  api = await import("./api.js");
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.useRealTimers();
});

describe("apiRequest", () => {
  it("sends the saved token and JSON body", async () => {
    api.setToken("abc");
    globalThis.fetch = vi.fn(() => reply(200, { ok: true }));
    await api.apiRequest("/api/me", { method: "PATCH", body: { name: "Asha" } });
    const [url, options] = fetch.mock.calls[0];
    expect(url).toBe("/api/me");
    expect(options.headers.Authorization).toBe("Bearer abc");
    expect(options.body).toBe('{"name":"Asha"}');
  });

  it("turns the API's error answers into readable messages", async () => {
    globalThis.fetch = vi.fn(() => reply(422, ["Amount is required.", "Category is required."]));
    await expect(api.apiRequest("/api/household/expenses")).rejects.toMatchObject({
      message: "Amount is required. Category is required.",
      status: 422,
    });
    globalThis.fetch = vi.fn(() => reply(404, { message: "Expense not found." }));
    await expect(api.apiRequest("/x")).rejects.toThrow("Expense not found.");
  });

  it("says so when the network is down", async () => {
    globalThis.fetch = vi.fn(() => Promise.reject(new TypeError("Failed to fetch")));
    await expect(api.apiRequest("/api/me")).rejects.toMatchObject({ status: 0 });
  });

  it("tells listeners when a saved sign-in stops working", async () => {
    api.setToken("old");
    const listener = vi.fn();
    api.onUnauthorized(listener);
    globalThis.fetch = vi.fn(() => reply(401, { message: "expired" }));
    await expect(api.apiRequest("/api/me")).rejects.toThrow("expired");
    expect(listener).toHaveBeenCalledOnce();
  });

  it("does not treat a wrong password as an expired sign-in", async () => {
    api.setToken("old");
    const listener = vi.fn();
    api.onUnauthorized(listener);
    globalThis.fetch = vi.fn(() => reply(401, { message: "Wrong email or password." }));
    await expect(api.apiRequest("/api/auth/login", { method: "POST", body: {} })).rejects.toThrow();
    expect(listener).not.toHaveBeenCalled();
  });
});

describe("subscribe", () => {
  it("loads now, reloads after a change, and skips answers that didn't change", async () => {
    const answers = [[1], [1], [1, 2]];
    const load = vi.fn(async () => answers.shift());
    const onData = vi.fn();
    const stop = api.subscribe(load, onData);
    await vi.waitFor(() => expect(onData).toHaveBeenCalledTimes(1));
    api.notifyChange();
    await vi.waitFor(() => expect(load).toHaveBeenCalledTimes(2));
    api.notifyChange();
    await vi.waitFor(() => expect(onData).toHaveBeenCalledTimes(2));
    expect(onData.mock.calls.map(([data]) => data)).toEqual([[1], [1, 2]]);
    stop();
    api.notifyChange();
    expect(load).toHaveBeenCalledTimes(3);
  });

  it("gives the empty value when there is no household yet", async () => {
    const error = Object.assign(new Error("none"), { status: 404 });
    const onData = vi.fn();
    const onError = vi.fn();
    api.subscribe(() => Promise.reject(error), onData, onError, { whenMissing: [] });
    await vi.waitFor(() => expect(onData).toHaveBeenCalledWith([]));
    expect(onError).not.toHaveBeenCalled();
  });

  it("checks again every few seconds while the page is open", async () => {
    vi.useFakeTimers();
    const load = vi.fn(async () => []);
    const stop = api.subscribe(load, vi.fn());
    await vi.advanceTimersByTimeAsync(10000);
    expect(load).toHaveBeenCalledTimes(2);
    document.visibilityState = "hidden";
    await vi.advanceTimersByTimeAsync(10000);
    expect(load).toHaveBeenCalledTimes(2);
    stop();
  });
});
