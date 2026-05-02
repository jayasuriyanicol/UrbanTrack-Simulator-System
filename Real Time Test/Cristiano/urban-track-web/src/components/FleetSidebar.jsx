import React from 'react'
import BusList from '../components/BusList';
import LineeList from '../components/LineeList';
import { Tabs } from '@mantine/core';
import { useTranslation } from 'react-i18next'

const FleetSidebar = () => {
    const { t } = useTranslation();

    return (
        <Tabs variant='pills' styles={{
            tab: {
                transition: 'background-color 500ms ease, color 500ms ease',
            },
        }} defaultValue="buses">
            <Tabs.List mb={"md"} grow>
                <Tabs.Tab value="buses">{t("bus")}</Tabs.Tab>
                <Tabs.Tab value="lines">{t("lines")}</Tabs.Tab>
            </Tabs.List>
            <Tabs.Panel value="buses"><BusList /></Tabs.Panel>
            <Tabs.Panel value="lines"><LineeList /></Tabs.Panel>
        </Tabs>
    )
}

export default FleetSidebar