import { describe, it, expect, vi, afterEach } from "vitest";
import { apiFetch, logout } from "./api";

afterEach(() => {
	vi.unstubAllGlobals();
	localStorage.clear();
});

function mockFetch() {
	const fn = vi.fn().mockResolvedValue({ status: 200, json: async () => ({ success: true }) });
	vi.stubGlobal("fetch", fn);
	return fn;
}

describe("apiFetch", () => {
	it("sends the stored token as a Bearer header", async () => {
		localStorage.setItem("token", "abc123");
		const fetchMock = mockFetch();
		await apiFetch("/cart");
		const [, options] = fetchMock.mock.calls[0];
		expect(options.headers.Authorization).toBe("Bearer abc123");
	});

	it("sends no Authorization header when logged out", async () => {
		const fetchMock = mockFetch();
		await apiFetch("/flavors");
		const [, options] = fetchMock.mock.calls[0];
		expect(options.headers.Authorization).toBeUndefined();
	});
});

describe("logout", () => {
	it("clears the token and username", () => {
		localStorage.setItem("token", "abc123");
		localStorage.setItem("username", "alice");
		logout();
		expect(localStorage.getItem("token")).toBeNull();
		expect(localStorage.getItem("username")).toBeNull();
	});
});
