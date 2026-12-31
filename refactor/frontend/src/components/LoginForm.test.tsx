import { it, expect, vi, afterEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import LoginForm from "./LoginForm";

afterEach(() => {
	vi.unstubAllGlobals();
	localStorage.clear();
});

function mockLogin(body: object) {
	vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ json: async () => body }));
}

async function fillAndSubmit(password: string) {
	await userEvent.type(screen.getByPlaceholderText("Username"), "alice");
	await userEvent.type(screen.getByPlaceholderText("Password"), password);
	await userEvent.click(screen.getByRole("button", { name: "Login" }));
}

it("shows an error when fields are empty", async () => {
	render(<LoginForm />);
	await userEvent.click(screen.getByRole("button", { name: "Login" }));
	expect(screen.getByText("Username and password cannot be empty.")).toBeInTheDocument();
});

it("shows the server's message when login fails", async () => {
	mockLogin({ success: false, message: "Invalid username or password." });
	render(<LoginForm />);
	await fillAndSubmit("wrong");
	expect(await screen.findByText("Invalid username or password.")).toBeInTheDocument();
});

it("stores the token on a successful login", async () => {
	mockLogin({ success: true, message: "ok", userId: 1, username: "alice", token: "tok123" });
	render(<LoginForm />);
	await fillAndSubmit("Passw0rd!");
	await waitFor(() => expect(localStorage.getItem("token")).toBe("tok123"));
});
