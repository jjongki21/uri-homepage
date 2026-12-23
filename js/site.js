/* 상단 메뉴 */
const top_ = document.querySelector(".top");
const menuBtn = document.querySelector(".menu-btn");
const setMenu = (open) => {
  top_.classList.toggle("open", open);
  menuBtn.setAttribute("aria-expanded", open);
  menuBtn.textContent = open ? "닫기" : "메뉴";
};
menuBtn.addEventListener("click", () => setMenu(!top_.classList.contains("open")));
document.querySelectorAll("#nav a").forEach((a) => a.addEventListener("click", () => setMenu(false)));
addEventListener("keydown", (e) => {
  if (e.key === "Escape" && top_.classList.contains("open")) { setMenu(false); menuBtn.focus(); }
});
const onScroll = () => top_.classList.toggle("solid", scrollY > 40);
addEventListener("scroll", onScroll, { passive: true });
onScroll();

/* 작업 페이지: 분야별로 보기 (works.html#ai 처럼 주소로도 열림) */
const filters = [...document.querySelectorAll("[data-filter]")];
if (filters.length) {
  const items = [...document.querySelectorAll("#grid > li")];
  const show = (cat) => {
    const on = filters.find((b) => b.dataset.filter === cat) || filters[0];
    filters.forEach((b) => b.setAttribute("aria-pressed", b === on));
    let n = 0;
    items.forEach((li) => { li.hidden = on !== filters[0] && li.dataset.cat !== on.dataset.filter; n += !li.hidden; });
    document.getElementById("count").textContent = `${on.textContent} ${n}건`;
  };
  filters.forEach((b) => b.addEventListener("click", () => {
    show(b.dataset.filter);
    history.replaceState(null, "", b.dataset.filter === "all" ? location.pathname : "#" + b.dataset.filter);
  }));
  addEventListener("hashchange", () => show(location.hash.slice(1)));
  show(location.hash.slice(1));
}
