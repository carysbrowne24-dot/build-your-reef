const categories = [
  { id: "seafood", name: "Seafood", icon: "≈" },
  { id: "sandwiches", name: "Burgers and sandwiches", icon: "≡" },
  { id: "fresh", name: "Fresh bowls and salads", icon: "✿" },
  { id: "pizza", name: "Pizza", icon: "◔" },
];

const menu = [
  ["fish-chips", "seafood", "Gabe's Fish & Chips", 2195, "Battered fish served with chips."],
  ["lobster", "seafood", "Lobster Roll", 2999, "Lobster tucked into a roll."],
  ["crab", "seafood", "Stone Crab Roll", 2395, "Stone crab served in a roll."],
  ["burger", "sandwiches", "Reef Burger", 1399, "The Shack’s namesake burger."],
  ["cheesesteak", "sandwiches", "The Reefer Cheesesteak", 1495, "The Shack’s take on a cheesesteak."],
  ["coop", "sandwiches", "Chicken Coop", 1050, "A chicken sandwich from the Shack."],
  ["parm", "sandwiches", "Chicken Parmigiana", 1399, "Chicken parmigiana in a sandwich."],
  ["caprese", "sandwiches", "Chicken Caprese Sandwich", 1395, "Chicken and caprese flavors in a sandwich."],
  ["tex-mex", "fresh", "Tex-Mex Bowl", 1495, "A bowl with Tex-Mex flavors."],
  ["power", "fresh", "Power Bowl", 1395, "A bowl from the Shack’s fresh menu."],
  ["caesar", "fresh", "Chicken Caesar Salad", 1399, "A Caesar salad topped with chicken."],
  ["vegan", "fresh", "Hot Vegan Bowl", 1499, "A warm plant-based bowl."],
  ["pizza", "pizza", "12-inch Bar Style Pizza", 1300, "A 12-inch bar-style pie.", "Base price"],
].map(([id, category, name, price, description, qualifier]) => ({ id, category, name, price, description, qualifier }));

const extras = [
  ["fries", "Crinkle Cut Fries", 550, "Starting at"],
  ["cheese-fries", "Cheese Fries", 650, "Starting at"],
  ["rings", "Onion Rings", 600, "Starting at"],
  ["egg-rolls", "Philly Cheesesteak Egg Rolls", 999],
  ["wings", "Six Wings", 899],
  ["shrimp", "Fried Shrimp", 1295],
].map(([id, name, price, qualifier]) => ({ id, name, price, qualifier }));

const state = { stage: 1, category: null, main: null, extras: [], budget: Infinity };
const stage = document.querySelector("#stage");
const budget = document.querySelector("#budget");
const feedback = document.querySelector("#feedback");
const builder = document.querySelector("#build");
const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
const dollars = (cents) => money.format(cents / 100);
const sum = (items) => items.reduce((total, item) => total + item.price, 0);
const subtotal = () => (state.main?.price ?? 0) + sum(state.extras);
const fits = (price) => price < state.budget;
const priceLabel = (item) => {
  if (item.qualifier === "Starting at") return `Starting at ${dollars(item.price)}`;
  if (item.qualifier) return `${dollars(item.price)} · ${item.qualifier}`;
  return dollars(item.price);
};

function button(label, action, variant = "secondary") {
  return `<button type="button" class="button ${variant}" data-action="${action}">${label}</button>`;
}

function heading(title, description) {
  return `<h2 tabindex="-1">${title}</h2><p class="intro">${description}</p>`;
}

function card(item, action, { selected = false, disabled = false } = {}) {
  const actionLabel = disabled ? "Over this meal’s budget" : selected ? (action === "extra" ? "✓ Added · Remove" : "✓ Current main") : (action === "extra" ? "+ Add extra" : "Choose main →");
  return `<button type="button" class="card" data-action="${action}" data-id="${item.id}" aria-pressed="${selected}" ${disabled ? "disabled" : ""}>
    <img src="./assets/${item.id}.webp" alt="" width="380" height="238">
    <span class="card-copy"><span class="card-title">${item.name}</span><span class="card-price">${priceLabel(item)}</span>
    ${item.description ? `<small>${item.description}</small>` : ""}<span class="card-action">${actionLabel}</span></span>
  </button>`;
}

function renderCravings() {
  return heading("What’s Your Craving?", "Pick a menu category to find your main, or let us build you a surprise meal.") +
    `<div class="choices">${categories.map((category) => `<button type="button" class="choice" data-action="category" data-id="${category.id}"><span aria-hidden="true">${category.icon}</span>${category.name}</button>`).join("")}
    <button type="button" class="choice" data-action="random"><span aria-hidden="true">✦</span>Surprise me</button></div>`;
}

function renderMains() {
  const category = categories.find((option) => option.id === state.category);
  const available = menu.filter((item) => item.category === category.id && fits(item.price));
  const hasHidden = menu.some((item) => item.category === category.id && !fits(item.price));
  return heading("Choose Your Main", `Explore the ${category.name.toLowerCase()} menu and pick your main.`) +
    (available.length ? `<div class="choices">${available.map((item) => card(item, "main", { selected: state.main === item })).join("")}</div>` : "") +
    (hasHidden ? `<p class="empty">${available.length ? "Some mains are above" : "No mains in this category fit"} your current budget. Adjust the budget or try another craving.</p>` : "") +
    `<div class="actions">${button("← Change craving", "cravings")}</div>`;
}

function renderExtras() {
  return heading("Make It a Combo", `Start with ${state.main.name}. Add as many extras as your budget allows.`) +
    `<div class="choices">${extras.map((item) => {
      const selected = state.extras.includes(item);
      return card(item, "extra", { selected, disabled: !selected && !fits(subtotal() + item.price) });
    }).join("")}</div>
    <div class="actions">${button("← Change main", "mains")}${button("No extras", "clear")}${button("See My Meal →", "results", "dark")}</div>`;
}

function personality() {
  if (state.main.category === "seafood") return ["Coastal Classic", "You went straight for the seafood. That’s a Reef Road kind of meal."];
  if (state.main.category === "fresh") return ["Fresh Catch", "You built your meal around a bowl or salad from the Shack’s fresh menu."];
  if (state.main.category === "pizza" || state.extras.some((item) => ["cheese-fries", "rings", "egg-rolls"].includes(item.id))) {
    return ["Comfort Food Lover", "Your picks make for a satisfying comfort-food combo."];
  }
  return ["Shack Favorite", "You built your meal around one of the Shack’s burger or sandwich picks."];
}

function renderResults() {
  const [name, description] = personality();
  const additions = state.extras.length ? `You paired it with ${new Intl.ListFormat("en-US").format(state.extras.map((item) => item.name))}.` : "You kept it simple with the main on its own.";
  return `<h2 tabindex="-1">Your Perfect Reef Meal</h2><p class="result-personality">${name}</p>
    <p>${description} ${additions}</p>
    <ul class="result-list">${[state.main, ...state.extras].map((item) => `<li><span>${item.name}</span><span>${dollars(item.price)}</span></li>`).join("")}
    ${state.extras.length ? "" : "<li>No extras selected</li>"}</ul>
    <p class="result-total"><span>Estimated meal subtotal</span><span>${dollars(subtotal())}</span></p>
    <div class="actions"><a class="button primary" href="https://thereefshack.toast.site/order">Order from The Reef Shack</a>${button("Edit meal", "edit")}${button("Start over", "reset")}</div>`;
}

function render({ focusHeading = false, focusId, message = "" } = {}) {
  const views = [renderCravings, renderMains, renderExtras, renderResults];
  stage.innerHTML = views[state.stage - 1]();
  document.querySelectorAll(".steps li").forEach((step, index) => {
    step.classList.toggle("complete", index < state.stage - 1);
    if (index === state.stage - 1) step.setAttribute("aria-current", "step");
    else step.removeAttribute("aria-current");
  });
  document.querySelector("#progress").value = state.stage === 4 ? 4 : state.stage - 1;
  document.querySelector("#subtotal").textContent = dollars(subtotal());
  const count = state.extras.length;
  document.querySelector("#meal-count").textContent = state.main ? `1 main · ${count} ${count === 1 ? "extra" : "extras"}` : "Choose a main to get started.";
  budget.value = String(state.budget);
  feedback.textContent = message;
  if (focusHeading) stage.querySelector("h2").focus({ preventScroll: true });
  if (focusId) stage.querySelector(`[data-id="${focusId}"]`)?.focus({ preventScroll: true });
}

function go(next, message = "") {
  state.stage = next;
  render({ focusHeading: true, message });
  builder.scrollIntoView({ block: "start" });
}

function surprise() {
  const eligible = menu.filter((item) => fits(item.price));
  const randomPick = (items) => items[Math.floor(Math.random() * items.length)];
  state.main = randomPick(eligible);
  state.category = state.main.category;
  const combinations = extras.reduce((sets, item) => [
    ...sets,
    ...sets.map((set) => [...set, item]).filter((set) => fits(state.main.price + sum(set))),
  ], [[]]);
  const withExtras = combinations.slice(1);
  state.extras = randomPick(withExtras.length ? withExtras : combinations);
  go(4);
}

budget.addEventListener("change", () => {
  state.budget = Number(budget.value);
  if (state.main && !fits(state.main.price)) {
    state.main = null;
    state.extras = [];
    if (state.stage > 2) state.stage = 2;
    render({ message: "Your previous main exceeds this budget. Choose a new main to continue." });
    return;
  }
  let removed = false;
  while (!fits(subtotal()) && state.extras.length) {
    state.extras.pop();
    removed = true;
  }
  render({ message: removed ? "Some extras were removed to bring your meal within budget." : "" });
});

document.querySelector("#random").addEventListener("click", surprise);

stage.addEventListener("click", (event) => {
  const control = event.target.closest("button[data-action]");
  if (!control) return;
  const { action, id } = control.dataset;
  switch (action) {
    case "category":
      state.category = id;
      go(2);
      break;
    case "main": {
      const chosen = menu.find((item) => item.id === id);
      if (!fits(chosen.price)) return;
      state.main = chosen;
      let removed = false;
      while (!fits(subtotal()) && state.extras.length) {
        state.extras.pop();
        removed = true;
      }
      go(3, removed ? "Some extras were removed to bring your meal within budget." : "");
      break;
    }
    case "extra": {
      const item = extras.find((option) => option.id === id);
      if (state.extras.includes(item)) state.extras = state.extras.filter((option) => option !== item);
      else if (fits(subtotal() + item.price)) state.extras.push(item);
      render({ focusId: id });
      break;
    }
    case "clear":
      state.extras = [];
      go(4);
      break;
    case "results": go(4); break;
    case "edit": go(3); break;
    case "mains": go(2); break;
    case "cravings": go(1); break;
    case "random": surprise(); break;
    case "reset":
      Object.assign(state, { category: null, main: null, extras: [], budget: Infinity });
      go(1);
      break;
  }
});

render();
