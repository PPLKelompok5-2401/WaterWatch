import { AppIcon } from "./AppIcon";

export function FormField({
  label,
  value,
  onChange,
  placeholder,
  error,
  icon,
  type = "text",
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  error?: string;
  icon?: string;
  type?: string;
}) {
  return (
    <label className="form-field">
      <span>{label}</span>
      <div className={error ? "field-error" : ""}>
        {icon && <AppIcon name={icon} />}
        <input
          type={type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
        />
      </div>
      {error && (
        <small>
          <AppIcon name="lucide:circle-alert" size={14} />
          {error}
        </small>
      )}
    </label>
  );
}
