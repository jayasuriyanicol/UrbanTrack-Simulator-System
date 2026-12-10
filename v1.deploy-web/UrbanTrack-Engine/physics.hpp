#ifndef PHYSICS_HPP
#define PHYSICS_HPP

#include <cmath>
#include <algorithm>

// Struttura di supporto (se non vuoi includere tutto route.hpp)
struct Point {
    double lat;
    double lon;
};

class PhysicsEngine {
public:
    // Calcola la distanza tra due coordinate in metri
    static double calcolaDistanza(double lat1, double lon1, double lat2, double lon2) {
        double dLat = (lat2 - lat1) * 111320;
        double dLon = (lon2 - lon1) * 85000; 
        return std::sqrt(dLat * dLat + dLon * dLon);
    }

    // Calcola l'angolo della curva tra 3 punti (in gradi)
    static double calcolaAngoloCurva(double lat1, double lon1, double lat2, double lon2, double lat3, double lon3) {
        double a = calcolaDistanza(lat2, lon2, lat3, lon3);
        double b = calcolaDistanza(lat1, lon1, lat2, lon2);
        
        // Calcolo distanza tra primo e terzo punto
        double dLat = (lat3 - lat1) * 111320;
        double dLon = (lon3 - lon1) * 85000;
        double c = std::sqrt(dLat * dLat + dLon * dLon);

        if (a == 0 || b == 0) return 180.0; // Linea retta se i punti coincidono

        double cosAngolo = (a*a + b*b - c*c) / (2 * a * b);
        cosAngolo = std::clamp(cosAngolo, -1.0, 1.0);
        
        return std::acos(cosAngolo) * 180.0 / M_PI;
    }
};

#endif