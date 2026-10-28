export default function AppIcon({ size }: { size: number }) {
  const unit = size / 100;

  return (
    <div
      style={{
        width: size,
        height: size,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "#3b4cca",
      }}
    >
      <div
        style={{
          width: 60 * unit,
          height: 60 * unit,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          gap: 6 * unit,
          padding: 8 * unit,
          background: "#ffffff",
          borderRadius: 10 * unit,
        }}
      >
        <div style={{ height: 10 * unit, borderRadius: 5 * unit, background: "#ff0000" }} />
        <div style={{ height: 10 * unit, width: "75%", borderRadius: 5 * unit, background: "#ffcc00" }} />
        <div style={{ height: 10 * unit, width: "55%", borderRadius: 5 * unit, background: "#3b4cca" }} />
      </div>
    </div>
  );
}