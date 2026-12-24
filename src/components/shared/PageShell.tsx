import { ArrowLeft } from "lucide-react";
import type { ReactNode } from "react";
import { Link } from "@/i18n/navigation";

type PageShellProps = {
  /** Full-bleed background image URL */
  background: string;
  overlayClassName?: string;
  backHref?: string;
  backLabel: string;
  backClassName?: string;
  headerClassName?: string;
  footerClassName?: string;
  children: ReactNode;
};

/** Standalone page frame: fixed background, dark overlay and a back link. */
export default function PageShell({
  background,
  overlayClassName = "bg-black/75",
  backHref = "/home",
  backLabel,
  backClassName = "text-white/80 hover:text-white",
  headerClassName = "pt-6 pb-2",
  footerClassName = "h-20",
  children,
}: PageShellProps) {
  return (
    <main className="relative min-h-screen">
      <div
        className="fixed inset-0 bg-cover bg-center"
        style={{ backgroundImage: `url('${background}')` }}
      />
      <div className={`fixed inset-0 ${overlayClassName}`} />

      <div className="relative z-10">
        <div className={`container mx-auto px-4 ${headerClassName}`}>
          <Link
            href={backHref}
            className={`inline-flex items-center gap-2 transition-colors ${backClassName}`}
          >
            <ArrowLeft className="w-5 h-5" />
            {backLabel}
          </Link>
        </div>

        {children}

        <div className={footerClassName} />
      </div>
    </main>
  );
}
