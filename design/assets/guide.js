// Builds the sidebar from one list so every page shares it.
// To add a page: create the HTML file, then add it to NAV.
(function () {
    var NAV = [
        ['Start', [['index.html', 'Overview']]],
        ['Brand', [['colors.html', 'Colors'], ['logo.html', 'Logos']]],
        ['Foundations', [['typography.html', 'Typography'], ['layout.html', 'Corners, depth, spacing']]],
        ['Components', [['buttons.html', 'Buttons and links'], ['cards.html', 'Cards'], ['forms.html', 'Forms'], ['badges.html', 'Badges and notices'], ['tables.html', 'Tables']]],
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

// Proposed / Current switch. Buttons with data-view-set change data-view on the nearest [data-view].
(function () {
    document.querySelectorAll('[data-view-set]').forEach(function (button) {
        var scope = button.closest('[data-view]');
        if (!scope) return;
        button.addEventListener('click', function () {
            scope.dataset.view = button.dataset.viewSet;
            scope.querySelectorAll('[data-view-set]').forEach(function (other) {
                other.setAttribute('aria-pressed', String(other === button));
            });
        });
    });
})();
