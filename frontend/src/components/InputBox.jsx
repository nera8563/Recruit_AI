export default function InputBox({ label, name, type, value, onChange, required }) {
  return (
    <div className="flex flex-col space-y-2">
      <label htmlFor={name} className="text-sm font-medium text-muted">
        {label}
      </label>
      <input
        id={name}
        name={name}
        type={type}
        value={value}
        onChange={onChange}
        required={required}
        className="bg-surface-2 text-fg px-4 py-2.5 rounded-3xl border border-line-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-base"
      />
    </div>
  );
}
