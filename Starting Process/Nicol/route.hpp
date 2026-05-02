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
            {45, 41.770528, 12.227444}, // FIUMICINO | Viale Traiano (Darsena)
            {46, 41.766864, 12.227458}, // FIUMICINO | Via Giorgis Via Franchini
            {47, 41.764253, 12.228394}, // FIUMICINO | Via Giorgis Via Attinie
            {48, 41.761458, 12.229860}, // FIUMICINO | Via Giorgis Via Nasse
            {49, 41.759316, 12.231033}, // FIUMICINO | Via Giorgis Via Chiglie
            {50, 41.757182, 12.231291}, // FIUMICINO | Via del Faro
            {51, 41.755974, 12.231801}, // FIUMICINO | Viale Danubio
            {52, 41.759388, 12.234599}, // FIUMICINO | Via Moschini Via Ebro
            {53, 41.761306, 12.235005}, // FIUMICINO | Via Moschini Via Vistola (f10912)
            {54, 41.764365, 12.236445}, // FIUMICINO | Via Coni Zugna Via Faro (f10913)
            {55, 41.764528, 12.240590}, // FIUMICINO | Via Coni Zugna Via Rendina
            {56, 41.764885, 12.243705}, // FIUMICINO | Via Coni Zugna Via Passo Buole
            {57, 41.767130, 12.248316}, // FIUMICINO | Via Coni Zugna Via Val Lagarina
            {58, 41.771297, 12.255857}, // FIUMICINO | Via Scafa Via Coni Zugna
            {59, 41.768466, 12.260433}, // FIUMICINO | Via Scafa Via Monte Solarolo
            {60, 41.765389, 12.263772}, // FIUMICINO | Via Scafa Via Valderoa
            {61, 41.756661,12.273493}, // FIUMICINO | Via della Scafa frt. Via Monte Nozzolo
            {62, 41.754759, 12.276303}, // FIUMICINO | Ponte della Scafa
            {63, 41.752564, 12.279340}, // OSTIA | Vico Tor Boacciana
            {64, 41.746503, 12.288495}, // OSTIA | Via Ostiense (Multisala)
            {65, 41.740809, 12.283770}, // OSTIA | Via Azzorre (Lido Nord)
            {66, 41.739277, 12.280100}, // OSTIA | Via Baleniere Via Capo Verde
            {67, 41.735782, 12.278118}, // OSTIA | Via Baleniere Via Traghetti
            {68, 41.732917, 12.279612}, // OSTIA | Via Cardinal Ginnasi (Luna Park)
            {69, 41.733167, 12.283556}, // LIDO CENTRO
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