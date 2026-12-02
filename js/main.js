/**
 * main.js
 * 東方永萃地 2026年度版（案A：左固定サイドバー＋右メイン型）
 * オブジェクト指向アプリケーション構成
 */

/**
 * 1. ローディング画面制御クラス
 */
class LoadingScreen {
    constructor(elementId = "loading", delayMs = 650) {
        this.element = document.getElementById(elementId);
        this.delayMs = delayMs;
    }

    hide() {
        if (!this.element) return;
        window.setTimeout(() => {
            this.element.classList.add("loaded");
        }, this.delayMs);
    }
}

/**
 * 2. スマホ用サイドバードロワー制御クラス
 */
class SidebarDrawer {
    constructor() {
        this.sidebar = document.getElementById("sidebar");
        this.toggleBtn = document.getElementById("sidebar-toggle");
        this.backdrop = document.getElementById("sidebar-backdrop");
    }

    init() {
        if (!this.sidebar || !this.toggleBtn || !this.backdrop) return;

        this.toggleBtn.addEventListener("click", () => this.toggle());
        this.backdrop.addEventListener("click", () => this.close());

        this.sidebar.querySelectorAll(".l-nav__link").forEach((link) => {
            link.addEventListener("click", () => this.close());
        });

        document.addEventListener("keydown", (e) => {
            if (e.key === "Escape") this.close();
        });
    }

    toggle() {
        const isOpen = this.sidebar.classList.toggle("is-open");
        this.backdrop.classList.toggle("is-open", isOpen);
        this.toggleBtn.setAttribute("aria-expanded", String(isOpen));
    }

    close() {
        this.sidebar.classList.remove("is-open");
        this.backdrop.classList.remove("is-open");
        this.toggleBtn.setAttribute("aria-expanded", "false");
    }
}

/**
 * 3. スクロール連動フェードインクラス (IntersectionObserver)
 */
class ScrollReveal {
    constructor(selector = ".js-reveal") {
        this.elements = document.querySelectorAll(selector);
    }

    init() {
        if (!this.elements.length || !("IntersectionObserver" in window)) return;

        document.documentElement.classList.add("js-reveal-ready");

        const observer = new IntersectionObserver(
            (entries, obs) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add("is-shown");
                        obs.unobserve(entry.target);
                    }
                });
            },
            { threshold: 0.08, rootMargin: "0px 0px -24px 0px" }
        );

        this.elements.forEach((el) => observer.observe(el));
    }
}

/**
 * 4. ページトップへ戻るボタン制御クラス
 */
class ScrollToTop {
    constructor(buttonId = "back-to-top", thresholdPx = 280) {
        this.button = document.getElementById(buttonId);
        this.thresholdPx = thresholdPx;
    }

    init() {
        if (!this.button) return;

        const updateVisibility = () => {
            const shouldShow = window.scrollY > this.thresholdPx;
            this.button.classList.toggle("is-visible", shouldShow);
        };

        window.addEventListener("scroll", updateVisibility, { passive: true });
        this.button.addEventListener("click", () => {
            window.scrollTo({ top: 0, behavior: "smooth" });
        });

        updateVisibility();
    }
}

/**
 * 5. 外部テキスト自動読み込みクラス (.text-loader)
 */
class TextLoader {
    constructor(selector = ".text-loader") {
        this.targets = document.querySelectorAll(selector);
    }

    loadAll() {
        this.targets.forEach((element) => {
            const filePath = element.getAttribute("data-src");
            if (!filePath) return;

            fetch(filePath)
                .then((response) => {
                    if (!response.ok) throw new Error(`テキスト読み込みエラー: ${filePath}`);
                    return response.text();
                })
                .then((text) => {
                    element.innerText = text.trim();
                })
                .catch((error) => {
                    element.innerText = "テキストの読み込みに失敗しました。";
                    console.error(error);
                });
        });
    }
}

/**
 * 6. 東方紅楼夢・代表交代 カウントダウンタイマークラス（サイドバー常駐）
 */
class CountdownTimer {
    constructor(options = {}) {
        this.eventEl = document.getElementById(options.eventId || "event-name");
        this.timerEl = document.getElementById(options.timerId || "timer");
        this.dateEl = document.getElementById(options.dateId || "event-date");
        this.daysEl = document.getElementById(options.daysId || "days");
        this.hoursEl = document.getElementById(options.hoursId || "hours");
        this.jsonPath = options.jsonPath || "./json/kouroumu-date.json";
    }

    init() {
        if (!this.timerEl) return;

        fetch(this.jsonPath)
            .then((res) => {
                if (!res.ok) throw new Error("日程JSONが見つかりません");
                return res.json();
            })
            .then((dateList) => this.startLoop(dateList))
            .catch((err) => {
                console.error(err);
                if (this.dateEl) this.dateEl.innerText = "（日程情報なし）";
            });
    }

    startLoop(dateList) {
        const update = () => {
            const now = Date.now();
            let targetItem = null;
            let targetTime = null;

            for (const item of dateList) {
                const eventTime = new Date(item.date).getTime();
                if (eventTime > now) {
                    targetItem = item;
                    targetTime = eventTime;
                    break;
                }
            }

            if (!targetTime || !targetItem) {
                if (this.eventEl) this.eventEl.innerText = "次回 東方紅楼夢";
                this.timerEl.innerText = "日程調整中";
                if (this.dateEl) this.dateEl.innerText = "（日程未定）";
                return;
            }

            if (this.eventEl) {
                this.eventEl.innerText = `${targetItem.event} まで`;
            }

            if (this.dateEl) {
                const d = new Date(targetItem.date);
                this.dateEl.innerText = `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日 開催予定`;
            }

            const gap = targetTime - now;
            if (gap <= 0) {
                this.timerEl.innerText = "本日開催！";
                return;
            }

            const dayMs = 1000 * 60 * 60 * 24;
            const hourMs = 1000 * 60 * 60;
            const days = Math.floor(gap / dayMs);
            const hours = Math.floor((gap % dayMs) / hourMs);

            if (this.daysEl) this.daysEl.innerText = String(days);
            if (this.hoursEl) this.hoursEl.innerText = String(hours);
        };

        update();
        window.setInterval(update, 60000);
    }
}

/**
 * 7. シネマティック Swiper スライドショー制御クラス
 */
class SliderController {
    constructor(selector = ".swiper-container") {
        this.selector = selector;
        this.element = document.querySelector(selector);
        this.instance = null;
    }

    init() {
        if (!this.element || typeof Swiper === "undefined") return;

        this.instance = new Swiper(this.selector, {
            loop: true,
            slidesPerView: "auto",
            centeredSlides: true,
            spaceBetween: 20,
            speed: 650,
            autoplay: {
                delay: 3800,
                disableOnInteraction: false
            },
            pagination: {
                el: ".swiper-pagination",
                clickable: true
            },
            navigation: {
                nextEl: ".swiper-button-next",
                prevEl: ".swiper-button-prev"
            }
        });
    }
}

/**
 * 8. 画像拡大モーダル（前後送り・キーボード操作対応ライトボックス）
 */
class ImageModal {
    constructor() {
        this.modal = document.getElementById("image-modal");
        this.modalImg = document.getElementById("modal-img");
        this.caption = document.getElementById("caption");
        this.closeBtn = document.querySelector(".p-modal__close");
        this.prevBtn = document.getElementById("modal-prev");
        this.nextBtn = document.getElementById("modal-next");

        this.items = [];
        this.currentIndex = 0;
    }

    init() {
        if (!this.modal || !this.modalImg) return;

        if (this.closeBtn) {
            this.closeBtn.addEventListener("click", () => this.close());
        }
        if (this.prevBtn) {
            this.prevBtn.addEventListener("click", (e) => {
                e.stopPropagation();
                this.step(-1);
            });
        }
        if (this.nextBtn) {
            this.nextBtn.addEventListener("click", (e) => {
                e.stopPropagation();
                this.step(1);
            });
        }

        this.modal.addEventListener("click", (e) => {
            if (e.target === this.modal) {
                this.close();
            }
        });

        document.addEventListener("keydown", (e) => {
            if (!this.modal.classList.contains("is-open")) return;
            if (e.key === "Escape") this.close();
            if (e.key === "ArrowLeft") this.step(-1);
            if (e.key === "ArrowRight") this.step(1);
        });
    }

    openList(items, startIndex = 0) {
        if (!this.modal || !this.modalImg || !items.length) return;
        this.items = items;
        this.currentIndex = startIndex;
        this.renderCurrent();
        this.modal.classList.add("is-open");
    }

    step(delta) {
        if (this.items.length <= 1) return;
        this.currentIndex = (this.currentIndex + delta + this.items.length) % this.items.length;
        this.renderCurrent();
    }

    renderCurrent() {
        const current = this.items[this.currentIndex];
        if (!current) return;

        this.modalImg.src = current.src;
        this.modalImg.alt = current.title;

        if (this.caption) {
            const countText = this.items.length > 1
                ? ` （${this.currentIndex + 1} / ${this.items.length}）`
                : "";
            this.caption.innerText = `${current.title}${countText}`;
        }

        const showNav = this.items.length > 1 ? "flex" : "none";
        if (this.prevBtn) this.prevBtn.style.display = showNav;
        if (this.nextBtn) this.nextBtn.style.display = showNav;
    }

    close() {
        if (!this.modal) return;
        this.modal.classList.remove("is-open");
    }
}

/**
 * 9. 作品ギャラリー管理クラス（全24作品保護・件数バッジ・音声排他再生・ライトボックス連携）
 */
class GalleryManager {
    constructor(options = {}) {
        this.container = document.getElementById(options.containerId || "gallery-list");
        this.filterButtons = document.querySelectorAll(options.filterSelector || ".filter-btn");
        this.jsonPath = options.jsonPath || "./json/works.json";
        this.modal = options.modal || null;
    }

    init() {
        if (!this.container) return;
        this.bindEvents();
        this.loadWorks();
    }

    bindEvents() {
        this.container.addEventListener("click", (e) => {
            if (e.target.tagName !== "IMG" || !this.modal) return;

            const visibleImages = Array.from(
                this.container.querySelectorAll(".p-gallery__item:not(.is-hidden) .c-card__media img")
            );
            const clickedIndex = visibleImages.indexOf(e.target);
            if (clickedIndex === -1) return;

            const list = visibleImages.map((img) => {
                const card = img.closest(".p-gallery__item");
                const titleEl = card ? card.querySelector(".c-card__title") : null;
                return {
                    src: img.src,
                    title: titleEl ? titleEl.innerText : img.alt || ""
                };
            });

            this.modal.openList(list, clickedIndex);
        });

        this.container.addEventListener("play", (e) => {
            if (e.target.tagName !== "AUDIO") return;
            this.container.querySelectorAll("audio").forEach((audio) => {
                if (audio !== e.target && !audio.paused) {
                    audio.pause();
                }
            });
            const card = e.target.closest(".p-gallery__item");
            if (card) card.classList.add("is-playing");
        }, true);

        const clearPlaying = (e) => {
            if (e.target.tagName !== "AUDIO") return;
            const card = e.target.closest(".p-gallery__item");
            if (card) card.classList.remove("is-playing");
        };
        this.container.addEventListener("pause", clearPlaying, true);
        this.container.addEventListener("ended", clearPlaying, true);

        this.filterButtons.forEach((btn) => {
            btn.addEventListener("click", () => {
                this.filterButtons.forEach((b) => b.classList.remove("is-active"));
                btn.classList.add("is-active");
                this.filterBy(btn.getAttribute("data-filter"));
            });
        });
    }

    loadWorks() {
        fetch(this.jsonPath)
            .then((response) => {
                if (!response.ok) throw new Error("works.json の読み込みに失敗しました");
                return response.json();
            })
            .then((works) => {
                this.render(works);
                this.updateFilterCounts(works);
            })
            .catch((error) => {
                console.error("カード生成エラー:", error);
            });
    }

    updateFilterCounts(works) {
        const counts = { all: works.length };
        works.forEach((item) => {
            counts[item.category] = (counts[item.category] || 0) + 1;
        });

        this.filterButtons.forEach((btn) => {
            const key = btn.getAttribute("data-filter");
            const countSpan = btn.querySelector(".c-btn__count");
            if (countSpan) {
                countSpan.innerText = String(counts[key] || 0);
            }
        });
    }

    render(works) {
        const fragment = document.createDocumentFragment();

        works.forEach((item) => {
            const card = document.createElement("article");
            const hasImage = Boolean(item.image && item.image !== "");
            card.className = `c-card p-gallery__item${hasImage ? " has-image" : ""}`;
            card.setAttribute("data-category", item.category);

            const imageHTML = hasImage
                ? `<div class="c-card__media"><img src="${item.image}" alt="${item.title}" loading="lazy"></div>`
                : "";

            const badgeHTML = item.badge
                ? `<span class="c-badge c-badge--${item.category}">${item.badge}</span>`
                : "";

            let mediaHTML = "";
            if (item.audio) {
                mediaHTML = `<audio controls preload="none" src="${item.audio}" class="p-gallery__media-player"></audio>`;
            } else if (item.video) {
                mediaHTML = `<video controls preload="metadata" src="${item.video}" class="p-gallery__media-player"></video>`;
            }

            const linkHTML = item.link
                ? `<a href="${item.link}" class="p-gallery__read-more" target="_blank" rel="noopener noreferrer">詳細 / 読む &raquo;</a>`
                : "";

            const textClass = item.category === "novel"
                ? "c-card__text p-gallery__novel-preview"
                : "c-card__text";

            card.innerHTML = `
                ${imageHTML}
                <div class="c-card__body">
                    <h3 class="c-card__title">${item.title}</h3>
                    <p class="${textClass}">${item.text || ""}</p>
                    ${mediaHTML}
                    ${linkHTML}
                </div>
                ${badgeHTML}
            `;

            fragment.appendChild(card);
        });

        this.container.appendChild(fragment);
    }

    filterBy(category) {
        const items = this.container.querySelectorAll(".p-gallery__item");
        items.forEach((item) => {
            item.classList.remove("is-visible", "is-hidden");
            const itemCat = item.getAttribute("data-category");
            if (category === "all" || itemCat === category) {
                item.classList.add("is-visible");
            } else {
                item.classList.add("is-hidden");
            }
        });
    }
}

/**
 * 10. アプリケーション統合起動クラス
 */
class EisuichiApp {
    constructor() {
        this.loading = new LoadingScreen("loading", 650);
        this.drawer = new SidebarDrawer();
        this.scrollReveal = new ScrollReveal(".js-reveal");
        this.scrollToTop = new ScrollToTop("back-to-top", 280);
        this.textLoader = new TextLoader(".text-loader");
        this.countdown = new CountdownTimer();
        this.slider = new SliderController(".swiper-container");
        this.imageModal = new ImageModal();
        this.gallery = new GalleryManager({ modal: this.imageModal });
    }

    boot() {
        this.drawer.init();
        this.scrollReveal.init();
        this.scrollToTop.init();
        this.textLoader.loadAll();
        this.countdown.init();
        this.slider.init();
        this.imageModal.init();
        this.gallery.init();
        this.loading.hide();
    }
}

window.addEventListener("load", () => {
    const app = new EisuichiApp();
    app.boot();
});
