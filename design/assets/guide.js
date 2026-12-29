// Builds the sidebar from one list so every page shares it.
// To add a page: create the HTML file, then add it to NAV.
(function () {
    var NAV = [
        ['Start', [['index.html', 'Overview'], ['accessibility.html', 'Accessibility']]],
        ['Brand', [['colors.html', 'Colors'], ['logo.html', 'Logos'], ['imagery.html', 'Photography and imagery'], ['writing.html', 'Writing and voice']]],
        ['Foundations', [['typography.html', 'Typography'], ['icons.html', 'Icons'], ['motion.html', 'Motion'], ['layout.html', 'Corners, depth, spacing']]],
        ['Components', [['buttons.html', 'Buttons and links'], ['cards.html', 'Cards and lists'], ['forms.html', 'Forms'], ['badges.html', 'Badges and notices'], ['tables.html', 'Tables'], ['navigation.html', 'Navigation'], ['disclosure.html', 'Accordions, tabs, dialogs'], ['states.html', 'Loading, empty, error']]],
        ['Website', [['sections.html', 'Sections'], ['pages.html', 'Pages']]]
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
        // Feedback goes to the button's data-tip hover text and, if it has one, its own
        // [data-copied] label (swatches). Screen readers hear the live status line.
        document.querySelectorAll('[data-copy], [data-copy-src]').forEach(function (button) {
            var label = button.querySelector('[data-copied]');
            var tip = button.dataset.tip;
            var timer;
            function show(message) {
                if (label) label.textContent = message;
                if (tip) button.dataset.tip = message || tip;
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

// Logo cards. Each logo preview (button.logo-stage[data-src]) and each card's download and copy
// buttons run the page-wide action from the [data-logo-click] menu: copy or download as SVG, PNG,
// or JPG. Chips in a .logo-variants group switch a card between versions. Every SVG is fetched up
// front so copies run inside the click, which the clipboard needs.
(function () {
    var menu = document.querySelector('[data-logo-click]');
    if (!menu) return;
    var KEY = 'hg-logo-click-v1';
    var LONG_SIDE = 2048;
    var TYPES = { svg: 'image/svg+xml', png: 'image/png', jpg: 'image/jpeg' };
    var status = document.getElementById('copy-status');
    var texts = {};

    function load(src) {
        if (src in texts) return;
        texts[src] = null;
        fetch(src).then(function (response) {
            if (!response.ok) throw new Error(response.status);
            return response.text();
        }).then(function (text) { texts[src] = text; }, function () {});
    }
    document.querySelectorAll('button.logo-stage[data-src]').forEach(function (stage) { load(stage.dataset.src); });
    document.querySelectorAll('.logo-variant').forEach(function (chip) { load(chip.dataset.src); });

    function setting() {
        var parts = menu.value.split('-');
        return { verb: parts[0], format: parts[1] };
    }
    function label(verb, format) {
        return (verb === 'copy' ? 'Copy ' : 'Download ') + format.toUpperCase();
    }
    // Point every preview tip and card button at the current setting.
    function apply() {
        var now = setting();
        document.querySelectorAll('button.logo-stage[data-src]').forEach(function (stage) {
            stage.dataset.tip = label(now.verb, now.format);
            stage.setAttribute('aria-label', label(now.verb, now.format) + ': ' + stage.dataset.src.split('/').pop());
        });
        var FILE = { svg: 'SVG file', png: 'PNG image', jpg: 'JPG image' };
        document.querySelectorAll('[data-logo-action]').forEach(function (button) {
            var text = button.dataset.logoAction === 'copy'
                ? (now.format === 'svg' ? 'Copy SVG code to clipboard' : 'Copy ' + FILE[now.format] + ' to clipboard')
                : 'Download ' + FILE[now.format];
            button.setAttribute('aria-label', text);
            button.dataset.tip = text;
        });
        document.querySelectorAll('[data-logo-bg]').forEach(function (button) {
            var stage = button.closest('li').querySelector('.logo-stage');
            var text = 'Copy background colour' + (stage.dataset.bg ? ' ' + stage.dataset.bg : '');
            button.setAttribute('aria-label', text);
            button.dataset.tip = text;
            button.hidden = !stage.dataset.bg;
        });
    }
    try { if (localStorage.getItem(KEY)) menu.value = localStorage.getItem(KEY); } catch (e) {}
    if (!menu.value) menu.selectedIndex = 0;
    menu.addEventListener('change', function () {
        try { localStorage.setItem(KEY, menu.value); } catch (e) {}
        apply();
    });
    apply();

    function say(message) { if (status) status.textContent = message; }
    // The preview's tip shows the result for 1.5s, then goes back to naming the action.
    function flash(stage, message) {
        clearTimeout(stage.tipTimer);
        stage.dataset.tip = message;
        stage.classList.add('is-tip');
        stage.tipTimer = setTimeout(function () {
            stage.classList.remove('is-tip');
            var now = setting();
            stage.dataset.tip = label(now.verb, now.format);
        }, 1500);
    }
    function save(blob, filename) {
        var url = URL.createObjectURL(blob);
        var link = document.createElement('a');
        link.href = url;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        link.remove();
        setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    }
    function copyText(text) {
        if (navigator.clipboard && window.isSecureContext) {
            return navigator.clipboard.writeText(text).catch(function () { return copyByCommand(text); });
        }
        return copyByCommand(text);
    }
    // execCommand works on plain http and where the Clipboard API is denied, inside a click.
    function copyByCommand(text) {
        var area = document.createElement('textarea');
        area.value = text;
        area.setAttribute('readonly', '');
        area.style.position = 'fixed';
        area.style.opacity = '0';
        document.body.appendChild(area);
        area.select();
        var ok = document.execCommand('copy');
        area.remove();
        return ok ? Promise.resolve() : Promise.reject(new Error('copy failed'));
    }
    // Draws the SVG 2048px on its long side. A flat image (JPG, or a copied JPG) gets the
    // preview's tile colour behind it, since JPG has no transparency.
    function raster(stage, type, flat) {
        var svg = texts[stage.dataset.src];
        if (!svg) return Promise.reject(new Error('not loaded'));
        var img = stage.querySelector('img');
        // The attributes hold the logo's own size; img.width would be the square preview box.
        var ratio = Number(img.getAttribute('width')) / Number(img.getAttribute('height')) || 1;
        var width = ratio >= 1 ? LONG_SIDE : Math.round(LONG_SIDE * ratio);
        var height = ratio >= 1 ? Math.round(LONG_SIDE / ratio) : LONG_SIDE;
        var url = URL.createObjectURL(new Blob([svg], { type: TYPES.svg }));
        return new Promise(function (resolve, reject) {
            var source = new Image();
            source.onload = function () {
                var canvas = document.createElement('canvas');
                canvas.width = width;
                canvas.height = height;
                var context = canvas.getContext('2d');
                if (flat) {
                    context.fillStyle = getComputedStyle(stage).backgroundColor;
                    context.fillRect(0, 0, width, height);
                }
                context.drawImage(source, 0, 0, width, height);
                URL.revokeObjectURL(url);
                canvas.toBlob(function (blob) { blob ? resolve(blob) : reject(new Error('encode failed')); }, type, 0.92);
            };
            source.onerror = function () { URL.revokeObjectURL(url); reject(new Error('draw failed')); };
            source.src = url;
        });
    }
    function run(stage, verb, format) {
        var base = stage.dataset.src.split('/').pop().replace(/\.svg$/, '');
        var name = base + '.' + format;
        var done;
        if (verb === 'download') {
            var file = format === 'svg'
                ? (texts[stage.dataset.src] ? Promise.resolve(new Blob([texts[stage.dataset.src]], { type: TYPES.svg })) : Promise.reject(new Error('not loaded')))
                : raster(stage, TYPES[format], format === 'jpg');
            done = file.then(function (blob) { save(blob, name); });
        } else if (format === 'svg') {
            done = texts[stage.dataset.src] ? copyText(texts[stage.dataset.src]) : Promise.reject(new Error('not loaded'));
        } else if (!window.ClipboardItem || !navigator.clipboard || !window.isSecureContext) {
            done = Promise.reject(new Error('needs https'));
        } else {
            // Browsers only paste images as PNG; a copied JPG is the same picture, flattened.
            done = navigator.clipboard.write([new ClipboardItem({ 'image/png': raster(stage, TYPES.png, format === 'jpg') })]);
        }
        done.then(function () {
            flash(stage, verb === 'copy' ? 'Copied' : 'Downloaded');
            say(name + (verb === 'copy' ? ' copied' : ' downloaded'));
        }, function (error) {
            console.warn('logo ' + verb + ' ' + format + ':', error);
            var https = error.message === 'needs https';
            var blocked = error.name === 'NotAllowedError';
            flash(stage, https ? 'Image copy needs https' : blocked ? 'Copy blocked' : 'Failed');
            say(https ? 'Copying images needs https. Download the file instead.'
                : blocked ? 'This browser blocked the copy. Download the file instead.'
                : 'Could not ' + (verb === 'copy' ? 'copy ' : 'download ') + name + '.');
        });
    }
    document.querySelectorAll('button.logo-stage[data-src]').forEach(function (stage) {
        stage.addEventListener('click', function () {
            var now = setting();
            run(stage, now.verb, now.format);
        });
    });
    // Logos that came on a solid background are stored without it; the tile shows that colour
    // (data-bg), and this button copies it.
    document.querySelectorAll('[data-logo-bg]').forEach(function (button) {
        button.addEventListener('click', function () {
            var stage = button.closest('li').querySelector('.logo-stage');
            var hex = stage.dataset.bg;
            if (!hex) return;
            copyText(hex).then(function () {
                flash(stage, 'Copied ' + hex);
                say('Background colour ' + hex + ' copied');
            }, function () {
                flash(stage, 'Copy blocked');
                say('Could not copy ' + hex + '.');
            });
        });
    });
    document.querySelectorAll('[data-logo-action]').forEach(function (button) {
        button.addEventListener('click', function () {
            run(button.closest('li').querySelector('.logo-stage'), button.dataset.logoAction, setting().format);
        });
    });

    document.querySelectorAll('.logo-variants').forEach(function (group) {
        var card = group.closest('li');
        var stage = card.querySelector('.logo-stage');
        var preview = stage.querySelector('img');
        var name = card.querySelector('[data-variant-name]');
        var file = card.querySelector('[data-variant-file]');
        var drive = card.querySelector('.logo-drive');
        group.addEventListener('click', function (event) {
            var chip = event.target.closest('.logo-variant');
            if (!chip || chip.getAttribute('aria-pressed') === 'true') return;
            group.querySelectorAll('.logo-variant').forEach(function (other) {
                other.setAttribute('aria-pressed', String(other === chip));
            });
            stage.classList.remove('logo-stage--white', 'logo-stage--dark');
            chip.classList.forEach(function (c) { if (c.indexOf('logo-stage--') === 0) stage.classList.add(c); });
            stage.style.background = chip.dataset.bg || '';
            if (chip.dataset.bg) stage.dataset.bg = chip.dataset.bg;
            else delete stage.dataset.bg;
            stage.dataset.src = chip.dataset.src;
            preview.src = chip.dataset.src;
            preview.setAttribute('width', chip.dataset.width);
            preview.setAttribute('height', chip.dataset.height);
            name.textContent = chip.getAttribute('aria-label');
            file.textContent = chip.dataset.file.replace(/\.svg$/, '');
            drive.href = chip.dataset.drive || '';
            drive.hidden = !chip.dataset.drive;
            apply();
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

    // Guides overlay for section previews ([data-vp-guides]): tints each section's padding with its size
    // in px and draws the 1280px content column with the gutter beside it. Sizes are page pixels.
    var COLUMN = 1280;
    function guidesToggle(vp, screen) {
        var frame = screen.querySelector('.vp-frame');
        var button = document.createElement('button');
        button.type = 'button';
        button.className = 'vp-guides-toggle';
        button.textContent = 'Guides';
        button.setAttribute('aria-pressed', 'false');
        var layer = null;
        var pending = false;
        var resize = new ResizeObserver(schedule);
        var views = new MutationObserver(schedule);

        function schedule() {
            if (!layer || pending) return;
            pending = true;
            requestAnimationFrame(function () { pending = false; draw(); });
        }
        function box(className, x, y, w, h, label) {
            var el = document.createElement('div');
            el.className = className;
            el.style.cssText = 'left:' + x + 'px;top:' + y + 'px;width:' + w + 'px;height:' + h + 'px';
            if (label) { var tag = document.createElement('span'); tag.textContent = label; el.appendChild(tag); }
            layer.appendChild(el);
        }
        function draw() {
            layer.textContent = '';
            var f = frame.getBoundingClientRect();
            var zoom = f.width / frame.offsetWidth || 1;
            var width = frame.offsetWidth;
            Array.prototype.forEach.call(frame.children, function (section) {
                if (section === layer) return;
                var r = section.getBoundingClientRect();
                var cs = getComputedStyle(section);
                var x = (r.left - f.left) / zoom, y = (r.top - f.top) / zoom;
                var w = r.width / zoom, h = r.height / zoom;
                var top = parseFloat(cs.paddingTop), bottom = parseFloat(cs.paddingBottom);
                var left = parseFloat(cs.paddingLeft), right = parseFloat(cs.paddingRight);
                var px = function (n) { return Math.round(n) + ''; };
                if (top) box('vp-guide-pad', x, y, w, top, px(top));
                if (bottom) box('vp-guide-pad', x, y + h - bottom, w, bottom, px(bottom));
                if (left) box('vp-guide-pad vp-guide-pad--side', x, y + top, left, h - top - bottom, px(left));
                if (right) box('vp-guide-pad vp-guide-pad--side', x + w - right, y + top, right, h - top - bottom, px(right));
            });
            if (width > COLUMN) {
                var gutter = (width - COLUMN) / 2;
                box('vp-guide-column', gutter, 0, COLUMN, frame.offsetHeight, COLUMN + ' column');
                box('vp-guide-gutter', 0, 0, gutter, frame.offsetHeight, px2(gutter));
                box('vp-guide-gutter', width - gutter, 0, gutter, frame.offsetHeight, px2(gutter));
            }
        }
        function px2(n) { return Math.round(n) + ' to column'; }
        button.addEventListener('click', function () {
            var on = !layer;
            button.setAttribute('aria-pressed', String(on));
            if (on) {
                layer = document.createElement('div');
                layer.className = 'vp-guides';
                layer.setAttribute('aria-hidden', 'true');
                frame.appendChild(layer);
                resize.observe(frame);
                Array.prototype.forEach.call(frame.children, function (child) { if (child !== layer) resize.observe(child); });
                views.observe(vp.closest('[data-view]') || vp, { attributes: true, attributeFilter: ['data-view'] });
                draw();
            } else {
                resize.disconnect();
                views.disconnect();
                layer.remove();
                layer = null;
            }
        });
        return button;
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
        if (vp.hasAttribute('data-vp-guides')) bar.appendChild(guidesToggle(vp, screen));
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

// Accordion ([data-acc]): toggle a row and keep aria-expanded and inert in sync. Styles are in guide.css.
document.querySelectorAll('[data-acc] .acc-q').forEach(function (button) {
    button.addEventListener('click', function () {
        var item = button.closest('.acc-item');
        var open = !item.classList.contains('is-open');
        item.classList.toggle('is-open', open);
        button.setAttribute('aria-expanded', String(open));
        document.getElementById(button.getAttribute('aria-controls')).inert = !open;
    });
});

// Carousel ([data-carousel]): move cards or reveal a slide; sync bullets and status.
document.querySelectorAll('[data-carousel]').forEach(function (carousel) {
    var track = carousel.querySelector('[data-car-track]');
    var slides = Array.from(carousel.querySelectorAll(track ? '.car-card-slide' : '.car-slide'));
    var dots = Array.from(carousel.querySelectorAll('[data-car-dot]'));
    var status = carousel.querySelector('[data-car-status]');
    if (!slides.length) return;
    var index = 0;
    function show(next, announce) {
        index = (next + slides.length) % slides.length;
        slides.forEach(function (slide, i) {
            if (track) {
                slide.inert = i !== index;
                slide.setAttribute('aria-hidden', String(i !== index));
            } else slide.hidden = i !== index;
        });
        if (track) track.style.transform = 'translateX(' + (-index * 100) + '%)';
        dots.forEach(function (dot, i) {
            if (i === index) dot.setAttribute('aria-current', 'true');
            else dot.removeAttribute('aria-current');
        });
        if (status && announce) status.textContent = 'Slide ' + (index + 1) + ' of ' + slides.length;
    }
    carousel.querySelector('[data-car-prev]').addEventListener('click', function () { show(index - 1, true); });
    carousel.querySelector('[data-car-next]').addEventListener('click', function () { show(index + 1, true); });
    dots.forEach(function (dot) { dot.addEventListener('click', function () { show(Number(dot.dataset.carDot), true); }); });
    show(0, false);
});
