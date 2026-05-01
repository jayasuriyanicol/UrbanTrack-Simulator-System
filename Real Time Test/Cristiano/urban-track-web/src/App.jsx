import { useState, useEffect } from 'react';
import { fetchBuses } from './services/FetchDettagliBus';
import { useBusSelection } from './hooks/useBusSelection';
import { useBusWebSocket } from './hooks/useBusWebSocket';
import { AppLayout } from './layouts/AppLayout';
import MapView from './components/MapView';
import BusList from './components/BusList';
import { MantineProvider } from '@mantine/core';
import '@mantine/core/styles.css';

function App() {
  const [buses, setBuses] = useState([]);
  const [loading, setLoading] = useState(true);
  const { selectedBusId, changeSelectedBus } = useBusSelection();

  const fetchInitialData = async () => {
    setLoading(true);
    const data = await fetchBuses();
    setBuses(data);
    setLoading(false);
  }
  useEffect(() => {
    fetchInitialData();
    console.log(buses);
  }, []);
  const onMessageReceived = (data) => {
    setBuses((prevBuses) => {
      const changedBusIndex = prevBuses.findIndex(bus => bus.idBus === data.idBus);
      if (changedBusIndex !== -1) {
        const updatedBuses = [...prevBuses];
        updatedBuses[changedBusIndex] = { ...updatedBuses[changedBusIndex], ...data };
        setLoading(false);
        return updatedBuses;
      } else {
        setLoading(false);
        return [...prevBuses, data];
      }
    });
  };
  useBusWebSocket(onMessageReceived);

  return (
    <MantineProvider defaultColorScheme="light">
      <AppLayout
        busCount={buses.length}
        navbarContent={
          <BusList buses={buses} loading={loading} selectedBusId={selectedBusId} changeSelectedBus={changeSelectedBus} />
        }
        mainContent={
          <MapView buses={buses} loading={loading} selectedBusId={selectedBusId} changeSelectedBus={changeSelectedBus} />
        }
      />
    </MantineProvider>
  );
}

export default App;