/**
 * particle.js
 * オブジェクト指向 スペルカード風・幾何学弾幕背景（HTML5 Canvas）
 * サイドバーの切替ボタン（自動 / 螺旋 / 星弾 / 御札 / OFF）と連動し、選択を保存します。
 */

/**
 * 1. 弾オブジェクトクラス（丸弾・星弾・御札弾）
 */
class Bullet {
    constructor(x, y, vx, vy, options = {}) {
        this.x = x;
        this.y = y;
        this.vx = vx;
        this.vy = vy;
        this.angle = Math.atan2(vy, vx);
        this.spin = options.spin || 0;
        this.rotation = this.angle;
        this.size = options.size || 6;
        this.color = options.color || "#a83232";
        this.shape = options.shape || "orb"; // 'orb' | 'star' | 'ofuda'
        this.alpha = options.alpha !== undefined ? options.alpha : 0.65;
        this.curve = options.curve || 0;
    }

    update() {
        if (this.curve !== 0) {
            const speed = Math.hypot(this.vx, this.vy);
            this.angle += this.curve;
            this.vx = Math.cos(this.angle) * speed;
            this.vy = Math.sin(this.angle) * speed;
        }
        this.x += this.vx;
        this.y += this.vy;
        this.rotation += this.spin;
        if (this.shape === "ofuda") {
            this.rotation = this.angle;
        }
    }

    isOutOfBounds(width, height, margin = 44) {
        return (
            this.x < -margin ||
            this.x > width + margin ||
            this.y < -margin ||
            this.y > height + margin
        );
    }

    draw(ctx) {
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(this.rotation);
        ctx.globalAlpha = this.alpha;

        if (this.shape === "star") {
            this.drawStar(ctx);
        } else if (this.shape === "ofuda") {
            this.drawOfuda(ctx);
        } else {
            this.drawOrb(ctx);
        }

        ctx.restore();
    }

    drawOrb(ctx) {
        ctx.beginPath();
        ctx.arc(0, 0, this.size, 0, Math.PI * 2);
        ctx.fillStyle = this.color;
        ctx.fill();

        ctx.beginPath();
        ctx.arc(0, 0, this.size * 0.52, 0, Math.PI * 2);
        ctx.fillStyle = "#ffffff";
        ctx.fill();
    }

    drawStar(ctx) {
        const spikes = 5;
        const outerRadius = this.size * 1.35;
        const innerRadius = this.size * 0.58;

        ctx.beginPath();
        for (let i = 0; i < spikes * 2; i++) {
            const r = i % 2 === 0 ? outerRadius : innerRadius;
            const a = (i * Math.PI) / spikes - Math.PI / 2;
            const px = Math.cos(a) * r;
            const py = Math.sin(a) * r;
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fillStyle = "#ffffff";
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = this.color;
        ctx.stroke();
    }

    drawOfuda(ctx) {
        const w = this.size * 2.3;
        const h = this.size * 1.15;

        ctx.fillStyle = "#ffffff";
        ctx.strokeStyle = this.color;
        ctx.lineWidth = 1.6;
        ctx.fillRect(-w / 2, -h / 2, w, h);
        ctx.strokeRect(-w / 2, -h / 2, w, h);

        ctx.beginPath();
        ctx.moveTo(-w * 0.25, 0);
        ctx.lineTo(w * 0.25, 0);
        ctx.strokeStyle = this.color;
        ctx.lineWidth = 1.2;
        ctx.stroke();
    }
}

/**
 * 2. 背景魔法陣クラス
 */
class MagicCircle {
    constructor(radius = 140) {
        this.radius = radius;
        this.angle = 0;
    }

    update() {
        this.angle += 0.0038;
    }

    draw(ctx, cx, cy, color = "rgba(47, 79, 60, 0.17)") {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(this.angle);
        ctx.strokeStyle = color;
        ctx.lineWidth = 1.4;

        ctx.beginPath();
        ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(0, 0, this.radius * 0.86, 0, Math.PI * 2);
        ctx.stroke();

        for (let t = 0; t < 2; t++) {
            ctx.beginPath();
            const offset = (t * Math.PI) / 3;
            for (let i = 0; i < 3; i++) {
                const a = offset + (i * Math.PI * 2) / 3;
                const px = Math.cos(a) * this.radius * 0.86;
                const py = Math.sin(a) * this.radius * 0.86;
                if (i === 0) ctx.moveTo(px, py);
                else ctx.lineTo(px, py);
            }
            ctx.closePath();
            ctx.stroke();
        }

        ctx.setLineDash([6, 6]);
        ctx.beginPath();
        ctx.arc(0, 0, this.radius * 0.48, 0, Math.PI * 2);
        ctx.stroke();

        ctx.restore();
    }
}

/**
 * 3. スペルカード背景管理クラス
 */
class SpellCardBackground {
    constructor(options = {}) {
        this.maxBullets = options.maxBullets || 220;
        this.opacity = options.opacity !== undefined ? options.opacity : 0.65;
        this.patternDurationFrames = options.patternDurationFrames || 600;
        this.storageKey = "eisuichi_spellcard_mode";

        this.canvas = null;
        this.ctx = null;
        this.width = 0;
        this.height = 0;
        this.bullets = [];
        this.magicCircle = new MagicCircle(135);
        this.frame = 0;
        this.mode = this.loadSavedMode(options.initialMode || "auto");
        this.patternIndex = this.resolveInitialPattern(this.mode);
        this.rafId = null;

        this.palette = {
            vermilion: "#c62828",
            bamboo: "#2e7d6b",
            indigo: "#3949ab",
            violet: "#7b1fa2",
            gold: "#c49000"
        };

        this.handleResize = this.handleResize.bind(this);
        this.loop = this.loop.bind(this);
    }

    loadSavedMode(fallback) {
        try {
            const saved = localStorage.getItem(this.storageKey);
            if (["auto", "0", "1", "2", "off"].includes(saved)) {
                return saved;
            }
        } catch (e) {
            // ストレージ利用不可環境では既定値を使用
        }
        return fallback;
    }

    resolveInitialPattern(mode) {
        if (mode === "0" || mode === "1" || mode === "2") {
            return Number(mode);
        }
        return 0;
    }

    initCanvas() {
        if (this.canvas) return;
        const existing = document.getElementById("particle-layer");
        if (existing) existing.remove();

        this.canvas = document.createElement("canvas");
        this.canvas.id = "particle-layer";
        this.canvas.className = "p-particle-layer";
        this.canvas.setAttribute("aria-hidden", "true");
        document.body.appendChild(this.canvas);

        this.ctx = this.canvas.getContext("2d");
        this.handleResize();
        window.addEventListener("resize", this.handleResize);
    }

    handleResize() {
        if (!this.canvas || !this.ctx) return;
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        this.width = window.innerWidth;
        this.height = window.innerHeight;
        this.canvas.width = Math.floor(this.width * dpr);
        this.canvas.height = Math.floor(this.height * dpr);
        this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        this.magicCircle.radius = Math.min(this.width, this.height) * 0.19;
    }

    start() {
        this.initCanvas();
        this.bindSwitcherButtons();
        this.syncSwitcherUI();

        if (this.mode === "off") {
            this.clearCanvas();
            return;
        }
        if (this.rafId === null) {
            this.rafId = window.requestAnimationFrame(this.loop);
        }
    }

    stop() {
        if (this.rafId !== null) {
            window.cancelAnimationFrame(this.rafId);
            this.rafId = null;
        }
    }

    clearCanvas() {
        this.bullets = [];
        if (this.ctx) {
            this.ctx.clearRect(0, 0, this.width, this.height);
        }
    }

    /**
     * モード切替 ('auto' | '0' | '1' | '2' | 'off')
     */
    setMode(newMode) {
        if (!["auto", "0", "1", "2", "off"].includes(newMode)) return;
        this.mode = newMode;
        try {
            localStorage.setItem(this.storageKey, newMode);
        } catch (e) {
            // 無視
        }

        this.syncSwitcherUI();

        if (newMode === "off") {
            this.stop();
            this.clearCanvas();
            return;
        }

        this.patternIndex = this.resolveInitialPattern(newMode);
        this.frame = 0;
        if (this.rafId === null) {
            this.rafId = window.requestAnimationFrame(this.loop);
        }
    }

    bindSwitcherButtons() {
        const buttons = document.querySelectorAll("[data-spell-mode]");
        buttons.forEach((btn) => {
            btn.addEventListener("click", () => {
                this.setMode(btn.getAttribute("data-spell-mode"));
            });
        });
    }

    syncSwitcherUI() {
        const buttons = document.querySelectorAll("[data-spell-mode]");
        buttons.forEach((btn) => {
            const isMatch = btn.getAttribute("data-spell-mode") === this.mode;
            btn.classList.toggle("is-active", isMatch);
            btn.setAttribute("aria-pressed", String(isMatch));
        });
    }

    /**
     * PC時は左サイドバー(272px)を除いた右メイン領域の中央に魔法陣を配置
     */
    getOrigin() {
        const sidebarOffset = this.width > 960 ? 272 : 0;
        return {
            x: sidebarOffset + (this.width - sidebarOffset) * 0.5,
            y: this.height * 0.42
        };
    }

    emitPattern() {
        if (this.bullets.length >= this.maxBullets) return;
        const { x: ox, y: oy } = this.getOrigin();

        // パターン0: 二重逆回転・紅白＆竹色スパイラル
        if (this.patternIndex === 0 && this.frame % 14 === 0) {
            const ways = 6;
            const speed = 1.15;
            const baseAngleA = this.frame * 0.045;
            const baseAngleB = -this.frame * 0.035;

            for (let i = 0; i < ways; i++) {
                const a1 = baseAngleA + (i * Math.PI * 2) / ways;
                this.bullets.push(
                    new Bullet(ox, oy, Math.cos(a1) * speed, Math.sin(a1) * speed, {
                        size: 5.5,
                        color: this.palette.vermilion,
                        shape: "orb",
                        alpha: this.opacity,
                        curve: 0.0022
                    })
                );

                const a2 = baseAngleB + (i * Math.PI * 2) / ways;
                this.bullets.push(
                    new Bullet(ox, oy, Math.cos(a2) * (speed * 0.9), Math.sin(a2) * (speed * 0.9), {
                        size: 5,
                        color: this.palette.bamboo,
                        shape: "orb",
                        alpha: this.opacity,
                        curve: -0.0022
                    })
                );
            }
        }
        // パターン1: 五芒星・星弾リング展開
        else if (this.patternIndex === 1 && this.frame % 38 === 0) {
            const ways = 12;
            const speed = 1.05;
            const offset = this.frame * 0.02;
            const colors = [this.palette.indigo, this.palette.gold, this.palette.violet];
            const color = colors[Math.floor(this.frame / 38) % colors.length];

            for (let i = 0; i < ways; i++) {
                const a = offset + (i * Math.PI * 2) / ways;
                this.bullets.push(
                    new Bullet(ox, oy, Math.cos(a) * speed, Math.sin(a) * speed, {
                        size: 6,
                        color,
                        shape: "star",
                        spin: 0.03,
                        alpha: this.opacity
                    })
                );
            }
        }
        // パターン2: 霊札（御札弾）・波打ち放射
        else if (this.patternIndex === 2 && this.frame % 26 === 0) {
            const ways = 10;
            const speed = 1.25;
            const wave = Math.sin(this.frame * 0.05) * 0.6;
            const color = (this.frame / 26) % 2 === 0 ? this.palette.vermilion : this.palette.bamboo;

            for (let i = 0; i < ways; i++) {
                const a = wave + (i * Math.PI * 2) / ways;
                this.bullets.push(
                    new Bullet(ox, oy, Math.cos(a) * speed, Math.sin(a) * speed, {
                        size: 5.5,
                        color,
                        shape: "ofuda",
                        alpha: this.opacity,
                        curve: Math.sin(this.frame * 0.03) * 0.0018
                    })
                );
            }
        }
    }

    loop() {
        this.rafId = window.requestAnimationFrame(this.loop);
        if (document.hidden || !this.ctx) return;

        this.frame++;
        if (this.mode === "auto" && this.frame % this.patternDurationFrames === 0) {
            this.patternIndex = (this.patternIndex + 1) % 3;
        }

        this.ctx.clearRect(0, 0, this.width, this.height);

        const { x: ox, y: oy } = this.getOrigin();
        this.magicCircle.update();
        this.magicCircle.draw(this.ctx, ox, oy);

        this.emitPattern();

        for (let i = this.bullets.length - 1; i >= 0; i--) {
            const b = this.bullets[i];
            b.update();
            b.draw(this.ctx);

            if (b.isOutOfBounds(this.width, this.height)) {
                this.bullets.splice(i, 1);
            }
        }
    }
}

window.addEventListener("DOMContentLoaded", () => {
    window.eisuichiSpellCard = new SpellCardBackground({
        maxBullets: 220,
        opacity: 0.65,
        patternDurationFrames: 600,
        initialMode: "auto"
    });
    window.eisuichiSpellCard.start();
});
