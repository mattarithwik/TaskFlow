export function LabelBadge({ label }) {
  return (
    <span
      className="label-badge"
      style={{
        backgroundColor: `${label.color}20`,
        color: label.color,
      }}
    >
      <span className="label-dot" style={{ backgroundColor: label.color }} />
      {label.name}
    </span>
  );
}
