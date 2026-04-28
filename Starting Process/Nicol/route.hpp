// * Creation a separate class defined as .hpp (header file) to manage correctly the route, avoiding function in the main.cpp


// ? Here we have sort of bookmarks the 'ifndef' to create it and 'define' to define it into the file.
// ? After define the start, we know that it follow from the beginning to the end #endif (another bookmark rapresent the end)
// ? Is not beauty, it rapresent a solid way to avoid dejavu's when the compiler runs (once not more times). 

#ifndef route_HPP
#define route_HPP 


#include <vector>
#include <string>
#include <fstream>
#include <sstream>
#include <cstdlib>

// * defining as we do in the file the lat and lon.
struct coordinate {
    double lat;
    double lon;
};


// * Class route, using it to manage the route from CAPOLINEA to TRAGITTO.
class route {


// * this is our indice, that read the coordinates file.
private:
    std::vector<coordinate> punti;
    std::vector<double> velocitaMezzo;
    std::vector<int> idFermate;


// * public function for the main.cpp, to manage the route, the velocity and the stops. 
public:

    // * the 'punti' (indice) upload the the coordinates, creating a vector riga.
    bool caricaPercorso(const std::string& path) {
        std::ifstream file(path);
        if (!file.is_open()) return false;
        
        std::string riga;
        while (std::getline(file, riga)) {
            std::stringstream ss(riga);
            std::string s_lat, s_lon;
            if (std::getline(ss, s_lat, ',') && std::getline(ss, s_lon)) {
                punti.push_back({std::stod(s_lat), std::stod(s_lon)});
            }
        }

        file.close();

        configuraVelocita();
        configuraFermate();

        return !punti.empty();
    }


    // * Here we have the configuration of the stops, we have 3 stops in the route, the first and the last are the capolinea, and the second is an intermediate stop.
    void configuraFermate() {
        idFermate.resize(punti.size(), 0); 
        
        
        idFermate[0] = 001; // Capolinea Ponte Mammolo (MB)
        idFermate[4] = 002; // Fermata Intermedia Tiburtina - Tevere
        idFermate[6] = 003; // Capolinea Rebibbia
    }


    
    void configuraVelocita() {
        velocitaMezzo.clear();
        for (size_t i = 0; i < punti.size(); ++i) {
            double v;
            
            // ! Logica adattata ai 7 punti reali sulla Tiburtina
            if (i == 0) v = 0.0;                               // 1. Partenza (Fermo al Capolinea)   
            else if (i == 1) v = 12.0 + (std::rand() % 5);     // 2. Curva rampa (12-17 km/h)
            else if (i == 2 || i == 4) v = 0.0;                // 3. & 5. Semafori (Fermo a 0 km/h)
            else if (i == 3) v = 12.0 + (std::rand() % 9);      // 4. Rettilineo Tiburtina    
            else if (i == 4) v = 1.0;                          // 5. Fermata Intermedia Tiburtina - Tevere (1 km/h, quasi fermo)
            else if (i == 5) v = 1.0;                          // 6. Semaforo dopo fermata (1 km/h, quasi fermo)
            else if (i == 6) v = 10.0 + (std::rand() % 3);     // 7. Curva pericolosa Rebibbia (10 km/h) 
            else if (i== 7) v = 0.0;                           // 8. Arrivo Terminal/Cotral (1-4 km/h)
            else v = 30.0; // Velocita Default 

            velocitaMezzo.push_back(v);
        }
    }

    // * to know how many points we have in the route (used to determinate CAPOLINEA and TRAGITTO)
    size_t totalePunti() const { return punti.size(); }

    // * normal getter of the point 
    coordinate getPunto(size_t i) const { return punti[i]; }


    int getIdFermata(size_t i) const {
        if (i < idFermate.size()) return idFermate[i];
        return 0;
    }


    // * Getter della velocità specifica per il punto i
    double getVelocita(size_t i) const { 
        if (i < velocitaMezzo.size()) return velocitaMezzo[i];
        return 0.0;
    }

    // ! This is the core of the stato, here we manage if the stato is CAPOLINEA or TRAGITTO 
    // ! if the point is the first or the last of the route, we have CAPOLINEA, 
    // ! else we have TRAGITTO.
    std::string determinaStato(size_t i) const {
        if (i == 0 || i == punti.size() - 1) return "CAPOLINEA";
        return "TRAGITTO";
    }

};

// ? Here we have the end of the 'ifndef' that we have created at the beginning.
#endif