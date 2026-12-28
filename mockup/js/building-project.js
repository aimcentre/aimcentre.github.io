// The Community Hall page. Everything is readable without this file: it switches the chart views,
// runs the monthly calculator and filters the donor names.
(() => {
    'use strict';
    const page = document.getElementById('building-project');
    if (!page) return;

    const $ = (selector, root = page) => root.querySelector(selector);
    const $$ = (selector, root = page) => [...root.querySelectorAll(selector)];
    const money = amount => '$' + Math.round(amount).toLocaleString('en-CA');

    // Runs once, when the element comes into view.
    const whenSeen = (elements, action) => {
        if (!('IntersectionObserver' in window)) return elements.forEach(action);
        const observer = new IntersectionObserver(entries => entries.filter(e => e.isIntersecting).forEach(e => {
            observer.unobserve(e.target);
            action(e.target);
        }), { threshold: 0.2 });
        elements.forEach(element => observer.observe(element));
    };
    whenSeen($$('[data-bp-fill], [data-bp-reveal]'), element => element.classList.add('is-seen'));

    /* ---------- Building parts: phones start with five ---------- */
    const allParts = $('[data-bp-parts-all]');
    if (allParts) allParts.addEventListener('click', () => {
        const list = $('.bp-parts'), next = $('.bp-part__name', list.children[5]);
        list.classList.add('is-all');
        allParts.remove();
        // The button is gone, so the focus goes to the first part it showed.
        next.tabIndex = -1;
        next.focus({ preventScroll: true });
    });

    /* ---------- Chart ---------- */
    const chart = $('[data-bp-chart]');
    if (chart) {
        const panels = $$('[data-bp-chart-panel]', chart);
        const buttons = $$('[data-bp-chart-view]', chart);
        let seen = false;

        const draw = panel => {
            panel.classList.remove('is-seen');
            panel.getBoundingClientRect();   // restarts the animation
            panel.classList.add('is-seen');
        };
        whenSeen([chart], () => { seen = true; draw(panels.find(p => p.classList.contains('is-active'))); });
        buttons.forEach(button => button.addEventListener('click', () => {
            buttons.forEach(b => b.setAttribute('aria-pressed', b === button));
            panels.forEach(p => p.classList.toggle('is-active', p.dataset.bpChartPanel === button.dataset.bpChartView));
            if (seen) draw(panels.find(p => p.classList.contains('is-active')));
        }));

        // The amounts of the dot nearest to the pointer or finger. A finger is less exact, so it reaches further.
        panels.forEach(panel => {
            const plot = $('.bp-chart__plot', panel), tip = $('.bp-chart__tip', panel), dots = $$('.bp-dot', panel), svg = $('svg', panel);
            const hide = () => {
                tip.classList.remove('is-shown');
                dots.forEach(dot => dot.classList.remove('is-near'));
            };
            const styleOf = dot => [...dot.classList].find(name => name.startsWith('bp-dot--'));
            let touch = null;   // where the finger went down, and the line it follows once it slides

            // With a line, only its dots count, and only how far they are sideways.
            const show = (event, line) => {
                let nearest = null, distance = line ? Infinity : event.pointerType === 'mouse' ? 24 : 36, near = null;
                const scale = svg.getBoundingClientRect().width / svg.viewBox.baseVal.width;
                dots.filter(dot => !line || styleOf(dot) === line).forEach(dot => {
                    const box = dot.getBoundingClientRect();
                    // A step goes up to its point, then to the right. The flat part above or below the pointer decides.
                    // The rise, or a flat part to the side, only counts when that one is clearly further away.
                    const top = box.top + box.height / 2, bottom = top + (dot.dataset.rise || 0) * scale;
                    const left = box.left + box.width / 2, right = left + (dot.dataset.run || 0) * scale;
                    const flat = right > left, x = event.clientX + (flat ? 1 : 0);   // on the rise itself, it's the step above it
                    const across = Math.max(left - x, x - right, 0);
                    const toFlat = Math.hypot(across, top - event.clientY);
                    const toRise = Math.hypot(left - event.clientX, Math.max(top, Math.min(event.clientY, bottom)) - event.clientY);
                    const away = line ? across : !flat || (x >= left && x < right) ? Math.min(toFlat, toRise + 14) : Math.min(toFlat, toRise) + 14;
                    if (away < distance) { nearest = { center: (left + right) / 2, top: box.top, bottom: box.bottom }; distance = away; near = dot; tip.dataset.lines = dot.dataset.tip; }
                });
                dots.forEach(dot => dot.classList.toggle('is-near', dot === near));
                tip.classList.toggle('is-shown', !!nearest);
                if (!nearest) return null;

                const [title, ...lines] = tip.dataset.lines.split('|');
                const strong = document.createElement('strong');
                strong.textContent = title;
                tip.replaceChildren(strong, ...lines.map(line => {
                    const row = document.createElement('div');
                    row.textContent = line;
                    return row;
                }));
                const area = plot.getBoundingClientRect(), half = tip.offsetWidth / 2;
                const center = nearest.center - area.left;
                tip.style.left = Math.max(half, Math.min(center, area.width - half)) + 'px';
                // Below the point when the menus at the top of the screen would cover it.
                const menu = $('.bp-subnav'), covered = menu ? Math.max(0, menu.getBoundingClientRect().bottom) : 0;
                const below = nearest.top - tip.offsetHeight - 8 < covered;
                tip.classList.toggle('is-below', below);
                tip.style.top = (below ? nearest.bottom + 8 : nearest.top) - area.top + 'px';
                return near;
            };
            plot.addEventListener('pointerdown', event => {
                const dot = show(event);
                const line = dot ? styleOf(dot) : dots.some(d => styleOf(d) === 'bp-dot--needed') ? 'bp-dot--needed' : null;
                touch = event.pointerType === 'mouse' ? null : { x: event.clientX, line, sliding: false };
            });
            plot.addEventListener('pointermove', event => {
                if (event.pointerType === 'mouse' || !touch) return void show(event);
                // A finger never keeps quite still, so a tap must not count as sliding.
                touch.sliding ||= Math.abs(event.clientX - touch.x) > 8;
                if (touch.sliding) show(event, touch.line);
            });
            // After a tap the popup stays, until a tap elsewhere. It closes when the finger scrolls the page.
            plot.addEventListener('pointerleave', event => { if (event.pointerType === 'mouse') hide(); });
            plot.addEventListener('pointercancel', hide);
            document.addEventListener('pointerdown', event => { if (!plot.contains(event.target)) hide(); });
        });
    }

    /* ---------- Help popups: closed with their X, the same button or Escape, not by clicks elsewhere ---------- */
    // The link in the tax text goes to the FAQ. With the script it opens the same explanation right there.
    $$('.bp-tax a[href="#faq-tax"]').forEach(link => {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'bp-link';
        button.dataset.bpHelp = 'bp-tax-about';
        button.setAttribute('aria-controls', 'bp-tax-about');
        button.setAttribute('aria-expanded', 'false');
        button.append(...link.childNodes);
        link.replaceWith(button);
    });
    const helpButtons = $$('[data-bp-help]');
    const setHelp = (button, open) => {
        const popup = document.getElementById(button.dataset.bpHelp);
        popup.hidden = !open;
        button.setAttribute('aria-expanded', open);
        if (open) popup.scrollIntoView({ block: 'nearest' });
    };
    const isOpen = button => button.getAttribute('aria-expanded') === 'true';
    helpButtons.forEach(button => {
        button.addEventListener('click', () => setHelp(button, !isOpen(button)));
        $('[data-bp-help-close]', document.getElementById(button.dataset.bpHelp)).addEventListener('click', () => {
            setHelp(button, false);
            button.focus();
        });
    });
    document.addEventListener('keydown', event => {
        if (event.key !== 'Escape') return;
        helpButtons.filter(isOpen).forEach(button => { setHelp(button, false); button.focus(); });
    });

    /* ---------- Monthly calculator ---------- */
    const calculator = $('[data-bp-calculator]');
    if (calculator) {
        const figures = JSON.parse(calculator.dataset.bpCalculator);
        const other = $('[data-bp-other]', calculator), result = $('[data-bp-result]', calculator);
        const choices = $$('input[type=radio]', calculator);
        const usual = choices.find(c => c.checked);
        const line = (...parts) => {
            const row = document.createElement('p');
            row.append(...parts.map(part => {
                if (typeof part === 'string') return part;
                const strong = document.createElement('strong');
                strong.textContent = part.strong;
                return strong;
            }));
            return row;
        };
        const update = () => {
            const monthly = parseFloat(other.value) > 0 ? parseFloat(other.value) : +(choices.find(c => c.checked) || usual).value;
            const yearly = monthly * 12, total = monthly * figures.months;
            const credit = Math.min(yearly, figures.threshold) * figures.low + Math.max(0, yearly - figures.threshold) * figures.high;
            const tier = figures.tiers.find(t => total >= t.min);
            const term = figures.months % 12 ? `${figures.months} months` : `${figures.months / 12} years`;
            const lines = [
                line(`${money(monthly)} a month for ${term} = `, { strong: money(total) }),
                line('After tax credits, it could cost you about ', { strong: `${money((yearly - credit) / 12)} a month` }, '.')
            ];
            if (tier) lines.push(line(`Your ${money(total)} earns a place in the ${tier.name} tier.`));
            result.replaceChildren(...lines);
        };
        choices.forEach(choice => choice.addEventListener('change', () => { other.value = ''; update(); }));
        other.addEventListener('input', () => {
            choices.forEach(choice => { choice.checked = !other.value && choice === usual; });
            update();
        });
        calculator.hidden = false;
        update();
    }

    /* ---------- Donor names ---------- */
    // Choosing a tier shows it and every tier above it. Names without a tier only show with all of them.
    const wall = $('[data-bp-wall]');
    const scale = wall && $('.bp-scale', wall);
    if (scale) {
        const names = $$('.bp-wall li', wall), stops = $$('.bp-scale__stop', scale);
        const inputs = stops.map(stop => $('input', stop));
        const anonymous = wall.dataset.anonymous.split(',').map(Number);
        const filter = level => {
            const all = level === stops.length - 1;
            let shown = 0;
            names.forEach(name => {
                name.hidden = !all && !(name.dataset.level && +name.dataset.level <= level);
                if (!name.hidden) shown++;
            });
            const unnamed = anonymous.slice(0, level + 1).reduce((sum, count) => sum + count, 0);
            const total = shown + unnamed;
            const range = all ? 'all donors' : level === 0 ? `${stops[0].textContent.trim()} only` : `${inputs[0].dataset.name} to ${inputs[level].dataset.name}`;
            $('[data-bp-wall-status]', wall).textContent = `Showing ${range} · ${total} ${total === 1 ? 'donor' : 'donors'}`;
            $('[data-bp-wall-empty]', wall).hidden = shown > 0;
            const note = $('[data-bp-wall-anonymous]', wall);
            note.hidden = unnamed === 0;
            note.textContent = `and ${unnamed} ${unnamed === 1 ? 'donor who' : 'donors who'} asked not to be named`;
            stops.forEach((stop, i) => stop.classList.toggle('is-in', i <= level));
            scale.style.setProperty('--level', level + 1);
        };
        scale.addEventListener('change', event => filter(+event.target.value));
        // Browsers keep the last choice when a page is reloaded.
        filter(inputs.findIndex(input => input.checked));
    }

    /* ---------- Enlarged images ---------- */
    const lightbox = $('[data-bp-lightbox-dialog]');
    if (lightbox && lightbox.showModal) {
        $$('[data-bp-lightbox]').forEach(link => link.addEventListener('click', event => {
            if (event.ctrlKey || event.metaKey || event.shiftKey) return;
            event.preventDefault();
            const image = $('img', lightbox);
            image.src = link.href;
            image.alt = $('img', link).alt;
            $('p', lightbox).textContent = link.dataset.bpLightbox;
            lightbox.showModal();
        }));
        $('[data-bp-lightbox-close]', lightbox).addEventListener('click', () => lightbox.close());
    }

    /* ---------- Printing: the answers print with their questions ---------- */
    let opened = [];
    window.addEventListener('beforeprint', () => {
        opened = $$('.bp-faq details:not([open])');
        opened.forEach(answer => { answer.open = true; });
    });
    window.addEventListener('afterprint', () => {
        opened.forEach(answer => { answer.open = false; });
        opened = [];
    });

    /* ---------- Links on the page ---------- */
    // A link to an answer, such as the tax one, opens it.
    const openAnswer = () => {
        const answer = location.hash.length > 1 && document.getElementById(decodeURIComponent(location.hash.slice(1)));
        if (answer && answer.matches('details')) { answer.open = true; answer.scrollIntoView(); }
    };
    window.addEventListener('hashchange', openAnswer);
    $$('a[href^="#"]').forEach(link => link.addEventListener('click', () => { if (link.hash === location.hash) openAnswer(); }));

    // The section links stay just under the site's header, which gets smaller while scrolling.
    const links = $('[data-bp-subnav]'), header = document.querySelector('.site-header');
    const place = () => {
        const top = header ? header.offsetHeight : 0;
        links.style.top = top + 'px';
        page.style.setProperty('--bp-offset', top + links.offsetHeight + 16 + 'px');
    };
    if (header && 'ResizeObserver' in window) new ResizeObserver(place).observe(header);
    place();

    const anchors = $$('a', links);
    const sections = anchors.map(a => document.getElementById(a.hash.slice(1)));
    let marked;
    const highlight = () => {
        const line = links.getBoundingClientRect().bottom + 80;   // more than the header shrinks by
        const current = sections.findLastIndex(section => section.getBoundingClientRect().top <= line);
        if (anchors[current] === marked) return;
        if (marked) marked.removeAttribute('aria-current');
        marked = anchors[current];
        if (!marked) return;
        marked.setAttribute('aria-current', 'true');
        // On phones the links scroll sideways.
        const row = marked.parentElement;
        row.scrollLeft = marked.offsetLeft - (row.clientWidth - marked.offsetWidth) / 2;
    };
    window.addEventListener('scroll', highlight, { passive: true });
    highlight();
    openAnswer();
})();
