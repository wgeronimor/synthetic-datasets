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
    content.appendChild(renderErd(dataset));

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

  function renderErd(dataset) {
    const relationships = dataset.tables.flatMap((table) =>
      table.columns
        .filter((column) => column.references)
        .map((column) => ({
          source: table.id,
          sourceColumn: column.name,
          target: column.references.table,
          targetColumn: column.references.column,
        }))
    );
    const panel = document.createElement("details");
    panel.className = "erd-panel";
    const summary = document.createElement("summary");
    summary.innerHTML = `
      <span>Entity relationship diagram</span>
      <span class="erd-counts">${dataset.tables.length} entities · ${relationships.length} relationships</span>
    `;
    panel.appendChild(summary);

    const body = document.createElement("div");
    body.className = "erd-body";
    const toolbar = document.createElement("div");
    toolbar.className = "erd-toolbar";
    const guidance = document.createElement("p");
    guidance.className = "muted";
    guidance.textContent = "Select an entity to jump to its table definition. Focus or hover to highlight direct relationships.";
    const download = document.createElement("button");
    download.type = "button";
    download.className = "button";
    download.textContent = "Download SVG";
    toolbar.append(guidance, download);
    const viewport = document.createElement("div");
    viewport.className = "erd-viewport";
    body.append(toolbar, viewport);
    panel.appendChild(body);

    let diagram = null;
    panel.addEventListener("toggle", () => {
      if (panel.open && !diagram) {
        diagram = buildErdSvg(dataset, relationships);
        viewport.appendChild(diagram);
      }
    });
    download.addEventListener("click", () => {
      if (!diagram) {
        diagram = buildErdSvg(dataset, relationships);
        viewport.appendChild(diagram);
      }
      downloadSvg(diagram, `${dataset.id}-erd.svg`);
    });
    return panel;
  }

  function buildErdSvg(dataset, relationships) {
    const nodeWidth = 230;
    const lanePadding = 20;
    const laneGap = 62;
    const nodeGap = 24;
    const rowHeight = 20;
    const headerHeight = 49;
    const laneWidth = nodeWidth + lanePadding * 2;
    const canvasPadding = 24;
    const positions = {};
    let maxBottom = 0;

    dataset.domains.forEach((domain, domainIndex) => {
      let y = 62;
      dataset.tables.filter((table) => table.domain === domain).forEach((table) => {
        const keys = table.columns.filter((column) => column.primary_key || column.references);
        const height = headerHeight + Math.max(keys.length, 1) * rowHeight + 14;
        positions[table.id] = {
          x: canvasPadding + domainIndex * (laneWidth + laneGap) + lanePadding,
          y,
          width: nodeWidth,
          height,
          keys,
          table,
        };
        y += height + nodeGap;
        maxBottom = Math.max(maxBottom, y);
      });
    });

    const width = canvasPadding * 2 + dataset.domains.length * laneWidth +
      Math.max(0, dataset.domains.length - 1) * laneGap;
    const height = maxBottom + 12;
    const svg = svgElement("svg", {
      class: "erd-svg",
      viewBox: `0 0 ${width} ${height}`,
      width,
      height,
      role: "img",
      "aria-labelledby": `erd-title-${dataset.id} erd-description-${dataset.id}`,
      xmlns: "http://www.w3.org/2000/svg",
    });
    const title = svgElement("title", { id: `erd-title-${dataset.id}` });
    title.textContent = `${dataset.name} entity relationship diagram`;
    const description = svgElement("desc", { id: `erd-description-${dataset.id}` });
    description.textContent = `${dataset.tables.length} entities grouped into ${dataset.domains.length} domains with ${relationships.length} foreign-key relationships.`;
    const style = svgElement("style");
    style.textContent = erdSvgStyles();
    svg.append(title, description, style, erdMarkers());

    dataset.domains.forEach((domain, index) => {
      const label = svgElement("text", {
        x: canvasPadding + index * (laneWidth + laneGap) + lanePadding,
        y: 31,
        class: "erd-domain",
      });
      label.textContent = domain;
      svg.appendChild(label);
    });

    const relationshipLayer = svgElement("g", { class: "erd-relationships" });
    relationships.forEach((relationship, index) => {
      const source = positions[relationship.source];
      const target = positions[relationship.target];
      if (!source || !target) return;
      const sameLane = source.x === target.x;
      const targetIsRight = target.x > source.x;
      const sourceX = sameLane || targetIsRight ? source.x + source.width : source.x;
      const targetX = sameLane ? target.x + target.width : targetIsRight ? target.x : target.x + target.width;
      const sourceY = source.y + source.height / 2;
      const targetY = target.y + target.height / 2;
      let pathData;
      if (sameLane) {
        const channelX = source.x + source.width + 18 + (index % 5) * 7;
        pathData = `M ${sourceX} ${sourceY} C ${channelX} ${sourceY}, ${channelX} ${targetY}, ${targetX} ${targetY}`;
      } else {
        const middleX = (sourceX + targetX) / 2;
        pathData = `M ${sourceX} ${sourceY} C ${middleX} ${sourceY}, ${middleX} ${targetY}, ${targetX} ${targetY}`;
      }
      const group = svgElement("g", {
        class: "erd-relationship",
        "data-source": relationship.source,
        "data-target": relationship.target,
      });
      const visible = svgElement("path", {
        d: pathData,
        class: "erd-relationship-line",
        "marker-start": "url(#erd-many)",
        "marker-end": "url(#erd-one)",
      });
      const hitArea = svgElement("path", { d: pathData, class: "erd-relationship-hit" });
      const tooltip = svgElement("title");
      tooltip.textContent = `${relationship.source}.${relationship.sourceColumn} → ${relationship.target}.${relationship.targetColumn}`;
      group.append(visible, hitArea, tooltip);
      relationshipLayer.appendChild(group);
    });
    svg.appendChild(relationshipLayer);

    Object.values(positions).forEach((position) => {
      svg.appendChild(erdEntity(position, svg));
    });
    if (!relationships.length) {
      const note = svgElement("text", { x: canvasPadding, y: height - 8, class: "erd-empty" });
      note.textContent = "No relationships defined";
      svg.appendChild(note);
    }
    return svg;
  }

  function erdEntity(position, svg) {
    const { table, keys, x, y, width, height } = position;
    const link = svgElement("a", {
      href: `#${table.id}`,
      class: "erd-entity-link",
      "aria-label": `Open ${table.name} table definition`,
      "data-entity": table.id,
    });
    const group = svgElement("g", { class: "erd-entity", transform: `translate(${x} ${y})` });
    group.appendChild(svgElement("rect", { width, height, rx: 8, class: "erd-entity-box" }));
    const name = svgElement("text", { x: 13, y: 24, class: "erd-entity-name" });
    name.textContent = table.name.length > 29 ? `${table.name.slice(0, 28)}…` : table.name;
    const id = svgElement("text", { x: 13, y: 40, class: "erd-entity-id" });
    id.textContent = table.id;
    group.append(name, id, svgElement("line", { x1: 0, y1: 49, x2: width, y2: 49, class: "erd-divider" }));
    const tooltip = svgElement("title");
    tooltip.textContent = table.name;
    group.appendChild(tooltip);
    const displayedKeys = keys.length ? keys : [{ name: "No keys defined" }];
    displayedKeys.forEach((column, index) => {
      const flags = [];
      if (column.primary_key) flags.push("PK");
      if (column.references) flags.push("FK");
      const flag = svgElement("text", { x: 13, y: 69 + index * 20, class: "erd-key-flag" });
      flag.textContent = flags.join(",") || "—";
      const columnName = svgElement("text", { x: 48, y: 69 + index * 20, class: "erd-key-name" });
      columnName.textContent = column.name;
      group.append(flag, columnName);
    });
    link.appendChild(group);
    const activate = () => highlightErd(svg, table.id);
    const clear = () => clearErdHighlight(svg);
    link.addEventListener("mouseenter", activate);
    link.addEventListener("focus", activate);
    link.addEventListener("mouseleave", clear);
    link.addEventListener("blur", clear);
    return link;
  }

  function highlightErd(svg, entityId) {
    const related = new Set([entityId]);
    svg.querySelectorAll(".erd-relationship").forEach((relationship) => {
      const connected = relationship.dataset.source === entityId || relationship.dataset.target === entityId;
      relationship.classList.toggle("is-dimmed", !connected);
      relationship.classList.toggle("is-active", connected);
      if (connected) {
        related.add(relationship.dataset.source);
        related.add(relationship.dataset.target);
      }
    });
    svg.querySelectorAll(".erd-entity-link").forEach((entity) => {
      entity.classList.toggle("is-dimmed", !related.has(entity.dataset.entity));
      entity.classList.toggle("is-active", entity.dataset.entity === entityId);
    });
  }

  function clearErdHighlight(svg) {
    svg.querySelectorAll(".is-dimmed, .is-active").forEach((element) => {
      element.classList.remove("is-dimmed", "is-active");
    });
  }

  function erdMarkers() {
    const defs = svgElement("defs");
    const many = svgElement("marker", {
      id: "erd-many", markerWidth: 12, markerHeight: 12, refX: 1, refY: 6,
      orient: "auto-start-reverse", markerUnits: "userSpaceOnUse",
    });
    many.appendChild(svgElement("path", { d: "M 11 1 L 1 6 L 11 11 M 1 6 L 11 6", class: "erd-cardinality" }));
    const one = svgElement("marker", {
      id: "erd-one", markerWidth: 12, markerHeight: 12, refX: 11, refY: 6,
      orient: "auto", markerUnits: "userSpaceOnUse",
    });
    one.appendChild(svgElement("path", { d: "M 3 1 L 3 11 M 3 6 L 11 6", class: "erd-cardinality" }));
    defs.append(many, one);
    return defs;
  }

  function erdSvgStyles() {
    return `
      .erd-domain { fill:#a89be8; font:700 11px ui-sans-serif,system-ui,sans-serif; letter-spacing:.1em; text-transform:uppercase }
      .erd-entity-box { fill:#232532; stroke:#595d6c; stroke-width:1 }
      .erd-entity-name { fill:#e9e9ed; font:700 14px ui-sans-serif,system-ui,sans-serif }
      .erd-entity-id { fill:#aeb1c2; font:10px ui-monospace,SFMono-Regular,monospace }
      .erd-divider { stroke:#3f424d }
      .erd-key-flag { fill:#a89be8; font:700 9px ui-monospace,SFMono-Regular,monospace }
      .erd-key-name { fill:#d8d9e1; font:11px ui-monospace,SFMono-Regular,monospace }
      .erd-relationship-line,.erd-cardinality { fill:none; stroke:#8ed6b5; stroke-width:1.4 }
      .erd-relationship-hit { fill:none; stroke:transparent; stroke-width:12 }
      .erd-entity-link,.erd-relationship { transition:opacity 140ms ease }
      .erd-entity-link.is-dimmed,.erd-relationship.is-dimmed { opacity:.13 }
      .erd-entity-link.is-active .erd-entity-box { fill:#423a6a; stroke:#a89be8; stroke-width:2 }
      .erd-relationship.is-active .erd-relationship-line { stroke:#c0b7f0; stroke-width:2.4 }
      .erd-entity-link:focus { outline:none }
      .erd-entity-link:focus .erd-entity-box { stroke:#e9e9ed; stroke-width:2 }
      .erd-empty { fill:#aeb1c2; font:12px ui-sans-serif,system-ui,sans-serif }
    `;
  }

  function svgElement(name, attributes = {}) {
    const element = document.createElementNS("http://www.w3.org/2000/svg", name);
    Object.entries(attributes).forEach(([key, value]) => element.setAttribute(key, value));
    return element;
  }

  function downloadSvg(svg, filename) {
    const clone = svg.cloneNode(true);
    clone.setAttribute("xmlns", "http://www.w3.org/2000/svg");
    const serialized = `<?xml version="1.0" encoding="UTF-8"?>\n${new XMLSerializer().serializeToString(clone)}`;
    const url = URL.createObjectURL(new Blob([serialized], { type: "image/svg+xml;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 0);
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

