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


// ▼▼▼ 3. 桜のアニメーション ▼▼▼
function createPetal() {
    const petal = document.createElement('div');
    petal.classList.add('petal');
    petal.style.left = Math.random() * 100 + 'vw';
    petal.style.animationDuration = Math.random() * 5 + 5 + 's';
    const size = Math.random() * 10 + 10;
    petal.style.width = size + 'px';
    petal.style.height = size + 'px';
    
    document.body.appendChild(petal);
    
    setTimeout(() => {
        petal.remove();
    }, 10000);
}
// 桜を開始
setInterval(createPetal, 300);




// ▼▼▼ 4. カウントダウンタイマー（1秒ごとに更新） ▼▼▼

function countDownKouroumu() {
    // 1. 要素の取得
    const timerElement = document.getElementById("timer");
    // ★ここを追加：日付を表示する場所をIDで確実に取得
    const dateTextElement = document.getElementById("event-date"); 
    
    if (!timerElement) return;

    // 2. JSON取得
    fetch('./json/kouroumu-date.json')
        .then(res => {
            if (!res.ok) throw new Error('JSON not found');
            return res.json();
        })
        .then(data => {
            startTimer(data);
        })
        .catch(err => {
            console.error(err);
            // エラー時はメッセージを出す
            if(dateTextElement) dateTextElement.innerText = "（日程情報なし）";
        });


    // 3. 計算ロジック
    function startTimer(dateList) {
        
        function updateTimer() {
            const now = new Date().getTime();
            let targetDate = null;

            // リストから未来の日付を探す
            for (let i = 0; i < dateList.length; i++) {
                const eventTime = new Date(dateList[i].date).getTime();
                
                if (eventTime > now) {
                    targetDate = eventTime;

                    // ▼▼▼ ここで日付を更新します！ ▼▼▼
                    if (dateTextElement) {
                        // JSONの日付文字列を「日付データ」に変換
                        const d = new Date(dateList[i].date);
                        
                        // 年・月・日を取り出す（月は0から始まるので+1する）
                        const year = d.getFullYear();
                        const month = d.getMonth() + 1;
                        const date = d.getDate();

                        // 画面の文字を書き換える
                        // 例：「（2026年10月11日 開催予定）」
                        dateTextElement.innerText = `（${year}年${month}月${date}日 開催予定）`;
                    }
                    // ▲▲▲ 更新完了 ▲▲▲

                    break; // 見つかったのでループ終了
                }
            }

            // 予定がない場合
            if (!targetDate) {
                timerElement.innerText = "次回の日程は調整中です";
                if (dateTextElement) dateTextElement.innerText = "（日程未定）";
                return;
            }

            // カウントダウン計算
            const gap = targetDate - now;
            const second = 1000;
            const minute = second * 60;
            const hour = minute * 60;
            const day = hour * 24;

            const textDay = Math.floor(gap / day);
            const textHour = Math.floor((gap % day) / hour);

            if (gap > 0) {
                const elDays = document.getElementById("days");
                const elHours = document.getElementById("hours");
                if(elDays) elDays.innerText = textDay;
                if(elHours) elHours.innerText = textHour;
            } else {
                timerElement.innerText = "開催当日！";
                if(dateTextElement) dateTextElement.innerText = "（本日開催！）";
            }
        }

        updateTimer();
        setInterval(updateTimer, 1000);
    }
}
// ▼▼▼ 5. テキスト自動読み込み機能 (fetch) ▼▼▼
function loadTexts() {
    const targets = document.querySelectorAll('.text-loader');
    targets.forEach(element => {
        const filePath = element.getAttribute('data-src');
        if (!filePath) return;

        fetch(filePath)
            .then(response => {
                if (!response.ok) throw new Error('File not found: ' + filePath);
                return response.text();
            })
            .then(data => {
                element.innerText = data;
            })
            .catch(error => {
                element.innerText = "読み込み失敗";
                console.error('Error:', error);
            });
    });
}


// ▼▼▼ 6. スライドショー (Swiper) ▼▼▼
// ページ内にスライドショーがある場合のみ実行
if (document.querySelector('.swiper-container')) {
    let swiper = new Swiper('.swiper-container', {
        loop: true,
        slidesPerView: 1,
        spaceBetween: 30,
        centeredSlides: true,
        speed: 600,
        autoplay: {
            delay: 3000,
            disableOnInteraction: false,
        },
        
        navigation: {
            nextEl: '.swiper-button-next',
            prevEl: '.swiper-button-prev',
        },
    });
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
