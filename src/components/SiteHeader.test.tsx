import { act, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const auth = vi.hoisted(() => {
  type Listener = () => void;
  type User = { name?: string | null; email?: string | null; role?: string };
  type SessionData = { user: User } | null;
  type Snapshot = { data: SessionData; status: "loading" | "authenticated" | "unauthenticated" };

  const listeners = new Set<Listener>();
  let snapshot: Snapshot = { data: null, status: "unauthenticated" };
  let nextSession: SessionData = null;
  const emit = () => {
    for (const listener of listeners) listener();
  };
  const update = vi.fn(async () => {
    snapshot = { data: snapshot.data, status: "loading" };
    emit();
    await Promise.resolve();
    snapshot = nextSession
      ? { data: nextSession, status: "authenticated" }
      : { data: null, status: "unauthenticated" };
    emit();
    return snapshot.data;
  });
  return {
    pathname: { current: "/" },
    update,
    subscribe(listener: Listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    getSnapshot: () => snapshot,
    setSnapshot(value: Snapshot) {
      snapshot = value;
      emit();
    },
    setNextSession(value: SessionData) {
      nextSession = value;
    },
    reset() {
      listeners.clear();
      snapshot = { data: null, status: "unauthenticated" };
      nextSession = null;
      update.mockClear();
    },
  };
});

vi.mock("next/navigation", () => ({
  usePathname: () => auth.pathname.current,
}));

vi.mock("next-auth/react", async () => {
  const React = await import("react");
  return {
    useSession: () => {
      const snapshot = React.useSyncExternalStore(auth.subscribe, auth.getSnapshot, auth.getSnapshot);
      return { data: snapshot.data, status: snapshot.status, update: auth.update };
    },
    signOut: vi.fn(async () => undefined),
  };
});

import { SiteHeader } from "@/components/SiteHeader";

describe("SiteHeader", () => {
  beforeEach(() => {
    auth.reset();
    auth.pathname.current = "/";
  });

  it("гостю на главной сразу показывает «Войти» и не дёргает update лишний раз", () => {
    render(<SiteHeader />);

    expect(screen.getByRole("link", { name: "Войти" })).toHaveAttribute("href", "/login");
    expect(screen.getByRole("link", { name: "Начать подготовку" })).toHaveAttribute("href", "/register");
    expect(auth.update).not.toHaveBeenCalled();
  });

  it("после смены пути перечитывает сессию и показывает вошедшего пользователя", async () => {
    render(<SiteHeader />);
    expect(screen.getByRole("link", { name: "Войти" })).toBeInTheDocument();

    auth.setNextSession({ user: { name: "Анна", email: "anna@example.com", role: "user" } });
    act(() => {
      auth.pathname.current = "/me";
      auth.setSnapshot({ data: null, status: "unauthenticated" });
    });

    await waitFor(() => expect(auth.update).toHaveBeenCalledTimes(1));
    expect(await screen.findByRole("button", { name: "Выйти" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Анна/ })).toHaveAttribute("href", "/me");
    expect(screen.queryByRole("link", { name: "Войти" })).not.toBeInTheDocument();
  });

  it("гостю при переходе между публичными страницами не зацикливает обновление сессии", async () => {
    render(<SiteHeader />);

    act(() => {
      auth.pathname.current = "/questions";
      auth.setSnapshot({ data: null, status: "unauthenticated" });
    });

    await waitFor(() => expect(auth.update).toHaveBeenCalledTimes(1));
    await waitFor(() =>
      expect(screen.getByRole("link", { name: "Войти" })).toBeInTheDocument(),
    );
    expect(auth.update).toHaveBeenCalledTimes(1);
  });
});
