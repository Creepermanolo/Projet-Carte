// Association des identifiants de types aux icônes
const icons = {
    1: red, // Boss : rouge
    2: blu, // PNJ : bleu
    3: gre, // Shop : vert
    4: pur,  // Mausolées : violet
    5: ora  // Run&Gun
};

const poiMarkers = {};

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

            // Ne pas recréer les marqueurs déjà affichés
            if (poiMarkers[poi.poi_id]) {
                return;
            }
            
            // Ne pas afficher les points cachés par des masques et en état caché
            if (poi.zone_status === "not_discovered") {
                return;
            }
            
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
            );

            marker.poiData = poi;
            poiMarkers[poi.poi_id] = marker;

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
            marker.on("click", function () {
                afficherDetailsPOI(poi.poi_id);
            });

            if (isPOIVisible(poi)) {
                marker.addTo(map);
            }
        });

        console.log(pois.length + " POI récupérés !");

    } catch (error) {
        console.error("Impossible de charger les POI :", error);
    }
}

async function afficherDetailsPOI(poiId) {
    try {
        console.log("Récupération du POI :", poiId);

        const response = await fetch(
            "api/get_poi_details.php?poi_id=" + poiId
        );

        console.log("Réponse HTTP :", response.status);

        if (!response.ok) {
            throw new Error("Erreur HTTP : " + response.status);
        }

        const data = await response.json();

        console.log("Données reçues :", data);

        const info = document.getElementById("info");

        info.replaceChildren();

        if(data.npc_description){
            const description_pnj = document.createElement("h2");
            description_pnj.textContent = data.npc_description;

            info.append(description_pnj);
        }
        else if (data.lore){
            const titre = document.createElement("h2");
            titre.textContent = data.lore ?? "";

            const particularities = document.createElement("p");
            particularities.textContent = data.particularities ?? "";

            const statistics = document.createElement("p");
            statistics.textContent = data.statistics ?? "";

            const buttontips = document.createElement("button");
            buttontips.textContent = "Spoiler : astuces";

            const tips = document.createElement("p");
            tips.textContent = data.tips ?? "";
            tips.style.display = "none";

            buttontips.addEventListener("click", function(){
                if(tips.style.display == "none"){
                    tips.style.display = "block";
                    buttontips.textContent = "Masquer les astuces";
                } 
                else{
                    tips.style.display = "none";
                    buttontips.textContent = "Spoiler : astuces";
                }

            });

            info.append(titre, particularities, statistics, buttontips, tips);
        } 
        else if(data.items){
            const titre_shop = document.createElement("h2");
            titre_shop.textContent = data.name;

            info.append(titre_shop);

            data.items.forEach(item => {

                const name_item = document.createElement("h2");
                name_item.textContent = item.item_name;

                const description_item = document.createElement("p");
                description_item.textContent = item.item_description;

                const prix = document.createElement("p");
                prix.textContent = "Prix : " + item.item_price;

                info.append(name_item, description_item, prix);
            })
        }

    } catch (error) {
        console.error("Erreur lors de l'affichage du POI :", error);
    }
}

// Chargement des POI
loadPOI();