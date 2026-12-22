(() => {
    const cards = [...document.querySelectorAll(".artwork-item")];
    const searchInput = document.querySelector("#artwork-search");
    const yearSelect = document.querySelector("#artwork-year");
    const monthSelect = document.querySelector("#artwork-month");
    const status = document.querySelector("#artwork-status");
    const lightbox = document.querySelector("#artwork-lightbox");
    const lightboxImage = document.querySelector("#artwork-lightbox-image");
    const title = document.querySelector("#artwork-lightbox-title");
    const closeButton = document.querySelector("#artwork-lightbox-close");
    const prevButton = document.querySelector("#artwork-lightbox-prev");
    const nextButton = document.querySelector("#artwork-lightbox-next");

    const monthNames = [
        "January", "February", "March", "April", "May", "June",
        "July", "August", "September", "October", "November", "December"
    ];

    function readDate(filename) {
        const match = filename.match(/(?:^|[^0-9])(\d{4})[-_](\d{2})(?:[-_](\d{2}))?(?=[^0-9]|$)/);
        if (!match) return { year: "", month: "", day: "" };
        const month = Number(match[2]);
        if (month < 1 || month > 12) return { year: "", month: "", day: "" };
        return { year: match[1], month: match[2], day: match[3] || "" };
    }

    const works = cards.map(card => {
        const filename = decodeURIComponent((card.dataset.image || "").split("/").pop() || "");
        const date = readDate(filename);
        const cleanName = filename
            .replace(/\.[^.]+$/, "")
            .replace(/(?:^|[^0-9])\d{4}[-_]\d{2}(?:[-_]\d{2})?(?=[^0-9]|$)/, " ")
            .replace(/[ _-]+/g, " ")
            .trim() || (card.dataset.title || "").trim();
        card.dataset.title = cleanName || card.dataset.title || "Artwork";
        card.dataset.year = date.year;
        card.dataset.month = date.month;
        const image = card.querySelector("img");
        if (image) image.alt = card.dataset.title;
        return {
            card,
            url: card.dataset.image,
            name: card.dataset.title,
            year: date.year,
            month: date.month
        };
    });

    let visibleWorks = works;
    let activeIndex = 0;
    let lastFocus = null;

    const years = [...new Set(works.map(work => work.year).filter(Boolean))].sort((a, b) => b.localeCompare(a));
    years.forEach(year => {
        const option = document.createElement("option");
        option.value = year;
        option.textContent = year;
        yearSelect.append(option);
    });

    function updateMonths() {
        const selectedYear = yearSelect.value;
        const months = [...new Set(works
            .filter(work => !selectedYear || work.year === selectedYear)
            .map(work => work.month)
            .filter(Boolean))].sort((a, b) => b.localeCompare(a));

        monthSelect.replaceChildren(new Option("All months", ""));
        months.forEach(month => {
            const option = document.createElement("option");
            option.value = month;
            option.textContent = monthNames[Number(month) - 1];
            monthSelect.append(option);
        });
        monthSelect.disabled = months.length === 0;
        if (![...monthSelect.options].some(option => option.value === monthSelect.value)) {
            monthSelect.value = "";
        }
    }

    function applyFilters() {
        const query = searchInput.value.trim().toLocaleLowerCase();
        const year = yearSelect.value;
        const month = monthSelect.value;

        visibleWorks = works.filter(work => {
            const matchesText = !query || work.name.toLocaleLowerCase().includes(query);
            const matchesYear = !year || work.year === year;
            const matchesMonth = !month || work.month === month;
            return matchesText && matchesYear && matchesMonth;
        });

        works.forEach(work => {
            work.card.hidden = !visibleWorks.includes(work);
        });

        status.textContent = visibleWorks.length === 0
            ? "NO MATCHING ARTWORKS."
            : visibleWorks.length + (visibleWorks.length === 1 ? " ARTWORK" : " ARTWORKS");
    }

    function openAt(index) {
        if (!visibleWorks.length) return;
        const wasClosed = !lightbox.classList.contains("is-open");
        if (wasClosed) lastFocus = document.activeElement;

        activeIndex = (index + visibleWorks.length) % visibleWorks.length;
        const work = visibleWorks[activeIndex];

        lightboxImage.classList.remove("is-visible");
        lightboxImage.onload = () => lightboxImage.classList.add("is-visible");
        lightboxImage.src = work.url;
        lightboxImage.alt = work.name;
        title.textContent = work.name;
        lightbox.classList.add("is-open");
        lightbox.setAttribute("aria-hidden", "false");
        document.body.classList.add("lightbox-open");
        if (wasClosed) closeButton.focus();

        if (lightboxImage.complete && lightboxImage.naturalWidth > 0) {
            lightboxImage.classList.add("is-visible");
        }
    }

    function close() {
        lightbox.classList.remove("is-open");
        lightbox.setAttribute("aria-hidden", "true");
        document.body.classList.remove("lightbox-open");
        if (lastFocus && typeof lastFocus.focus === "function") lastFocus.focus();
    }

    cards.forEach(card => {
        card.addEventListener("click", () => {
            const index = visibleWorks.findIndex(work => work.card === card);
            if (index !== -1) openAt(index);
        });
    });

    searchInput.addEventListener("input", applyFilters);
    yearSelect.addEventListener("change", () => {
        updateMonths();
        applyFilters();
    });
    monthSelect.addEventListener("change", applyFilters);
    closeButton.addEventListener("click", close);
    prevButton.addEventListener("click", () => openAt(activeIndex - 1));
    nextButton.addEventListener("click", () => openAt(activeIndex + 1));

    lightbox.addEventListener("click", event => {
        if (event.target === lightbox) close();
    });

    document.addEventListener("keydown", event => {
        if (!lightbox.classList.contains("is-open")) return;
        if (event.key === "Escape") close();
        if (event.key === "ArrowLeft") openAt(activeIndex - 1);
        if (event.key === "ArrowRight") openAt(activeIndex + 1);
    });

    updateMonths();
    applyFilters();
})();