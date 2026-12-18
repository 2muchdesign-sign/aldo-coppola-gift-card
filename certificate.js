(() => {
  const byId = (id) => document.getElementById(id);
  const gift = byId("gift");
  const openButton = byId("open-gift");
  const sealedView = byId("sealed-view");
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const data = JSON.parse(byId("certificate-data").textContent);
  let openingTimer = 0;
  let scrollFrame = 0;

  function setOpened(opened) {
    sealedView.hidden = opened;
    gift.hidden = !opened;
    openButton.hidden = opened;
    byId("replay-controls").hidden = !opened;
  }

  function renderServices() {
    const list = byId("front-services");
    list.replaceChildren(...data.services.map(({ title, center }) => {
      const item = document.createElement("li");
      item.textContent = title;
      if (center) {
        const location = document.createElement("span");
        location.className = "service-center";
        location.textContent = `(${center})`;
        item.append(location);
      }
      return item;
    }));
  }

  function render() {
    renderServices();
    byId("number").textContent = data.number;
    byId("certificate-facts").hidden = !data.number;
  }

  function showInView(node) {
    const bounds = node.getBoundingClientRect();
    if (bounds.top < 0 || bounds.bottom > innerHeight) {
      node.scrollIntoView({ block: "nearest", behavior: reducedMotion.matches ? "auto" : "smooth" });
    }
  }

  openButton.addEventListener("click", () => {
    if (!reducedMotion.matches) {
      gift.classList.add("is-opening");
      clearTimeout(openingTimer);
      openingTimer = setTimeout(() => gift.classList.remove("is-opening"), 1200);
    }
    setOpened(true);
    const greeting = byId("greeting-title");
    greeting.focus({ preventScroll: true });
    showInView(byId("scene"));
  });

  function moveLight() {
    if (scrollFrame) return;
    scrollFrame = requestAnimationFrame(() => {
      scrollFrame = 0;
      const amount = reducedMotion.matches ? 0 : Math.min(Math.max(window.scrollY, 0) * .045, 16);
      gift.style.setProperty("--drift", amount + "px");
    });
  }
  addEventListener("scroll", moveLight, { passive: true });
  reducedMotion.addEventListener("change", moveLight);

  byId("replay").addEventListener("click", () => {
    clearTimeout(openingTimer);
    gift.classList.remove("is-opening");
    setOpened(false);
    byId("invitation-title").focus({ preventScroll: true });
    window.scrollTo(0, 0);
  });

  render();
  setOpened(false);
})();
