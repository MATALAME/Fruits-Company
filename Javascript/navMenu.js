const root = new URL("../", import.meta.url);

const menuItems = [
    { name: "Home", href: new URL("index.html", root).href },
    { name: "Unlock", href: new URL("Unlock/index.html", root).href },
];


export function initialise(currentPage) {
    const nav = document.querySelector("header > nav");
    nav.setAttribute("aria-label", "Main navigation");
    const ul = document.createElement("ul");
    ul.className = "nav__links";

    for (let menuItem of menuItems) {
        const li = document.createElement("li");
        const a = document.createElement("a");

        if (currentPage !== menuItem.name) {
            a.innerText = menuItem.name;
            a.setAttribute("href", menuItem.href);
            li.appendChild(a);
        } else {
            a.innerText = menuItem.name;
            a.setAttribute("href", menuItem.href);
            a.classList.add("current-page"); 
            li.appendChild(a);
        }
        

        ul.appendChild(li);
    }

    const callToActionItem = document.createElement("li");
    const callToAction = document.createElement("a");
    callToAction.className = "nav__cta";
    callToAction.href = new URL("Pricing/index.html", root).href;
    callToAction.textContent = "Find your plan";
    if (currentPage === "Pricing") {
        callToAction.classList.add("current-page");
    }
    callToActionItem.appendChild(callToAction);
    ul.appendChild(callToActionItem);
    nav.appendChild(ul);

    // Create hamburger icon
    const hamburger = document.createElement("button");
    hamburger.classList.add("hamburger");
    hamburger.type = "button";
    hamburger.setAttribute("aria-label", "Toggle navigation");
    hamburger.setAttribute("aria-expanded", "false");
    for (let i = 0; i < 3; i++) {
        const bar = document.createElement("div");
        bar.setAttribute("aria-hidden", "true");
        hamburger.appendChild(bar);
    }
    nav.appendChild(hamburger);

    hamburger.addEventListener("click", () => {
        const isOpen = ul.classList.toggle("show");
        hamburger.setAttribute("aria-expanded", String(isOpen));
    });

    ul.addEventListener("click", event => {
        if (event.target instanceof HTMLAnchorElement) {
            ul.classList.remove("show");
            hamburger.setAttribute("aria-expanded", "false");
        }
    });

}