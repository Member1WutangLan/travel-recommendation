const $ = (selector) => document.querySelector(selector);
const search = $("#search"),
  input = search.elements.q;
const home = Boolean($("#cards"));
const normalize = (value) => value.trim().toLowerCase().replace(/\s+/g, " ");
const initial = new URLSearchParams(location.search).get("q") || "";
input.value = initial;
const catalog = home
  ? fetch("travel_recommendation_api.json")
      .then((response) => {
        if (!response.ok) throw Error();
        return response.json();
      })
      .catch(() => {
        $("#status").textContent =
          "Unable to load destinations. Please reload this page.";
        return [];
      })
  : null;

async function render(value, scroll = true) {
  const data = await catalog;
  if (!data.length) return;
  const query = normalize(value);
  const aliases = {
    beach: "Beach",
    beaches: "Beach",
    temple: "Temple",
    temples: "Temple",
    country: "City",
    countries: "City",
    city: "City",
    cities: "City",
  };
  const kind = Object.hasOwn(aliases, query) ? aliases[query] : null;
  const all = !query || query === "all";
  const items = data.filter(
    ([name, country, type]) =>
      all ||
      (kind ? type === kind : normalize(name + " " + country).includes(query)),
  );
  const selected = all
    ? "All"
    : kind === "Beach"
      ? "Beaches"
      : kind === "Temple"
        ? "Temples"
        : kind === "City" || items.some((i) => i[2] === "City")
          ? "Countries"
          : "";
  $("#countries").hidden = selected !== "Countries";
  document
    .querySelectorAll("#filters button,#countries button")
    .forEach((btn) =>
      btn.setAttribute(
        "aria-pressed",
        String(
          btn.textContent === selected || normalize(btn.textContent) === query,
        ),
      ),
    );
  $("#heading").textContent = all
    ? "Travel picks"
    : selected || "Search results";
  $("#status").textContent = all
    ? ""
    : items.length
      ? items.length + " recommendations for “" + value + "”"
      : "No matches. Try beach, temple, country, Japan, Italy or Australia.";
  $("#cards").replaceChildren();
  for (const [name, country, type, picture, zone, alt, description] of items) {
    const card = document.createElement("article");
    const time = new Intl.DateTimeFormat("en-US", {
      timeZone: zone,
      hour: "numeric",
      minute: "2-digit",
    }).format(new Date());
    card.innerHTML =
      '<img src="images/' +
      picture +
      '.webp" alt="' +
      alt +
      '"><div><small>' +
      country +
      " · " +
      type +
      "</small><h3>" +
      name +
      "</h3><p>" +
      description +
      '</p><div class="meta"><span>' +
      time +
      ' local time</span><a target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=' +
      encodeURIComponent(name + ", " + country) +
      '">View map ↗</a></div></div>';
    $("#cards").append(card);
  }
  if (scroll) {
    $("#explore").scrollIntoView();
    $("#heading").focus({ preventScroll: true });
  }
}
function select(value, scroll = true) {
  input.value = value;
  history.replaceState(
    null,
    "",
    location.pathname + (value ? "?q=" + encodeURIComponent(value) : ""),
  );
  render(value, scroll);
}
search.addEventListener("submit", (event) => {
  if (!input.value.trim()) {
    event.preventDefault();
    input.focus();
    input.placeholder = "Try beach, temple or Japan";
    return;
  }
  if (home) {
    event.preventDefault();
    select(input.value.trim());
  }
});
$("#clear").onclick = () => {
  search.reset();
  input.value = "";
  input.placeholder = "Enter a destination or keyword";
  if (home) {
    select("", false);
    window.scrollTo(0, 0);
  }
  input.focus();
};
if (home) {
  render(initial, !!initial || location.hash === "#explore");
  document
    .querySelectorAll("#filters button,#countries button")
    .forEach(
      (button) =>
        (button.onclick = () =>
          select(button.textContent === "All" ? "" : button.textContent)),
    );
  const slides = [
    ["palawan", "El Nido, Philippines"],
    ["tanah-lot", "Tanah Lot, Indonesia"],
    ["kyoto", "Kyoto, Japan"],
  ];
  let position = 0;
  function slide(step) {
    position = (position + step + slides.length) % slides.length;
    $(".hero").style.setProperty(
      "--photo",
      'url("images/' + slides[position][0] + '.webp")',
    );
    $("#caption").textContent = slides[position][1];
    $("#counter").textContent = "0" + (position + 1) + " / 03";
  }
  $(".slides button:first-child").onclick = () => slide(-1);
  $(".slides button:nth-child(2)").onclick = () => slide(1);
  slide(0);
}
if ($("#contact")) {
  $("#contact").onsubmit = (event) => {
    event.preventDefault();
    const form = event.currentTarget.elements;
    if (!form.message.value.trim()) {
      form.message.focus();
      form.message.setCustomValidity("Please write a message.");
      form.message.reportValidity();
      return;
    }
    const body = [
      form.message.value.trim(),
      "",
      form.name.value.trim(),
      form.email.value,
    ].join("\n");
    const subject = "Brújula travel inquiry";
    window.location.href =
      $("#recipient").href +
      "?subject=" +
      encodeURIComponent(subject) +
      "&body=" +
      encodeURIComponent(body);
  };
  $("#contact").elements.message.oninput = (event) =>
    event.target.setCustomValidity("");
}
