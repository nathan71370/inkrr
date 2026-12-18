// A drop-down list without any framework, in place of <select>: the closed field looks the same, but the open list is
// drawn in the theme instead of by the browser (it comes up from the bottom of the screen on a phone).
// The value is a string, like a <select>'s, so it replaces one without touching the data.
// Focus never leaves the button: the list is driven from it, which keeps it working inside a focus trap.
/** Index of the next option that can be picked from `from` in that direction, or `from` when there is none. */
export function stepOption(options, from, direction) {
    for (let i = from + direction; i >= 0 && i < options.length; i += direction)
        if (!options[i].disabled)
            return i;
    return from;
}
/** First (direction 1) or last (direction -1) option that can be picked; -1 when none can. */
export function edgeOption(options, direction) {
    const start = direction === 1 ? -1 : options.length;
    const hit = stepOption(options, start, direction);
    return hit === start ? -1 : hit;
}
const fold = (text) => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
/**
 * The option reached by typing `typed`, looking after `from` first and wrapping round; -1 when nothing starts with it.
 * One letter typed again and again walks through the options that start with it. Accents and case do not count.
 */
export function typeAhead(options, typed, from) {
    const text = fold(typed);
    if (!text)
        return -1;
    const same = [...text].every((c) => c === text[0]);
    const tries = same && text.length > 1 ? [text[0]] : [text];
    for (const wanted of tries) {
        // While a word is being typed the current option stays if it still matches; a repeated letter moves on.
        const start = same ? from + 1 : Math.max(from, 0);
        for (let n = 0; n < options.length; n++) {
            const i = (start + n) % options.length;
            if (!options[i].disabled && fold(options[i].label).startsWith(wanted))
                return i;
        }
    }
    return -1;
}
/** The chevron of the closed field, for pages written without React. */
export const SELECT_ICON = '<svg class="select-chevron" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';
const CHECK = '<svg class="select-check" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
let serial = 0;
/**
 * Turns `<span class="select-field"></span>` into the drop-down list (button, list).
 * A `button.select-open` already inside the host is reused (that is how the React component renders on the server).
 */
export function bindSelect(host, options = {}) {
    const uid = `inkrr-select-${++serial}`;
    const opts = { ...options };
    let value = opts.value ?? '';
    let open = false;
    /** The option the arrow keys are on. */
    let cursor = -1;
    let wrap = null;
    let typed = '';
    let typedAt = 0;
    host.classList.add('select-field');
    let button = host.querySelector('button.select-open');
    if (!button) {
        button = document.createElement('button');
        button.type = 'button';
        button.className = 'select-open';
        button.innerHTML = `<span class="select-value"></span>${SELECT_ICON}`;
        host.append(button);
    }
    const opener = button;
    const shown = opener.querySelector('.select-value');
    let hidden = host.querySelector('input[type="hidden"]');
    opener.setAttribute('role', 'combobox');
    opener.setAttribute('aria-haspopup', 'listbox');
    opener.setAttribute('aria-expanded', 'false');
    const list = () => opts.options ?? [];
    const indexOf = (v) => list().findIndex((o) => o.value === v);
    const narrow = () => window.matchMedia('(max-width: 760px)').matches;
    const dress = () => {
        const current = list()[indexOf(value)];
        shown.textContent = current ? current.label : opts.placeholder ?? '';
        shown.toggleAttribute('data-placeholder', !current);
        opener.disabled = !!opts.disabled;
        if (opts.name) {
            if (!hidden) {
                hidden = document.createElement('input');
                hidden.type = 'hidden';
                host.append(hidden);
            }
            hidden.name = opts.name;
            hidden.value = value;
        }
    };
    const place = () => {
        const pop = wrap?.lastElementChild;
        if (!pop)
            return;
        if (narrow()) {
            pop.style.left = pop.style.top = pop.style.minWidth = pop.style.maxHeight = '';
            return;
        }
        const box = opener.getBoundingClientRect();
        pop.style.minWidth = `${box.width}px`;
        const room = window.innerHeight - 16;
        pop.style.maxHeight = `${Math.min(320, room)}px`;
        const w = pop.offsetWidth, h = pop.offsetHeight;
        const below = box.bottom + 6 + h <= window.innerHeight - 8;
        const top = below || box.top - 6 - h < 8 ? Math.min(box.bottom + 6, Math.max(8, window.innerHeight - 8 - h)) : box.top - 6 - h;
        pop.style.left = `${Math.max(8, Math.min(box.left, window.innerWidth - 8 - w))}px`;
        pop.style.top = `${top}px`;
    };
    const paint = () => {
        if (!wrap)
            return;
        const pop = wrap.lastElementChild;
        const label = opener.getAttribute('aria-label') ?? opener.getAttribute('aria-labelledby');
        if (label)
            pop.setAttribute(opener.hasAttribute('aria-label') ? 'aria-label' : 'aria-labelledby', label);
        pop.replaceChildren(...list().flatMap((option, i) => {
            const item = document.createElement('li');
            item.className = 'select-option';
            item.id = `${uid}-${i}`;
            item.setAttribute('role', 'option');
            item.setAttribute('aria-selected', String(option.value === value));
            item.dataset.index = String(i);
            if (option.disabled)
                item.setAttribute('aria-disabled', 'true');
            if (i === cursor)
                item.setAttribute('data-cursor', '');
            const text = document.createElement('span');
            text.textContent = option.label;
            item.append(text);
            if (option.value === value)
                item.insertAdjacentHTML('beforeend', CHECK);
            if (!option.group || option.group === list()[i - 1]?.group)
                return [item];
            const heading = document.createElement('li');
            heading.className = 'select-group';
            heading.setAttribute('role', 'presentation');
            heading.textContent = option.group;
            return [heading, item];
        }));
        if (cursor >= 0) {
            opener.setAttribute('aria-activedescendant', `${uid}-${cursor}`);
            // Keeps the option under the keys in sight without moving the page (the list is the only thing that scrolls).
            const item = pop.querySelector(`[data-index="${cursor}"]`);
            if (item.offsetTop < pop.scrollTop)
                pop.scrollTop = item.offsetTop;
            else if (item.offsetTop + item.offsetHeight > pop.scrollTop + pop.clientHeight)
                pop.scrollTop = item.offsetTop + item.offsetHeight - pop.clientHeight;
        }
        else
            opener.removeAttribute('aria-activedescendant');
        place();
    };
    const close = () => {
        if (!open)
            return;
        open = false;
        cursor = -1;
        wrap?.remove();
        wrap = null;
        opener.setAttribute('aria-expanded', 'false');
        opener.removeAttribute('aria-controls');
        opener.removeAttribute('aria-activedescendant');
        window.removeEventListener('scroll', onScroll, true);
        window.removeEventListener('resize', place);
        document.removeEventListener('mousedown', onOutside, true);
    };
    const commit = (v) => {
        if (v === value)
            return;
        value = v;
        dress();
        opts.onChange?.(v);
    };
    const pick = (i) => {
        const option = list()[i];
        if (!option || option.disabled)
            return;
        close();
        commit(option.value);
    };
    const onPopClick = (event) => {
        const target = event.target;
        if (target.classList.contains('select-scrim')) {
            close();
            return;
        }
        const item = target.closest('.select-option');
        if (item)
            pick(Number(item.dataset.index));
    };
    const onPopMove = (event) => {
        const item = event.target.closest('.select-option');
        const i = item ? Number(item.dataset.index) : -1;
        if (i < 0 || i === cursor || list()[i]?.disabled)
            return;
        wrap?.querySelector('[data-cursor]')?.removeAttribute('data-cursor');
        cursor = i;
        item.setAttribute('data-cursor', '');
        opener.setAttribute('aria-activedescendant', `${uid}-${i}`);
    };
    // The page scrolling under the list moves the field: the list follows. Scrolling inside the list is its own business.
    function onScroll(event) {
        if (wrap && event.target instanceof Node && wrap.contains(event.target))
            return;
        place();
    }
    function onOutside(event) {
        const target = event.target;
        if (!host.contains(target) && !wrap?.contains(target))
            close();
    }
    const show = () => {
        if (open || opts.disabled || list().length === 0)
            return;
        open = true;
        const current = indexOf(value);
        cursor = current >= 0 && !list()[current].disabled ? current : edgeOption(list(), 1);
        wrap = document.createElement('div');
        wrap.className = 'select-pop-wrap';
        wrap.innerHTML = `<div class="select-scrim"></div><ul class="select-pop" role="listbox" id="${uid}"></ul>`;
        // The button keeps the focus: nothing in the list takes it.
        wrap.addEventListener('mousedown', (event) => event.preventDefault());
        wrap.addEventListener('click', onPopClick);
        wrap.addEventListener('mousemove', onPopMove);
        document.body.append(wrap);
        opener.setAttribute('aria-expanded', 'true');
        opener.setAttribute('aria-controls', uid);
        window.addEventListener('scroll', onScroll, true);
        window.addEventListener('resize', place);
        document.addEventListener('mousedown', onOutside, true);
        paint();
    };
    const moveCursor = (to) => {
        if (to < 0)
            return;
        cursor = to;
        paint();
    };
    const onKey = (event) => {
        if (event.altKey || event.ctrlKey || event.metaKey)
            return;
        const { key } = event;
        if (key === 'ArrowDown' || key === 'ArrowUp') {
            event.preventDefault();
            if (!open)
                show();
            else
                moveCursor(stepOption(list(), cursor, key === 'ArrowDown' ? 1 : -1));
        }
        else if (open && (key === 'Home' || key === 'End')) {
            event.preventDefault();
            moveCursor(edgeOption(list(), key === 'Home' ? 1 : -1));
        }
        else if (key === 'Enter' || key === ' ') {
            // A space while a word is being typed belongs to the word ("En cours").
            if (key === ' ' && typed && Date.now() - typedAt < 700) {
                event.preventDefault();
                typeLetter(' ');
                return;
            }
            event.preventDefault();
            if (open)
                pick(cursor);
            else
                show();
        }
        else if (open && key === 'Escape') {
            // Only the list closes, not the sheet or dialog around the field.
            event.preventDefault();
            event.stopPropagation();
            close();
        }
        else if (key.length === 1) {
            typeLetter(key);
        }
    };
    function typeLetter(letter) {
        const now = Date.now();
        typed = now - typedAt < 700 ? typed + letter : letter;
        typedAt = now;
        const hit = typeAhead(list(), typed, open ? cursor : indexOf(value));
        if (hit < 0)
            return;
        // Closed, typing picks straight away, as a native list does.
        if (open)
            moveCursor(hit);
        else
            commit(list()[hit].value);
    }
    // A click on the button itself is a mousedown inside the host: onOutside leaves it alone and this toggles.
    const onClick = () => { if (open)
        close();
    else
        show(); };
    const onBlur = () => close();
    // Firefox clicks a button when the space bar comes back up, even after its keydown was handled: that click would close the list again.
    const onKeyUp = (event) => { if (event.key === ' ')
        event.preventDefault(); };
    dress();
    opener.addEventListener('click', onClick);
    opener.addEventListener('keydown', onKey);
    opener.addEventListener('blur', onBlur);
    opener.addEventListener('keyup', onKeyUp);
    return {
        update(next) {
            Object.assign(opts, next);
            if (next.value !== undefined)
                value = next.value;
            dress();
            if (opts.disabled)
                close();
            if (open) {
                if (cursor >= list().length)
                    cursor = edgeOption(list(), 1);
                paint();
            }
        },
        destroy() {
            close();
            opener.removeEventListener('click', onClick);
            opener.removeEventListener('keydown', onKey);
            opener.removeEventListener('blur', onBlur);
            opener.removeEventListener('keyup', onKeyUp);
        },
    };
}
