import type { ReactNode } from "react";

/** Passthrough mount point. Bingo does not require a signed-in session. */
export function AuthProvider({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
