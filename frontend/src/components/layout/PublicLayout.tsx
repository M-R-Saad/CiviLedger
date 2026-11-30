import { Link, Outlet, useLocation } from "react-router-dom";
import { BrandMark } from "../ui/BrandMark";
import { LanguageToggle } from "../ui/LanguageToggle";
import { ThemeToggle } from "../ui/ThemeToggle";
import { PageTransition } from "../ui/Motion";

/** Minimal chrome for auth screens and the public /verify/:token page. */
export function PublicLayout() {
  const location = useLocation();

  return (
    <div className="relative min-h-screen bg-bg text-ink">
      <header className="sticky top-0 z-30 border-b border-line bg-surface-glass backdrop-blur-md">
        <div className="flex h-16 items-center justify-between px-5 sm:px-8">
          <Link to="/" className="hover:no-underline">
            <BrandMark />
          </Link>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <LanguageToggle />
          </div>
        </div>
      </header>
      <PageTransition key={location.pathname}>
        <Outlet />
      </PageTransition>
    </div>
  );
}
