import "./Input.css";

export default function Input({ label, ...props }) {
  return (
    <label className="field">
      {label && <span className="label">{label}</span>}
      <input className="control" {...props} />
    </label>
  );
}
