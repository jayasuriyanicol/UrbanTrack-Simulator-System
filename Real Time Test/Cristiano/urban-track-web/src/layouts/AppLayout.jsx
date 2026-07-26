import { useBus } from '../context/BusContext';
import { AppShell, Burger, Group, Title, Drawer, ScrollArea } from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import { useTranslation } from 'react-i18next';
import { LAYOUT_DRAWER_SIZE } from '../constants/appConstants';

export function AppLayout({ navbarContent, mainContent }) {
    const [opened, { toggle, close }] = useDisclosure();
    const { t } = useTranslation();
    
   
    const { buses = [] } = useBus() || {};
    const busCount = buses?.length || 0;

    return (
        <AppShell
            header={{ height: 60 }}
            zIndex={1000}
        >
            <AppShell.Header>
                <Group h="100%" px="md" justify="space-between">
                    <Group>
                        <Burger opened={opened} onClick={toggle} size="sm" />
                        <Title order={3} c="blue">{t('app-title')}</Title>
                    </Group>
                </Group>
            </AppShell.Header>

            <Drawer
                opened={opened}
                onClose={close}
                title={t('drawer-title')}
                size={LAYOUT_DRAWER_SIZE}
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