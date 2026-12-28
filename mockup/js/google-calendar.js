(function () {
    if (window.__abvaGoogleCalendar) return;
    window.__abvaGoogleCalendar = true;

    var requestSerial = 0;
    var ajaxNav = false;

    function storageKey(id) {
        return "gc-display:" + id;
    }

    function syncPressed(root) {
        var mode = root.getAttribute("data-display");
        var buttons = root.querySelectorAll("[data-gc-mode]");
        for (var i = 0; i < buttons.length; i++) {
            buttons[i].setAttribute("aria-pressed", buttons[i].getAttribute("data-gc-mode") === mode ? "true" : "false");
        }
    }

    function syncAll() {
        var blocks = document.querySelectorAll("[data-google-calendar]");
        for (var i = 0; i < blocks.length; i++)
            syncPressed(blocks[i]);
        linkifyPlainText(document);
        removeMonthCaptions(document);
    }

    function removeMonthCaptions(root) {
        var captions = (root || document).querySelectorAll(
            ".google-calendar__months:not(.google-calendar__months--compact) .google-calendar__month-label");
        for (var i = 0; i < captions.length; i++)
            captions[i].remove();
    }

    function popupOf(root) {
        return root.querySelector(".google-calendar__popup");
    }

    function eventDetails(trigger) {
        var host = trigger.closest(".google-calendar__event-host");
        var stored = host ? host.querySelector(".google-calendar__event-details") : null;
        return {
            title: trigger.getAttribute("data-gc-title") || "",
            when: trigger.getAttribute("data-gc-when") || "",
            location: trigger.getAttribute("data-gc-location") || "",
            url: trigger.getAttribute("data-gc-url") || "",
            description: stored ? stored.textContent.trim() : ""
        };
    }

    function placePopup(popup, trigger) {
        popup.style.top = "0px";
        popup.style.left = "0px";
        var triggerRect = trigger.getBoundingClientRect();
        var popupRect = popup.getBoundingClientRect();
        var top = triggerRect.bottom + 6;
        var left = triggerRect.left;
        if (top + popupRect.height > window.innerHeight - 8)
            top = triggerRect.top - popupRect.height - 6;
        if (left + popupRect.width > window.innerWidth - 8)
            left = window.innerWidth - popupRect.width - 8;
        if (left < 8) left = 8;
        if (top < 8) top = 8;
        popup.style.top = top + "px";
        popup.style.left = left + "px";
    }

    function hidePopup(root) {
        if (!root) return;
        clearTimeout(root.__gcHideTimer);
        var popup = popupOf(root);
        if (popup) popup.hidden = true;
        if (root.__gcTrigger) root.__gcTrigger.setAttribute("aria-expanded", "false");
        root.__gcTrigger = null;
        root.__gcPinned = false;
    }

    function linkify(element, text) {
        element.replaceChildren();
        if (!text) return;

        var pattern = /(?:https?:\/\/|www\.)[^\s<>"']+/gi;
        var last = 0;
        var match;
        while ((match = pattern.exec(text)) !== null) {
            var raw = match[0];
            var end = match.index + raw.length;
            while (raw.length > 0 && /[.,;:!?)\]]/.test(raw.charAt(raw.length - 1))) {
                raw = raw.slice(0, -1);
                end--;
            }
            if (match.index > last)
                element.appendChild(document.createTextNode(text.slice(last, match.index)));

            var href = /^www\./i.test(raw) ? "https://" + raw : raw;
            if (/^https?:\/\//i.test(href)) {
                var anchor = document.createElement("a");
                anchor.href = href;
                anchor.target = "_blank";
                anchor.rel = "noopener noreferrer";
                anchor.textContent = raw;
                element.appendChild(anchor);
            } else if (raw.length > 0) {
                element.appendChild(document.createTextNode(raw));
            }

            last = end;
            pattern.lastIndex = end;
        }

        if (last < text.length)
            element.appendChild(document.createTextNode(text.slice(last)));
    }

    function fillDescription(element, text) {
        if (!text) {
            element.textContent = "No description.";
            return;
        }

        linkify(element, text);
    }

    function linkifyPlainText(root) {
        var nodes = (root || document).querySelectorAll(
            ".google-calendar__event-location, .google-calendar__event-description");
        for (var i = 0; i < nodes.length; i++)
            linkify(nodes[i], nodes[i].textContent);
    }

    function showPopup(root, trigger, pin) {
        var popup = popupOf(root);
        if (!popup) return;
        if (root.__gcPinned && !pin) return;

        clearTimeout(root.__gcHideTimer);
        if (root.__gcTrigger && root.__gcTrigger !== trigger)
            root.__gcTrigger.setAttribute("aria-expanded", "false");

        var info = eventDetails(trigger);
        popup.querySelector(".google-calendar__popup-title").textContent = info.title;
        popup.querySelector(".google-calendar__popup-when").textContent = info.when;
        var location = popup.querySelector(".google-calendar__popup-location");
        location.hidden = !info.location;
        linkify(location, info.location);
        fillDescription(popup.querySelector(".google-calendar__popup-description"), info.description);
        var link = popup.querySelector(".google-calendar__popup-link");
        if (info.url) {
            link.hidden = false;
            link.href = info.url;
        } else {
            link.hidden = true;
            link.removeAttribute("href");
        }

        var close = popup.querySelector("[data-gc-close]");
        if (pin) root.__gcPinned = true;
        close.hidden = !root.__gcPinned;
        popup.hidden = false;
        trigger.setAttribute("aria-expanded", "true");
        root.__gcTrigger = trigger;
        placePopup(popup, trigger);
        if (pin && !root.__gcTouchOpen) close.focus();
    }

    function scheduleHide(root) {
        if (!root || root.__gcPinned) return;
        clearTimeout(root.__gcHideTimer);
        root.__gcHideTimer = setTimeout(function () {
            if (!root.__gcPinned) hidePopup(root);
        }, 180);
    }

    function isTouchPointer(event) {
        return event.pointerType === "touch" || event.pointerType === "pen";
    }

    document.addEventListener("pointerover", function (event) {
        // A touch hover preview covers the event, so the tap never pins the popup.
        if (!event.target.closest || isTouchPointer(event)) return;
        var popup = event.target.closest(".google-calendar__popup");
        if (popup) {
            var popupRoot = popup.closest("[data-google-calendar]");
            if (popupRoot) clearTimeout(popupRoot.__gcHideTimer);
            return;
        }

        var trigger = event.target.closest("[data-gc-event]");
        if (!trigger) return;
        var root = trigger.closest("[data-google-calendar]");
        if (!root || root.__gcPinned) return;
        showPopup(root, trigger, false);
    });

    document.addEventListener("pointerdown", function (event) {
        if (!event.target.closest) return;
        var trigger = event.target.closest("[data-gc-event]");
        if (!trigger) return;
        var root = trigger.closest("[data-google-calendar]");
        if (root) root.__gcTouchOpen = isTouchPointer(event);
    });

    document.addEventListener("pointerout", function (event) {
        if (!event.target.closest || isTouchPointer(event)) return;
        var root = event.target.closest("[data-google-calendar]");
        if (!root || root.__gcPinned || !root.__gcTrigger) return;
        var popup = popupOf(root);
        var trigger = root.__gcTrigger;
        var fromTrigger = trigger.contains(event.target);
        var fromPopup = popup && popup.contains(event.target);
        if (!fromTrigger && !fromPopup) return;
        var next = event.relatedTarget;
        if (next && (trigger.contains(next) || (popup && popup.contains(next)))) return;
        scheduleHide(root);
    });

    window.addEventListener("scroll", function () {
        var blocks = document.querySelectorAll("[data-google-calendar]");
        for (var i = 0; i < blocks.length; i++) {
            var popup = popupOf(blocks[i]);
            if (blocks[i].__gcTrigger && popup && !popup.hidden)
                placePopup(popup, blocks[i].__gcTrigger);
        }
    }, true);

    window.addEventListener("resize", function () {
        var blocks = document.querySelectorAll("[data-google-calendar]");
        for (var i = 0; i < blocks.length; i++) {
            var popup = popupOf(blocks[i]);
            if (blocks[i].__gcTrigger && popup && !popup.hidden)
                placePopup(popup, blocks[i].__gcTrigger);
        }
    });

    document.addEventListener("keydown", function (event) {
        if (event.key !== "Escape") return;
        var blocks = document.querySelectorAll("[data-google-calendar]");
        for (var i = 0; i < blocks.length; i++) {
            var popup = popupOf(blocks[i]);
            if (popup && !popup.hidden) hidePopup(blocks[i]);
        }
    });

    document.addEventListener("click", function (event) {
        var close = event.target.closest("[data-gc-close]");
        if (close) {
            event.preventDefault();
            hidePopup(close.closest("[data-google-calendar]"));
            return;
        }

        var trigger = event.target.closest("[data-gc-event]");
        if (trigger) {
            event.preventDefault();
            showPopup(trigger.closest("[data-google-calendar]"), trigger, true);
            return;
        }

        var modeButton = event.target.closest("[data-gc-mode]");
        if (modeButton) {
            var modeRoot = modeButton.closest("[data-google-calendar]");
            if (!modeRoot) return;
            event.preventDefault();
            var mode = modeButton.getAttribute("data-gc-mode");
            modeRoot.setAttribute("data-display", mode);
            try {
                sessionStorage.setItem(storageKey(modeRoot.getAttribute("data-block-id")), mode);
            } catch (e) { }
            syncPressed(modeRoot);
            return;
        }

        var nav = event.target.closest("[data-gc-nav]");
        if (!nav) return;
        var root = nav.closest("[data-google-calendar]");
        if (!root) return;
        event.preventDefault();

        var modeNow = root.getAttribute("data-display");
        var blockId = root.getAttribute("data-block-id");
        var serial = ++requestSerial;
        root.setAttribute("aria-busy", "true");

        fetch(nav.href, { headers: { "X-Requested-With": "fetch" } })
            .then(function (response) { return response.text(); })
            .then(function (html) {
                if (serial !== requestSerial) return;
                var doc = new DOMParser().parseFromString(html, "text/html");
                var blocks = doc.querySelectorAll("[data-google-calendar]");
                var fresh = null;
                for (var i = 0; i < blocks.length; i++) {
                    if (blocks[i].getAttribute("data-block-id") === blockId) {
                        fresh = blocks[i];
                        break;
                    }
                }
                if (!fresh) {
                    window.location = nav.href;
                    return;
                }
                fresh.setAttribute("data-display", modeNow);
                root.replaceWith(fresh);
                syncPressed(fresh);
                linkifyPlainText(fresh);
                removeMonthCaptions(fresh);
                var focus = fresh.querySelector('[data-gc-nav="' + nav.getAttribute("data-gc-nav") + '"]');
                if (focus) focus.focus();
                ajaxNav = true;
                history.pushState({ googleCalendar: true }, "", nav.href);
            })
            .catch(function () {
                window.location = nav.href;
            });
    });

    window.addEventListener("popstate", function () {
        if (ajaxNav) window.location.reload();
    });

    if (document.readyState === "loading")
        document.addEventListener("DOMContentLoaded", syncAll);
    else
        syncAll();
})();
