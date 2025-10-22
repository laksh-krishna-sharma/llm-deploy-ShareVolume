const defaultCIK = "0000731802"; // Atmos Energy CIK

function fetchDataAndRender(cik = defaultCIK) {
    const apiUrl = `https://data.sec.gov/api/xbrl/companyconcept/CIK${cik}/dei/EntityCommonStockSharesOutstanding.json`;
    const proxyUrl = `https://corsproxy.io/?${encodeURIComponent(apiUrl)}`;  //Use Corsproxy

    // Descriptive User-Agent - required by SEC
    const headers = {
        'User-Agent': 'MyWebApp/1.0 (your_email@example.com)'
    };

    fetch(apiUrl, {headers}) // Use the actual API URL, which now goes through CORS proxy
        .then(response => {
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            return response.json();
        })
        .then(data => {
            const entityName = data.entityName;
            const shares = data.units.shares.filter(item => item.fy > "2020" && typeof item.val === 'number');

            if (!shares || shares.length === 0) {
                console.error("No valid share data found.");
                return;
            }

            const maxShares = shares.reduce((prev, current) => (prev.val > current.val) ? prev : current);
            const minShares = shares.reduce((prev, current) => (prev.val < current.val) ? prev : current);

            const dataJson = {
                "entityName": entityName,
                "max": {"val": maxShares.val, "fy": maxShares.fy},
                "min": {"val": minShares.val, "fy": minShares.fy}
            };
            renderData(dataJson);
        })
        .catch(error => {
            console.error("Error fetching or processing data:", error);
            // Display an error message on the page if needed.
        });
}


function renderData(data) {
    document.title = `${data.entityName} Shares Outstanding`;
    document.getElementById("share-entity-name").textContent = `${data.entityName} Shares Outstanding`;
    document.getElementById("share-entity-name-max").textContent = `${data.entityName}`;
    document.getElementById("share-entity-name-min").textContent = `${data.entityName}`;
    document.getElementById("share-max-value").textContent = data.max.val;
    document.getElementById("share-max-fy").textContent = data.max.fy;
    document.getElementById("share-min-value").textContent = data.min.val;
    document.getElementById("share-min-fy").textContent = data.min.fy;
}

// Get CIK from query parameter
function getCIKFromQuery() {
    const urlParams = new URLSearchParams(window.location.search);
    return urlParams.get('CIK');
}

// Initial load
document.addEventListener('DOMContentLoaded', () => {
    const cik = getCIKFromQuery();
    if (cik) {
        fetchDataAndRender(cik);
    } else {
        fetchDataAndRender();
    }
});