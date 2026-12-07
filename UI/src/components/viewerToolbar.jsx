// Viewer toolbar: left slot, centered middle slot, Close on the right
import { Button } from "@mantine/core";

export default function ViewerToolbar({ left = null, center = null, onClose }) {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr auto 1fr", alignItems: "center", gap: 8 }}>
      <div style={{ justifySelf: "start" }}>{left}</div>
      <div style={{ justifySelf: "center" }}>{center}</div>
      <div style={{ justifySelf: "end" }}>
        <Button variant="default" size="xs" onClick={onClose}>Close</Button>
      </div>
    </div>
  );
}
