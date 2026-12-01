import { act, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ADS_BREAKPOINTS, useBreakpoint } from "./useBreakpoint";

type Listener = () => void;

function mockViewport(initialWidth: number) {
  let width = initialWidth;
  const listeners = new Set<Listener>();
  vi.stubGlobal(
    "matchMedia",
    vi.fn((query: string) => {
      const min = Number(query.match(/min-width: (\d+)px/)?.[1] ?? 0);
      return {
        get matches() {
          return width >= min;
        },
        media: query,
        addEventListener: (_: string, listener: Listener) => listeners.add(listener),
        removeEventListener: (_: string, listener: Listener) => listeners.delete(listener)
      };
    })
  );
  return {
    resize(next: number) {
      width = next;
      act(() => listeners.forEach((listener) => listener()));
    },
    listenerCount: () => listeners.size
  };
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("useBreakpoint", () => {
  it("uses the ADS breakpoint tokens", () => {
    expect(ADS_BREAKPOINTS).toEqual({ tablet: 768, desktop: 1200 });
  });

  it.each([
    [375, "mobile", "mobile"],
    [767, "mobile", "mobile"],
    [768, "tablet", "desktop"],
    [1199, "tablet", "desktop"],
    [1200, "desktop", "desktop"]
  ] as const)("maps %ipx to %s with the %s device", (width, breakpoint, device) => {
    mockViewport(width);
    const { result } = renderHook(() => useBreakpoint());
    expect(result.current.breakpoint).toBe(breakpoint);
    expect(result.current.device).toBe(device);
  });

  it("updates when the viewport crosses a breakpoint and unsubscribes on unmount", () => {
    const viewport = mockViewport(1440);
    const { result, unmount } = renderHook(() => useBreakpoint());
    expect(result.current.isDesktop).toBe(true);

    viewport.resize(375);
    expect(result.current.isMobile).toBe(true);

    viewport.resize(900);
    expect(result.current.isTablet).toBe(true);

    unmount();
    expect(viewport.listenerCount()).toBe(0);
  });

  it("returns the fallback without matchMedia", () => {
    vi.stubGlobal("matchMedia", undefined);
    const { result } = renderHook(() => useBreakpoint({ fallback: "mobile" }));
    expect(result.current.breakpoint).toBe("mobile");
  });
});
