(() => {
  const comparison = document.querySelector(".comparison");
  const picker = comparison.querySelector("#compare-levels");
  const differences = comparison.querySelector("#differences");
  const copy = comparison.querySelector(".copy-view");
  const feedback = comparison.querySelector(".share-feedback");
  const fallback = comparison.querySelector(".share-fallback");
  const headings = [...comparison.querySelectorAll(".level-heading")];
  const table = comparison.querySelector("table");
  const brief = document.querySelector(".platinum-brief");
  const briefs = {
    platinum: ["Why choose Platinum?", brief.querySelector("p").textContent],
    gold: ["What Gold adds", "Manage paid search and track conversions alongside your website. Choose four monthly blog articles or one article and an email newsletter."],
    silver: ["What Silver adds", "Keep your local business listings current, review Google Analytics reports and meet monthly to plan your next steps."]
  };

  function render() {
    const pair = picker.value !== "all";
    const tiers = pair ? picker.value.split("-") : headings.map(heading => heading.id);
    comparison.dataset.columns = String(tiers.length);
    const visible = headings.filter(heading => tiers.includes(heading.id));
    for (const heading of headings) heading.hidden = !visible.includes(heading);
    table.caption.textContent = "Compare " + visible.map(heading => heading.querySelector(".plan-name").textContent).join(", ") + " services";

    for (const group of table.tBodies) {
      const rows = [...group.querySelectorAll(".service-row")];
      group.querySelector(".group-row th").colSpan = tiers.length + 1;
      for (const row of rows) {
        const values = new Set();
        for (const heading of headings) {
          const cell = row.cells[heading.cellIndex];
          cell.hidden = heading.hidden;
          if (!cell.hidden) values.add(cell.textContent.trim());
        }
        row.hidden = differences.checked && values.size === 1;
      }
      group.hidden = rows.every(row => row.hidden);
    }

    const [title, description] = briefs[visible.at(-1).id];
    brief.querySelector("h2").textContent = title;
    brief.querySelector("p").textContent = description;
    brief.querySelector("a").hidden = pair;
    feedback.textContent = "";
    fallback.hidden = true;
  }

  function setParams(url) {
    if (picker.value === "all") url.searchParams.delete("compare");
    else url.searchParams.set("compare", picker.value);
    if (differences.checked) url.searchParams.set("differences", "1");
    else url.searchParams.delete("differences");
    return url;
  }

  function updateSelection() {
    render();
    const url = setParams(new URL(location.href));
    if (headings.some(heading => heading.hidden && url.hash === "#" + heading.id)) url.hash = "";
    history.replaceState(history.state, "", url);
  }

  picker.addEventListener("change", updateSelection);
  differences.addEventListener("change", updateSelection);
  copy.addEventListener("click", async () => {
    const url = setParams(new URL(location.pathname, location.origin)).href;
    try {
      await navigator.clipboard.writeText(url);
      feedback.textContent = "Comparison link copied.";
    } catch {
      fallback.hidden = false;
      const field = fallback.querySelector("input");
      field.value = url;
      field.focus();
      field.select();
      feedback.textContent = "Select and copy the link below.";
    }
  });

  const params = new URLSearchParams(location.search);
  const requested = params.get("compare");
  picker.value = [...picker.options].some(option => option.value === requested) ? requested : "all";
  differences.checked = params.get("differences") === "1";
  picker.parentElement.hidden = false;
  copy.hidden = false;
  render();
})();
