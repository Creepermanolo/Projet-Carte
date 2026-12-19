const searchForm = document.querySelector('#searchForm');
const searchText = document.querySelector('#search');

function findSearchResults(search) {
    const input = search.toLowerCase();
    const foundTypes = new Set();
    const foundPois = [];
    
    Object.values(poiObjects).forEach(poi => {
        if (poi.type_name.toLowerCase().includes(input.toLowerCase())) {
            foundTypes.add(String(poi.poi_type_id));
        }
        if (poi.name.toLowerCase().includes(input.toLowerCase())) {
            foundPois.push(poi);
        }
    });

    return { foundTypes, foundPois };
}

function displaySearchedTypes(info, foundTypes) {
    const foundTypesTitle = document.createElement("h3");
    foundTypesTitle.textContent = "Types";
    info.append(foundTypesTitle);

    if (foundTypes.size === 0) {
        const none = document.createElement("p");
        none.textContent = "Aucun";
        info.append(none);
    } else {
        const matchingFilters = {};
        foundTypes.forEach(key => {
            matchingFilters[key] = poiFiltersState[key];
        });
        addFilters(matchingFilters, info, icons);
    }
}

function displaySearchedPois(info, foundPois) {
    const foundPoisTitle = document.createElement("h3");
    foundPoisTitle.textContent = "Points d'intérêts";
    info.append(foundPoisTitle);

    if (foundPois.length === 0) {
        const none = document.createElement("p");
        none.textContent = "Aucun";
        info.append(none);
    } else {
        foundPois.forEach(poi => {
            const container = document.createElement("div");

            const button = document.createElement("button");
            button.type = "button";
            button.style.margin = "4px";
            button.style.fontWeight = "bold";
            button.style.fontSize = "14px";

            const icon = icons[Number(poi.poi_type_id)];
            if (icon) {
                const image = document.createElement("img");
                image.src = icon.options.iconUrl;
                image.style.width = "36px";
                image.style.height = "36px";
                button.append(image);
            }

            button.append(" " + poi.name);

            button.addEventListener("click", () => {
                unblockPOI(poi);
                displaySearch();
                const marker = poiMarkers[poi.poi_id];
                map.setView(marker.getLatLng(), 1);
            });

            container.append(button);
            info.append(container);
        });
    }
}

function displaySearch() {
    const search = searchText.value.trim();
    if (!search) return;
    
    const info = document.getElementById("info");
    info.replaceChildren();

    const title = document.createElement("h2");
    title.textContent = "Résultats de la recherche";
    info.append(title);

    const { foundTypes, foundPois } = findSearchResults(search);
    displaySearchedTypes(info, foundTypes);
    displaySearchedPois(info, foundPois);
}

searchForm.addEventListener("submit", function (event) {
    event.preventDefault(); // empêche le rechargement de la page
    displaySearch();
});