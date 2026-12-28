// The dialogs of the Community Hall page: the pledge form, the impact calculator, the campaign form
// and the offer of help. A click outside a dialog never closes it, so nobody loses a half-filled form.
(() => {
    'use strict';
    const page = document.getElementById('building-project');
    const root = page && page.querySelector('[data-bp-dialogs]');
    if (!root || !window.HTMLDialogElement) return;

    const $ = (selector, from = root) => from.querySelector(selector);
    const $$ = (selector, from = root) => [...from.querySelectorAll(selector)];
    const figures = JSON.parse(root.dataset.bpDialogs);
    const money = amount => '$' + amount.toLocaleString('en-CA', { minimumFractionDigits: amount % 1 ? 2 : 0, maximumFractionDigits: 2 });
    const whole = amount => money(Math.round(amount));
    const number = value => Math.max(0, parseFloat(value) || 0);
    const make = (tag, properties = {}, ...children) => {
        const element = Object.assign(document.createElement(tag), properties);
        element.append(...children);
        return element;
    };

    /* ---------- Dates, as yyyy-mm-dd ---------- */
    const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const parse = text => { const [y, m, d] = text.split('-').map(Number); return new Date(y, m - 1, d); };
    const today = iso(new Date()), lastDay = figures.lastDay;
    const inRange = text => text > lastDay ? lastDay : text < today ? today : text;
    // The same day some months later, or the last day of a shorter month.
    const addMonths = (text, count) => {
        if (!text) return '';
        const d = parse(text), last = new Date(d.getFullYear(), d.getMonth() + count + 1, 0).getDate();
        return iso(new Date(d.getFullYear(), d.getMonth() + count, Math.min(d.getDate(), last)));
    };
    // How many months from one date to another on the same day of the month. Null for other dates.
    const wholeMonths = (from, to) => {
        if (!from || !to || to < from) return null;
        const a = parse(from), b = parse(to), count = (b.getFullYear() - a.getFullYear()) * 12 + b.getMonth() - a.getMonth();
        return addMonths(from, count) === to ? count : null;
    };
    const longDate = text => parse(text).toLocaleDateString('en-CA', { year: 'numeric', month: 'long', day: 'numeric' });

    /* ---------- Sending a form ---------- */
    const clearErrors = form => {
        $$('.bp-error', form).forEach(e => e.remove());
        $$('[aria-invalid]', form).forEach(field => {
            field.removeAttribute('aria-invalid');
            const others = (field.getAttribute('aria-describedby') || '').split(' ').filter(id => id && !id.includes('-error-'));
            if (others.length) field.setAttribute('aria-describedby', others.join(' '));
            else field.removeAttribute('aria-describedby');
        });
        $('[data-bp-form-error]', form).hidden = true;
    };
    const showErrors = (form, errors) => {
        const general = [];
        let first = null;
        Object.entries(errors).forEach(([name, message], i) => {
            const field = $$('[name]', form).find(f => f.name.toLowerCase() === name.toLowerCase() && f.type !== 'hidden' && f.offsetParent);
            if (!field) return general.push(message);
            const note = make('span', { className: 'bp-error', id: `${form.dataset.bpForm}-error-${i}`, textContent: message });
            field.setAttribute('aria-invalid', 'true');
            // The message comes first, then the hint the field may already have.
            field.setAttribute('aria-describedby', `${note.id} ${field.getAttribute('aria-describedby') || ''}`.trim());
            (field.closest('.bp-field, .bp-payments__cell, fieldset') || field.parentElement).append(note);
            first = first || field;
        });
        const box = $('[data-bp-form-error]', form);
        box.textContent = general.length ? general.join(' ') : 'Please check the fields marked in red.';
        box.hidden = false;
        if (first) first.focus();
        else box.scrollIntoView({ block: 'nearest' });
    };
    const failed = 'We could not send this. Nothing you typed is lost: please try again in a moment, or contact us.';
    const send = async form => {
        const reply = await fetch('/building-forms/token', { cache: 'no-store' });
        if (!reply.ok) throw new Error('token');
        const token = await reply.json();
        const data = new FormData(form);
        data.set(token.field, token.value);
        data.set('PageId', root.dataset.page);
        // "Other" isn't one of the parts.
        if (data.get('PartId') === 'other') data.delete('PartId');
        return fetch('/building-forms/' + form.dataset.bpForm, { method: 'POST', body: data });
    };
    $$('[data-bp-form]').forEach(form => form.addEventListener('submit', async event => {
        event.preventDefault();
        if (form.dataset.sending) return;
        clearErrors(form);
        const button = $('[type=submit]', form), label = button.textContent;
        form.dataset.sending = 'true';
        button.disabled = true;
        button.textContent = 'Sending…';
        try {
            const reply = await send(form);
            if (reply.ok) {
                const sent = $('[data-bp-sent]', form.parentElement);
                form.dispatchEvent(new CustomEvent('bp-sent'));
                form.hidden = true;
                sent.hidden = false;
                sent.focus();
            } else if (reply.status === 429) {
                showErrors(form, { '': 'Several forms were just sent from this connection. Nothing you typed is lost: please try again in 10 minutes.' });
            } else {
                const answer = await reply.json().catch(() => null);
                showErrors(form, answer && answer.errors ? answer.errors : { '': failed });
            }
        } catch {
            showErrors(form, { '': failed });
        } finally {
            delete form.dataset.sending;
            button.disabled = false;
            button.textContent = label;
        }
    }));

    /* ---------- Opening and closing ---------- */
    // A form that was sent starts empty the next time. One that wasn't keeps what was typed.
    const open = name => {
        const dialog = document.getElementById('bp-' + name);
        const form = $('[data-bp-form]', dialog);
        if (form && form.hidden) {
            form.reset();
            form.dispatchEvent(new CustomEvent('bp-reset'));
            form.hidden = false;
            $('[data-bp-sent]', dialog).hidden = true;
        }
        dialog.showModal();
        dialog.scrollTop = 0;
    };
    $$('[data-bp-dialog-close]').forEach(button => button.addEventListener('click', () => button.closest('dialog').close()));

    /* ---------- Give ---------- */
    const give = document.getElementById('bp-give'), pledge = $('form', give);
    const type = $('[name=Type]', pledge), part = $('[name=PartId]', pledge), partOther = $('[data-bp-part-other]', pledge);
    const monthly = $('[name=MonthlyAmount]', pledge), rowsBox = $('[data-bp-rows]', pledge), rowsNote = $('[data-bp-rows-note]', pledge);
    const maxRows = 12;
    let several = false, remembered = null;   // installments, and the rows to go back to

    const credit = yearly => Math.min(yearly, figures.threshold) * figures.low + Math.max(0, yearly - figures.threshold) * figures.high;
    const readRows = () => $$('.bp-payments__row', rowsBox).map(row => ({ amount: $('[type=number]', row).value, date: $('[type=date]', row).value }));
    const total = rows => rows.reduce((sum, row) => sum + number(row.amount), 0);

    const updateTax = () => {
        const isMonthly = type.value === 'Monthly', amount = isMonthly ? number(monthly.value) : total(readRows());
        // Not for installments: the credit depends on the years they are paid in.
        $('[data-bp-tax-hint]', pledge).hidden = amount <= 0 || several;
        const yearly = isMonthly ? amount * 12 : amount;
        $('[data-bp-tax-estimate]', pledge).replaceChildren(...(isMonthly
            ? ['After tax credits, it could cost you about ', make('strong', { textContent: whole((yearly - credit(yearly)) / 12) + ' a month' }), '.']
            : ['This could reduce your tax by about ', make('strong', { textContent: whole(credit(yearly)) }), '.']));
        $('[data-bp-monthly-total]', pledge).textContent = isMonthly && amount > 0
            ? `Total over ${figures.term % 12 ? figures.term + ' months' : figures.term / 12 + ' years'}: ${money(amount * figures.term)}` : '';
    };
    const updateRows = () => {
        const rows = readRows(), sum = total(rows);
        $('[data-bp-payments]', pledge).classList.toggle('bp-payments--several', several);
        $('[data-bp-rows-foot]', pledge).hidden = !several;
        $('[data-bp-add-row]', pledge).hidden = rows.length >= maxRows;
        $('[data-bp-rows-total]', pledge).textContent = sum > 0 ? `${rows.length} payments, ${money(sum)} in total` : '';
        updateTax();
    };
    const writeRows = rows => {
        rowsBox.replaceChildren(...rows.map((row, i) => {
            const field = (label, properties, wrap = input => input) => {
                const input = make('input', { required: true, ...properties });
                if (several) input.setAttribute('aria-label', `Payment ${i + 1}: ${properties.type === 'date' ? 'planned date' : 'amount'}`);
                return make('div', { className: 'bp-field bp-payments__cell' }, make('label', { htmlFor: input.id, textContent: label }), wrap(input));
            };
            const line = make('div', { className: 'bp-payments__row' },
                field(several ? `Payment ${i + 1}` : 'Amount',
                    { id: `bp-amount-${i}`, name: `Payments[${i}].Amount`, type: 'number', min: '1', step: '0.01', inputMode: 'decimal', value: row.amount, placeholder: type.value === 'Part' ? 'e.g. 5,000' : 'e.g. 500' },
                    input => make('span', { className: 'bp-money' }, make('span', { textContent: '$' }), input)),
                field(several ? 'Planned date' : 'Planned payment date',
                    { id: `bp-date-${i}`, name: `Payments[${i}].PlannedOn`, type: 'date', min: today, max: lastDay, value: row.date }));
            if (rows.length > 2) {
                line.classList.add('can-remove');
                const remove = make('button', { type: 'button', className: 'bp-payments__remove', textContent: '×' });
                remove.setAttribute('aria-label', `Remove payment ${i + 1}`);
                remove.addEventListener('click', () => {
                    rowsNote.hidden = true;
                    writeRows(readRows().filter((_, n) => n !== i));
                    $$('[type=number]', rowsBox)[Math.min(i, rows.length - 2)].focus();
                });
                line.append(remove);
            }
            return line;
        }));
        updateRows();
    };
    // Whole dollars. The last payment takes what is left.
    const split = (sum, count) => Array.from({ length: count }, (_, i) =>
        sum > 0 ? String(i < count - 1 ? Math.floor(sum / count) : Math.round((sum - Math.floor(sum / count) * (count - 1)) * 100) / 100) : '');

    // Switching between one payment and installments keeps the total. The installments are
    // remembered: they come back as they were, unless the amount or the date was changed meanwhile.
    const updateSchedule = () => {
        const wanted = type.value === 'Part' && $('[name=bp-schedule]:checked', pledge).value === 'installments';
        let rows = readRows();
        if (!rows.length) rows = [{ amount: '', date: '' }];
        rowsNote.hidden = true;
        if (wanted !== several) {
            several = wanted;
            if (!wanted) {
                const sum = total(rows);
                // Empty rows aren't worth going back to.
                remembered = rows.some(row => row.amount || row.date) ? { rows, sum, date: rows[0].date } : null;
                rows = [{ amount: sum ? String(sum) : '', date: rows[0].date }];
            } else if (!remembered) {
                const [once] = rows, parts = split(number(once.amount), 2);
                rows = [{ amount: parts[0], date: once.date }, { amount: parts[1], date: once.date && inRange(addMonths(once.date, 1)) }];
            } else {
                const [once] = rows, sum = number(once.amount);
                rows = remembered.rows.map(row => ({ ...row }));
                if (sum !== remembered.sum) {
                    split(sum, rows.length).forEach((amount, i) => { rows[i].amount = amount; });
                    rowsNote.textContent = `We split ${money(sum)} across your ${rows.length} payments. You can change the amounts.`;
                    rowsNote.hidden = sum <= 0;
                }
                if (once.date !== remembered.date) {
                    const days = once.date && remembered.date ? Math.round((parse(once.date) - parse(remembered.date)) / 864e5) : 0;
                    rows.forEach((row, i) => {
                        if (i === 0) { row.date = once.date; return; }
                        if (!row.date || !days) return;
                        const count = wholeMonths(remembered.date, row.date);   // a monthly schedule stays monthly
                        if (count !== null) { row.date = inRange(addMonths(once.date, count)); return; }
                        const moved = parse(row.date);
                        moved.setDate(moved.getDate() + days);
                        row.date = inRange(iso(moved));
                    });
                }
            }
        }
        writeRows(rows);
    };
    const updatePart = () => {
        const other = type.value === 'Part' && part.value === 'other';
        partOther.hidden = !other;
        $('textarea', partOther).required = other;
        $('textarea', partOther).disabled = !other;
    };
    const updateMethod = () => {
        const chosen = $('[name=PaymentMethod]:checked', pledge).value;
        $$('[data-bp-pay]', pledge).forEach(box => { box.hidden = box.dataset.bpPay !== chosen; });
    };
    // Fields of the other tabs are switched off, so they are neither required nor sent.
    const setTab = name => {
        clearErrors(pledge);
        type.value = name;
        $$('[data-bp-tab-button]', pledge).forEach(b => b.setAttribute('aria-pressed', b.dataset.bpTabButton === name));
        updateSchedule();
        $$('[data-bp-for]', pledge).forEach(section => {
            const shown = section.dataset.bpFor.split(' ').includes(name);
            section.hidden = !shown;
            $$('input, select, textarea', section).forEach(field => { field.disabled = !shown; });
        });
        monthly.required = name === 'Monthly';
        part.required = name === 'Part';
        updatePart();
    };
    $$('[data-bp-tab-button]', pledge).forEach(b => b.addEventListener('click', () => setTab(b.dataset.bpTabButton)));
    $$('[name=bp-schedule]', pledge).forEach(r => r.addEventListener('change', updateSchedule));
    $$('[name=PaymentMethod]', pledge).forEach(r => r.addEventListener('change', updateMethod));
    part.addEventListener('change', () => { updatePart(); if (part.value === 'other') $('textarea', partOther).focus(); });
    monthly.addEventListener('input', updateTax);
    rowsBox.addEventListener('input', () => { rowsNote.hidden = true; updateRows(); });
    $('[data-bp-add-row]', pledge).addEventListener('click', () => {
        const rows = readRows(), last = rows[rows.length - 1];
        rowsNote.hidden = true;
        const count = wholeMonths(rows[0].date, last.date);   // from the first date, so the 31st stays the 31st
        const next = count === null ? addMonths(last.date, 1) : addMonths(rows[0].date, count + 1);
        writeRows([...rows, { amount: last.amount, date: next && inRange(next) }]);
        $$('[type=number]', rowsBox).pop().focus();
    });

    // Only the name beside the chosen option is sent.
    const wallNames = $$('[data-bp-wall-name]', pledge);
    const updateWall = () => {
        const chosen = ($('[name=Recognition]:checked', pledge) || {}).value;
        wallNames.forEach(input => {
            const mine = input.dataset.bpWallName === chosen;
            input.required = mine;
            if (mine) input.name = 'WallName';
            else input.removeAttribute('name');
        });
        const tier = $('[data-bp-hide-tier]', pledge);
        tier.hidden = chosen === 'Anonymous';
        $('input', tier).disabled = tier.hidden;
    };
    $$('[name=Recognition]', pledge).forEach(r => r.addEventListener('change', updateWall));
    wallNames.forEach(input => input.addEventListener('input', () => {
        const option = $(`[name=Recognition][value=${input.dataset.bpWallName}]`, pledge);
        if (input.value && !option.checked) { option.checked = true; updateWall(); }
    }));
    pledge.addEventListener('bp-sent', () => {
        $$('[data-bp-sent-for]', give).forEach(e => { e.hidden = e.dataset.bpSentFor !== type.value; });
        const how = type.value === 'Monthly' ? null : $('[data-bp-pay]:not([hidden])', pledge);
        $('[data-bp-sent-instruction]', give).replaceChildren(...(how ? [...how.cloneNode(true).childNodes] : []));
    });
    const resetPledge = () => {
        several = false;
        remembered = null;
        rowsBox.replaceChildren();
        updateMethod();
        updateWall();
    };
    pledge.addEventListener('bp-reset', resetPledge);
    resetPledge();

    // The amount chosen in the monthly calculator on the page.
    const chosenMonthly = () => {
        const other = page.querySelector('[data-bp-other]'), choice = page.querySelector('[name=bp-monthly]:checked');
        return (other && number(other.value)) || (choice && +choice.value) || 100;
    };
    const openGive = (tab, { amount, partId } = {}) => {
        open('give');
        setTab(tab);
        if (tab === 'Monthly') monthly.value = amount || chosenMonthly();
        else if (amount) $('[type=number]', rowsBox).value = amount;
        if (partId) { part.value = partId; updatePart(); }
        updateRows();
    };

    /* ---------- Impact calculator ---------- */
    const impact = document.getElementById('bp-impact'), amountInput = document.getElementById('bp-impact-amount');
    const kinds = {
        Monthly: { label: 'Monthly amount', start: 100, quick: [25, 50, 100, 250], suffix: '/mo', hint: `a month, for ${figures.months} months starting ${figures.firstMonth}` },
        AnyTime: { label: 'Donation amount', start: 1000, quick: [500, 1000, 5000, 10000], suffix: '', hint: 'given once, before the target date' }
    };
    let kind = 'Monthly';
    const share = amount => (figures.goal > 0 ? (amount / figures.goal * 100).toFixed(1) : '0') + '% of goal';
    const updateImpact = () => {
        const amount = number(amountInput.value), added = kind === 'Monthly' ? amount * figures.months : amount;
        const after = figures.forecast + added, set = (name, text) => { $(`[data-bp-impact-${name}]`, impact).textContent = text; };
        $$('[data-bp-impact-quick] button', impact).forEach(b => b.setAttribute('aria-pressed', +b.value === amount));
        set('before', whole(figures.forecast));
        set('before-share', share(figures.forecast));
        set('after', whole(after));
        set('after-share', share(after));
        $('[data-bp-impact-box]', impact).classList.toggle('is-changed', added > 0);

        const bar = $('[data-bp-impact-bar]', impact), scale = Math.max(figures.goal, after) || 1;
        [figures.received, figures.toCome, added].forEach((value, i) => {
            // Your donation is always visible, however small.
            bar.children[i].style.width = Math.max(i === 2 && value > 0 ? 0.8 : 0, value / scale * 100) + '%';
        });
        bar.setAttribute('aria-label', `${whole(after)} projected by ${figures.target}, of a ${whole(figures.goal)} goal.`);

        const plus = make('b', { textContent: money(added) }), strong = text => make('strong', { textContent: text });
        $('[data-bp-impact-result]', impact).replaceChildren(...(added <= 0
            ? [`Enter an amount to see what it adds by ${figures.target}.`]
            : kind === 'Monthly'
                ? ['Your ', strong(money(amount) + ' a month'), ' adds ', plus, ` by ${figures.target} (${figures.months} monthly donations).`]
                : ['Your donation of ', strong(money(amount)), ' adds ', plus, ' to the projected total.']));
        const families = 50, extra = [];
        if (added > 0 && figures.needed > 0)
            extra.push('That is ', strong((Math.min(added, figures.needed) / figures.needed * 100).toFixed(1) + '%'), ` of the ${whole(figures.needed)} still needed. `);
        if (added > 0)
            extra.push(`If ${families} families gave the same, together you would add `, strong(money(added * families)), '.');
        $('[data-bp-impact-extra]', impact).replaceChildren(...extra);
        $('[data-bp-impact-pledge]', impact).disabled = added <= 0;
    };
    const setKind = (name, amount) => {
        kind = name;
        const { label, start, quick, suffix, hint } = kinds[name];
        amountInput.value = amount || start;
        $$('[data-bp-impact-kind]', impact).forEach(b => b.setAttribute('aria-pressed', b.dataset.bpImpactKind === name));
        $('[data-bp-impact-label]', impact).textContent = label;
        $('[data-bp-impact-hint]', impact).textContent = hint;
        $('[data-bp-impact-quick]', impact).replaceChildren(...quick.map(value =>
            make('button', { type: 'button', value, textContent: money(value) + suffix })));
        updateImpact();
    };
    // On touch screens the keyboard would cover the results, so it opens only on a tap.
    const touch = matchMedia('(pointer: coarse)');
    const focusAmount = () => { if (!touch.matches) { amountInput.focus(); amountInput.select(); } };
    const fitToKeyboard = () => {
        const view = window.visualViewport, typing = impact.open && touch.matches && document.activeElement === amountInput;
        impact.classList.toggle('is-typing', typing);
        const keyboard = typing && view && window.innerHeight - view.height > 120;
        Object.assign(impact.style, keyboard
            ? { top: view.offsetTop + 8 + 'px', bottom: 'auto', marginTop: '0', maxHeight: view.height - 16 + 'px' }
            : { top: '', bottom: '', marginTop: '', maxHeight: '' });
    };
    if (window.visualViewport) ['resize', 'scroll'].forEach(e => visualViewport.addEventListener(e, fitToKeyboard));
    amountInput.addEventListener('focus', fitToKeyboard);
    amountInput.addEventListener('blur', () => setTimeout(fitToKeyboard, 50));
    amountInput.addEventListener('keydown', e => { if (e.key === 'Enter' && touch.matches) amountInput.blur(); });
    impact.addEventListener('close', fitToKeyboard);
    amountInput.addEventListener('input', updateImpact);
    $$('[data-bp-impact-kind]', impact).forEach(b => b.addEventListener('click', () => { setKind(b.dataset.bpImpactKind); focusAmount(); }));
    $('[data-bp-impact-quick]', impact).addEventListener('click', e => {
        const button = e.target.closest('button');
        if (button) { amountInput.value = button.value; updateImpact(); }
    });
    $('[data-bp-impact-pledge]', impact).addEventListener('click', () => {
        const amount = amountInput.value;
        impact.close();
        openGive(kind, { amount });
    });

    /* ---------- Campaign ---------- */
    const campaign = $('[data-bp-form=campaign]');
    const [revenue, costs, net] = ['ExpectedRevenue', 'ExpectedCosts', 'ExpectedNet'].map(name => $(`[name=${name}]`, campaign));
    const netNote = $('[data-bp-net-note]', campaign), netText = netNote.textContent;
    [revenue, costs].forEach(input => input.addEventListener('input', () => {
        if (!revenue.value && !costs.value) return;
        const result = Math.max(0, Math.round((number(revenue.value) - number(costs.value)) * 100) / 100);
        net.value = result;
        netNote.textContent = `Net revenue = ${money(number(revenue.value))} revenue − ${money(number(costs.value))} costs = ${money(result)}.`;
    }));
    const eventDate = $('[name=EventDate]', campaign), eventNote = $('[data-bp-event-note]', campaign), eventText = eventNote.textContent;
    eventDate.min = today;
    eventDate.max = lastDay;
    eventDate.addEventListener('input', () => {
        eventNote.textContent = eventDate.value && eventDate.validity.valid
            ? `We will plan on receiving the proceeds about a month later, around ${longDate(addMonths(eventDate.value, 1))}.` : eventText;
    });
    const otherSupport = $('[data-bp-other-support]', campaign), otherBox = $('[data-bp-other-support-box]', campaign);
    const updateOther = () => {
        otherBox.hidden = !otherSupport.checked;
        Object.assign($('textarea', otherBox), { required: otherSupport.checked, disabled: !otherSupport.checked });
    };
    otherSupport.addEventListener('change', () => { updateOther(); if (otherSupport.checked) $('textarea', otherBox).focus(); });
    campaign.addEventListener('bp-reset', () => { updateOther(); netNote.textContent = netText; eventNote.textContent = eventText; });
    updateOther();

    /* ---------- Offer of help ---------- */
    const choices = $$('[data-bp-help-choices] input');
    const checkChoices = () => choices[0].setCustomValidity(choices.some(c => c.checked) ? '' : 'Please choose at least one way to help.');
    choices.forEach(choice => choice.addEventListener('change', checkChoices));

    /* ---------- The buttons on the page ---------- */
    page.addEventListener('click', event => {
        const button = event.target.closest('[data-bp-dialog]');
        if (!button) return;
        const name = button.dataset.bpDialog;
        if (name === 'give') {
            openGive(button.dataset.bpTab, { partId: button.dataset.bpPart });
        } else if (name === 'impact') {
            setKind('Monthly', 'bpChosen' in button.dataset ? chosenMonthly() : 0);
            open('impact');
            focusAmount();
        } else {
            open(name);
            if (name === 'help-offer') {
                if ('bpGrants' in button.dataset) choices[0].checked = true;
                checkChoices();
            }
        }
    });

    // On phones the hero's buttons are in a bar that shows once the hero is out of view.
    const hero = page.querySelector('.bp-hero'), bottom = page.querySelector('[data-bp-bottom]');
    if ('IntersectionObserver' in window)
        new IntersectionObserver(([entry]) => bottom.classList.toggle('is-shown', !entry.isIntersecting && entry.boundingClientRect.top < 0)).observe(hero);
    else bottom.classList.add('is-shown');
})();
