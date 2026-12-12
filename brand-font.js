(() => {
    const marks = document.querySelectorAll(".brand-logo");
    if (!marks.length) return;

    const key = "memelemon-brand-font";
    const previous = sessionStorage.getItem(key);
    const fonts = ["brand-font--street", "brand-font--sisyphean"];
    let selected = fonts[Math.floor(Math.random() * fonts.length)];

    // Avoid showing the same typeface twice in a row when navigating the site.
    if (selected === previous) {
        selected = fonts.find(font => font !== previous);
    }

    marks.forEach(mark => {
        mark.classList.remove(...fonts);
        mark.classList.add(selected);
    });
    sessionStorage.setItem(key, selected);
})();
