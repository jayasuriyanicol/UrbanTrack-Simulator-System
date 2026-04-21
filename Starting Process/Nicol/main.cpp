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

//Librerie standard: input/output, gestione file e per le stringhe.
#include <iostream>
#include <fstream>
#include <string>

//Libreria Vector per gestire array in questo caso per i dati Long/Lat.
#include <vector>

//Libreria PARSING che permette di convertire le stringhe da "41.890,12.500" ad esempio due variabiili double.
#include <sstream>

//Libreria chrono & thread per gestire il tempo dei thread (esempio .sleep(3s) per simulare l'invio dei dati ogni 3 secondi)
#include <chrono>
#include <thread>

//Libreria 'nlohmann/json' che è simile a JSON in JS, permette la creazione di OBJ JSON in C++ e conversione per l'invio in modalità backend in Java.
#include <nlohmann/json.hpp>

//Libreria CPR, che ci permette di inviare richieste HTTP in C++ a JAVA, simile al 'HttpClient' che troviamo nel Handler o Controller.

// ! Nel caso noti  che la libreria dia errore, è data dal fatto che C++ non riconosce la libreria dato che è stata importata da GitHub.
// ! In caso di compilazione tranquillo che andrà tutto bene, builda tutto.
#include <cpr/cpr.h> 


//Specifichiamo che JSON come alias, senza scrivere ogni volta nlohmann:json.
using json = nlohmann::json;

int main() {

    std::cout << "--- Avvio PROGRAMMA GPS LOGGER ---\n\nCAPOLINEA PARTENZA: ROMA | Ponte Mammolo (MB)\nCAPOLINEA ARRIVO: ROMA | Rebibbia (MB)\n\nBUS Partito da : ROMA | Ponte Mammolo (MB)\n\n" << std::endl;

    //Associazione Id e percorso 'BASE_URL' backend per invio dei dati GPS.
    int idBus = 1;


    // * Endpoint per invio dati GPS, con idBus dinamico.
    std::string BASE_URL = "http://localhost:8080/api/bus/" + std::to_string(idBus) + "/posizione"; 


    // ! In questo caso ci sono due modalità di creazione del percorso: 
    // ! 1. Crei in maniera manuale un file 'percorso.txt' che nel tempo incrementa le posizioni in maniera randomica.
    // ! 2. Sennò tramite dei dati forniti direttamente da Google Maps o come ho fatto io con Gemini* su percorsi già esistenti.
    // ? *  Ho chiesto di generarmi il percorso da ROMA| Ponte Mammolo (MB) a ROMA| Rebibbia (MB), su punti che non seguono ahimè la mappa con uno sleep di 5 secondi.
    // ? *  Per far seguire la mappa devi prenderti un file da Google Maps, molto complesso ma che proveremo a fare.

   
    // * Punto 2 : accediamo al file per leggere le coordinate GPS che in questo caso legge ogni 5 sec.
    std::ifstream file("data/percorsoPMaRebibbia.txt");
    if (!file.is_open()) {
        std::cerr << "ATTENZIONE ! Errore non è possibile trovare data/percorsoPMaRebibbia.txt!" << std::endl;
        return 1;
    }


    //Creiamo una variabile riga e ciclo while, dato che dovrà leggere ogni singola riga del file.
    std::string riga;

    while (std::getline(file, riga)) {
        std::stringstream ss(riga);
        std::string s_lat, s_lon;


        //Parsing della riga del file 'percorsoPMaRebibbia.txt' per estarre lat e lon, dato che sono dati separati dalla ','
        if (std::getline(ss, s_lat, ',') && std::getline(ss, s_lon)) {

            try {
                double lat = std::stod(s_lat);
                double lon = std::stod(s_lon);

                    // *Formato generato by AI per avere un timestamp leggibile come LocalDateTime.
                    auto ora = std::chrono::system_clock::now();
                    std::time_t ora_c = std::chrono::system_clock::to_time_t(ora);
                    char buffer[20];
                    std::strftime(buffer, sizeof(buffer), "%Y-%m-%dT%H:%M:%S", std::localtime(&ora_c));
                

                
                json pacchetto;
                pacchetto["latitudine"] = lat;
                pacchetto["longitudine"] = lon;
                pacchetto["velocitaMezzo"] =  0; //* Associamo 0 km di valore default, per il bus in caso non venga specificato. 
                pacchetto["stato"] = "CAPOLINEA"; //* Associamo "CAPOLINEA" come valore default, per il bus in caso non venga specificato. 
                pacchetto["received"] = std::string(buffer); //* Timestamp di ricezione del pacchetto, convertito in formato leggibile.  
                /*cpr::Verbose{true};*/  // *1 Per vedere in tempo reale la richiesta HTTP inviata al backend, con header, body e risposta. 
               
                //DEBUG: Verifica funzionamento Simulazione GPS.
                std::cout << "[Tempo Reale] Posizione Matricola Mezzo: '" << idBus << "' -> " << lat << ", " << lon << std::endl;

                
                // *2 Invio dati al backend JAVA tramite PUT, nel formato richiesto dalla controller 
                
                cpr::Response r = cpr::Put
                                  (cpr::Url{BASE_URL}, 
                                   cpr::Header{{"Content-Type", "application/json"}},
                                   cpr::Body{pacchetto.dump()});
                



                // TODO: Nel caso in cui si voglia un formato JSON nel terminale come TEST, rimuovere la parte segnata con '1' e '2' sopra e decommentare questa parte sotto:

                /*
                        
                        std::string json_invio = pacchetto.dump();

                        
                        std::cout << "\n>>> [HTTP PUT] Invio a: " << BASE_URL << std::endl;
                        std::cout << ">>> [BODY]: " << json_invio << std::endl;

                        cpr::Response r = cpr::Put(
                            cpr::Url{BASE_URL}, 
                            cpr::Header{{"Content-Type", "application/json"}},
                            cpr::Body{json_invio}
                        );

                       
                        std::cout << "<<< [HTTP STATUS]: " << r.status_code << std::endl;
                        std::cout << "<<< [SERVER DATA]: " << r.text << "\n" << std::endl;
                   
                
                
                */

                
                // ? Gestione risposte HTTP da parte della CONTROLLER nel server BACKEND.

                if (r.status_code == 200 || r.status_code == 201) {
                    std::cout << "  >> [SUCCESSO] Il Bus " << idBus << " è stato aggiornato correttamente!" << std::endl;
                } else {

                    // Se r.status_code è 0, il server è spento.
                    std::cerr << "  >> [ERRORE] Status: " << r.status_code << " | Msg: " << r.text << std::endl;
                }

                //Timing '.sleep()',  passato da 3 secondi a 5 secondi per essere un pò più realistici.
                std::this_thread::sleep_for(std::chrono::seconds(5));

            } catch (const std::exception& e) {
                std::cerr << "ATTENZIONE ! Errore nel formato dati riga: " << riga << " | " << e.what() << std::endl;
            }
        } else {
            std::cerr << "ATTENZIONE ! Errore nel parsing della riga: " << riga << std::endl;
        }
    }

    std::cout << "\n\nBUS Arrivato ad : ROMA | Rebibbia (MB)\n\n--- Programma Terminato ---" << std::endl;
    return 0;
}