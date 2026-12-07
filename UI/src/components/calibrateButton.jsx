// (Re)calibrate button, used in the header and the settings drawer.
// Orange while calibration is needed, matching the camera status colour.
import { Button } from "@mantine/core";
import { CrosshairSimpleIcon } from "@phosphor-icons/react";

export default function CalibrateButton({ tracker, idleVariant = "subtle", ...props }) {
  const { running, calibrated, phase, calibrate } = tracker;
  const calibrating = phase === "calibrating";
  const needsCalibration = running && !calibrated && !calibrating;

  return (
    <Button
      variant={needsCalibration ? "light" : idleVariant}
      color={needsCalibration ? "orange" : "gray"}
      radius="md"
      leftSection={<CrosshairSimpleIcon size={18} />}
      onClick={calibrate}
      disabled={!running}
      loading={calibrating}
      title="Hold your playing position still for one second"
      {...props}
    >
      {calibrated ? "Recalibrate" : "Calibrate"}
    </Button>
  );
}
