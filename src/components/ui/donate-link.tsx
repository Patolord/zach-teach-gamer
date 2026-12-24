export default function DonateLink({ children }: { children: string }) {
  return (
    <a
      href="https://www.paypal.com/paypalme/teachergamer"
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-2 px-6 py-3 font-bold rounded-full transition-all hover:gap-3 bg-accent text-background hover:bg-accent-light shadow-[0_4px_24px_rgba(218,255,13,0.25)] hover:shadow-[0_4px_24px_rgba(218,255,13,0.45)]"
    >
      {children}
    </a>
  );
}
