const progressFiltersState = {
    completed: {
        label: "Complétés",
        checked: false
    },
    discovered: {
        label: "Non complétés",
        checked: false
    }
};

const poiFiltersState = {};

function setupPoiFiltersState(poiObjects)
{
    Object.values(poiObjects).forEach(poi => {    
        if (!(poi.poi_type_id in poiFiltersState))
        {
            poiFiltersState[poi.poi_type_id] = {
                label: poi.type_name,
                checked: false  
            };
        }
    });
}

function isPOIVisible(poi) {

    const progressActive = Object.values(progressFiltersState).some(filter => filter.checked);

    const typeActive = Object.values(poiFiltersState).some(filter => filter.checked);

    if (progressActive && !progressFiltersState[poi.poi_status].checked) { // caché par un filtre de progression
        return false;
    }

    if (typeActive && !poiFiltersState[poi.poi_type_id].checked) { // caché par un filtre de type
        return false;
    }

    return true;
}

function filterPOIMarkers() {

    for (const poiId in poiMarkers) {

        const poi = poiObjects[poiId];
        const marker = poiMarkers[poiId];

        const visible = isPOIVisible(poi);

        if (visible && !map.hasLayer(marker)) {
            marker.addTo(map);
        }

        if (!visible && map.hasLayer(marker)) {
            map.removeLayer(marker);
        }
    }
}

function addFilters(filters, parent, icons = {})
{
    for (const filter in filters) {
        const checkbox = document.createElement("input");

        const container = document.createElement("div");

        checkbox.type = "checkbox";
        checkbox.checked = filters[filter].checked;

        checkbox.addEventListener("change", () => {
            filters[filter].checked = checkbox.checked;
            filterPOIMarkers();
        });

        const label = document.createElement("label");
        label.textContent = filters[filter].label;

        const icon = icons[filter];
        if (icon) {
            const image = document.createElement("img");
            image.src = icon.options.iconUrl;
            image.style.width = "36px";
            image.style.height = "36px";

            container.append(checkbox, image, label);
        } else {
            container.append(checkbox, label);
        }
        
        parent.append(container);
    }
}

// Met à jour uniquement les filtres des types de POI
function refreshPoiFilters()
{
    const container = document.getElementById("poi-filters");

    // Si le conteneur n'existe pas, c'est que les filtres ne sont pas affichés : on ne touche à rien
    if (!container) return;

    setupPoiFiltersState(poiObjects);
    container.replaceChildren();
    addFilters(poiFiltersState, container, icons);
}

// Désactive uniquement les groupes de filtres qui cachent ce POI
function unblockPOI(poi)
{
    const progressActive = Object.values(progressFiltersState).some(filter => filter.checked);
    const typeActive = Object.values(poiFiltersState).some(filter => filter.checked);

    if (progressActive && !progressFiltersState[poi.poi_status].checkednByProgress) { // caché par un filtre de progression
        Object.values(progressFiltersState).forEach(filter => filter.checked = false);
    }
    if (typeActive && !poiFiltersState[String(poi.poi_type_id)].checked) { // caché par un filtre de type
        Object.values(poiFiltersState).forEach(filter => filter.checked = false);
    }

    filterPOIMarkers();
}

function filters()
{
    const info = document.getElementById("info");
    info.replaceChildren();

    const title = document.createElement("h2");
    title.textContent = "Filtres";
    info.append(title);

    const progressTitle = document.createElement("h3");
    progressTitle.textContent = "Progression";
    info.append(progressTitle);

    addFilters(progressFiltersState, info);

    const poiTitle = document.createElement("h3");
    poiTitle.textContent = "Points d'intérêt";
    info.append(poiTitle);

    // Conteneur dédié aux cases des types de POI
    const poiContainer = document.createElement("div");
    poiContainer.id = "poi-filters";
    info.append(poiContainer);

    refreshPoiFilters();
}

// Ne recrée pas le panneau des filtres s'il est déjà affiché
map.on("click", (e) => {
    if (!document.getElementById("poi-filters")) {
        filters();
    }
});

// Chargement des filtres 
filters();
