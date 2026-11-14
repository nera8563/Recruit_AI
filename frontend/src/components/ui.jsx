import { useEffect } from "react";
import ThemeToggle from "./ThemeToggle";

export const btnPrimary =
  "!bg-brand !text-on-brand hover:!bg-brand/80 !rounded-full !font-bold px-6 cursor-pointer min-h-10";
export const btnGhost =
  "!bg-surface-2 !text-fg hover:!bg-surface-3 !rounded-full px-5 cursor-pointer min-h-10 border border-line-2";
export const btnDanger = "!bg-red-600 !text-white hover:!bg-red-700 !rounded-full px-5 cursor-pointer min-h-10";
export const inputCls =
  "w-full bg-surface-2 text-fg px-4 py-2.5 rounded-2xl border border-line-2 focus:outline-none focus:ring-2 focus:ring-blue-500 text-base sm:text-sm";

export const Page = ({ title, subtitle, action, children, narrow }) => (
  <div className={`my-6 sm:my-10 ${narrow ? "max-w-3xl" : ""}`}>
    {(title || action) && (
      <div className="flex justify-between items-start flex-wrap gap-4 mb-6 sm:mb-8">
        <div>
          <h1 className="text-2xl sm:text-3xl font-semibold text-fg break-words">{title}</h1>
          {subtitle && <p className="text-muted mt-2">{subtitle}</p>}
        </div>
        {action}
      </div>
    )}
    {children}
  </div>
);

export const Card = ({ className = "", children }) => (
  <div className={`bg-surface border border-line rounded-2xl p-4 sm:p-6 shadow-sm dark:shadow-none ${className}`}>{children}</div>
);

export const StatCard = ({ label, value, hint }) => (
  <Card className="!p-5">
    <p className="text-sm text-muted">{label}</p>
    <p className="text-2xl sm:text-3xl font-bold text-fg mt-1">{value}</p>
    {hint && <p className="text-xs text-muted mt-1">{hint}</p>}
  </Card>
);

export const StatGrid = ({ children }) => (
  <div className="grid grid-cols-1 min-[480px]:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">{children}</div>
);

export const Spinner = () => (
  <div className="flex justify-center items-center h-40">
    <div className="spinner"></div>
  </div>
);

export const Empty = ({ text, children }) => (
  <Card className="text-center !p-10">
    <p className="text-muted mb-4">{text}</p>
    {children}
  </Card>
);

export const Chip = ({ children, tone = "neutral" }) => {
  const tones = {
    neutral: "bg-surface-2 text-fg border-line-2",
    good: "bg-green-500/15 text-green-700 dark:text-green-300 border-green-500/30",
    bad: "bg-red-500/15 text-red-700 dark:text-red-300 border-red-500/30",
    info: "bg-blue-500/15 text-blue-700 dark:text-blue-300 border-blue-500/30",
  };
  return <span className={`inline-block px-3 py-1 rounded-full text-xs border ${tones[tone]}`}>{children}</span>;
};

export const Field = ({ label, as = "input", options = [], className = "", ...props }) => (
  <div className={`flex flex-col space-y-2 ${className}`}>
    <label htmlFor={props.name} className="text-sm font-medium text-muted">
      {label}
    </label>
    {as === "select" ? (
      <select id={props.name} {...props} className={`${inputCls} cursor-pointer`}>
        {options.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </select>
    ) : as === "textarea" ? (
      <textarea id={props.name} rows={4} {...props} className={`${inputCls} resize-none`} />
    ) : (
      <input id={props.name} {...props} className={inputCls} />
    )}
  </div>
);

export const Modal = ({ open, onClose, title, children }) => {
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-3 sm:p-4" onClick={onClose}>
      <div
        className="w-full max-w-lg bg-surface border border-line rounded-3xl p-4 sm:p-6 max-h-[90vh] overflow-y-auto shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-between items-center mb-5">
          <h2 className="text-lg sm:text-xl font-semibold text-fg">{title}</h2>
          <button onClick={onClose} className="text-muted hover:text-fg text-2xl cursor-pointer" aria-label="Close">
            ×
          </button>
        </div>
        {children}
      </div>
    </div>
  );
};

export const fileToDataUrl = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });

export const downloadDataUrl = (dataUrl, name) => {
  const a = document.createElement("a");
  a.href = dataUrl;
  a.download = name;
  a.click();
};

export const timeAgo = (ts) => {
  const mins = Math.floor((Date.now() - ts) / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins} min ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs} hr ago`;
  return `${Math.floor(hrs / 24)} day(s) ago`;
};

export const AuthCard = ({ title, subtitle, children }) => (
  <div className="relative min-h-screen bg-canvas text-fg flex items-center justify-center px-4 sm:px-6 py-16 font-inter">
    <ThemeToggle className="absolute top-4 right-4" />
    <div className="w-full max-w-lg bg-surface rounded-3xl shadow-xl p-6 sm:p-10 border border-line">
      <h1 className="text-3xl sm:text-4xl font-bold mb-3 text-center text-fg tracking-tight">{title}</h1>
      {subtitle && <p className="text-base text-center text-muted mb-8 leading-relaxed">{subtitle}</p>}
      {children}
    </div>
  </div>
);
