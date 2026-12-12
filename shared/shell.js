(function () {
    'use strict';

    const defaultTool = 'staff';
    const tools = {
        staff: {
            label: '五线谱音名',
            title: '五线谱音名训练',
            file: 'staff-practice.html'
        },
        theory: {
            label: '音程与调性',
            title: '音程与调性练习',
            file: 'theory_practice.html'
        },
        rhythm: {
            label: '节奏训练',
            title: '专业节奏训练器',
            file: 'rhythm-tester.html'
        },
        memory: {
            label: '音程助记',
            title: '音程助记',
            file: 'interval_memory.html'
        }
    };

    const workspace = document.querySelector('.workspace');
    const currentLabel = document.getElementById('current-tool-label');
    const standalone = document.getElementById('open-standalone');
    const fullscreenToggle = document.getElementById('fullscreen-toggle');
    const mobileMenu = document.getElementById('mobile-menu');
    const sidebarScrim = document.getElementById('sidebar-scrim');
    const links = Array.from(document.querySelectorAll('[data-tool]'));
    const frames = Array.from(document.querySelectorAll('[data-frame]'));
    const frameByTool = {};
    let activeTool = null;
    let fullscreenOrigin = null;
    let autoFullscreenInFlight = false;
    let autoFullscreenPending = false;

    frames.forEach(function (frame) {
        frameByTool[frame.dataset.frame] = frame;
    });

    function requestedTool() {
        const params = new URLSearchParams(window.location.search);
        const tool = params.get('tool');
        return Object.prototype.hasOwnProperty.call(tools, tool) ? tool : null;
    }

    function setDrawer(open) {
        document.body.classList.toggle('drawer-open', open);
        mobileMenu.setAttribute('aria-expanded', String(open));
        mobileMenu.setAttribute('aria-label', open ? '关闭导航' : '打开导航');
    }

    function updateFullscreenButton() {
        const active = Boolean(document.fullscreenElement);
        if (active && autoFullscreenInFlight) {
            fullscreenOrigin = 'auto';
            autoFullscreenInFlight = false;
            autoFullscreenPending = false;
        } else if (active && fullscreenOrigin !== 'auto') {
            fullscreenOrigin = 'manual';
        } else if (!active) {
            fullscreenOrigin = null;
            autoFullscreenInFlight = false;
        }
        fullscreenToggle.textContent = active ? '⛶ 退出全屏' : '⛶ 全屏';
        fullscreenToggle.setAttribute('aria-label', active ? '退出全屏' : '进入全屏');
    }

    function toggleFullscreen() {
        if (document.fullscreenElement) {
            document.exitFullscreen().catch(function () {});
            return;
        }
        fullscreenOrigin = 'manual';
        autoFullscreenPending = false;
        const request = document.documentElement.requestFullscreen;
        if (request) request.call(document.documentElement).catch(function () {});
    }

    function enterAutoFullscreen() {
        if (document.fullscreenElement) return;
        const request = document.documentElement.requestFullscreen;
        if (!request) return;
        autoFullscreenInFlight = true;
        fullscreenOrigin = 'auto';
        autoFullscreenPending = true;
        request.call(document.documentElement).catch(function () {
            autoFullscreenInFlight = false;
            fullscreenOrigin = null;
        });
    }

    function requestQueuedAutoFullscreen(event) {
        if (!autoFullscreenPending || document.fullscreenElement) return;
        if (event && event.target && event.target.closest &&
            event.target.closest('#fullscreen-toggle')) return;
        if (!window.matchMedia('(orientation: portrait)').matches) {
            enterAutoFullscreen();
        }
    }

    function syncOrientationFullscreen() {
        const portrait = window.matchMedia('(orientation: portrait)').matches;
        if (portrait) {
            if (document.fullscreenElement && fullscreenOrigin === 'auto') {
                document.exitFullscreen().catch(function () {});
            }
            autoFullscreenPending = false;
            return;
        }

        setDrawer(false);
        const compactDevice =
            window.matchMedia('(pointer: coarse)').matches ||
            window.innerWidth <= 1000 ||
            window.innerHeight <= 600;
        if (compactDevice) enterAutoFullscreen();
    }

    function updateChrome(toolId) {
        const tool = tools[toolId];
        document.title = tool.title + ' | Music Lab';
        currentLabel.textContent = tool.label;
        standalone.href = tool.file;
        links.forEach(function (link) {
            const active = link.dataset.tool === toolId;
            link.classList.toggle('is-active', active);
            if (active) {
                link.setAttribute('aria-current', 'page');
            } else {
                link.removeAttribute('aria-current');
            }
        });
    }

    function renderTool(toolId, updateHistory) {
        const tool = tools[toolId] || tools[defaultTool];
        const resolvedToolId = tools[toolId] ? toolId : defaultTool;
        if (activeTool === resolvedToolId && !workspace.classList.contains('is-loading')) {
            setDrawer(false);
            return;
        }
        updateChrome(resolvedToolId);
        workspace.classList.add('is-loading');
        activeTool = resolvedToolId;
        frames.forEach(function (frame) {
            const active = frame.dataset.frame === resolvedToolId;
            frame.classList.toggle('is-active', active);
            frame.setAttribute('aria-hidden', String(!active));
            frame.tabIndex = active ? 0 : -1;
        });
        if (frameByTool[resolvedToolId].dataset.loaded === 'true') {
            window.requestAnimationFrame(function () {
                workspace.classList.remove('is-loading');
            });
        }

        if (updateHistory) {
            const url = new URL(window.location.href);
            url.searchParams.set('tool', toolId);
            const method = window.history.state && window.history.state.tool ? 'pushState' : 'replaceState';
            if (method === 'pushState') {
                window.history.pushState({ tool: toolId }, '', url);
            } else {
                window.history.replaceState({ tool: toolId }, '', url);
            }
        }
        setDrawer(false);
    }

    links.forEach(function (link) {
        link.addEventListener('click', function (event) {
            event.preventDefault();
            const toolId = link.dataset.tool;
            renderTool(toolId, true);
        });
    });

    fullscreenToggle.addEventListener('click', toggleFullscreen);
    document.addEventListener('fullscreenchange', updateFullscreenButton);
    document.addEventListener('pointerdown', requestQueuedAutoFullscreen, true);
    document.addEventListener('keydown', requestQueuedAutoFullscreen, true);
    const orientationMedia = window.matchMedia('(orientation: portrait)');
    if (orientationMedia.addEventListener) {
        orientationMedia.addEventListener('change', syncOrientationFullscreen);
    } else if (orientationMedia.addListener) {
        orientationMedia.addListener(syncOrientationFullscreen);
    }
    window.addEventListener('orientationchange', syncOrientationFullscreen);

    frames.forEach(function (frame) {
        const markLoaded = function () {
            frame.dataset.loaded = 'true';
            if (activeTool === frame.dataset.frame) {
                workspace.classList.remove('is-loading');
            }
        };
        frame.addEventListener('load', markLoaded);
        frame.addEventListener('load', function () {
            try {
                frame.contentDocument.addEventListener(
                    'pointerdown',
                    requestQueuedAutoFullscreen,
                    true
                );
            } catch (error) {
                // Cross-origin or detached frames cannot receive this fallback.
            }
        });
        if (frame.contentDocument && frame.contentDocument.readyState === 'complete') {
            markLoaded();
        }
    });

    mobileMenu.addEventListener('click', function () {
        setDrawer(!document.body.classList.contains('drawer-open'));
    });
    sidebarScrim.addEventListener('click', function () {
        setDrawer(false);
    });

    document.addEventListener('keydown', function (event) {
        if (event.key === 'Escape') setDrawer(false);
    });

    window.addEventListener('popstate', function (event) {
        const route = event.state && tools[event.state.tool]
            ? event.state.tool
            : (requestedTool() || defaultTool);
        renderTool(route, false);
    });

    const initialTool = requestedTool();
    if (!initialTool) {
        const url = new URL(window.location.href);
        url.searchParams.set('tool', defaultTool);
        window.history.replaceState({ tool: defaultTool }, '', url);
    } else if (!window.history.state || !window.history.state.tool) {
        window.history.replaceState({ tool: initialTool }, '', window.location.href);
    }
    renderTool(initialTool || defaultTool, false);
    updateFullscreenButton();
    window.setTimeout(syncOrientationFullscreen, 250);
}());
