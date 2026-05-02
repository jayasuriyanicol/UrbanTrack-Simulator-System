import React from 'react'
import BusList from '../components/BusList';
import { Box, Tabs, Text } from '@mantine/core';
import { useTranslation } from 'react-i18next'

const FleetSidebar = () => {
    const { t } = useTranslation();

    return (
        <Tabs>
            <Tabs.List mb={"md"} grow>
                <Tabs.Tab value="buses">{t("bus")}</Tabs.Tab>
                <Tabs.Tab value="lines">{t("lines")}</Tabs.Tab>
            </Tabs.List>
            <Tabs.Panel value="buses"><BusList /></Tabs.Panel>
            <Tabs.Panel value="lines">TBA</Tabs.Panel>
        </Tabs>
    )
}

export default FleetSidebar