#ifndef route_HPP
#define route_HPP 

#include <vector>
#include <string>
#include <fstream>
#include <sstream>
#include <cstdlib>
#include <cmath>
#include <algorithm>
#include <iostream>

#include <cpr/cpr.h> 
#include <nlohmann/json.hpp>

using json = nlohmann::json;


struct coordinate {
    double lat;
    double lon;
};

class route {
private:

    std::vector<coordinate> punti;
    std::vector<double> velocitaMezzo;
    std::vector<int> idFermate;

    struct OstacoloReale {
        double lat;
        double lon;
    };

    std::vector<OstacoloReale> semaforiReali;

    double calcolaDistanza(coordinate a, coordinate b) const {
        double dLat = (b.lat - a.lat) * 111320;
        double dLon = (b.lon - a.lon) * 85000; 
        return std::sqrt(dLat * dLat + dLon * dLon);
    }

public:
    bool caricaPercorso(const std::string& path) {
        std::ifstream file(path);
        if (!file.is_open()) return false;
        
        punti.clear();
        std::string riga;
        while (std::getline(file, riga)) {
            size_t commentPos = riga.find('#');
            if (commentPos != std::string::npos) riga = riga.substr(0, commentPos);

            std::stringstream ss(riga);
            std::string s_lat, s_lon;
            if (std::getline(ss, s_lat, ',') && std::getline(ss, s_lon)) {
                try {
                    punti.push_back({std::stod(s_lat), std::stod(s_lon)});
                } catch (...) { continue; }
            }
        }
        file.close();

        if (punti.empty()) return false;

        configuraFermate();      
        scaricaSemaforiReali();  
        configuraVelocita();     

        return true;
    }

    // * Configurazione delle fermate basata su coordinate GPS (lan/lon), prese una ad una a mano.
    void configuraFermate() {
        idFermate.assign(punti.size(), 0);

        // ? Struttura dati per indicare la fermata, sostituibile con il percorso, lasciando il resto invariato.

        struct StopRef { int id; double lat; double lon; };
        std::vector<StopRef> fermateTarget = {
            {1, 41.920528, 12.564444}, // PONTE MAMMOLO
            {2, 41.923472, 12.568667}, // PONTE - ANIENE
            {3, 41.925278, 12.573306}, // REBIBBIA
            {4, 41.929426, 12.577351}, // GERINI
            {5, 41.932608, 12.587160}, // TOR CERVARA
            {6, 41.932787, 12.592482}, // MC
            {7, 41.932799, 12.597835}, // RENAULT/GRA
            {8, 41.933391, 12.605161}, // UNICAMILLUS
            {9, 41.935561, 12.611827}, // SAMBUCI
            {10, 41.937823, 12.623098}, // SETTECAMINI
            {11, 41.941512, 12.628432}, // SETTECAMINI/TREVI
            {12, 41.955670, 12.662269}, // COLLINA DEL SOLE
            {13, 41.951968, 12.652164}, // SETTEVILLE NORD/CARREFOUR
            {14, 41.953786, 12.645108}, // MARCO SIMONE
            {15, 41.956083, 12.643412}, // SETTEVILLE NORD / ROTONDA
            {16, 41.957433, 12.633956}, // GOLF CENTER
            {17, 41.960809, 12.624584}, // VIA PALOMBARESE (Fix)
            {18, 41.967231, 12.630251}, // PARCO AZZURRO
            {19, 41.969803, 12.634256}, // VIA PALOMBARESE KM18
            {20, 41.971997, 12.638949}, // PALOMBARESE / VIA GINESTRE
            {21, 41.971418, 12.643262}  // VIA TACITO
        };

        for (size_t i = 0; i < punti.size(); ++i) {
            for (const auto& f : fermateTarget) {
                // Tolleranza 20 metri per agganciare il punto GPS
                if (calcolaDistanza(punti[i], {f.lat, f.lon}) < 20.0) {
                    idFermate[i] = f.id;
                    break;
                }
            }
        }
    }


    // * Individuazione dei semafori reali tramite API OSM (Overpass) e confronto con i punti del percorso, per adattare le velocità.

    void scaricaSemaforiReali() {
        if (punti.empty()) return;
        double minLat = punti[0].lat, maxLat = punti[0].lat;
        double minLon = punti[0].lon, maxLon = punti[0].lon;
        for (const auto& p : punti) {
            minLat = std::min(minLat, p.lat); maxLat = std::max(maxLat, p.lat);
            minLon = std::min(minLon, p.lon); maxLon = std::max(maxLon, p.lon);
        }

        std::string bbox = std::to_string(minLat - 0.003) + "," + std::to_string(minLon - 0.003) + "," +
                           std::to_string(maxLat + 0.003) + "," + std::to_string(maxLon + 0.003);

        std::string query = "[out:json];node[\"highway\"=\"traffic_signals\"](" + bbox + ");out;";

        // ? Chiamata API OSM (Overpass) per scaricare i semafori reali, con gestione della risposta JSON e confronto con i punti del percorso.
        auto r = cpr::Get(cpr::Url{"https://overpass-api.de/api/interpreter"},
                          cpr::Parameters{{"data", query}});

        if (r.status_code == 200) {
            try {
                auto data = json::parse(r.text);
                semaforiReali.clear();
                for (auto& element : data["elements"]) {
                    semaforiReali.push_back({element["lat"], element["lon"]});
                }

                // ? Gestione informazioni di chiamata API con il simulatore.

                std::cout << "✅ CORRETTA individuazione Radar: trovati " << semaforiReali.size() << " semafori." << std::endl;
            } catch (const std::exception& e) {

                std::cerr << "❌ ATTENZIONE ! Errore COLLEGAMENTO con API OSM durante l'elaborazione dei semafori: " << e.what() << std::endl;
            }
        }
    }

// ? Configurazione INTELLIGENTE delle velocità in base al percorso, semafori,fermate e nodi. 
// ? Qui si svolge dopo i semafori anche altri adattamenti su curve, fermate, nodi e rettilinei, con una logica più sofisticata e realistica.

void configuraVelocita() {
   

    velocitaMezzo.assign(punti.size(), 65.0); 

    // ! Velocità base tra 65 e 70 km/h, poi adattata in base a curve, semafori e fermate
    for (size_t i = 0; i < punti.size(); ++i) {
        double vTarget = 70.0;

        // * 1. Gestione delle CURVE e NODI: punti vicini indicano una curva mentre lontani sono rettilinei
        if (i < punti.size() - 1) {
            double dist = calcolaDistanza(punti[i], punti[i+1]);
            
            // *Individuazione delle curve
            if (dist < 8.0) {
                vTarget = 30.0; 
            // * Individuazione dei rettilinei, con velocità più alta se i punti sono distanti tra loro
            } else if (dist > 90.0) {
                vTarget = 90.0;
            
            // * Velocità media per tratti normali, con un leggero aumento se i punti sono più distanti (fino a 75 km/h)
            } else if (dist > 50.0) {
                vTarget = 75.0; 
            }
        }

        // * 2. Gestione dei SEMAFORI: se un semaforo è entro 15 metri, riduci la velocità a 40 km/h per prepararsi alla possibile fermata
        for (const auto& sem : semaforiReali) {
            if (calcolaDistanza(punti[i], {sem.lat, sem.lon}) < 15.0) {
                vTarget = std::min(vTarget, 40.0); 
            }
        }

        // * 3. Gestione delle FERMATE
       
        for (int j = -2; j <= 2; ++j) {
            int idx = (int)i + j;
            if (idx >= 0 && idx < (int)punti.size() && getIdFermata(idx) != 0) {
               
                double vFermata = std::abs(j) * 30.0; 
                if (vFermata < vTarget) vTarget = vFermata;
            }
        }
        velocitaMezzo[i] = vTarget;
    }

    // * 4. Gestione fluidità del mezzo in maniera tale da sembrare più realistico, evitando cambi di velocità troppo bruschi tra punti vicini. con una media mobile semplice.
    for (size_t i = 1; i < velocitaMezzo.size() - 1; ++i) {
        velocitaMezzo[i] = (velocitaMezzo[i-1] * 0.1) + 
                           (velocitaMezzo[i] * 0.8) + 
                           (velocitaMezzo[i+1] * 0.1);
    }
}

    // ? Getter utilizzati nel main per fornire informazioni al simulatore.
    size_t totalePunti() const { return punti.size(); }

    coordinate getPunto(size_t i) const { return punti[i]; }

    int getIdFermata(size_t i) const { return (i < (int)idFermate.size()) ? idFermate[i] : 0; }

    double getVelocita(size_t i) const { return (i < (int)velocitaMezzo.size()) ? velocitaMezzo[i] : 0.0; }

    std::string determinaStato(size_t i) const { 

        if (i == 0 || i == punti.size() - 1) return "CAPOLINEA";
        return (getVelocita(i) < 1.0) ? "FERMATA" : "TRAGITTO";
    }
};

#endif