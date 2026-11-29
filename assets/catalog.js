(function () {
  "use strict";

  const catalog = window.SYNTHETIC_DATASETS;
  const grid = document.getElementById("dataset-grid");
  if (!catalog || !Array.isArray(catalog.datasets)) {
    grid.innerHTML = '<p class="notice">The catalog has not been generated. Run <code>python generate_datasets.py</code>.</p>';
    return;
  }

  document.getElementById("catalog-title").textContent = catalog.title;
  document.getElementById("catalog-description").textContent = catalog.description;

  catalog.datasets.forEach((dataset) => {
    const card = document.createElement(dataset.status === "available" ? "a" : "article");
    card.className = "dataset-card" + (dataset.status === "planned" ? " is-planned" : "");
    if (dataset.status === "available") {
      card.href = `dataset.html?id=${encodeURIComponent(dataset.id)}`;
    }

    const status = dataset.status === "planned"
      ? "Coming soon"
      : dataset.generated ? "Available" : "Not generated";
    const badgeClass = dataset.status === "planned" || !dataset.generated ? "badge badge-muted" : "badge";
    card.innerHTML = `
      <div class="card-topline">
        <span class="eyebrow">${escapeHtml(dataset.category)}</span>
        <span class="${badgeClass}">${status}</span>
      </div>
      <h2>${escapeHtml(dataset.name)}</h2>
      <p>${escapeHtml(dataset.summary)}</p>
      <span class="card-action">${dataset.status === "available" ? "Explore schema →" : "In planning"}</span>
    `;
    grid.appendChild(card);
  });

  function escapeHtml(value) {
    return String(value).replace(/[&<>'"]/g, (character) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;"
    })[character]);
  }
})();

