import type { ReactNode } from "react";

export function AccessLayout({ children }: { children: ReactNode }) {
  return (
    <main className="access">
      <div className="access-content">
        <div className="brand">
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" aria-hidden="true">
            <path
              d="M2 12h4l2-5 4 10 4-10 2 5h4"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <span>Usang</span>
        </div>
        {children}
      </div>
    </main>
  );
}
