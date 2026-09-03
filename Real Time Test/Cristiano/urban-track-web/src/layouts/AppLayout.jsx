import React from 'react';
import { AppShell, Burger, Group, Button } from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import logoNavy from '../assets/logo-bus/urbantrack-logo-navy.png';

export function AppLayout({ sezioneAttiva, onCambiaSezione, navbarContent, mainContent }) {
    const [opened, { toggle }] = useDisclosure();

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