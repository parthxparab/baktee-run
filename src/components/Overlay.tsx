type OverlayProps = {
  title: string;
  subtitle?: string;
  primaryLabel: string;
  onPrimary: () => void;
  secondaryLabel?: string;
  onSecondary?: () => void;
};

export default function Overlay({
  title,
  subtitle,
  primaryLabel,
  onPrimary,
  secondaryLabel,
  onSecondary,
}: OverlayProps) {
  return (
    <div className="absolute inset-0 z-20 flex items-center justify-center bg-berry/45 p-4">
      <div className="w-full max-w-sm rounded-3xl bg-white p-6 text-center shadow-glow">
        <h2 className="text-3xl font-black text-berry">{title}</h2>
        {subtitle ? <p className="mt-2 text-berry/80">{subtitle}</p> : null}
        <button
          type="button"
          onClick={onPrimary}
          className="mt-5 w-full rounded-xl bg-blush px-4 py-3 font-bold text-white transition hover:brightness-105"
        >
          {primaryLabel}
        </button>
        {secondaryLabel && onSecondary ? (
          <button
            type="button"
            onClick={onSecondary}
            className="mt-2 w-full rounded-xl border border-berry/20 px-4 py-3 font-semibold text-berry"
          >
            {secondaryLabel}
          </button>
        ) : null}
      </div>
    </div>
  );
}
