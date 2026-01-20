document.getElementById("btnExport").addEventListener("click", () => {
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    const tab = tabs[0];
    
    // Verificamos que sea una web, aunque sea básico
    if (!tab.url.includes("justwatch.com")) {
      alert("¡Debes estar en una página de JustWatch!");
      return;
    }

    // Inyectamos la función en la página actual
    chrome.scripting.executeScript({
      target: { tabId: tab.id },
      function: scrapeJustWatch
    });
  });
});

// Esta es LA MISMA función que usaste en consola, empaquetada para Chrome
async function scrapeJustWatch() {
    console.log("Extensión iniciada...");
    
    const scrollToBottom = () => {
        window.scrollTo(0, document.body.scrollHeight);
    };

    let previousHeight = document.body.scrollHeight;
    
    // Fase de Scroll
    while (true) {
        scrollToBottom();
        await new Promise(resolve => setTimeout(resolve, 2000));

        let newHeight = document.body.scrollHeight;
        if (newHeight === previousHeight) break;
        previousHeight = newHeight;
    }

    // Fase de Extracción (Tus selectores corregidos)
    let titleElements = Array.from(document.querySelectorAll('.header-title'));
    let yearElements = Array.from(document.querySelectorAll('.header-year'));

    if (titleElements.length === 0) {
        alert("No se encontraron películas. Asegúrate de estar en 'Vista de Lista'.");
        return;
    }

    let titles = titleElements.map((titleItem, index) => {
        let title = titleItem.innerText.trim();
        let yearItem = yearElements[index]; 
        let yearText = yearItem ? yearItem.innerText.trim() : "";
        let yearMatch = yearText.match(/(\d{4})/);
        let year = yearMatch ? yearMatch[1] : "";
        return { Title: title, Year: year };
    });

    // Fase de Descarga
    let csvContent = "Title,Year\n" + titles.map(e => `"${e.Title}","${e.Year}"`).join("\n");
    let encodedUri = "data:text/csv;charset=utf-8," + encodeURIComponent(csvContent);
    
    let link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    // Usamos la fecha para que el nombre del archivo sea único
    let fecha = new Date().toISOString().slice(0,10);
    link.setAttribute("download", `justwatch_export_${fecha}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    alert(`¡Éxito! Se exportaron ${titles.length} títulos.`);
}