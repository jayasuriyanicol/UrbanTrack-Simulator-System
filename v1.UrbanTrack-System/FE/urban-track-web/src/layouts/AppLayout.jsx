import { AppShell, Burger, Group, Button, Text } from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import logoNavy from '../assets/logo-bus/urbantrack-logo-navy.png';

export function AppLayout({ sezioneAttiva, onCambiaSezione, navbarContent, mainContent, authProps }) {
    const [opened, { toggle }] = useDisclosure();

    const { isAuthenticated, userName, userSurname, onOpenLogin, onLogout, onOpenProfile } = authProps || {}; 

    return (
        <AppShell
            header={{ height: 60 }}
            navbar={{
                width: 320,
                breakpoint: 'sm',
                collapsed: { mobile: !opened, desktop: sezioneAttiva !== 'mappa' }
            }}
            padding={0}
        >
            <AppShell.Header>
                <Group h="100%" px="md" justify="space-between">
                    <Group gap="xs" align="center">
                        {sezioneAttiva === 'mappa' && (
                            <Burger opened={opened} onClick={toggle} hiddenFrom="sm" size="sm" />
                        )}

                        <img 
                            src={logoNavy} 
                            alt="UrbanTrack" 
                            style={{ 
                                height: '36px', 
                                width: 'auto', 
                                objectFit: 'contain',
                                cursor: 'pointer',
                                display: 'block'
                            }} 
                            onClick={() => onCambiaSezione('simulatore')}
                        />
                    </Group>

                    <Group gap="xs">
                        <Button 
                            variant={sezioneAttiva === 'simulatore' ? 'filled' : 'subtle'} 
                            color="#003366"
                            onClick={() => onCambiaSezione('simulatore')}
                        >
                            Home
                        </Button>
                        <Button 
                            variant={sezioneAttiva === 'mappa' ? 'filled' : 'subtle'} 
                            color="#003366"
                            onClick={() => onCambiaSezione('mappa')}
                        >
                            Mappa
                        </Button>
                        <Button 
                            variant={sezioneAttiva === 'flotta' ? 'filled' : 'subtle'} 
                            color="#003366"
                            onClick={() => {
                                onCambiaSezione('flotta');
                                window.dispatchEvent(new Event('reset-flotta'));
                            }}
                        >
                            Flotta
                        </Button>

                        <div style={{ width: '1px', height: '24px', backgroundColor: '#e0e0e0', margin: '0 4px' }} />

                        {!isAuthenticated ? (
                            <Button 
                                variant="filled"
                                size="sm"
                                onClick={onOpenLogin}
                                style={{ 
                                    backgroundColor: '#003366', 
                                    color: '#ffffff', 
                                    fontWeight: 500,
                                    borderRadius: '6px',
                                    border: 'none'
                                }}
                            >
                                Accedi
                            </Button>
                        ) : (
                            <Group gap="xs" wrap="nowrap">
                                <Text size="sm" fw={600} c="#002147" visibleFrom="md">
                                    Ciao, {[userName, userSurname].filter(Boolean).join(' ')}
                                </Text>
                                <Button variant="subtle" color="#003366" size="sm" onClick={onOpenProfile} aria-label="Apri profilo">
                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21a8 8 0 0 0-16 0"/><circle cx="12" cy="7" r="4"/></svg>
                                </Button>
                                <Button variant="subtle" color="red" size="sm" onClick={onLogout} leftSection={<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>}>
                                    Esci
                                </Button>
                            </Group>
                        )}
                    </Group>
                </Group>
            </AppShell.Header>

            {sezioneAttiva === 'mappa' && (
                <AppShell.Navbar p="xs">
                    {navbarContent}
                </AppShell.Navbar>
            )}

            <AppShell.Main style={{ height: 'calc(100vh - 60px)', overflow: 'hidden' }}>
                {mainContent}
            </AppShell.Main>
        </AppShell>
    );
}