// Settings drawer: gear ActionIcon in the header opens the gesture controls
import { useDisclosure } from "@mantine/hooks";
import { ActionIcon } from "@mantine/core";
import { GearIcon } from "@phosphor-icons/react";
import GestureControls from "./GestureControls.jsx";

function SettingsDrawer({ onNextPage, onPreviousPage, enabled }) {
  const [opened, { open, close }] = useDisclosure(false);

  return (
    <>
      <GestureControls
        opened={opened}
        onClose={close}
        onNextPage={onNextPage}
        onPreviousPage={onPreviousPage}
        enabled={enabled}
      />

      {/* subtle: highlighted on hover; light: stays highlighted while the drawer is open */}
      <ActionIcon
        variant="subtle"
        color="gray"
        size="lg"
        radius="md"
        onClick={open}
        aria-label="Open settings"
      >
        <GearIcon size={22} />
      </ActionIcon>
    </>
  );
}

export default SettingsDrawer;
