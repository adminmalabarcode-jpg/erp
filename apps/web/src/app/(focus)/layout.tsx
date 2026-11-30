import type { ReactNode } from "react";

/** Full-screen task layouts (POS billing, form designer) – no sidebar, so staff can focus. */
export default function FocusLayout({ children }: { children: ReactNode }) {
  return <div className="flex min-h-screen flex-col bg-canvas">{children}</div>;
}
