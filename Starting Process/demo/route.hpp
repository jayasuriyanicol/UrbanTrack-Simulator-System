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
{22, 41.733167, 12.283556}, // LIDO CENTRO
            {23, 41.734361, 12.277333}, // BALENIERE
            {24, 41.740278, 12.284083}, // LIDO NORD
            {25, 41.755417, 12.298417}, // OSTIA | AREA ARCHEOLOGICA
            {26, 41.752611, 12.279389}, // OSTIA | Vico Tor Boacciana
            {27, 41.754833, 12.276139}, // FIUMICINO | Ponte della Scafa
            {28, 41.756528, 12.273694}, // FIUMICINO | Via della Scafa frt. Via Monte Nozzolo
            {29, 41.765667, 12.263528}, // FIUMICINO | Via Scafa Via Valderoa
            {30, 41.768500, 12.260444}, // FIUMICINO | Via Scafa Via Monte Solarolo
            {31, 41.771333, 12.255972}, // FIUMICINO | Via Scafa Via Coni Zugna
            {32, 41.764917, 12.243694}, // FIUMICINO | Via Coni Zugna Via Passo Buole
            {33, 41.764444, 12.239833}, // FIUMICINO | Via Coni Zugna Via Rendina
            {34, 41.761472, 12.234944}, // FIUMICINO | Via Moschini Via Vistola
            {35, 41.756611, 12.232528}, // FIUMICINO | Viale Danubio
            {36, 41.757667, 12.231528}, // FIUMICINO | Via del Faro
            {37, 41.759389, 12.231028}, // FIUMICINO | Via Giorgis Via Chiglie
            {38, 41.761167, 12.230056}, // FIUMICINO | Via Giorgis Via Nasse
            {39, 41.764361, 12.228389}, // FIUMICINO | Via Giorgis Via Attinie
            {40, 41.766833, 12.227500}, // FIUMICINO | Via Giorgis Via Franchini
            {41, 41.770111, 12.228500}, // FIUMICINO | Via Fiumara Tempio della Fortuna
            {42, 41.768250, 12.235361}, // FIUMICINO | Via del Faro (f10902)
            {43, 41.771167, 12.234889}, // FIUMICINO | Ponte Isola Sacra
            {44, 41.770528, 12.227444}, // FIUMICINO | Viale Traiano (Darsena)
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