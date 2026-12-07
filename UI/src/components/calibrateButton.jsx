// Header (re)calibrate button, next to the camera toggle.
// Orange while calibration is needed, matching the camera status colour.
import { Button } from "@mantine/core";
import { CrosshairSimpleIcon } from "@phosphor-icons/react";

export default function CalibrateButton({ tracker }) {
  const { running, calibrated, phase, calibrate } = tracker;
  const calibrating = phase === "calibrating";
  const needsCalibration = running && !calibrated && !calibrating;

  return (
    <Button
      variant={needsCalibration ? "light" : "subtle"}
      color={needsCalibration ? "orange" : "gray"}
      size="compact-sm"
      radius="md"
      leftSection={<CrosshairSimpleIcon size={18} />}
      onClick={calibrate}
      disabled={!running}
      loading={calibrating}
      title="Hold your playing position still for one second"
    >
      {calibrated ? "Recalibrate" : "Calibrate"}
    </Button>
  );
}
