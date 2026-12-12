(() => {
    const marks = document.querySelectorAll(".brand-logo");
    if (!marks.length) return;

    const fonts = ["brand-font--street", "brand-font--sisyphean"];
    const selected = fonts[Math.floor(Math.random() * fonts.length)];

    marks.forEach(mark => {
        mark.classList.remove(...fonts);
        mark.classList.add(selected);
    });
})();
