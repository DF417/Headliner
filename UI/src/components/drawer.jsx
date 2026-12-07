// Settings drawer: gear ActionIcon in the header opens the gesture controls
import { ActionIcon } from "@mantine/core";
import { GearIcon } from "@phosphor-icons/react";
import GestureControls from "./GestureControls.jsx";

function SettingsDrawer({ tracker, opened, onOpen, onClose }) {
  return (
    <>
      <GestureControls tracker={tracker} opened={opened} onClose={onClose} />

      {/* subtle: highlighted on hover and pressed on click */}
      <ActionIcon
        variant="subtle"
        color="gray"
        size="lg"
        radius="md"
        onClick={onOpen}
        aria-label="Open settings"
      >
        <GearIcon size={22} />
      </ActionIcon>
    </>
  );
}

export default SettingsDrawer;
