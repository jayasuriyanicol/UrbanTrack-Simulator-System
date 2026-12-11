/* * =========================================================================
 *  SETUP PER VERIFICARE IL SIMULATORE
 * =========================================================================
 ?  1. DIPENDENZE DI SISTEMA (Da terminale):

 *       sudo apt update
 *       sudo apt install build-essential cmake git libcurl4-openssl-dev nlohmann-json3-dev
 
 ?  2. ESTENSIONI VS CODE OBBLIGATORIE:

 * - C/C++ (Microsoft) -> Per IntelliSense e Debug
 * - CMake Tools (Microsoft) -> Per gestire la compilazione e le librerie
 
 ?  3. CONFIGURAZIONE VS CODE, controlla con : @installed nome estensione con CTRL+P.

 ?  4. GESTIONE LIBRERIE NEL PROGETTO:
 * - nlohmann_json: Viene cercata nel sistema (find_package)
 * - CPR: Viene scaricata automaticamente da CMake tramite FetchContent.
 
 ? 5. COMANDI DI COMPILAZIONE RAPIDI (Da terminale nella cartella root):
 * rm -rf build              <-- Se vuoi fare il clear su terminale.
 * cmake -S . -B build       <-- ogni volta che modifichi il CMakeLists.txt per buildare come su React.
 * cmake --build build       <-- se fai modifiche/compili usa questo.
 * ./build/UrbanTrackSim     <-- per avviare il simulatore 
 * * 6. STRUTTURA CARTELLE:
 * creare la cartella 'data' con dentro 'percorso.txt'
 * nella stessa directory dove lanci l'eseguibile.
 * =========================================================================
 */

#include <iostream>
#include <cstdlib>
#include <fstream>
#include <string>
#include <vector>
#include <sstream>
#include <chrono>
#include <thread>
#include <limits>

#include "route.hpp"
#include <nlohmann/json.hpp>
#include <cpr/cpr.h> 

using json = nlohmann::json;

// *HELPER: function to parse bus IDs from a comma-separated string
std::vector<int> parseBusIds(const std::string& input) {
    std::vector<int> result;
    std::stringstream ss(input);
    std::string token;
    while (std::getline(ss, token, ',')) {
        if(!token.empty()) {
            result.push_back(std::stoi(token));
        }
    }
    return result;
}


int main(int argc, char* argv[]) {

    std::string busIdsParam = "1"; 
    std::string nomeFilePercorso = "data/percorsoRebibbiaPM.txt";
    int idLineaAttiva = 0;
    
    double resumeLat = 0.0;
    double resumeLon = 0.0;
    bool resumePosition = false;

    // *READ: Parse command line arguments for bus IDs and route file
    for (int i = 1; i < argc; ++i) {
        std::string arg = argv[i];
        if (arg == "--bus" && i + 1 < argc) {
            busIdsParam = argv[++i];
        } else if (arg == "--percorso" && i + 1 < argc) {
            nomeFilePercorso = argv[++i];
        } else if (arg == "--linea" && i + 1 < argc) {
            idLineaAttiva = std::stoi(argv[++i]);
        } else if (arg == "--resume-lat" && i + 1 < argc) {
            resumeLat = std::stod(argv[++i]);
            resumePosition = true;
        } else if (arg == "--resume-lon" && i + 1 < argc) {
            resumeLon = std::stod(argv[++i]);
        }
    }

    // ?LIST: Parse the bus IDs into a vector of integers
    std::vector<int> idBuses = parseBusIds(busIdsParam);

    std::cout << "--- Avvio PROGRAMMA GPS LOGGER DINAMICO ---\n" << std::endl;
    std::cout << "PERCORSO SELEZIONATO: " << nomeFilePercorso << std::endl;
    std::cout << "BUS IN PARTENZA: " << busIdsParam << "\n" << std::endl;
    std::cout << "LINEA ATTIVA: " << idLineaAttiva << "\n" << std::endl;


    route percorso;
  
    if (!percorso.caricaPercorso(nomeFilePercorso)) {
        std::cerr << "ATTENZIONE! Errore: non è possibile trovare il file: " << nomeFilePercorso << "!" << std::endl;
        return 1;
    }

    size_t startIndex = 0;
    if (resumePosition) {
        double distanzaMinima = std::numeric_limits<double>::max();
        for (size_t i = 0; i < percorso.totalePunti(); ++i) {
            coordinate punto = percorso.getPunto(i);
            double dLat = (punto.lat - resumeLat) * 111320.0;
            double dLon = (punto.lon - resumeLon) * 85000.0;
            double distanza = std::sqrt(dLat * dLat + dLon * dLon);
            if (distanza < distanzaMinima) {
                distanzaMinima = distanza;
                startIndex = i;
            }
        }
        std::cout << "RIPRESA DA POSIZIONE: indice tracciato " << startIndex
                  << " vicino a " << resumeLat << ", " << resumeLon << std::endl;
    }

    auto inviaPunto = [&](size_t i) {
        coordinate c = percorso.getPunto(i);
        std::string stato = percorso.determinaStato(i);
        int velocita = percorso.getVelocita(i);
        int idFermata = percorso.getIdFermata(i);


        auto ora = std::chrono::system_clock::now();
        std::time_t ora_c = std::chrono::system_clock::to_time_t(ora);
        char buffer[20];
        std::strftime(buffer, sizeof(buffer), "%Y-%m-%dT%H:%M:%S", std::localtime(&ora_c));


        json pacchettoBase;
        pacchettoBase["latitudine"] = c.lat;
        pacchettoBase["longitudine"] = c.lon;
        pacchettoBase["velocitaMezzo"] = velocita;
        pacchettoBase["statoServizio"] = stato;
        pacchettoBase["received"] = std::string(buffer);
        if (idLineaAttiva > 0) {
            pacchettoBase["idLineaAttiva"] = idLineaAttiva;
        }
        if (idFermata != 0) {
            pacchettoBase["id_fermata"] = idFermata;
        } else {
            pacchettoBase["id_fermata"] = nullptr;
        }

        std::string json_invio = pacchettoBase.dump();
        std::cout << "\n[DEBUG] Punto " << i << " | ID Fermata: " << idFermata << std::endl;

        // *SEND: Send the JSON data to the server for each bus ID
        bool aggiornamentoRiuscito = true;
        for (int idBus : idBuses) {
            const char* backendEnv = std::getenv("URBANTRACK_BACKEND_URL");
            std::string backendUrl = backendEnv && *backendEnv ? backendEnv : "http://localhost:8080";
            std::string BASE_URL = backendUrl + "/api/bus/" + std::to_string(idBus) + "/posizione";
            
            std::cout << " -> Aggiornamento Bus [" << idBus << "] | Pos: " << c.lat << ", " << c.lon << std::endl;
            
            cpr::Response r = cpr::Put(
                cpr::Url{BASE_URL}, 
                cpr::Header{{"Content-Type", "application/json"},
                            {"X-Simulator-Secret", std::getenv("URBANTRACK_SIMULATOR_SECRET") ? std::getenv("URBANTRACK_SIMULATOR_SECRET") : ""}},
                cpr::Body{json_invio}
            );

            if (r.status_code == 200 || r.status_code == 201) {
                
            } else {
                std::cerr << "  >> [ERRORE BUS " << idBus << "] Status: " << r.status_code << " | Msg: " << r.text << std::endl;
                aggiornamentoRiuscito = false;
            }
        }
        return aggiornamentoRiuscito;
    };

    for (size_t i = startIndex; i < percorso.totalePunti(); ++i) {
        if (!inviaPunto(i) && i + 1 == percorso.totalePunti()) {
            std::cerr << "Aggiornamento terminale non confermato dal backend." << std::endl;
            return 2;
        }
        if (i + 1 < percorso.totalePunti()) {
            std::this_thread::sleep_for(std::chrono::seconds(15));
        }
    }

    std::cout << "\n\n--- TRAGITTO COMPLETATO ---" << std::endl;
    return 0;
}