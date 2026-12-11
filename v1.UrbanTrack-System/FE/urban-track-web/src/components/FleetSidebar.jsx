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
            <style>{`
                .fleet-sidebar-tab[data-active] {
                    background-color: #003366 !important;
                    color: #ffffff !important;
                    box-shadow: 0 2px 6px rgba(0, 51, 102, 0.25);
                }
                .fleet-sidebar-tab:hover:not([data-active]) {
                    background-color: #e2e8f0;
                    color: #1e293b !important;
                }
            `}</style>
            <Tabs 
                variant="pills" 
                defaultValue="buses"
                classNames={{ tab: 'fleet-sidebar-tab' }}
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
                        transition: 'all 200ms ease'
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
                        <span style={styles.tabContent}>
                            <svg
                                aria-hidden="true"
                                width="17"
                                height="17"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.7"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            >
                                <path d="M5 16V6.8A2.8 2.8 0 0 1 7.8 4h8.4A2.8 2.8 0 0 1 19 6.8V16" />
                                <path d="M5 11h14M5 16h14l1.5 2v1h-17v-1L5 16Z" />
                                <path d="M8 19v1.5M16 19v1.5" />
                                <circle cx="8" cy="14" r=".7" fill="currentColor" />
                                <circle cx="16" cy="14" r=".7" fill="currentColor" />
                            </svg>
                            <span>{t("bus")}</span>
                        </span>
                    </Tabs.Tab>
                    <Tabs.Tab value="lines">
                        <span style={styles.tabContent}>
                            <svg
                                aria-hidden="true"
                                width="17"
                                height="17"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.7"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            >
                                <path d="M6 20c0-3.3 2-4.1 2-8s-2-4.7-2-8" />
                                <path d="M18 20c0-3.3-2-4.1-2-8s2-4.7 2-8" />
                                <path d="M6 12h12" strokeDasharray="2.5 3" />
                                <circle cx="6" cy="4" r="1.5" fill="white" />
                                <circle cx="18" cy="20" r="1.5" fill="white" />
                            </svg>
                            <span>{t("lines")}</span>
                        </span>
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

const styles = {
    tabContent: {
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '8px'
    }
};

export default FleetSidebar;