document.addEventListener("DOMContentLoaded", () => {
  const filterBtns = document.querySelectorAll(".catalog-filter__btn");
  const searchInput = document.getElementById("catalogSearch");
  const categories = document.querySelectorAll(".catalog-category");
  const emptyMessage = document.getElementById("catalogEmpty");
  const loadMoreBtn = document.getElementById("loadMoreBtn");
  const hideBtn = document.getElementById("hideBtn");

  const state = {
    category: "all",
    search: "",
  };

  const INITIAL_CARD_COUNT = 9;
  const FILTER_COUNTS = {
    all: 17,
    marketing: 4,
    management: 4,
    hr: 4,
    design: 3,
    development: 2,
  };

  let isExpanded = false;

  updateFilterCounts();

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      state.category = btn.dataset.filter;
      setActiveFilterBtn(btn);
      applyFilters();
    });
  });

  searchInput.addEventListener("input", (event) => {
    state.search = event.target.value;
    applyFilters();
  });

  loadMoreBtn.addEventListener("click", () => {
    loadMoreCards();
  });

  hideBtn.addEventListener("click", () => {
    hideExtraCards();
  });

  function getFirstEightOriginals() {
    return [
      ...document.querySelectorAll(".catalog-item:not(.catalog-item--clone)"),
    ]
      .filter((item) => {
        const order = Number(item.dataset.order);
        return order >= 1 && order <= 8;
      })
      .sort((a, b) => Number(a.dataset.order) - Number(b.dataset.order));
  }

  function showLoadMoreButton() {
    loadMoreBtn.hidden = false;
    hideBtn.hidden = true;
  }

  function showHideButton() {
    loadMoreBtn.hidden = true;
    hideBtn.hidden = false;
  }

  function loadMoreCards() {
    if (isExpanded) {
      return;
    }

    const sources = getFirstEightOriginals();
    let nextOrder = INITIAL_CARD_COUNT + 1;

    sources.forEach((item, index) => {
      const clone = item.cloneNode(true);
      const order = nextOrder + index;

      clone.classList.add("catalog-item--clone");
      clone.dataset.order = String(order);
      clone.style.order = String(order);
      clone.classList.remove("catalog-item--hidden");

      item.parentElement.appendChild(clone);
    });

    isExpanded = true;
    showHideButton();
    applyFilters();
  }

  function hideExtraCards() {
    document.querySelectorAll(".catalog-item--clone").forEach((item) => {
      item.remove();
    });

    isExpanded = false;
    showLoadMoreButton();
    applyFilters();
  }

  function updateFilterCounts() {
    filterBtns.forEach((btn) => {
      const filter = btn.dataset.filter;
      const countEl = btn.querySelector(".catalog-filter__count");

      if (countEl && FILTER_COUNTS[filter] !== undefined) {
        countEl.textContent = String(FILTER_COUNTS[filter]);
      }
    });
  }

  function setActiveFilterBtn(activeBtn) {
    filterBtns.forEach((btn) => {
      btn.classList.toggle("catalog-filter__btn--active", btn === activeBtn);
    });
  }

  function applyFilters() {
    const searchTerm = state.search.trim().toLowerCase();
    let totalVisible = 0;

    categories.forEach((section) => {
      const sectionCategory = section.dataset.category;
      const categoryMatch =
        state.category === "all" || state.category === sectionCategory;

      let visibleInSection = 0;

      section.querySelectorAll(".catalog-item").forEach((item) => {
        const title = item
          .querySelector(".catalog-item__title")
          .textContent.toLowerCase();
        const searchMatch = !searchTerm || title.includes(searchTerm);
        const isVisible = categoryMatch && searchMatch;

        item.classList.toggle("catalog-item--hidden", !isVisible);

        if (isVisible) {
          visibleInSection += 1;
        }
      });

      const sectionVisible = categoryMatch && visibleInSection > 0;
      section.classList.toggle("catalog-category--hidden", !sectionVisible);

      totalVisible += visibleInSection;
    });

    emptyMessage.classList.toggle("catalog-empty--hidden", totalVisible > 0);
  }
});
