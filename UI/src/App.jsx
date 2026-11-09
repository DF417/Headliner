// meant for universal elements

/* TODO:
* sometimes exits to dash when done?
* prerender next pages for speed?
* first page/spread page concerns?
* hover display - settings, history
* arrow keys?
* dynamically adjust page size
* states:
*  sheet music page
*  persistent storage - files, settings
*/

import { useState } from "react"
import { AppShell, Group, Title } from "@mantine/core"
import Dashboard from "./pages/dashboard"
import Display from "./pages/display"
import SettingsDrawer from "./components/drawer"

function App() {
  const [file, setFile] = useState(null);

  return (
    <AppShell header={{ height: 60 }} padding="md">
      {/* Navbar: title left, settings right */}
      <AppShell.Header>
        <Group h="100%" px="md" justify="space-between" wrap="nowrap">
          <Title order={3}>Headliner</Title>
          <SettingsDrawer />
        </Group>
      </AppShell.Header>

      <AppShell.Main style={{ display: "flex", flexDirection: "column" }}>
        {file ? (
          <Display file={file} onClose={() => setFile(null)} />
        ) : (
          <Dashboard onFile={setFile} />
        )}
      </AppShell.Main>
    </AppShell>
  );
}

export default App;
