// Mantine Drawer
// TODO: add ActionIcon for hover
import { useDisclosure } from "@mantine/hooks";
import { Drawer, Text } from "@mantine/core";
import { GearIcon } from "@phosphor-icons/react";

function SettingsDrawer() {
  const [opened, { open, close }] = useDisclosure(false);

  return (
    <>
      <Drawer position="right" offset={8} radius="md" opened={opened} onClose={close} title="Settings">
        <Text>calibration, alignment, etc</Text>
      </Drawer>

      <GearIcon size={22} onClick={open} />
    </>
  );
}

export default SettingsDrawer