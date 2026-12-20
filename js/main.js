/* Seungyeon Baek — portfolio
   왼쪽 인덱스 메뉴를 여기서 한 번에 만들어 모든 페이지에 넣어요.
   메뉴를 바꾸고 싶을 때는 아래 MENU만 고치면 전체 페이지에 반영돼요. */

/* ───────── 메뉴 내용 (이 부분만 수정하세요) ─────────
   경로는 사이트 맨 위 폴더(index.html이 있는 곳) 기준이에요.
   - label : 화면에 보이는 이름
   - href  : 연결할 페이지
   - id    : 하위 메뉴가 있을 때 붙는 id (CSS에서 사용)
   - className : li에 붙일 클래스 (선택)
   - children  : 하위 메뉴 (선택)
   - years     : 연도 목록 [연도, 경로] (선택)                */
const MENU = [
  {
    label: "works",
    href: "pages/works/",
    id: "works-submenu",
    children: [
      {
        label: "paintings",
        href: "pages/works/paintings/",
        years: [
          ["2026", "pages/works/paintings/paintings-2026.html"],
          ["2025", "pages/works/paintings/paintings-2025.html"],
          ["2024", "pages/works/paintings/paintings-2024.html"],
        ],
      },
      { label: "books", href: "pages/works/books/" },
    ],
  },
  {
    label: "texts",
    href: "pages/texts/",
    id: "texts-submenu",
    children: [
      { label: "statement", href: "pages/texts/statement/" },
      { label: "critics", href: "pages/texts/critics/" },
      { label: "notes", href: "pages/texts/notes/" },
    ],
  },
  { label: "drawings", href: "pages/drawings/" },
  { label: "exhibitions", href: "pages/exhibitions/" },
  { label: "cv", href: "pages/cv/", className: "cv-item" },
  { label: "contact", href: "pages/contact/", className: "contact-item" },
];

/* ───────── 메뉴 만들기 ───────── */

// main.js 위치를 기준으로 사이트 맨 위 폴더를 찾아서, 어느 폴더의 페이지든 링크가 맞게 연결돼요.
const scriptEl =
  document.currentScript || document.querySelector('script[src$="js/main.js"]');
const SITE_ROOT = new URL("../", scriptEl.src);

/* 폴더 주소(…/)는 웹에 올리면 그 폴더의 index.html이 자동으로 열려요.
   다만 내 컴퓨터에서 파일을 직접 열어 볼 때는 자동으로 열리지 않아서, 그때만 index.html을 붙여 줘요. */
const isLocalFile = location.protocol === "file:";

const url = (path) => {
  const target = new URL(path, SITE_ROOT);
  if (isLocalFile && target.pathname.endsWith("/")) {
    target.pathname += "index.html";
  }
  return target.href;
};

/* 지금 보고 있는 페이지가 메뉴 어디에 해당하는지 찾아서,
   그 메뉴와 상위 메뉴만 펼친 채로 시작해요. */
const normalize = (pathname) => pathname.replace(/index\.html$/, "");
const currentPath = normalize(location.pathname);

// 메뉴 항목이 현재 페이지와 얼마나 잘 맞는지 (같은 주소 > 같은 폴더 안의 페이지)
function matchScore(href) {
  const path = normalize(new URL(href, SITE_ROOT).pathname);
  if (path === currentPath) return 1000000 + path.length;
  if (path.endsWith("/") && currentPath.startsWith(path)) return path.length;
  return -1;
}

let currentHref = null;
let currentTrail = [];
let bestScore = -1;

function findCurrent(item, trail) {
  const score = matchScore(item.href);
  if (score > bestScore) {
    bestScore = score;
    currentHref = item.href;
    currentTrail = trail;
  }
  const nextTrail = [...trail, item.href];
  (item.children || []).forEach((child) => findCurrent(child, nextTrail));
  (item.years || []).forEach(([, href]) => findCurrent({ href }, nextTrail));
}
MENU.forEach((item) => findCurrent(item, []));

const openHrefs = new Set(currentHref ? [...currentTrail, currentHref] : []);
const isOpen = (href) => openHrefs.has(href);
const linkAttrs = (href) =>
  href === currentHref ? ' class="is-current" aria-current="page"' : "";

function renderYears(years) {
  const items = years
    .map(
      ([year, path]) =>
        `<li><a href="${url(path)}"${linkAttrs(path)}>${year}</a></li>`
    )
    .join("");
  return `<ul class="year-list">${items}</ul>`;
}

function renderChildren(item) {
  const children = item.children
    .map((child) => {
      const years = child.years ? renderYears(child.years) : "";
      const open = isOpen(child.href) ? ' class="is-open"' : "";
      return `<li${open}><a href="${url(child.href)}"${linkAttrs(child.href)}>${child.label}</a>${years}</li>`;
    })
    .join("");
  return `<ul class="submenu" id="${item.id}">${children}</ul>`;
}

function renderItem(item) {
  if (item.children) {
    const open = isOpen(item.href) ? " is-open" : "";
    return `
      <li class="nav-item${open}">
        <div class="nav-toggle">
          <a href="${url(item.href)}"${linkAttrs(item.href)}>${item.label}</a>
          <span class="toggle-mark"></span>
        </div>
        ${renderChildren(item)}
      </li>`;
  }
  const cls = item.className ? ` class="${item.className}"` : "";
  const current = item.href === currentHref ? ' aria-current="page"' : "";
  const linkClass = item.href === currentHref ? ' class="is-current"' : "";
  return `<li${cls}><a href="${url(item.href)}"${linkClass}${current}>${item.label}</a></li>`;
}

const nav = document.querySelector(".index-nav");
if (nav) {
  nav.setAttribute("aria-label", "Main navigation");
  nav.innerHTML = `<ul>${MENU.map(renderItem).join("")}</ul>`;
}

/* ───────── 모바일 햄버거 메뉴 ─────────
   화면이 좁을 때(700px 이하)는 인덱스 메뉴가 숨어 있다가, 오른쪽 위 세 줄 버튼을 누르면 나타나요.
   (버튼 모양과 위치는 style.css의 .menu-toggle, 모바일 부분에서 바꿔요.) */
const siteHeader = document.querySelector(".site-header");

if (nav && siteHeader) {
  const toggle = document.createElement("button");
  toggle.type = "button";
  toggle.className = "menu-toggle";
  toggle.setAttribute("aria-label", "메뉴 열기");
  toggle.setAttribute("aria-expanded", "false");
  toggle.setAttribute("aria-controls", "main-nav");
  toggle.innerHTML = "<span></span><span></span><span></span>";
  nav.id = "main-nav";
  siteHeader.appendChild(toggle);

  const setMenu = (open) => {
    document.body.classList.toggle("menu-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "메뉴 닫기" : "메뉴 열기");
  };

  toggle.addEventListener("click", () =>
    setMenu(!document.body.classList.contains("menu-open"))
  );
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") setMenu(false);
  });
  // 창을 넓히면 메뉴 상태를 초기화
  window.matchMedia("(min-width: 701px)").addEventListener("change", () => setMenu(false));
}


/* ───────── 하위 메뉴 호버 동작 ───────── */

document.querySelectorAll(".submenu").forEach((submenu) => {
  const items = submenu.querySelectorAll(":scope > li");

  items.forEach((item) => {
    item.addEventListener("mouseenter", () => {
      if (item.querySelector(":scope > .year-list")) {
        item.classList.add("year-open");
      }
    });
  });

  const parentItem = submenu.closest(".nav-item");

  if (parentItem) {
    parentItem.addEventListener("mouseleave", () => {
      items.forEach((item) => {
        item.classList.remove("year-open");
      });
    });
  }
});


/* ───────── critics: 제목을 누르면 본문이 오른쪽에 나타나요 ─────────
   각 .critic 블록의 제목으로 왼쪽 목록을 만들고, 누른 글만 오른쪽에 보여줘요.
   같은 제목을 다시 누르면 닫혀요. 주소 끝에 #critic-2처럼 붙이면 그 글이 바로 열려요. */
const criticsLayout = document.querySelector(".critics-layout");

if (criticsLayout) {
  const critics = [...criticsLayout.querySelectorAll(".critic")];
  const list = document.createElement("ul");
  list.className = "critics-list";

  const buttons = critics.map((critic) => {
    const item = document.createElement("li");
    const button = document.createElement("button");

    button.type = "button";
    button.className = "critics-title";
    button.textContent = critic.querySelector(".critic-title").textContent.trim();
    button.setAttribute("aria-controls", critic.id);
    button.setAttribute("aria-expanded", "false");

    item.append(button);
    list.append(item);
    critic.hidden = true;
    return button;
  });

  criticsLayout.prepend(list);
  criticsLayout.classList.add("is-ready");

  const showCritic = (index) => {
    critics.forEach((critic, i) => {
      critic.hidden = i !== index;
      buttons[i].setAttribute("aria-expanded", String(i === index));
    });
  };

  buttons.forEach((button, i) => {
    button.addEventListener("click", () => {
      showCritic(critics[i].hidden ? i : -1);
    });
  });

  const startIndex = critics.findIndex((critic) => `#${critic.id}` === location.hash);
  if (startIndex >= 0) {
    showCritic(startIndex);
  }
}


/* ───────── 가로로 긴 작품: 마우스로 끌어서 좌우 이동 ─────────
   연도별 페이지의 .painting-scroll(이미지 칸)이 화면보다 넓을 때만 스크롤돼요.
   트랙패드·터치는 그냥 밀면 되고, 마우스는 끌거나 이미지 아래 스크롤바를 쓰면 돼요. */
document.querySelectorAll(".painting-scroll").forEach((box) => {
  let dragging = false;
  let startX = 0;
  let startScroll = 0;

  const updateScrollable = () => {
    box.classList.toggle("is-scrollable", box.scrollWidth > box.clientWidth + 1);
  };

  updateScrollable();
  window.addEventListener("load", updateScrollable);
  window.addEventListener("resize", updateScrollable);
  box.querySelectorAll("img").forEach((img) => img.addEventListener("load", updateScrollable));

  box.addEventListener("dragstart", (event) => event.preventDefault());

  box.addEventListener("pointerdown", (event) => {
    if (event.pointerType !== "mouse" || event.button !== 0) return;
    if (box.scrollWidth <= box.clientWidth) return;

    dragging = true;
    startX = event.clientX;
    startScroll = box.scrollLeft;
    box.setPointerCapture(event.pointerId);
    box.classList.add("is-dragging");
  });

  box.addEventListener("pointermove", (event) => {
    if (!dragging) return;
    box.scrollLeft = startScroll - (event.clientX - startX);
  });

  const stopDragging = () => {
    dragging = false;
    box.classList.remove("is-dragging");
  };

  box.addEventListener("pointerup", stopDragging);
  box.addEventListener("pointercancel", stopDragging);
});


/* ───────── 전시 미리보기: 잘라낼 위치를 px로 정하기 ─────────
   사진을 3:2(전시)로 자를 때 어느 부분을 보여줄지 정해요.
   style="--crop-x: 120; --crop-y: 0;" 처럼 쓰면, 원본 사진 기준 120px 지점부터 잘라서 보여줘요.
   (가로로 긴 사진은 --crop-x, 세로로 긴 사진은 --crop-y가 효과 있어요. 50%처럼 퍼센트도 돼요.
    안 쓰면 가운데예요.) */
const cropImages = document.querySelectorAll(".exhibition-thumb img");

function applyCrop(img) {
  const style = getComputedStyle(img);
  const rawX = style.getPropertyValue("--crop-x").trim();
  const rawY = style.getPropertyValue("--crop-y").trim();
  if (!rawX && !rawY) return;

  const naturalW = img.naturalWidth;
  const naturalH = img.naturalHeight;
  if (!naturalW || !naturalH) return;

  // 칸을 채우도록 확대된 크기와, 잘려 나가는 길이
  const boxW = img.clientWidth;
  const boxH = img.clientHeight;
  const scale = Math.max(boxW / naturalW, boxH / naturalH);
  const overflowX = naturalW * scale - boxW;
  const overflowY = naturalH * scale - boxH;

  const shift = (raw, overflow) => {
    if (!raw) return overflow / 2;
    if (raw.endsWith("%")) return (overflow * parseFloat(raw)) / 100;
    return Math.min(Math.max(parseFloat(raw) * scale, 0), overflow);
  };

  img.style.objectPosition = `${-shift(rawX, overflowX)}px ${-shift(rawY, overflowY)}px`;
}

cropImages.forEach((img) => {
  if (img.complete) {
    applyCrop(img);
  } else {
    img.addEventListener("load", () => applyCrop(img));
  }
});
window.addEventListener("resize", () => cropImages.forEach(applyCrop));

/* ───────── 클로즈업 크게 보기 ─────────
   연도별 페이지의 .painting-details 안 작은 사진을 누르면 화면에 크게 나타나요.
   바깥을 누르거나 Esc로 닫고, 좌우 화살표(또는 ‹ ›)로 같은 작품의 다른 클로즈업을 볼 수 있어요. */
const detailGroups = document.querySelectorAll(".painting-details");

if (detailGroups.length) {
  let overlay;
  let bigImage;
  let counter;
  let items = [];
  let index = 0;
  let opener = null;

  const build = () => {
    overlay = document.createElement("div");
    overlay.className = "lightbox";
    overlay.hidden = true;
    overlay.setAttribute("role", "dialog");
    overlay.setAttribute("aria-modal", "true");
    overlay.innerHTML = `
      <button type="button" class="lightbox-close" aria-label="닫기">close</button>
      <button type="button" class="lightbox-prev" aria-label="이전">‹</button>
      <img class="lightbox-image" alt="">
      <button type="button" class="lightbox-next" aria-label="다음">›</button>
      <p class="lightbox-count"></p>`;
    document.body.append(overlay);

    bigImage = overlay.querySelector(".lightbox-image");
    counter = overlay.querySelector(".lightbox-count");

    overlay.addEventListener("click", (event) => {
      if (event.target === overlay) close();
    });
    overlay.querySelector(".lightbox-close").addEventListener("click", close);
    overlay.querySelector(".lightbox-prev").addEventListener("click", () => show(index - 1));
    overlay.querySelector(".lightbox-next").addEventListener("click", () => show(index + 1));
    document.addEventListener("keydown", (event) => {
      if (overlay.hidden) return;
      if (event.key === "Escape") close();
      if (event.key === "ArrowLeft") show(index - 1);
      if (event.key === "ArrowRight") show(index + 1);
    });
  };

  const show = (i) => {
    index = (i + items.length) % items.length;
    const button = items[index];
    const thumb = button.querySelector("img");
    bigImage.src = button.dataset.large || thumb.currentSrc || thumb.src;
    bigImage.alt = thumb.alt;
    counter.textContent = `${index + 1} / ${items.length}`;
    overlay.querySelectorAll(".lightbox-prev, .lightbox-next").forEach((b) => {
      b.hidden = items.length < 2;
    });
  };

  const open = (group, i, button) => {
    if (!overlay) build();
    items = group;
    opener = button;
    overlay.hidden = false;
    document.body.style.overflow = "hidden";
    show(i);
    overlay.querySelector(".lightbox-close").focus();
  };

  function close() {
    overlay.hidden = true;
    document.body.style.overflow = "";
    if (opener) opener.focus();
  }

  detailGroups.forEach((group) => {
    const buttons = [...group.querySelectorAll(".painting-detail")];
    buttons.forEach((button, i) => button.addEventListener("click", () => open(buttons, i, button)));
  });
}
