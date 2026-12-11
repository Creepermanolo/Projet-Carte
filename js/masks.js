function setMaskPopup(name, zoneName, zoneID, zones) {
    const previousZone = zones.find(
        zone => Number(zone.zone_id) === Number(zoneID) - 1
    );
    
    name.addEventListener("click", (e) => {
        e.stopPropagation()
        L.popup({ closeButton: false })
            .setLatLng(map.mouseEventToLatLng(e))

        const popupContent = document.createElement("div");

        if (zoneID > 1 && previousZone?.status === "discovered") {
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
        } else {
            popupContent.innerHTML = `
                <p>Terminez l'île précédente pour débloquer cette île.</p>
            `;
        }

        const popup = L.popup({ closeButton: false })
            .setLatLng(map.mouseEventToLatLng(e))
            .setContent(popupContent)
            .openOn(map);

        

        popupContent.querySelector("#discoverZone").addEventListener("click", () => {
            discoverZone(name, zoneID, zones);
        });

        popupContent.querySelector("#cancelZone").addEventListener("click", () => {
            map.closePopup();
        });
    });
}

function setMask(name, points, zoneName, zoneID, zones) {    
    name.setAttribute("points", points.map(([x, y]) => `${x},${y}`).join(" "));
    name.setAttribute("fill", "#545454");
    name.setAttribute("stroke", "#3d3d3d");
    name.setAttribute("stroke-width", "2");
    name.setAttribute("stroke-linejoin", "round"); // Angles arrondis
    name.setAttribute("stroke-linecap", "round"); // Extrémités arrondies
    name.setAttribute("vector-effect", "non-scaling-stroke"); // épaisseur constante au zoom
    name.style.pointerEvents = "auto";                        // rend la forme cliquable
    svg.appendChild(name);

    setMaskPopup(name, zoneName, zoneID, zones);
}

async function discoverZone(name, zoneID, zones) {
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
            const zone = zones.find(
                zone => Number(zone.zone_id) === Number(zoneID)
            );
            zone.status = "discovered";
            await loadPOI();
        }

    } catch (error) {
        console.error("Erreur lors de la découverte :", error);
    }
}

// Récupération des masques
async function loadMask() {
    try {
        const response = await fetch("api/get_zones.php?map_id=1");

        if (!response.ok) {
            throw new Error("Erreur HTTP : " + response.status);
        }

        const zones = await response.json();

        if (!Array.isArray(zones)) {
            throw new Error("La réponse PHP n'est pas une liste de zones.");
        }

        zones.forEach(zone => {

            // Ne pas afficher les zones non découvertes
            if (zone.status === "discovered") {
                return;
            }

            // Certaines zones, comme Inkwell Isle 1, n'ont volontairement pas de masque
            if (!zone.points) {
                return;
            }

            // Récupérer les coordonnées JSON
            const points = JSON.parse(zone.points);

            // Créer le polygone SVG
            const mask = document.createElementNS(svgNS, "polygon");

            // Afficher le masque
            setMask(mask, points, zone.zone_name, zone.zone_id, zones);

        });

        console.log(zones.length + " masques récupérés !");

    } catch (error) {
        console.error("Impossible de charger les masques :", error);
    }
}

// Chargement des masques
loadMask();