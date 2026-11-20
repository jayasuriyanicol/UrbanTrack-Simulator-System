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
            {68, 41.971418, 12.643262}, // GUIDONIA | Marco Simone Via Tacito
            {69, 41.972170, 12.639233}, // GUIDONIA | Via Palombarese Via Ginestre
            {70, 41.969779, 12.634104}, // GUIDONIA | Via Palombarese (Km 18)
            {71, 41.967139, 12.629962}, // GUIDONIA | Parco Azzurro
            {72, 41.960847, 12.624485}, // GUIDONIA | Via Palombarese Via Simone
            {73, 41.957368, 12.633940}, // GUIDONIA | Via Marco Simone (Golf-Center)
            {74, 41.953725, 12.645160}, // GUIDONIA | Via M.Simone Valle dell'Aniene
            {75, 41.952037, 12.651553}, // GUIDONIA | Via M.Simone Via Valle dell'Aniene
            {76, 41.955670, 12.662269}, // GUIDONIA | Collina del Sole
            {77, 41.941991, 12.629082}, // ROMA | Casal Bianco via Trevi nel Lazio
            {78, 41.938172, 12.622920}, // ROMA | Via Tiburtina (Settecamini)
            {79, 41.935271, 12.610120}, // ROMA | Via Tiburtina Via Sambuci
            {80, 41.934043, 12.604836}, // ROMA | Via Tiburtina Via Castel Madama
            {81, 41.932975, 12.597764}, // ROMA | Via Tiburtina Via Pesenti
            {82, 41.933052, 12.592149}, // ROMA | Via Tiburtina Via Tivoli
            {83, 41.932804, 12.587110}, // ROMA | Via Tiburtina Via Tor Cervara
            {84, 41.929488, 12.577110}, // ROMA | Via Tiburtina Via Nasini
            {85, 41.925584, 12.573600}, // ROMA | Rebibbia (Metro B)
            {86, 41.920660, 12.564683}  // ROMA | Ponte Mammolo (Metro B - CAPOLINEA)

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