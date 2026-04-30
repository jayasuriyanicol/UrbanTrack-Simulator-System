import { AppShell, Burger, Group, Title, Drawer, ScrollArea } from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';

export function AppLayout({ navbarContent, mainContent, busCount }) {
    const [opened, { toggle, close }] = useDisclosure();

    return (
        <AppShell
            header={{ height: 60 }}
            zIndex={1000}
        >
            <AppShell.Header>
                <Group h="100%" px="md" justify="space-between">
                    <Group>
                        <Burger opened={opened} onClick={toggle} size="sm" />
                        <Title order={3} c="blue">UrbanTrack</Title>
                    </Group>
                </Group>
            </AppShell.Header>

            <Drawer
                opened={opened}
                onClose={(close)}
                title="Monitoraggio Mezzi"
                size="300px"
                padding="md"
                zIndex={1001}
                scrollAreaComponent={ScrollArea.Autosize}
            >
                {navbarContent}
            </Drawer>

            <AppShell.Main h="100vh">
                {mainContent}
            </AppShell.Main>
        </AppShell>
    );
}