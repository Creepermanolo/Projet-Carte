// Association des identifiants de types aux icônes
const icons = {
    1: red, // Boss : rouge
    2: blu, // PNJ : bleu
    3: gre, // Shop : vert
    4: pur  // Mausolées : violet
};

// Récupération des POI
async function loadPOI() {
    try {
        const response = await fetch("api/poi.php?map_id=1");

        if (!response.ok) {
            throw new Error("Erreur HTTP : " + response.status);
        }

        const pois = await response.json();

        if (!Array.isArray(pois)) {
            throw new Error("La réponse PHP n'est pas une liste de POI.");
        }

        pois.forEach(poi => {

            // Sélection de l'icône par identifiant
            const icon = icons[Number(poi.poi_type_id)];

            if (!icon) {
                console.warn(
                    "Type de POI inconnu :",
                    poi.poi_type_id,
                    poi.type_name,
                    poi.name
                );
                return;
            }

            // Création du marqueur
            const marker = L.marker(
                [
                    h - Number(poi.position_Y),
                    Number(poi.position_X)
                ],
                { icon: icon }
            ).addTo(map);

            // Informations du POI
            marker.bindPopup(`
                <b>${poi.name}</b>
                <p>${poi.description ?? ""}</p>
                <small>${poi.zone_name ?? ""}</small>
            `);

            marker.on("mouseover", function () {
                this.openPopup();
            });

            marker.on("mouseout", function () {
                this.closePopup();
            });
        });

        console.log(pois.length + " POI récupérés !");

    } catch (error) {
        console.error("Impossible de charger les POI :", error);
    }
}

// Chargement des POI
loadPOI();