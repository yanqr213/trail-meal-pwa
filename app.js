(function () {
  const Planner = window.TrailMealPlanner;
  const restrictionOptions = ["vegan", "vegetarian", "gluten-free", "nut-free"];
  const mealLabels = {
    breakfast: "Breakfast",
    lunch: "Lunch",
    dinner: "Dinner",
    snack: "Snack"
  };

  const els = {};
  let state = loadState();
  let currentPlan = Planner.planMeals(state);

  document.addEventListener("DOMContentLoaded", init);

  function init() {
    bindElements();
    renderControls();
    renderAll();
    bindEvents();
    registerServiceWorker();
    updateOfflineStatus();
    window.addEventListener("online", updateOfflineStatus);
    window.addEventListener("offline", updateOfflineStatus);
  }

  function bindElements() {
    [
      "daysInput",
      "peopleInput",
      "caloriesInput",
      "weightInput",
      "budgetInput",
      "mealChecks",
      "restrictionChecks",
      "varietyInput",
      "replanButton",
      "exportButton",
      "csvButton",
      "importInput",
      "saveButton",
      "printButton",
      "offlineStatus",
      "warnings",
      "planView",
      "shoppingView",
      "pantryView",
      "printView",
      "totalCalories",
      "totalWeight",
      "totalCost",
      "perPersonDay"
    ].forEach((id) => {
      els[id] = document.getElementById(id);
    });
  }

  function renderControls() {
    els.daysInput.value = state.settings.days;
    els.peopleInput.value = state.settings.people;
    els.caloriesInput.value = state.settings.caloriesPerPersonDay;
    els.weightInput.value = state.settings.maxWeightPerPersonDay;
    els.budgetInput.value = state.settings.maxBudget;
    els.varietyInput.checked = state.settings.variety;

    els.mealChecks.innerHTML = "";
    for (const meal of Planner.MEALS) {
      els.mealChecks.appendChild(makeCheckbox(meal, mealLabels[meal], state.settings.meals.includes(meal)));
    }

    els.restrictionChecks.innerHTML = "";
    for (const tag of restrictionOptions) {
      els.restrictionChecks.appendChild(
        makeCheckbox(tag, titleCase(tag), state.settings.restrictions.includes(tag))
      );
    }
  }

  function makeCheckbox(value, label, checked) {
    const wrapper = document.createElement("label");
    const input = document.createElement("input");
    input.type = "checkbox";
    input.value = value;
    input.checked = checked;
    wrapper.append(input, document.createTextNode(label));
    return wrapper;
  }

  function bindEvents() {
    [
      els.daysInput,
      els.peopleInput,
      els.caloriesInput,
      els.weightInput,
      els.budgetInput,
      els.varietyInput
    ].forEach((input) => input.addEventListener("change", replanFromControls));
    els.mealChecks.addEventListener("change", replanFromControls);
    els.restrictionChecks.addEventListener("change", replanFromControls);
    els.replanButton.addEventListener("click", replanFromControls);
    els.saveButton.addEventListener("click", saveCurrentState);
    els.exportButton.addEventListener("click", () => downloadFile("trail-meal-plan.json", Planner.serializeState(state), "application/json"));
    els.csvButton.addEventListener("click", () => downloadFile("trail-meal-plan.csv", Planner.makeCsv(currentPlan), "text/csv"));
    els.importInput.addEventListener("change", importJson);
    els.printButton.addEventListener("click", () => window.print());

    document.querySelectorAll(".tab").forEach((tab) => {
      tab.addEventListener("click", () => activateView(tab.dataset.view));
    });
  }

  function replanFromControls() {
    state.settings = Planner.normalizeSettings({
      days: els.daysInput.value,
      people: els.peopleInput.value,
      caloriesPerPersonDay: els.caloriesInput.value,
      maxWeightPerPersonDay: els.weightInput.value,
      maxBudget: els.budgetInput.value,
      meals: checkedValues(els.mealChecks),
      restrictions: checkedValues(els.restrictionChecks),
      variety: els.varietyInput.checked
    });
    state.updatedAt = new Date().toISOString();
    renderControls();
    renderAll();
    persistState(state);
  }

  function checkedValues(container) {
    return Array.from(container.querySelectorAll("input:checked")).map((input) => input.value);
  }

  function renderAll() {
    currentPlan = Planner.planMeals(state);
    renderSummary();
    renderWarnings();
    renderPlan();
    renderShopping();
    renderPantry();
    renderPrint();
  }

  function renderSummary() {
    els.totalCalories.textContent = formatNumber(currentPlan.totals.calories);
    els.totalWeight.textContent = `${formatNumber(currentPlan.totals.weight)} g`;
    els.totalCost.textContent = money(currentPlan.totals.cost);
    els.perPersonDay.textContent = `${formatNumber(currentPlan.perPersonDay.calories)} kcal / ${formatNumber(currentPlan.perPersonDay.weight)} g`;
  }

  function renderWarnings() {
    if (!currentPlan.warnings.length) {
      els.warnings.hidden = true;
      els.warnings.innerHTML = "";
      return;
    }
    els.warnings.hidden = false;
    els.warnings.innerHTML = `<strong>Check plan</strong><ul>${currentPlan.warnings
      .map((warning) => `<li>${escapeHtml(warning)}</li>`)
      .join("")}</ul>`;
  }

  function renderPlan() {
    els.planView.innerHTML = "";
    const grid = document.createElement("div");
    grid.className = "day-grid";
    for (const day of currentPlan.days) {
      const card = document.createElement("article");
      card.className = "view-card";
      card.innerHTML = `
        <div class="day-header">
          <h3>Day ${day.day}</h3>
          <span class="fineprint">${formatNumber(day.totals.calories)} kcal · ${formatNumber(day.totals.weight)} g · ${money(day.totals.cost)}</span>
        </div>
        <div class="meal-list">
          ${day.meals
            .map(
              (meal) => `
                <div class="meal-row">
                  <div>
                    <strong>${mealLabels[meal.meal] || titleCase(meal.meal)}</strong>
                    <span>${meal.items.map((item) => escapeHtml(item.name)).join(", ") || "No item"}</span>
                  </div>
                  <span>${formatNumber(meal.totals.calories)} kcal · ${formatNumber(meal.totals.weight)} g · ${money(meal.totals.cost)}</span>
                </div>`
            )
            .join("")}
        </div>`;
      grid.appendChild(card);
    }
    els.planView.appendChild(grid);
  }

  function renderShopping() {
    els.shoppingView.innerHTML = `
      <article class="view-card">
        <div class="day-header">
          <h3>Shopping list</h3>
          <span class="fineprint">${currentPlan.shoppingList.length} groups</span>
        </div>
        <div class="shopping-grid">
          ${currentPlan.shoppingList
            .map(
              (item) => `
                <div class="shopping-row">
                  <div>
                    <strong>${escapeHtml(item.name)}</strong>
                    <span>${Array.from(item.items || []).map(escapeHtml).join(", ")}</span>
                  </div>
                  <span>${formatNumber(item.grams)} g · ${formatNumber(item.calories)} kcal · ${money(item.cost)}</span>
                </div>`
            )
            .join("")}
        </div>
      </article>`;
  }

  function renderPantry() {
    els.pantryView.innerHTML = `
      <article class="view-card">
        <div class="toolbar">
          <div>
            <h3>Ingredient library</h3>
            <p class="fineprint">Meal types and tags use comma-separated values.</p>
          </div>
          <button type="button" class="small" id="addFoodButton">Add food</button>
        </div>
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Category</th>
                <th>Meals</th>
                <th>Calories</th>
                <th>Unit g</th>
                <th>Cost</th>
                <th>Protein</th>
                <th>Tags</th>
                <th></th>
              </tr>
            </thead>
            <tbody id="foodTableBody"></tbody>
          </table>
        </div>
      </article>`;

    const tbody = document.getElementById("foodTableBody");
    const template = document.getElementById("foodRowTemplate");
    state.foods.forEach((food, index) => {
      const row = template.content.firstElementChild.cloneNode(true);
      row.dataset.index = String(index);
      setRowValue(row, "name", food.name);
      setRowValue(row, "category", food.category);
      setRowValue(row, "mealTypes", food.mealTypes.join(", "));
      setRowValue(row, "calories", food.calories);
      setRowValue(row, "weight", food.weight);
      setRowValue(row, "cost", food.cost);
      setRowValue(row, "protein", food.protein);
      setRowValue(row, "tags", food.tags.join(", "));
      tbody.appendChild(row);
    });

    document.getElementById("addFoodButton").addEventListener("click", addFood);
    tbody.addEventListener("change", updateFoodFromTable);
    tbody.addEventListener("click", deleteFoodFromTable);
  }

  function setRowValue(row, field, value) {
    row.querySelector(`[data-field="${field}"]`).value = value;
  }

  function updateFoodFromTable(event) {
    const row = event.target.closest("tr");
    if (!row) return;
    const index = Number(row.dataset.index);
    const food = state.foods[index];
    if (!food) return;

    const read = (field) => row.querySelector(`[data-field="${field}"]`).value;
    state.foods[index] = Planner.normalizeFood({
      ...food,
      name: read("name"),
      category: read("category"),
      mealTypes: splitList(read("mealTypes")).filter((meal) => Planner.MEALS.includes(meal)),
      calories: read("calories"),
      weight: read("weight"),
      cost: read("cost"),
      protein: read("protein"),
      tags: splitList(read("tags")),
      packGroup: read("name")
    }, index);
    renderAll();
    persistState(state);
  }

  function deleteFoodFromTable(event) {
    if (event.target.dataset.action !== "delete") return;
    const row = event.target.closest("tr");
    const index = Number(row.dataset.index);
    state.foods.splice(index, 1);
    renderAll();
    persistState(state);
  }

  function addFood() {
    state.foods.push(
      Planner.normalizeFood({
        name: "New trail food",
        category: "Pantry",
        mealTypes: ["snack"],
        calories: 350,
        weight: 100,
        cost: 2,
        protein: 8,
        tags: ["vegetarian"],
        packGroup: "New trail food"
      }, state.foods.length)
    );
    renderAll();
    persistState(state);
  }

  function renderPrint() {
    els.printView.innerHTML = `
      <article class="view-card">
        <h3>Trail Meal Plan</h3>
        <p>${state.settings.days} days · ${state.settings.people} people · ${formatNumber(currentPlan.totals.calories)} kcal · ${formatNumber(currentPlan.totals.weight)} g · ${money(currentPlan.totals.cost)}</p>
        ${currentPlan.days
          .map(
            (day) => `
              <h3>Day ${day.day}</h3>
              <ul>
                ${day.meals
                  .map(
                    (meal) =>
                      `<li><strong>${mealLabels[meal.meal] || meal.meal}:</strong> ${meal.items
                        .map((item) => `${escapeHtml(item.name)} (${formatNumber(item.grams)} g)`)
                        .join(", ")}</li>`
                  )
                  .join("")}
              </ul>`
          )
          .join("")}
        <h3>Shopping</h3>
        <ul>
          ${currentPlan.shoppingList
            .map((item) => `<li>${escapeHtml(item.name)}: ${formatNumber(item.grams)} g</li>`)
            .join("")}
        </ul>
      </article>`;
  }

  function activateView(viewName) {
    document.querySelectorAll(".tab").forEach((tab) => {
      tab.classList.toggle("active", tab.dataset.view === viewName);
    });
    ["plan", "shopping", "pantry", "print"].forEach((view) => {
      document.getElementById(`${view}View`).classList.toggle("active-view", view === viewName);
    });
  }

  function loadState() {
    try {
      const saved = localStorage.getItem(Planner.STORAGE_KEY);
      return saved ? Planner.deserializeState(saved) : Planner.normalizeState();
    } catch (error) {
      console.warn(error);
      return Planner.normalizeState();
    }
  }

  function persistState(nextState) {
    localStorage.setItem(Planner.STORAGE_KEY, Planner.serializeState(nextState));
  }

  function saveCurrentState() {
    persistState(state);
    els.offlineStatus.textContent = "Saved locally";
    setTimeout(updateOfflineStatus, 1400);
  }

  async function importJson(event) {
    const file = event.target.files && event.target.files[0];
    if (!file) return;
    try {
      state = Planner.deserializeState(await file.text());
      renderControls();
      renderAll();
      persistState(state);
      activateView("plan");
    } catch (error) {
      alert(error.message);
    } finally {
      event.target.value = "";
    }
  }

  function downloadFile(filename, content, type) {
    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }

  function registerServiceWorker() {
    if (!("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register("sw.js").catch((error) => {
      console.warn("Service worker registration failed", error);
    });
  }

  function updateOfflineStatus() {
    if (!els.offlineStatus) return;
    els.offlineStatus.textContent = navigator.onLine ? "Online ready" : "Offline ready";
  }

  function splitList(value) {
    return String(value)
      .split(",")
      .map((part) => part.trim())
      .filter(Boolean);
  }

  function titleCase(value) {
    return String(value)
      .replace(/-/g, " ")
      .replace(/\b\w/g, (letter) => letter.toUpperCase());
  }

  function money(value) {
    return `$${Number(value).toFixed(2)}`;
  }

  function formatNumber(value) {
    return Number(value).toLocaleString(undefined, { maximumFractionDigits: 1 });
  }

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }
})();
