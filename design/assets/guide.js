// Builds the sidebar from one list so every page shares it.
// To add a page: create the HTML file, then add it to NAV.
(function () {
    var NAV = [
        ['Start', [['index.html', 'Overview'], ['accessibility.html', 'Accessibility']]],
        ['Brand', [['colors.html', 'Colors'], ['logo.html', 'Logos'], ['imagery.html', 'Photography and imagery'], ['writing.html', 'Writing and voice']]],
        ['Foundations', [['typography.html', 'Typography'], ['icons.html', 'Icons'], ['motion.html', 'Motion'], ['layout.html', 'Corners, depth, spacing']]],
        ['Components', [['buttons.html', 'Buttons and links'], ['cards.html', 'Cards'], ['forms.html', 'Forms'], ['badges.html', 'Badges and notices'], ['tables.html', 'Tables'], ['navigation.html', 'Navigation'], ['disclosure.html', 'Accordions, tabs, dialogs'], ['states.html', 'Loading, empty, error']]],
        ['Website', [['sections.html', 'Sections'], ['pages.html', 'Pages'], ['events.html', 'Events'], ['messages.html', 'Messages and series'], ['people.html', 'People and staff']]]
    ];
    var nav = document.querySelector('[data-sidebar]');
    if (!nav) return;
    var here = location.pathname.split('/').pop() || 'index.html';
    nav.innerHTML = NAV.map(function (group) {
        return '<div class="sidebar-group"><p>' + group[0] + '</p><ul>' + group[1].map(function (item) {
            var current = item[0] === here ? ' aria-current="page"' : '';
            return '<li><a href="./' + item[0] + '"' + current + '>' + item[1] + '</a></li>';
        }).join('') + '</ul></div>';
    }).join('');
})();

// Copies a swatch's hex code (data-copy) or a file's text, such as a logo SVG (data-copy-src).
// Files are fetched up front so the copy runs inside the click; the execCommand fallback
// (used where the Clipboard API is blocked, e.g. plain http) needs that user gesture.
    (function () {
        var status = document.getElementById('copy-status');
        function copy(text) {
            if (navigator.clipboard && window.isSecureContext) {
                return navigator.clipboard.writeText(text).catch(function () { return fallback(text); });
            }
            return Promise.resolve(fallback(text));
        }
        function fallback(text) {
            var area = document.createElement('textarea');
            area.value = text;
            area.setAttribute('readonly', '');
            area.style.position = 'fixed';
            area.style.opacity = '0';
            document.body.appendChild(area);
            area.select();
            var ok = document.execCommand('copy');
            area.remove();
            if (!ok) throw new Error('copy failed');
        }
        document.querySelectorAll('[data-copy-src]').forEach(function (button) {
            fetch(button.dataset.copySrc).then(function (response) {
                if (!response.ok) throw new Error(response.status);
                return response.text();
            }).then(function (text) { button.dataset.copy = text; }, function () {});
        });
        // Feedback goes to the button's own [data-copied] label (swatches) or, without one,
        // to its data-tip hover text (logos). Screen readers hear the live status line.
        document.querySelectorAll('[data-copy], [data-copy-src]').forEach(function (button) {
            var label = button.querySelector('[data-copied]');
            var tip = button.dataset.tip;
            var timer;
            function show(message) {
                if (label) label.textContent = message;
                else button.dataset.tip = message || tip;
            }
            button.addEventListener('click', function () {
                var text = button.dataset.copy;
                var name = button.dataset.copySrc ? button.dataset.copySrc.split('/').pop() : text;
                (text ? copy(text) : Promise.reject(new Error('not loaded'))).then(function () {
                    show('Copied');
                    status.textContent = name + ' copied';
                }, function () {
                    show('Copy failed');
                }).finally(function () {
                    clearTimeout(timer);
                    timer = setTimeout(function () { show(''); }, 1500);
                });
            });
        });
    })();

// Logo versions. A .logo-variants group of chips (aria-pressed) sits in each multi-version
// logo card; pressing one points the card's copy button, preview, and details at that file.
// Each version's SVG is fetched up front so the copy still runs inside the click.
(function () {
    var texts = {};
    document.querySelectorAll('.logo-variant').forEach(function (chip) {
        var src = chip.dataset.src;
        if (src in texts) return;
        texts[src] = null;
        fetch(src).then(function (response) {
            if (!response.ok) throw new Error(response.status);
            return response.text();
        }).then(function (text) {
            texts[src] = text;
            // A card switched before this file arrived gets it now.
            document.querySelectorAll('.logo-stage').forEach(function (stage) {
                if (stage.dataset.copySrc === src && !stage.dataset.copy) stage.dataset.copy = text;
            });
        }, function () {});
    });
    document.querySelectorAll('.logo-variants').forEach(function (group) {
        var card = group.closest('li');
        var stage = card.querySelector('.logo-stage');
        var preview = stage.querySelector('img');
        var name = card.querySelector('[data-variant-name]');
        var file = card.querySelector('[data-variant-file]');
        var date = card.querySelector('[data-variant-date]');
        group.addEventListener('click', function (event) {
            var chip = event.target.closest('.logo-variant');
            if (!chip || chip.getAttribute('aria-pressed') === 'true') return;
            group.querySelectorAll('.logo-variant').forEach(function (other) {
                other.setAttribute('aria-pressed', String(other === chip));
            });
            stage.classList.remove('logo-stage--white', 'logo-stage--muted', 'logo-stage--dark');
            chip.classList.forEach(function (c) { if (c.indexOf('logo-stage--') === 0) stage.classList.add(c); });
            stage.dataset.copySrc = chip.dataset.src;
            if (texts[chip.dataset.src]) stage.dataset.copy = texts[chip.dataset.src];
            else delete stage.dataset.copy;
            stage.setAttribute('aria-label', chip.dataset.label);
            preview.src = chip.dataset.src;
            preview.width = chip.dataset.width;
            preview.height = chip.dataset.height;
            name.textContent = chip.getAttribute('aria-label');
            file.textContent = chip.dataset.file;
            date.dateTime = chip.dataset.date;
            date.textContent = chip.dataset.dateLabel;
        });
    });
})();

// Proposed / Current switch. Buttons with data-view-set change data-view on the nearest [data-view].
(function () {
    document.querySelectorAll('[data-view-set]').forEach(function (button) {
        var scope = button.closest('[data-view]');
        if (!scope) return;
        button.addEventListener('click', function () {
            scope.dataset.view = button.dataset.viewSet;
            // Several switch groups can share one scope, so match by value, not by element.
            scope.querySelectorAll('[data-view-set]').forEach(function (other) {
                other.setAttribute('aria-pressed', String(other.dataset.viewSet === button.dataset.viewSet));
            });
        });
    });
})();

// Responsive preview. Markup: [data-vp] > .vp-stage > .vp-screen > .vp-frame > content,
// with an optional .vp-tools element (extra buttons) anywhere inside [data-vp].
// data-vp-width sets the starting width in px. The screen is drawn at its real width and
// scaled to fit, never above MAX_SCALE; the handle on its right edge resizes it (drag, or arrow keys with Shift for 100px).
(function () {
    var BREAKPOINTS = [['xs', 375], ['sm', 640], ['md', 768], ['lg', 1024], ['xl', 1280], ['2xl', 1536], ['3xl', 1920], ['4xl', 2560], ['5xl', 3440]];
    // The device each breakpoint stands for, shown above its buttons and in the readout.
    var DEVICES = [['Phone', ['xs']], ['Tablet', ['sm', 'md']], ['Laptop', ['lg', 'xl']], ['Desktop', ['2xl', '3xl']], ['Ultrawide', ['4xl', '5xl']]];
    var MIN = 320;
    var MAX = 3840;
    var FRAME = 1920;
    var HANDLE = 16;
    var MAX_SCALE = 0.75; // even narrow windows are zoomed out, so the preview reads as a preview

    function breakpointName(width) {
        var name = 'xs';
        BREAKPOINTS.forEach(function (bp) { if (bp[1] >= 640 && width >= bp[1]) name = bp[0]; });
        return name;
    }
    function deviceName(breakpoint) {
        var match = DEVICES.filter(function (device) { return device[1].indexOf(breakpoint) !== -1; })[0];
        return match ? match[0].toLowerCase() : '';
    }

    document.querySelectorAll('[data-vp]').forEach(function (vp) {
        var stage = vp.querySelector('.vp-stage');
        var screen = vp.querySelector('.vp-screen');
        if (!stage || !screen) return;
        var width = Number(vp.dataset.vpWidth) || 1280;
        var scale = 1;
        var offset = 0;
        var bezel = parseFloat(getComputedStyle(vp).getPropertyValue('--vp-bezel')) || 0;

        var bar = document.createElement('div');
        bar.className = 'vp-bar';
        bar.setAttribute('role', 'group');
        bar.setAttribute('aria-label', 'Preview width');
        var groups = {};
        DEVICES.forEach(function (device) {
            var group = document.createElement('div');
            group.className = 'vp-device';
            var label = document.createElement('span');
            label.className = 'vp-device-label';
            label.textContent = device[0];
            var row = document.createElement('div');
            row.className = 'vp-device-buttons';
            group.appendChild(label);
            group.appendChild(row);
            bar.appendChild(group);
            device[1].forEach(function (name) { groups[name] = row; });
        });
        var buttons = BREAKPOINTS.map(function (bp) {
            var button = document.createElement('button');
            button.type = 'button';
            button.innerHTML = bp[0] + '<small>' + bp[1] + '</small>';
            button.setAttribute('aria-label', bp[0] + ', ' + deviceName(bp[0]) + ', ' + bp[1] + ' pixels' + (bp[1] === FRAME ? ', where the page frame stops' : ''));
            button.addEventListener('click', function () { setWidth(bp[1]); });
            groups[bp[0]].appendChild(button);
            return button;
        });
        var tools = vp.querySelector('.vp-tools');
        if (tools) bar.appendChild(tools);
        var readout = document.createElement('span');
        readout.className = 'vp-readout';
        readout.setAttribute('aria-live', 'polite');
        bar.appendChild(readout);
        stage.parentNode.insertBefore(bar, stage);

        var handle = document.createElement('div');
        handle.className = 'vp-handle';
        handle.tabIndex = 0;
        handle.setAttribute('role', 'slider');
        handle.setAttribute('aria-label', 'Preview width in pixels');
        handle.setAttribute('aria-valuemin', MIN);
        handle.setAttribute('aria-valuemax', MAX);
        stage.appendChild(handle);

        function layout() {
            var available = Math.max(stage.clientWidth - HANDLE - 2 * bezel, 1);
            scale = Math.min(MAX_SCALE, available / width);
            screen.style.width = width + 'px';
            screen.style.transform = scale < 1 ? 'scale(' + scale + ')' : '';
            screen.style.setProperty('--vp-scale', scale);
            // A window narrower than the column sits in the middle, like a device preview.
            offset = Math.max(0, (available - width * scale) / 2);
            screen.style.marginLeft = offset + 'px';
            var height = Math.ceil(screen.offsetHeight * scale);
            height += 2 * bezel;
            if (stage.style.height !== height + 'px') stage.style.height = height + 'px';
            handle.style.left = (2 * bezel + offset + width * scale) + 'px';
            handle.setAttribute('aria-valuenow', width);
            var name = breakpointName(width);
            var text = width + 'px · ' + name + ' · ' + deviceName(name);
            if (width > FRAME) text += ' · frame stops at ' + FRAME + 'px';
            text += ' · shown at ' + Math.round(scale * 100) + '%';
            readout.textContent = text;
            handle.setAttribute('aria-valuetext', text);
            buttons.forEach(function (button, i) {
                button.setAttribute('aria-pressed', String(BREAKPOINTS[i][1] === width));
            });
        }
        function setWidth(next) {
            width = Math.round(Math.min(MAX, Math.max(MIN, next)));
            layout();
        }

        // Drag in screen pixels, converted to preview pixels at the current scale. While the window is
        // centered it grows on both sides, so each pixel of drag adds two screen pixels; past the column width the
        // handle stays at the edge and the preview shrinks instead.
        var lastX = null;
        var exact = width;
        handle.addEventListener('pointerdown', function (event) {
            lastX = event.clientX;
            exact = width;
            try { handle.setPointerCapture(event.pointerId); } catch (error) { /* synthetic events have no capture */ }
            event.preventDefault();
        });
        handle.addEventListener('pointermove', function (event) {
            if (lastX === null) return;
            var perPixel = (offset > 0 ? 2 : 1) / scale;
            exact = Math.min(MAX, Math.max(MIN, exact + (event.clientX - lastX) * perPixel));
            lastX = event.clientX;
            setWidth(exact);
        });
        function stop() { lastX = null; }
        handle.addEventListener('pointerup', stop);
        handle.addEventListener('pointercancel', stop);
        handle.addEventListener('keydown', function (event) {
            var step = event.shiftKey ? 100 : 10;
            var keys = { ArrowLeft: -step, ArrowDown: -step, ArrowRight: step, ArrowUp: step };
            if (event.key in keys) setWidth(width + keys[event.key]);
            else if (event.key === 'Home') setWidth(MIN);
            else if (event.key === 'End') setWidth(MAX);
            else return;
            event.preventDefault();
        });

        if ('ResizeObserver' in window) new ResizeObserver(layout).observe(stage);
        if ('ResizeObserver' in window) new ResizeObserver(layout).observe(screen);
        document.fonts && document.fonts.ready.then(layout);
        layout();
    });
})();
