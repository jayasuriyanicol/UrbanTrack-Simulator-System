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
            <style>{`
                .urbantrack-header-logo { height: 36px; }
                .urbantrack-header-actions .mantine-Button-root {
                    min-height: 36px;
                }
                @media (max-width: 48em) {
                    .urbantrack-header {
                        padding-inline: 8px;
                    }
                    .urbantrack-header-logo {
                        height: 28px;
                    }
                    .urbantrack-header-actions {
                        gap: 2px !important;
                        max-width: calc(100vw - 116px);
                        justify-content: flex-end;
                    }
                    .urbantrack-header-actions .mantine-Button-root {
                        min-width: 42px;
                        min-height: 40px;
                        padding-inline: 8px;
                        font-size: 12px;
                    }
                    .urbantrack-header-separator,
                    .urbantrack-profile-logout {
                        display: none !important;
                    }
                }
                @media (max-width: 420px) {
                    .urbantrack-header-actions .mantine-Button-root {
                        min-width: 38px;
                        padding-inline: 6px;
                    }
                    .urbantrack-header-nav-label {
                        display: none;
                    }
                }
            `}</style>
            <AppShell.Header>
                <Group className="urbantrack-header" h="100%" px="md" justify="space-between" wrap="nowrap">
                    <Group gap="xs" align="center">
                        {sezioneAttiva === 'mappa' && (
                            <Burger opened={opened} onClick={toggle} hiddenFrom="sm" size="sm" />
                        )}

                        <img 
                            className="urbantrack-header-logo"
                            src={logoNavy} 
                            alt="UrbanTrack" 
                            style={{ 
                                width: 'auto', 
                                objectFit: 'contain',
                                cursor: 'pointer',
                                display: 'block'
                            }} 
                            onClick={() => onCambiaSezione('simulatore')}
                        />
                    </Group>

                    <Group className="urbantrack-header-actions" gap="xs" wrap="nowrap">
                        <Button 
                            variant={sezioneAttiva === 'simulatore' ? 'filled' : 'subtle'} 
                            color="#003366"
                            onClick={() => onCambiaSezione('simulatore')}
                        >
                            <span className="urbantrack-header-nav-label">Home</span>
                        </Button>
                        <Button 
                            variant={sezioneAttiva === 'mappa' ? 'filled' : 'subtle'} 
                            color="#003366"
                            onClick={() => onCambiaSezione('mappa')}
                        >
                            <span className="urbantrack-header-nav-label">Mappa</span>
                        </Button>
                        <Button 
                            variant={sezioneAttiva === 'flotta' ? 'filled' : 'subtle'} 
                            color="#003366"
                            onClick={() => {
                                onCambiaSezione('flotta');
                                window.dispatchEvent(new Event('reset-flotta'));
                            }}
                        >
                            <span className="urbantrack-header-nav-label">Flotta</span>
                        </Button>

                        <div className="urbantrack-header-separator" style={{ width: '1px', height: '24px', backgroundColor: '#e0e0e0', margin: '0 4px' }} />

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
                                <Button className="urbantrack-profile-logout" variant="subtle" color="red" size="sm" onClick={onLogout} leftSection={<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>}>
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