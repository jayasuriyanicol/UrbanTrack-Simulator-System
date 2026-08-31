import { useBus } from '../context/BusContext';
import { AppShell, Burger, Group, Title, Drawer, ScrollArea } from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import { useTranslation } from 'react-i18next';
import { LAYOUT_DRAWER_SIZE } from '../constants/appConstants';

// ? Definizione delle sezioni cliccabili mostrate in alto nell'header
const SEZIONI_APP = [
    { id: 'mappa', label: '🗺️  Mappa' },
    { id: 'flotta', label: '🚌  Parco Mezzi' },
    { id: 'simulatore', label: '⚙️  Simulatore' }
];

export function AppLayout({ navbarContent, mainContent, sezioneAttiva, onCambiaSezione }) {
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
                        {/* Il burger/drawer con la lista bus ha senso solo nella sezione Mappa */}
                        {sezioneAttiva === 'mappa' && (
                            <Burger opened={opened} onClick={toggle} size="sm" />
                        )}
                        <Title order={3} c="blue">{t('app-title')}</Title>
                    </Group>

                    {/* Tab di navigazione fra le sezioni dell'applicativo */}
                    <Group gap={4} style={styles.tabsWrapper}>
                        {SEZIONI_APP.map((sezione) => (
                            <button
                                key={sezione.id}
                                onClick={() => onCambiaSezione?.(sezione.id)}
                                style={{
                                    ...styles.tabButton,
                                    ...(sezioneAttiva === sezione.id ? styles.tabButtonAttivo : {})
                                }}
                            >
                                {sezione.label}
                            </button>
                        ))}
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

const styles = {
    tabsWrapper: {
        backgroundColor: '#f1f5f9',
        borderRadius: '10px',
        padding: '4px'
    },
    tabButton: {
        border: 'none',
        background: 'transparent',
        padding: '7px 14px',
        borderRadius: '8px',
        fontSize: '0.85rem',
        fontWeight: '600',
        color: '#64748b',
        cursor: 'pointer',
        transition: 'background-color 0.15s ease, color 0.15s ease',
        whiteSpace: 'nowrap'
    },
    tabButtonAttivo: {
        backgroundColor: '#003366',
        color: '#ffffff',
        boxShadow: '0 2px 6px rgba(0,51,102,0.25)'
    }
};