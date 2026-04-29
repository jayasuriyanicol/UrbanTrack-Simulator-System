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
#include "physics.hpp"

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

    void configuraFermate() {
        idFermate.assign(punti.size(), 0);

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

        auto r = cpr::Get(cpr::Url{"https://overpass-api.de/api/interpreter"},
                          cpr::Parameters{{"data", query}});

        if (r.status_code == 200) {
            try {
                auto data = json::parse(r.text);
                semaforiReali.clear();
                for (auto& element : data["elements"]) {
                    semaforiReali.push_back({element["lat"], element["lon"]});
                }
                std::cout << "[✅] Radar: trovati " << semaforiReali.size() << " semafori." << std::endl;
            } catch (...) {}
        }
    }

    void configuraVelocita() {
        // Velocità di crociera base alzata a 55 km/h
        velocitaMezzo.assign(punti.size(), 55.0); 

        for (size_t i = 0; i < punti.size(); ++i) {
            double vTarget = 55.0; 

            // 1. LOGICA DISTANZA (Rettilinei vs Curve)
            if (i < punti.size() - 1) {
                double dist = calcolaDistanza(punti[i], punti[i+1]);
                if (dist < 12.0) {
                    vTarget = 22.0; // Curve affrontate con più brio
                } else if (dist > 130.0) {
                    vTarget = 70.0; // Sprint nei grandi rettilinei extraurbani
                }
            }

            // 2. SEMAFORI REALI (Dati API)
            // Rallentamento più brusco ma solo in prossimità (25 metri)
            for (const auto& sem : semaforiReali) {
                if (calcolaDistanza(punti[i], {sem.lat, sem.lon}) < 25.0) {
                    vTarget = std::min(vTarget, 20.0);
                }
            }

            // 3. LOGICA FERMATE (Frenata "Sportiva")
            // Ridotto il raggio a 4 punti per evitare rallentamenti infiniti
            for (int j = -4; j <= 4; ++j) {
                int idx = (int)i + j;
                if (idx >= 0 && idx < (int)punti.size() && getIdFermata(idx) != 0) {
                    // Moltiplicatore alzato a 12.5 per una frenata più rapida
                    double vFermata = std::abs(j) * 12.5; 
                    if (vFermata < vTarget) vTarget = vFermata;
                }
            }
            velocitaMezzo[i] = vTarget;
        }

        // 4. SMOOTHING REATTIVO
        // Una sola passata per mantenere la reattività del mezzo
        for (size_t i = 1; i < velocitaMezzo.size() - 1; ++i) {
            velocitaMezzo[i] = (velocitaMezzo[i-1] * 0.20) + 
                               (velocitaMezzo[i] * 0.60) + 
                               (velocitaMezzo[i+1] * 0.20);
        }
    }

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