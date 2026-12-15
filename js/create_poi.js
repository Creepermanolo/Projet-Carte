// Création de points d'intérêt personnalisés (clic droit sur la carte)

let tempMarker = null;

function closePoiForm() {
    if (tempMarker) {
        map.removeLayer(tempMarker);
        tempMarker = null;
    }

    // Retour au panneau des filtres
    filters();
}

function showPoiForm(x, y) {
    const info = document.getElementById("info");
    info.replaceChildren();

    const title = document.createElement("h2");
    title.textContent = "Nouveau point";

    const form = document.createElement("form");
    form.style.display = "flex";
    form.style.flexDirection = "column";
    form.style.gap = "10px";

    const nameLabel = document.createElement("label");
    nameLabel.textContent = "Nom";
    const nameInput = document.createElement("input");
    nameInput.type = "text";
    nameInput.maxLength = 50;
    nameInput.required = true;

    const descLabel = document.createElement("label");
    descLabel.textContent = "Description";
    const descInput = document.createElement("textarea");
    descInput.maxLength = 1000;
    descInput.rows = 5;

    const coords = document.createElement("small");
    coords.textContent = `Position : X=${x}, Y=${y}`;

    const save = document.createElement("button");
    save.type = "submit";
    save.classList.add("spoiler");
    save.textContent = "Enregistrer";

    const cancel = document.createElement("button");
    cancel.type = "button";
    cancel.classList.add("spoiler");
    cancel.textContent = "Annuler";
    cancel.addEventListener("click", closePoiForm);

    form.append(nameLabel, nameInput, descLabel, descInput, coords, save, cancel);
    info.append(title, form);
    nameInput.focus();

    form.addEventListener("submit", async (e) => {
        e.preventDefault();
        save.disabled = true;

        try {
            const response = await fetch("api/create_poi.php?map_id=1", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    name: nameInput.value,
                    description: descInput.value,
                    position_x: x,
                    position_y: y
                })
            });

            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(result.message || "Erreur HTTP : " + response.status);
            }

            closePoiForm();
            await loadPOI();
            afficherDetailsPOI(result.poi_id);

        } catch (error) {

            alert(error.message);
            save.disabled = false;
        }
    });
}

// Clic droit sur la carte : placer un nouveau point
map.on("contextmenu", (e) => {
    // Pas de création sur une zone masquée (non découverte)
    const target = e.originalEvent && e.originalEvent.target;
    if (target && target.tagName && target.tagName.toLowerCase() === "polygon") {
        return;
    }

    // Conversion Leaflet -> pixels de l'image (même convention que poi.js)
    const x = Math.round(e.latlng.lng);
    const y = Math.round(h - e.latlng.lat);

    if (tempMarker) {
        tempMarker.setLatLng(e.latlng);
    } else {
        tempMarker = L.marker(e.latlng, { icon: pin, opacity: 0.7, interactive: false }).addTo(map);
    }

    showPoiForm(x, y);
});

document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && tempMarker) {
        closePoiForm();
    }
});
