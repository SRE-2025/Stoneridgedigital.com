(() => {
  const comparison = document.querySelector(".comparison");
  const views = comparison.querySelector(".compare-views");
  const buttons = views.querySelectorAll("button[data-view]");
  const caption = comparison.querySelector("caption");
  const groupHeadings = comparison.querySelectorAll(".group-row th");

  // Let the differences filter follow the actual values in the visible columns.
  for (const row of comparison.querySelectorAll(".service-row")) {
    const gold = row.cells[3].textContent.trim();
    const platinum = row.cells[4].textContent.trim();
    row.classList.toggle("matching-premium", gold === platinum);
  }

  function display(view) {
    const premium = view === "gold-platinum";
    comparison.dataset.compare = premium ? "gold-platinum" : "all";
    caption.textContent = premium
      ? "Compare Gold and Platinum services"
      : "Compare Bronze, Silver, Gold and Platinum services";
    for (const heading of groupHeadings) heading.colSpan = premium ? 3 : 5;
    for (const button of buttons) {
      button.setAttribute("aria-pressed", String(button.dataset.view === comparison.dataset.compare));
    }
  }

  for (const button of buttons) {
    button.addEventListener("click", () => {
      const url = new URL(location.href);
      if (button.dataset.view === "all") url.searchParams.delete("compare");
      else url.searchParams.set("compare", button.dataset.view);
      if (url.hash === "#bronze" || url.hash === "#silver") url.hash = "";
      history.replaceState(null, "", url);
      display(button.dataset.view);
    });
  }
  display(new URLSearchParams(location.search).get("compare"));
  views.hidden = false;
})();
