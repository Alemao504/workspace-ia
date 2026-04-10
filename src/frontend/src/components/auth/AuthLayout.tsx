import type { ReactNode } from "react";

interface AuthLayoutProps {
  children: ReactNode;
  rightPanel?: ReactNode;
}

/**
 * AuthLayout — kept for backward compatibility.
 * LoginPage and CadastroPage are now fully self-contained with dark backgrounds.
 * This wrapper simply renders children with the page's own dark background intact.
 */
export function AuthLayout({ children }: AuthLayoutProps) {
  return <>{children}</>;
}
