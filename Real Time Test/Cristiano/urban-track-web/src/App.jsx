import { useState } from 'react'
import MapView from './components/MapView'

function App() {
  return (
    <>
    <MapView buses={[
  { "idBus": 1, "latitudine": 41.8, "longitudine": 12.5 },
  { "idBus": 2, "latitudine": 41.9, "longitudine": 12.6 },
  { "idBus": 3, "latitudine": 41.7, "longitudine": 12.4 }
]}/>
    </>
  )
}

export default App
