import React from 'react';
import BusList from '../components/BusList';
import LineeList from '../components/LineeList';
import { Tabs } from '@mantine/core';
import { useTranslation } from 'react-i18next';

const FleetSidebar = () => {
    const { t } = useTranslation();

    return (
        <div style={{
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
            padding: '16px 12px',
            backgroundColor: '#ffffff'
        }}>
            <Tabs 
                variant="pills" 
                defaultValue="buses"
                styles={{
                    root: {
                        display: 'flex',
                        flexDirection: 'column',
                        height: '100%'
                    },
                    list: {
                        backgroundColor: '#f1f5f9',
                        padding: '4px',
                        borderRadius: '10px',
                        border: '1px solid #e2e8f0'
                    },
                    tab: {
                        fontWeight: 600,
                        fontSize: '0.88rem',
                        color: '#475569',
                        borderRadius: '8px',
                        padding: '8px 12px',
                        transition: 'all 200ms ease',
                        '&[data-active]': {
                            backgroundColor: '#003366',
                            color: '#ffffff',
                            boxShadow: '0 2px 6px rgba(0, 51, 102, 0.25)'
                        },
                        '&:hover:not([data-active])': {
                            backgroundColor: '#e2e8f0',
                            color: '#1e293b'
                        }
                    },
                    panel: {
                        flexGrow: 1,
                        overflowY: 'auto',
                        marginTop: '12px'
                    }
                }}
            >
                <Tabs.List mb="sm" grow>
                    <Tabs.Tab value="buses">
                        🚌 {t("bus")}
                    </Tabs.Tab>
                    <Tabs.Tab value="lines">
                        🛣️ {t("lines")}
                    </Tabs.Tab>
                </Tabs.List>

                <Tabs.Panel value="buses">
                    <BusList />
                </Tabs.Panel>
                
                <Tabs.Panel value="lines">
                    <LineeList />
                </Tabs.Panel>
            </Tabs>
        </div>
    );
};

export default FleetSidebar;