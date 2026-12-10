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

const poiFiltersState = {
    '1': {
        label: "Boss",
        checked: false
    },
    '2': {
        label: "Personnages",
        checked: false
    },
    '3': {
        label: "Boutiques",
        checked: false
    },
    '4': {
        label: "Mausolées",
        checked: false
    },
    '5': {
        label: "Run & Gun",
        checked: false
    }
};

function isPOIVisible(poi) {

    const progressActive = Object.values(progressFiltersState).some(filter => filter.checked);

    const typeActive = Object.values(poiFiltersState).some(filter => filter.checked);

    if (progressActive && !progressFiltersState[poi.poi_status].checked) {
        return false;
    }

    if (typeActive && !poiFiltersState[String(poi.poi_type_id)].checked) {
        return false;
    }

    return true;
}

function filterPOIMarkers() {

    for (const poiId in poiMarkers) {

        const marker = poiMarkers[poiId];
        const poi = marker.poiData;

        const visible =
            poi.zone_status === "discovered" &&
            isPOIVisible(poi);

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

    addFilters(poiFiltersState, info, icons);
}

document.addEventListener("DOMContentLoaded", filters);

map.on("click", filters);