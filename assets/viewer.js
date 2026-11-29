(function () {
  "use strict";

  const datasetId = new URLSearchParams(window.location.search).get("id");
  if (!datasetId || !/^[a-z0-9_]+$/.test(datasetId)) {
    showError("Choose a valid dataset from the catalog.");
    return;
  }

  const payloadScript = document.createElement("script");
  payloadScript.src = `site-data/${datasetId}.js`;
  payloadScript.onload = () => render(window.SYNTHETIC_DATASET);
  payloadScript.onerror = () => showError(
    `The ${datasetId} overview has not been generated. Run python generate_datasets.py ${datasetId}.`
  );
  document.head.appendChild(payloadScript);

  function render(dataset) {
    if (!dataset || dataset.id !== datasetId) {
      showError("The generated overview does not match the requested dataset.");
      return;
    }
    document.title = `${dataset.name} Dataset Schema`;
    setText("dataset-category", dataset.category);
    setText("dataset-title", dataset.name);
    setText("dataset-description", dataset.description);

    const meta = document.getElementById("dataset-meta");
    const downloadAll = document.createElement("a");
    downloadAll.className = "button download-all";
    downloadAll.href = dataset.download_all_path;
    downloadAll.download = `${dataset.id}-csv.zip`;
    downloadAll.textContent = "Download all CSVs";
    meta.append(
      badge(`${dataset.tables.length} tables`),
      badge(`As of ${dataset.as_of_date}`),
      badge(`Seed ${dataset.seed}`),
      downloadAll
    );

    const byId = Object.fromEntries(dataset.tables.map((table) => [table.id, table]));
    const nav = document.getElementById("table-nav");
    const content = document.getElementById("dataset-content");

    dataset.domains.forEach((domain) => {
      const domainTables = dataset.tables.filter((table) => table.domain === domain);
      const navGroup = document.createElement("div");
      navGroup.className = "nav-group";
      const navLabel = document.createElement("span");
      navLabel.textContent = domain;
      navLabel.className = "nav-label";
      navGroup.appendChild(navLabel);
      domainTables.forEach((table) => {
        const link = document.createElement("a");
        link.href = `#${table.id}`;
        link.textContent = table.name;
        navGroup.appendChild(link);
      });
      nav.appendChild(navGroup);

      const section = document.createElement("section");
      section.className = "domain-section";
      const heading = document.createElement("h2");
      heading.textContent = domain;
      section.appendChild(heading);
      domainTables.forEach((table) => section.appendChild(renderTable(table, byId)));
      content.appendChild(section);
    });
  }

  function renderTable(table, byId) {
    const article = document.createElement("article");
    article.id = table.id;
    article.className = "schema-card";

    const header = document.createElement("div");
    header.className = "schema-header";
    const copy = document.createElement("div");
    const kicker = document.createElement("p");
    kicker.className = "eyebrow";
    kicker.textContent = table.domain;
    const title = document.createElement("h3");
    title.textContent = table.name;
    const description = document.createElement("p");
    description.className = "muted";
    description.textContent = table.description;
    copy.append(kicker, title, description);

    const download = document.createElement("a");
    download.className = "button";
    download.href = table.csv_path;
    download.download = `${table.id}.csv`;
    download.textContent = `Download CSV · ${table.row_count.toLocaleString()} rows`;
    header.append(copy, download);
    article.appendChild(header);

    article.appendChild(sectionLabel("Columns"));
    article.appendChild(columnTable(table, byId));
    article.appendChild(sectionLabel("Preview · first five rows"));
    article.appendChild(dataTable(table));
    return article;
  }

  function columnTable(table, byId) {
    const rows = table.columns.map((column) => {
      const reference = column.references;
      let relation = document.createTextNode("—");
      if (reference) {
        const link = document.createElement("a");
        link.href = `#${reference.table}`;
        link.className = "relation";
        link.textContent = `${byId[reference.table]?.name || reference.table}.${reference.column}`;
        relation = link;
      }
      const flags = [];
      if (column.primary_key) flags.push("PK");
      if (reference) flags.push("FK");
      return [column.name, `${column.type}${flags.length ? ` (${flags.join(", ")})` : ""}`, relation];
    });
    return makeTable(["Column", "Type", "References"], rows);
  }

  function dataTable(table) {
    const rows = table.preview_rows.map((row) => table.columns.map((column) => formatValue(row[column.name])));
    return makeTable(table.columns.map((column) => column.name), rows);
  }

  function makeTable(headers, rows) {
    const wrapper = document.createElement("div");
    wrapper.className = "table-scroll";
    const element = document.createElement("table");
    const headRow = document.createElement("tr");
    headers.forEach((header) => {
      const cell = document.createElement("th");
      cell.textContent = header;
      headRow.appendChild(cell);
    });
    const thead = document.createElement("thead");
    thead.appendChild(headRow);
    const tbody = document.createElement("tbody");
    rows.forEach((row) => {
      const tableRow = document.createElement("tr");
      row.forEach((value) => {
        const cell = document.createElement("td");
        if (value instanceof Node) cell.appendChild(value);
        else cell.textContent = value;
        tableRow.appendChild(cell);
      });
      tbody.appendChild(tableRow);
    });
    element.append(thead, tbody);
    wrapper.appendChild(element);
    return wrapper;
  }

  function sectionLabel(text) {
    const label = document.createElement("p");
    label.className = "section-label";
    label.textContent = text;
    return label;
  }

  function badge(text) {
    const element = document.createElement("span");
    element.className = "badge";
    element.textContent = text;
    return element;
  }

  function formatValue(value) {
    if (value === null || value === undefined || value === "") return "—";
    if (typeof value === "boolean") return value ? "true" : "false";
    return String(value);
  }

  function setText(id, text) {
    document.getElementById(id).textContent = text;
  }

  function showError(message) {
    setText("dataset-title", "Dataset unavailable");
    const content = document.getElementById("dataset-content");
    content.innerHTML = "";
    const notice = document.createElement("p");
    notice.className = "notice";
    notice.textContent = message;
    content.appendChild(notice);
  }
})();

