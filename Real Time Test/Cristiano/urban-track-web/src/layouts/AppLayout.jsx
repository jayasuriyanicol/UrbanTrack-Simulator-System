import { AppShell, Burger, Group, Title, Text } from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';

export function AppLayout({ navbarContent, mainContent, busCount }) {
    const [opened, { toggle }] = useDisclosure();

    return (
        <AppShell
            header={{ height: 60 }}
            zIndex={1000}
            navbar={{
                width: 300,
                breakpoint: 'sm',
                collapsed: { mobile: !opened, desktop: !opened },
            }}
        >
            <AppShell.Header>
                <Group h="100%" px="md" justify="space-between">
                    <Group>
                        <Burger opened={opened} onClick={toggle} size="sm" />
                        <Title order={3} c="blue">UrbanTrack</Title>
                    </Group>
                </Group>
            </AppShell.Header>

            <AppShell.Navbar p="md">
                <Text fw={700} mb="xs">Monitoraggio Mezzi</Text>
                {navbarContent}
            </AppShell.Navbar>

            <AppShell.Main h="100vh">
                {mainContent}
            </AppShell.Main>
        </AppShell>
    );
}