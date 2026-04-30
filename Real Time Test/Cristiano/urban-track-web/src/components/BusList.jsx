import React from 'react'
import { useTranslation } from 'react-i18next';

const BusList = ({ buses, loading }) => {
    if (loading) {
        return <p>{t('loading_fleet')}</p>;
    }

    const { t } = useTranslation();

    return (
        <>
            {
                buses.map(bus => (
                    <div key={bus.idBus} className="bus-item">
                        <strong>{t('bus_id')} {bus.idBus}</strong><br />
                        {t('bus_state')}: {bus.stato}<br />
                        {t('latitude')}: {bus.posizione.latitudine}<br />
                        {t('longitude')}: {bus.posizione.longitudine}
                    </div>
                ))
            }
        </>
    )
}

export default BusList