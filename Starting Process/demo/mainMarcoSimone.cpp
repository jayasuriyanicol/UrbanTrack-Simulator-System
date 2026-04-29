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

//Libreria Vector per gestire array in questo caso per i dati Long/Lat e route per gestire il percorso.
#include <vector>
#include "route.hpp"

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

    std::cout << "--- Avvio PROGRAMMA GPS LOGGER ---\n\nCAPOLINEA PARTENZA: ROMA | Ponte Mammolo (MB)\nCAPOLINEA ARRIVO: GUIDONIA | Marco Simone (Via Tacito)\n\nBUS Partito da : ROMA | Ponte Mammolo (MB)\n\n" << std::endl;

    //Associazione Id e percorso 'BASE_URL' backend per invio dei dati GPS.
    int idBus = 1;


    // * Endpoint per invio dati GPS, con idBus dinamico.
    std::string BASE_URL = "http://localhost:8080/api/bus/" + std::to_string(idBus) + "/posizione"; 


    // ! In questo caso ci sono due modalità di creazione del percorso: 
    // ! 1. Crei in maniera manuale un file 'percorso.txt' che nel tempo incrementa le posizioni in maniera randomica.
    // ! 2. Sennò tramite dei dati forniti direttamente da Google Maps o come ho fatto io con Gemini* su percorsi già esistenti.
    // ? *  Ho chiesto di generarmi il percorso da ROMA| Ponte Mammolo (MB) a GUIDONIA| Marco Simone (Via Tacito), su punti che non seguono ahimè la mappa con uno sleep di 5 secondi.
    // ? *  Per far seguire la mappa devi prenderti un file da Google Maps, molto complesso ma che proveremo a fare.

   
    // * Punto 2 : richiamiamo la classe route per leggere dal file le coordinate GPS che in questo caso legge ogni 5 sec.
    
    route percorso;
    if (!percorso.caricaPercorso("data/percorsoPMaMarcoSimone.txt")) {
        std::cerr << "ATTENZIONE ! Errore non è possibile trovare data/percorsoPMaMarcoSimone.txt!" << std::endl;
        return 1;
    }

    // * Ciclo per ogni punto del percorso, con sleep di 5 secondi per simulare l'invio dei dati GPS in tempo reale.
    for (size_t i = 0; i < percorso.totalePunti(); ++i) {

        // ? otteniamo le coordinate del percorso, lo stato (CAPOLINEA o TRAGITTO) e una velocità randomica tra 25 e 40 km/h per simulare il bus in movimento.
        coordinate c = percorso.getPunto(i);
        std::string stato = percorso.determinaStato(i);
        int velocita = percorso.getVelocita(i);



                    // *Formato generato by AI per avere un timestamp leggibile come LocalDateTime.
                    auto ora = std::chrono::system_clock::now();
                    std::time_t ora_c = std::chrono::system_clock::to_time_t(ora);
                    char buffer[20];
                    std::strftime(buffer, sizeof(buffer), "%Y-%m-%dT%H:%M:%S", std::localtime(&ora_c));
                

                
                json pacchetto;
                pacchetto["latitudine"] = c.lat;
                pacchetto["longitudine"] = c.lon;
                pacchetto["velocitaMezzo"] =  velocita; //* Velocità del bus, gestita da route.hpp.
                pacchetto["statoServizio"] = stato; //* Stato del bus, stato dinamico gestito da route.hpp.
                pacchetto["received"] = std::string(buffer); //* Timestamp di ricezione del pacchetto, convertito in formato leggibile.  
                /*cpr::Verbose{true};*/  // *1 Per vedere in tempo reale la richiesta HTTP inviata al backend, con header, body e risposta. 
               
                int idFermata = percorso.getIdFermata(i);

                std::cout << "[DEBUG] Punto " << i << " | ID Fermata rilevato: " << idFermata << std::endl;

                if (idFermata != 0) {
                    pacchetto["id_fermata"] = idFermata; // * Se idFermata è diverso da 0, lo aggiungiamo al pacchetto JSON.
                }
                else{
                    pacchetto["id_fermata"] = nullptr; // * Se idFermata è uguale a 0, lo aggiungiamo al pacchetto JSON.
                }



                //DEBUG: Verifica funzionamento Simulazione GPS.
                std::cout << "[Tempo Reale] Posizione Matricola Mezzo: '" << idBus << "' -> " << c.lat << ", " << c.lon << std::endl;

                
                // *2 Invio dati al backend JAVA tramite PUT, nel formato richiesto dalla controller 
        
                
                // * Dati NO FORMATO JSON 
                /*
                           cpr::Response r = cpr::Put
                                  (cpr::Url{BASE_URL}, 
                                   cpr::Header{{"Content-Type", "application/json"}},
                                   cpr::Body{pacchetto.dump()});
                
                */


    
                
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
                   
                
                
                
                
                // ? Gestione risposte HTTP da parte della CONTROLLER nel server BACKEND.

                if (r.status_code == 200 || r.status_code == 201) {
                    std::cout << "  >> [SUCCESSO] Il Bus " << idBus << " è stato aggiornato correttamente!" << std::endl;
                } else {

                    // Se r.status_code è 0, il server è spento.
                    std::cerr << "  >> [ERRORE] Status: " << r.status_code << " | Msg: " << r.text << std::endl;
                }

                // ? Timing '.sleep()',  passato da 3 secondi a 5 secondi per essere un pò più realistici.
                // ? Impostiamo 30 secondi di default come simulazione reale.
                std::this_thread::sleep_for(std::chrono::seconds(30));

          
    }

    std::cout << "\n\nBUS Arrivato ad : GUIDONIA | Via Marco Simone Via Tacito \n\n--- Programma Terminato ---" << std::endl;
    return 0;
}