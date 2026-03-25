export function Divider({ className, hideStar = false }: { className?: string; hideStar?: boolean }) {
  return (
    <div className={`relative flex py-5 items-center ${className || ""}`}>
      <div className="flex-grow border-t border-gold-border"></div>
      {!hideStar && (
        <span className="flex-shrink-0 mx-4 text-gold-400 text-xs">✦</span>
      )}
      <div className="flex-grow border-t border-gold-border"></div>
    </div>
  );
}
