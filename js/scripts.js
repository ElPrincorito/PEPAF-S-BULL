(() => {
    const storageKey = "pepafs-bull-quote-list";
    const products = {
        cashew: { name: "Cashew", image: "assets/img/Cajou.jpeg" },
        soy: { name: "Soy", image: "assets/img/Soja.jpeg" },
        coffee: { name: "Coffee", image: "assets/img/Café.jpg" },
        maize: { name: "Maize", image: "assets/img/Maïs.jpg" },
        "cotton-seeds": { name: "Cotton seeds", image: "assets/img/grainecoton.jpeg" },
        cotton: { name: "Cotton", image: "assets/img/coton.jpeg" },
        "livestock-feed": { name: "Livestock feed", image: "assets/img/betails/Aliment_betail.jpg" },
        "granulated-feed": { name: "Granulated feed", image: "assets/img/betails/Aliment_betails_granule.png" },
        "cottonseed-cake": { name: "Cottonseed cake meal", image: "assets/img/betails/Tourteau_Coton_Farine.jpg" },
        "soybean-cake": { name: "Soybean cake", image: "assets/img/betails/Tourteau_Soja.png" },
        "ud-cake": { name: "UD Cake", image: "assets/img/betails/UD_Cake.jpg" },
        "ud-cake-flour": { name: "UD Cake flour", image: "assets/img/betails/UD_Cake_Farine.png" },
        "jute-sacks": { name: "Jute sacks", image: "assets/img/betails/Jute_Sac.jpg" },
        "sesame-seeds": { name: "Sesame seeds", image: "assets/img/sesame.jpg" },
        "african-locust-beans": { name: "African locust beans", image: "assets/img/néré.jpg" },
        "cocoa-beans": { name: "Cocoa beans", image: "assets/img/cacao.jpg" },
        "shea-butter": { name: "Shea butter", image: "assets/img/karité.webp" }
    };
    const menuToggle = document.querySelector("[data-menu-toggle]");
    const navigation = document.querySelector(".primary-nav");
    const drawer = document.querySelector("[data-cart-drawer]");
    const backdrop = document.querySelector("[data-cart-close]");
    const cartItems = document.querySelector("[data-cart-items]");
    const cartEmpty = document.querySelector("[data-cart-empty]");
    const quoteForm = document.querySelector("[data-quote-form]");
    const cartStatus = document.querySelector("[data-cart-status]");
    const imageViewer = document.querySelector("[data-image-viewer]");
    let previousFocus = null;
    let storageUnavailable = false;

    document.querySelectorAll(".project-video video").forEach(video => {
        video.muted = true;
        video.volume = 0;
        video.addEventListener("volumechange", () => {
            if (!video.muted || video.volume !== 0) {
                video.muted = true;
                video.volume = 0;
            }
        });
    });

    function setCartStatus(message) {
        if (cartStatus) cartStatus.textContent = message;
    }

    function readCart() {
        try {
            const stored = JSON.parse(localStorage.getItem(storageKey) || "[]");
            if (!Array.isArray(stored)) return [];
            return stored
                .filter(item => item && Object.prototype.hasOwnProperty.call(products, item.id))
                .map(item => ({
                    id: item.id,
                    quantity: Math.max(1, Math.min(9999, Math.floor(Number(item.quantity) || 1)))
                }));
        } catch (error) {
            storageUnavailable = true;
            console.error("The saved quote list could not be read.", error);
            return [];
        }
    }

    let cart = readCart();

    function saveCart() {
        try {
            localStorage.setItem(storageKey, JSON.stringify(cart));
        } catch (error) {
            storageUnavailable = true;
            console.error("The quote list could not be saved on this device.", error);
            setCartStatus("Your list is available for this visit, but could not be saved on this device.");
        }
    }

    function updateCart() {
        const total = cart.reduce((sum, item) => sum + item.quantity, 0);
        document.querySelectorAll("[data-cart-count]").forEach(element => {
            element.textContent = String(total);
        });
        document.querySelectorAll("[data-cart-open]").forEach(button => {
            button.setAttribute("aria-label", `Open quote list, ${total} ${total === 1 ? "item" : "items"}`);
        });
        document.querySelectorAll("[data-cart-title-count]").forEach(element => {
            element.textContent = `(${total})`;
        });
        if (!cartItems || !cartEmpty) return;
        cartItems.replaceChildren();
        cart.forEach(item => {
            const product = products[item.id];
            const row = document.createElement("article");
            row.className = "cart-item";
            const image = document.createElement("img");
            image.src = product.image;
            image.alt = "";
            image.width = 66;
            image.height = 63;
            const details = document.createElement("div");
            const title = document.createElement("h3");
            title.textContent = product.name;
            const quantityControls = document.createElement("div");
            quantityControls.className = "cart-item-actions";
            const decrease = document.createElement("button");
            decrease.type = "button";
            decrease.className = "quantity-button";
            decrease.dataset.cartAction = "decrease";
            decrease.dataset.productId = item.id;
            decrease.setAttribute("aria-label", `Decrease ${product.name} quantity`);
            decrease.textContent = "−";
            const quantity = document.createElement("span");
            quantity.className = "quantity-value";
            quantity.textContent = String(item.quantity);
            const increase = document.createElement("button");
            increase.type = "button";
            increase.className = "quantity-button";
            increase.dataset.cartAction = "increase";
            increase.dataset.productId = item.id;
            increase.setAttribute("aria-label", `Increase ${product.name} quantity`);
            increase.textContent = "+";
            quantityControls.append(decrease, quantity, increase);
            details.append(title, quantityControls);
            const remove = document.createElement("button");
            remove.type = "button";
            remove.className = "remove-item";
            remove.dataset.cartAction = "remove";
            remove.dataset.productId = item.id;
            remove.setAttribute("aria-label", `Remove ${product.name} from quote list`);
            remove.textContent = "Remove";
            row.append(image, details, remove);
            cartItems.append(row);
        });
        cartEmpty.hidden = cart.length > 0;
        if (quoteForm) quoteForm.hidden = cart.length === 0;
        if (!storageUnavailable) setCartStatus("");
    }

    function openCart() {
        if (!drawer || !backdrop) return;
        previousFocus = document.activeElement;
        drawer.hidden = false;
        backdrop.hidden = false;
        document.body.classList.add("dialog-open");
        const closeButton = drawer.querySelector("[data-cart-close]");
        if (closeButton) closeButton.focus();
    }

    function closeCart() {
        if (!drawer || drawer.hidden || !backdrop) return;
        drawer.hidden = true;
        backdrop.hidden = true;
        document.body.classList.remove("dialog-open");
        if (previousFocus && typeof previousFocus.focus === "function") previousFocus.focus();
    }

    if (storageUnavailable) {
        setCartStatus("The saved quote list could not be read. You can start a new list for this visit.");
    }

    updateCart();

    if (menuToggle && navigation) {
        menuToggle.addEventListener("click", () => {
            const isExpanded = menuToggle.getAttribute("aria-expanded") === "true";
            menuToggle.setAttribute("aria-expanded", String(!isExpanded));
            navigation.classList.toggle("is-open", !isExpanded);
        });
        navigation.addEventListener("click", event => {
            if (event.target.closest("a")) {
                menuToggle.setAttribute("aria-expanded", "false");
                navigation.classList.remove("is-open");
            }
        });
    }

    document.addEventListener("click", event => {
        const projectImageButton = event.target.closest("[data-project-image]");
        if (projectImageButton && imageViewer) {
            const image = projectImageButton.querySelector("img");
            const viewerImage = imageViewer.querySelector("[data-viewer-image]");
            const viewerCaption = imageViewer.querySelector("[data-viewer-caption]");
            if (image && viewerImage && viewerCaption && typeof imageViewer.showModal === "function") {
                viewerImage.src = image.src;
                viewerImage.alt = image.alt;
                viewerCaption.textContent = projectImageButton.dataset.caption || image.alt;
                imageViewer.showModal();
            }
            return;
        }

        if (imageViewer && event.target === imageViewer) {
            imageViewer.close();
            return;
        }

        const openButton = event.target.closest("[data-cart-open]");
        if (openButton) {
            if (menuToggle && navigation) {
                menuToggle.setAttribute("aria-expanded", "false");
                navigation.classList.remove("is-open");
            }
            openCart();
            return;
        }

        if (event.target.closest("[data-cart-close]")) {
            closeCart();
            return;
        }

        const addButton = event.target.closest("[data-add-to-cart]");
        if (addButton) {
            const id = addButton.dataset.productId;
            if (!Object.prototype.hasOwnProperty.call(products, id)) return;
            const existing = cart.find(item => item.id === id);
            if (existing) existing.quantity = Math.min(9999, existing.quantity + 1);
            else cart.push({ id, quantity: 1 });
            saveCart();
            updateCart();
            setCartStatus(`${products[id].name} added to your quote list.`);
            return;
        }

        const actionButton = event.target.closest("[data-cart-action]");
        if (actionButton) {
            const item = cart.find(entry => entry.id === actionButton.dataset.productId);
            if (!item) return;
            if (actionButton.dataset.cartAction === "remove") {
                cart = cart.filter(entry => entry.id !== item.id);
            } else if (actionButton.dataset.cartAction === "increase") {
                item.quantity = Math.min(9999, item.quantity + 1);
            } else if (actionButton.dataset.cartAction === "decrease") {
                if (item.quantity <= 1) cart = cart.filter(entry => entry.id !== item.id);
                else item.quantity -= 1;
            }
            saveCart();
            updateCart();
        }
    });

    document.addEventListener("keydown", event => {
        if (event.key === "Escape") {
            closeCart();
            if (menuToggle && navigation) {
                menuToggle.setAttribute("aria-expanded", "false");
                navigation.classList.remove("is-open");
            }
        }
        if (event.key !== "Tab" || !drawer || drawer.hidden) return;
        const focusable = Array.from(drawer.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled])'))
            .filter(element => element.getClientRects().length > 0);
        if (!focusable.length) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
            event.preventDefault();
            last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
            event.preventDefault();
            first.focus();
        }
    });

    const searchInput = document.querySelector("[data-product-search]");
    const filterButtons = Array.from(document.querySelectorAll("[data-filter]"));
    const productCards = Array.from(document.querySelectorAll("[data-product-card]"));
    const productCount = document.querySelector("[data-product-count]");
    const noResults = document.querySelector("[data-no-results]");
    let activeCategory = "all";

    function filterProducts() {
        const query = searchInput ? searchInput.value.trim().toLocaleLowerCase() : "";
        let visibleCount = 0;
        productCards.forEach(card => {
            const matchesCategory = activeCategory === "all" || card.dataset.category === activeCategory;
            const matchesSearch = !query || card.dataset.search.toLocaleLowerCase().includes(query);
            const visible = matchesCategory && matchesSearch;
            card.hidden = !visible;
            if (visible) visibleCount += 1;
        });
        if (productCount) productCount.textContent = `Showing ${visibleCount} ${visibleCount === 1 ? "product" : "products"}`;
        if (noResults) noResults.hidden = visibleCount > 0;
    }

    if (searchInput) searchInput.addEventListener("input", filterProducts);
    filterButtons.forEach(button => {
        button.addEventListener("click", () => {
            activeCategory = button.dataset.filter;
            filterButtons.forEach(filter => {
                const active = filter === button;
                filter.classList.toggle("is-active", active);
                filter.setAttribute("aria-pressed", String(active));
            });
            filterProducts();
        });
    });
    const resetFilters = document.querySelector("[data-reset-filters]");
    if (resetFilters) {
        resetFilters.addEventListener("click", () => {
            activeCategory = "all";
            if (searchInput) searchInput.value = "";
            filterButtons.forEach(button => {
                const active = button.dataset.filter === "all";
                button.classList.toggle("is-active", active);
                button.setAttribute("aria-pressed", String(active));
            });
            filterProducts();
            if (searchInput) searchInput.focus();
        });
    }

    if (quoteForm) {
        quoteForm.addEventListener("submit", event => {
            if (!cart.length) {
                event.preventDefault();
                setCartStatus("Add at least one product before sending a quote request.");
                return;
            }
            const messageField = quoteForm.querySelector("[data-quote-message]");
            if (!messageField) {
                event.preventDefault();
                setCartStatus("The quote message could not be prepared. Please contact us directly.");
                console.error("The quote form is missing its WhatsApp message field.");
                return;
            }
            const lines = cart.map(item => `- ${products[item.id].name}: ${item.quantity}`);
            const message = [
                "Hello PEPAF'S BULL, I would like to request a quote.",
                "",
                `Name: ${quoteForm.querySelector("#quote-name").value}`,
                quoteForm.querySelector("#quote-location").value ? `Company / location: ${quoteForm.querySelector("#quote-location").value}` : "",
                "",
                "Products:",
                ...lines,
                quoteForm.querySelector("#quote-note").value ? `\nAdditional details: ${quoteForm.querySelector("#quote-note").value}` : ""
            ].filter(Boolean).join("\n");
            messageField.value = message;
            setCartStatus("WhatsApp will open in a new tab. Review your request there and tap Send.");
        });
    }

    const contactForm = document.querySelector("[data-contact-form]");
    if (contactForm) {
        contactForm.addEventListener("submit", event => {
            const messageField = contactForm.querySelector("[data-contact-message]");
            if (!messageField) {
                event.preventDefault();
                const status = document.querySelector("[data-contact-status]");
                if (status) status.textContent = "The message could not be prepared. Please use the direct contact details.";
                console.error("The contact form is missing its WhatsApp message field.");
                return;
            }
            const message = [
                "Hello PEPAF'S BULL, I have a question.",
                "",
                `Name: ${contactForm.querySelector("#contact-name").value}`,
                `Email: ${contactForm.querySelector("#contact-email").value}`,
                `Topic: ${contactForm.querySelector("#contact-subject").value}`,
                "",
                contactForm.querySelector("#contact-message").value
            ].join("\n");
            messageField.value = message;
            const status = document.querySelector("[data-contact-status]");
            if (status) status.textContent = "WhatsApp will open in a new tab. Review your message there and tap Send.";
        });
    }
})();
