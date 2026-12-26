/* 入場：元素已內嵌在 HTML 首屏，JS 只負責退場 */
(function bootScreen() {
    var boot = document.getElementById('schale-boot-screen');
    if (!boot) return;
    var done = false;
    function finish() {
        if (done) return;
        done = true;
        boot.classList.add('boot-exit');
        setTimeout(function () { boot.remove(); }, 650);
    }
    boot.addEventListener('click', finish);
    setTimeout(finish, 1150);
    setTimeout(finish, 3500);
})();

/* ========================================
   E. BGM 播放狀態追蹤（供 CSS 動畫使用）
   ======================================== */
(function initBgmWatcher() {
    const bgm = document.getElementById('bgm');
    const btn = document.getElementById('bgm-control') || document.querySelector('#bgm-control, [onclick*="BgmControl"]');
    if (!bgm) return;

    let wasPlaying = bgm.paused ? false : true;

    function toggleClass() {
        const playing = !bgm.paused;
        if (playing && !wasPlaying) {
            document.body.classList.add('ba-playing');
        } else if (!playing && wasPlaying) {
            document.body.classList.remove('ba-playing');
        }
        wasPlaying = playing;
    }

    if (btn) {
        btn.addEventListener('click', toggleClass);
    }
    bgm.addEventListener('play', toggleClass);
    bgm.addEventListener('pause', toggleClass);
})();

/* ========================================
   F. 伺服器介紹頁：捲動進場動畫 + 複製地址
   ======================================== */
(function initServerPage() {
    function setup() {
        var items = document.querySelectorAll('.sv-reveal:not(.sv-in)');
        items.forEach(function (el) { el.classList.add('sv-anim'); });
        if (items.length && 'IntersectionObserver' in window) {
            var io = new IntersectionObserver(function (entries) {
                entries.forEach(function (entry, i) {
                    if (entry.isIntersecting) {
                        entry.target.style.transitionDelay = (i * 90) + 'ms';
                        entry.target.classList.add('sv-in');
                        io.unobserve(entry.target);
                    }
                });
            }, { threshold: 0.12 });
            items.forEach(function (el) { io.observe(el); });
        } else {
            items.forEach(function (el) { el.classList.add('sv-in'); });
        }
        var btn = document.getElementById('sv-copy-btn');
        if (btn && !btn.dataset.bound) {
            btn.dataset.bound = '1';
            btn.addEventListener('click', function () {
                var addr = document.getElementById('sv-addr-text').textContent.trim();
                function ok() {
                    btn.textContent = '已複製 ✓';
                    setTimeout(function () { btn.textContent = '複製地址'; }, 1600);
                }
                if (navigator.clipboard && navigator.clipboard.writeText) {
                    navigator.clipboard.writeText(addr).then(ok).catch(function () {});
                } else {
                    var ta = document.createElement('textarea');
                    ta.value = addr;
                    document.body.appendChild(ta);
                    ta.select();
                    try { document.execCommand('copy'); ok(); } catch (e) {}
                    ta.remove();
                }
            });
        }
    }
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', setup);
    } else {
        setup();
    }
    document.addEventListener('pjax:success', setup);
})();

/* 雙風格切換：蔚藍檔案 (ba) / 明日方舟原版配色 (arknights) */
window.StyleMode = (function () {
    function apply(style) {
        document.documentElement.classList.add('style-transitioning');
        setTimeout(function () { document.documentElement.classList.remove('style-transitioning'); }, 650);
        document.documentElement.setAttribute('data-style', style);
        var menuMap = { 'Home': '首頁', 'Archives': '文章', 'Server': '伺服器' };
        document.querySelectorAll('.navItemTitle').forEach(function (el) {
            if (el.children.length) return; // 搜尋框的 span 裡有 input，不可動 textContent
            if (!el.dataset.baText) el.dataset.baText = el.textContent.trim();
            el.textContent = style === 'arknights' ? (menuMap[el.dataset.baText] || el.dataset.baText) : el.dataset.baText;
        });
        var fav = document.querySelector('link[rel="icon"]');
        if (fav) {
            if (!fav.dataset.baHref) fav.dataset.baHref = fav.getAttribute('href');
            fav.href = style === 'arknights' ? '/img/faction/1.png' : fav.dataset.baHref;
        }
        var btn = document.getElementById('style-mode');
        if (btn) btn.textContent = style === 'arknights' ? '方舟' : 'BA';
        var orig = document.getElementById('ark-original-css');
        if (orig) orig.disabled = style !== 'arknights';
        document.querySelectorAll('aside a[href*="hexo-theme-arknights"]').forEach(function (a) {
            a.textContent = style === 'arknights' ? 'Arknights' : 'Blue Archive';
        });
        try { localStorage.setItem('schale-style', style); } catch (e) {}
        var root = document.documentElement;
        if (style === 'arknights') {
            root.style.setProperty('--light-background', "url('https://media.prts.wiki/6/63/%E5%9C%BA%E6%99%AF_%E6%BE%84%E7%A9%BA.png')");
            root.style.setProperty('--dark-background', "url('https://img.moegirl.org.cn/common/5/5e/Ak_bg_corridor.png')");
        } else if (window.__restoreBackground) {
            window.__restoreBackground();
        }
        document.querySelectorAll('aside img').forEach(function (img) {
            if (!img.dataset.baSrc) img.dataset.baSrc = img.getAttribute('src');
            img.src = style === 'arknights'
                ? 'https://ak.hypergryph.com/assets/index/images/ak/pc/faction/1.png'
                : img.dataset.baSrc;
        });
    }
    function current() {
        try { return localStorage.getItem('schale-style') || 'ba'; } catch (e) { return 'ba'; }
    }
    apply(current());
    document.addEventListener('pjax:success', function () { apply(current()); });
    return {
        toggle: function () {
            var next = current() === 'arknights' ? 'ba' : 'arknights';
            var fade = document.getElementById('style-fade');
            if (!fade) {
                fade = document.createElement('div');
                fade.id = 'style-fade';
                document.body.appendChild(fade);
            }
            if (fade.dataset.busy) return;
            fade.dataset.busy = '1';
            requestAnimationFrame(function () { fade.classList.add('on'); });
            setTimeout(function () {
                apply(next);
                requestAnimationFrame(function () {
                    setTimeout(function () {
                        fade.classList.remove('on');
                        setTimeout(function () { delete fade.dataset.busy; }, 750);
                    }, 60);
                });
            }, 460);
        }
    };
})();

/* pjax 殘影清理：display:none 的子元素不會觸發 animationend，
   sideBySide 會永遠不移除舊內容，逾時強制清掉 */
function sweepPjaxGhosts() {
    var now = Date.now();
    document.querySelectorAll('article .js-Pjax-remove').forEach(function (el) {
        if (!el.dataset.ghostSince) el.dataset.ghostSince = now;
        else if (now - Number(el.dataset.ghostSince) > 700) el.remove();
    });
    if (!document.querySelector('article .js-Pjax-remove')) {
        document.querySelectorAll('article .pjax-in').forEach(function (el) {
            el.classList.remove('pjax-in', 'js-Pjax-add');
            el.removeAttribute('data-pjax-classes');
        });
    }
    var btn = document.getElementById('style-mode');
    var style = document.documentElement.getAttribute('data-style') || 'ba';
    var want = style === 'arknights' ? '方舟' : 'BA';
    if (btn && btn.textContent !== want) btn.textContent = want;
}
setInterval(sweepPjaxGhosts, 400);
document.addEventListener('pjax:complete', function () { setTimeout(sweepPjaxGhosts, 750); });

/* 架構圖：Three.js 3D 節點圖 */
(function archDiagram() {
    var NODES = [
        { id: 'player',    label: '玩家',          sub: 'JAVA 1.21.11',        y: 2.6,  x: 0,    color: 0xe8edf2, size: [2.2, 0.55, 1.5] },
        { id: 'tailscale', label: 'Tailscale',     sub: '私人網路',             y: 1.3,  x: 0,    color: 0x86cdff, size: [2.5, 0.55, 1.7] },
        { id: 'relay',     label: '中繼 CT 103',   sub: '100.101.123.102',     y: 0,    x: 0,    color: 0xffd84d, size: [2.5, 0.55, 1.7] },
        { id: 'paper',     label: 'Paper 伺服器',  sub: '世界 · 插件 · 白名單', y: -1.3, x: 0,    color: 0x2b8fff, size: [2.8, 0.6, 1.9] },
        { id: 'backup',    label: '每日備份',      sub: '保留最近 7 份',        y: -2.6, x: 0,    color: 0x9aa3ad, size: [2.2, 0.55, 1.5] },
        { id: 'bot',       label: 'Discord Bot',   sub: 'LXC 104 · 狀態面板',   y: -0.65, x: 3.1, color: 0x8b9cf9, size: [1.9, 0.55, 1.4] }
    ];
    function makeLabel(text, sub, color) {
        var c = document.createElement('canvas'); c.width = 512; c.height = 160;
        var g = c.getContext('2d');
        g.beginPath();
        var r = 34;
        g.moveTo(56 + r, 14); g.lineTo(456 - r, 14); g.quadraticCurveTo(456, 14, 456, 14 + r);
        g.lineTo(456, 146 - r); g.quadraticCurveTo(456, 146, 456 - r, 146);
        g.lineTo(56 + r, 146); g.quadraticCurveTo(56, 146, 56, 146 - r);
        g.lineTo(56, 14 + r); g.quadraticCurveTo(56, 14, 56 + r, 14);
        g.closePath();
        g.fillStyle = 'rgba(10, 15, 21, 0.78)'; g.fill();
        g.strokeStyle = color; g.lineWidth = 3; g.stroke();
        g.textAlign = 'center';
        g.fillStyle = '#ffffff';
        g.font = '900 54px "Noto Serif TC", serif';
        g.fillText(text, 256, 66);
        g.fillStyle = color;
        g.font = '500 36px "JetBrains Mono", monospace';
        g.fillText(sub, 256, 118);
        var tex = new THREE.CanvasTexture(c);
        var sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false }));
        sp.scale.set(2.9, 0.91, 1);
        return sp;
    }
    function init() {
        var el = document.getElementById('arch-scene');
        if (!el || el.dataset.archInit || typeof THREE === 'undefined') return;
        el.dataset.archInit = '1';
        var W = el.clientWidth || 560, H = 460;
        var renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        renderer.setSize(W, H);
        el.appendChild(renderer.domElement);
        var scene = new THREE.Scene();
        var camera = new THREE.PerspectiveCamera(42, W / H, 0.1, 100);
        camera.position.set(5.0, 2.6, 7.0);
        camera.lookAt(1.15, 0, 0);
        scene.add(new THREE.AmbientLight(0xffffff, 0.55));
        var key = new THREE.DirectionalLight(0xffffff, 0.9);
        key.position.set(5, 8, 6); scene.add(key);
        var rim = new THREE.DirectionalLight(0x86cdff, 0.5);
        rim.position.set(-6, 2, -5); scene.add(rim);
        scene.fog = new THREE.Fog(0x0a0e13, 14, 26);
        var group = new THREE.Group(); scene.add(group);
        var grid = new THREE.GridHelper(16, 32, 0x2b4a66, 0x16222e);
        grid.position.y = -3.6;
        grid.material.transparent = true; grid.material.opacity = 0.5;
        group.add(grid);
        var starGeo = new THREE.BufferGeometry();
        var starPos = new Float32Array(360 * 3);
        for (var si = 0; si < 360; si++) {
            starPos[si * 3] = (Math.random() - 0.5) * 26;
            starPos[si * 3 + 1] = (Math.random() - 0.5) * 14;
            starPos[si * 3 + 2] = -4 - Math.random() * 8;
        }
        starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
        scene.add(new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0x9fc6e8, size: 0.045, transparent: true, opacity: 0.75 })));
        var meshes = {};
        NODES.forEach(function (n) {
            var geo = new THREE.BoxGeometry(n.size[0], n.size[1], n.size[2]);
            var mat = new THREE.MeshStandardMaterial({ color: 0x1b2634, roughness: 0.32, metalness: 0.5, emissive: n.color, emissiveIntensity: 0.16 });
            var mesh = new THREE.Mesh(geo, mat);
            mesh.position.set(n.x, n.y, 0);
            var edges = new THREE.LineSegments(
                new THREE.EdgesGeometry(geo),
                new THREE.LineBasicMaterial({ color: n.color, transparent: true, opacity: 0.95 }));
            mesh.add(edges);
            var label = makeLabel(n.label, n.sub, '#' + n.color.toString(16).padStart(6, '0'));
            label.position.set(0, 0.02, n.size[2] / 2 + 0.55);
            mesh.add(label);
            var glowC = document.createElement('canvas'); glowC.width = glowC.height = 128;
            var gg = glowC.getContext('2d');
            var grad = gg.createRadialGradient(64, 64, 4, 64, 64, 64);
            var hex = '#' + n.color.toString(16).padStart(6, '0');
            grad.addColorStop(0, hex + '55'); grad.addColorStop(1, hex + '00');
            gg.fillStyle = grad; gg.fillRect(0, 0, 128, 128);
            var glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(glowC), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
            glow.scale.set(4.6, 2.6, 1); glow.position.z = -0.4;
            mesh.add(glow);
            mesh.userData = { baseY: n.y, color: n.color, mat: mat, edges: edges };
            group.add(mesh);
            meshes[n.id] = mesh;
        });
        var links = [['player','tailscale'],['tailscale','relay'],['relay','paper'],['paper','backup'],['relay','bot'],['bot','paper']];
        var flowPts = [];
        links.forEach(function (pair) {
            var a = meshes[pair[0]].position.clone(), b = meshes[pair[1]].position.clone();
            var mid = a.clone().add(b).multiplyScalar(0.5);
            mid.z += 0.85;
            var curve = new THREE.QuadraticBezierCurve3(a, mid, b);
            var tube = new THREE.Mesh(
                new THREE.TubeGeometry(curve, 28, 0.016, 6, false),
                new THREE.MeshBasicMaterial({ color: 0x4d7194, transparent: true, opacity: 0.75 }));
            group.add(tube);
            for (var i = 0; i < 3; i++) flowPts.push({ curve: curve, t: i / 3 });
        });
        var dotGeo = new THREE.BufferGeometry();
        var dotPos = new Float32Array(flowPts.length * 3);
        dotGeo.setAttribute('position', new THREE.BufferAttribute(dotPos, 3));
        group.add(new THREE.Points(dotGeo, new THREE.PointsMaterial({ color: 0x86cdff, size: 0.11, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false })));
        document.querySelectorAll('.arch-list button').forEach(function (btn) {
            btn.addEventListener('click', function () {
                document.querySelectorAll('.arch-list button').forEach(function (b) {
                    b.classList.toggle('active', b === btn);
                });
                Object.keys(meshes).forEach(function (id) {
                    var m = meshes[id], on = id === btn.dataset.arch;
                    m.userData.mat.emissiveIntensity = on ? 0.5 : 0.16;
                    m.userData.edges.material.opacity = on ? 1 : 0.75;
                    m.scale.setScalar(on ? 1.09 : 1);
                });
            });
        });
        var dragging = false, px = 0, py = 0, rotY = -0.35, rotX = 0.12, tRotY = rotY, tRotX = rotX, idle = 0;
        el.addEventListener('pointerdown', function (e) {
            dragging = true; px = e.clientX; py = e.clientY; idle = 0;
            el.setPointerCapture(e.pointerId);
        });
        el.addEventListener('pointermove', function (e) {
            if (!dragging) return;
            tRotY += (e.clientX - px) * 0.008;
            tRotX = Math.max(-0.25, Math.min(0.55, tRotX + (e.clientY - py) * 0.005));
            px = e.clientX; py = e.clientY;
        });
        ['pointerup', 'pointercancel'].forEach(function (ev) {
            el.addEventListener(ev, function () { dragging = false; });
        });
        var parX = 0, parY = 0;
        el.addEventListener('pointermove', function (e) {
            var rect = el.getBoundingClientRect();
            parX = ((e.clientX - rect.left) / rect.width - 0.5) * 0.7;
            parY = ((e.clientY - rect.top) / rect.height - 0.5) * 0.45;
        });
        var clock = new THREE.Clock();
        (function animate() {
            if (!document.body.contains(el)) return;
            requestAnimationFrame(animate);
            var t = clock.getElapsedTime();
            if (!dragging) { idle += 1; if (idle > 240) tRotY += 0.0016; }
            rotY += (tRotY - rotY) * 0.07;
            rotX += (tRotX - rotX) * 0.07;
            group.rotation.y = rotY;
            group.rotation.x = rotX;
            Object.keys(meshes).forEach(function (id, i) {
                meshes[id].position.y = meshes[id].userData.baseY + Math.sin(t * 1.15 + i * 1.1) * 0.045;
            });
            flowPts.forEach(function (p, i) {
                p.t = (p.t + 0.0038) % 1;
                var pt = p.curve.getPoint(p.t);
                dotPos[i * 3] = pt.x; dotPos[i * 3 + 1] = pt.y; dotPos[i * 3 + 2] = pt.z;
            });
            dotGeo.attributes.position.needsUpdate = true;
            camera.position.x += ((5.0 + parX) - camera.position.x) * 0.04;
            camera.position.y += ((2.6 - parY) - camera.position.y) * 0.04;
            camera.lookAt(1.15, 0, 0);
            renderer.render(scene, camera);
        })();
    }
    init();
    document.addEventListener('pjax:complete', function () { setTimeout(init, 80); });
})();
