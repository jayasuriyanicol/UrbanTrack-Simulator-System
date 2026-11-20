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

    void configuraFermate() {
        idFermate.assign(punti.size(), 0);

        struct StopRef { int id; double lat; double lon; };
        std::vector<StopRef> fermateTarget = {
            {83, 41.925584, 12.57360}, // ROMA | Rebibbia (Metro B)
            {85, 41.923705, 12.56712}, // ROMA | Via Tiburtina Ponte Aniene
            {84, 41.920660, 12.56468}  // ROMA | Ponte Mammolo (Metro B - CAPOLINEA) 
        };

        for (size_t i = 0; i < punti.size(); ++i) {
            for (const auto& f : fermateTarget) {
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
                std::cout << "✅ CORRETTA individuazione Radar: trovati " << semaforiReali.size() << " semafori." << std::endl;
            } catch (const std::exception& e) {
                std::cerr << "❌ ATTENZIONE ! Errore COLLEGAMENTO con API OSM: " << e.what() << std::endl;
            }
        }
    }

    void configuraVelocita() {
        velocitaMezzo.assign(punti.size(), 45.0); 

        // Limita rigorosamente la velocità urbana tra 30 e 50 km/h per evitare picchi anomali
        for (size_t i = 0; i < punti.size(); ++i) {
            double vTarget = 45.0;

            if (i < punti.size() - 1) {
                double dist = calcolaDistanza(punti[i], punti[i+1]);
                if (dist < 8.0) {
                    vTarget = 20.0; 
                } else if (dist > 90.0) {
                    vTarget = 50.0; // Cap a 50 km/h urbani
                } else {
                    vTarget = 35.0; 
                }
            }

            for (const auto& sem : semaforiReali) {
                if (calcolaDistanza(punti[i], {sem.lat, sem.lon}) < 15.0) {
                    vTarget = std::min(vTarget, 15.0); 
                }
            }

            for (int j = -2; j <= 2; ++j) {
                int idx = (int)i + j;
                if (idx >= 0 && idx < (int)punti.size() && getIdFermata(idx) != 0) {
                    double vFermata = std::abs(j) * 15.0; 
                    if (vFermata < vTarget) vTarget = vFermata;
                }
            }
            velocitaMezzo[i] = vTarget;
        }

        for (size_t i = 1; i < velocitaMezzo.size() - 1; ++i) {
            velocitaMezzo[i] = (velocitaMezzo[i-1] * 0.2) + 
                               (velocitaMezzo[i] * 0.6) + 
                               (velocitaMezzo[i+1] * 0.2);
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