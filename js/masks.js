async function discoverZone(name, zoneID, data) {
    map.closePopup();

    try {
        const response = await fetch("api/discover_zone.php", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                zone_id: zoneID
            })
        });

        const result = await response.json();

        if (result.success) {
            svg.removeChild(name);
            const zone = data["zones"].find(
                zone => Number(zone.zone_id) === Number(zoneID)
            );
            zone.status = "discovered";
            data["user_max_zone"] += 1;
            await loadPOI();
        }

    } catch (error) {
        console.error("Erreur lors de la découverte :", error);
    }
}

function setMaskPopup(name, zoneName, zoneID, data) {
    name.addEventListener("click", (e) => {
        e.stopPropagation()

        const popupContent = document.createElement("div");

        if (zoneID === data["user_max_zone"]+1) {
            popupContent.innerHTML = `
                <p>Souhaitez-vous découvrir la zone "${zoneName}" ?</p>

                <div style="display: flex; justify-content: center; gap: 10px;">
                    <button id="discoverZone"
                        style="border-radius: 6px; cursor: pointer;">
                        Oui
                    </button>

                    <button id="cancelZone"
                        style="border-radius: 6px; cursor: pointer;">
                        Non
                    </button>
                </div>
            `;

            popupContent.querySelector("#discoverZone").addEventListener("click", () => {
                discoverZone(name, zoneID, data);
            });

            popupContent.querySelector("#cancelZone").addEventListener("click", () => {
                map.closePopup();
            });
        } else {
            popupContent.innerHTML = `
                <p>Terminez l'île précédente pour débloquer cette île.</p>
            `;
        }

        L.popup({ closeButton: false, autoPan: false})
            .setLatLng(map.mouseEventToLatLng(e))
            .setContent(popupContent)
            .openOn(map);

    });
}

function setMask(name, points, zoneName, zoneID, data) {    
    name.setAttribute("points", points.map(([x, y]) => `${x},${y}`).join(" "));
    name.setAttribute("fill", "#222");
    name.setAttribute("stroke", "#222");
    name.setAttribute("stroke-width", "2");
    name.setAttribute("stroke-linejoin", "round"); // angles arrondis
    name.setAttribute("stroke-linecap", "round"); // extrémités arrondies
    name.setAttribute("vector-effect", "non-scaling-stroke"); // épaisseur constante au zoom
    name.style.pointerEvents = "auto"; // rend la forme cliquable
    svg.appendChild(name);

    setMaskPopup(name, zoneName, zoneID, data);
}

// Récupération des masques
async function loadMask() {
    try {
        const response = await fetch("api/get_zones.php?map_id=1");

        if (!response.ok) {
            throw new Error("Erreur HTTP : " + response.status);
        }

        const data = await response.json();

        if (!Array.isArray(data["zones"])) {
            throw new Error("La réponse PHP pour data[\"zones\"] n'est pas une liste de zones.");
        }

        if (!Number.isInteger(data["user_max_zone"])) {
            throw new Error("La réponse PHP pour data[\"user_max_zone\"] n'est pas un entier.");
        }

        data["zones"].forEach(zone => {

            // Ne pas afficher les zones non découvertes
            if (zone.status === "discovered") {
                return;
            }

            // Récupérer les coordonnées JSON
            const points = JSON.parse(zone.points);

            // Créer le polygone SVG
            const mask = document.createElementNS(svgNS, "polygon");

            // Afficher le masque
            setMask(mask, points, zone.zone_name, zone.zone_id, data);

        });

        console.log(data["zones"].length + " masques récupérés !");

    } catch (error) {
        console.error("Impossible de charger les masques :", error);
    }
}

// Chargement des masques
loadMask();