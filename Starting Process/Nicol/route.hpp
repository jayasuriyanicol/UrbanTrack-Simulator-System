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
        return !punti.empty();
    }

    // * to know how many points we have in the route (used to determinate CAPOLINEA and TRAGITTO)
    size_t totalePunti() const { return punti.size(); }

    // * normal getter of the point 
    coordinate getPunto(size_t i) const { return punti[i]; }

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