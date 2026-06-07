const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const planner = require("../planner");

const root = path.resolve(__dirname, "..");

test("normalizes default state", () => {
  const state = planner.normalizeState();
  assert.equal(state.version, planner.SCHEMA_VERSION);
  assert.ok(state.foods.length >= 12);
  assert.equal(state.settings.days, 3);
});

test("clamps unrealistic settings", () => {
  const settings = planner.normalizeSettings({
    days: 0,
    people: 999,
    caloriesPerPersonDay: 20,
    maxWeightPerPersonDay: 99999
  });
  assert.equal(settings.days, 1);
  assert.equal(settings.people, 20);
  assert.equal(settings.caloriesPerPersonDay, 800);
  assert.equal(settings.maxWeightPerPersonDay, 3000);
});

test("normalizes a food item with fallback meal type", () => {
  const food = planner.normalizeFood({ name: "Camp bar", calories: 250, weight: 55, mealTypes: ["tea"] });
  assert.deepEqual(food.mealTypes, ["snack"]);
  assert.equal(food.id, "camp-bar");
});

test("filters foods by all selected restrictions", () => {
  const state = planner.normalizeState({ settings: { restrictions: ["vegan", "gluten-free"] } });
  const foods = planner.filterFoods(state.foods, state.settings);
  assert.ok(foods.length > 0);
  assert.ok(foods.every((food) => food.tags.includes("vegan") && food.tags.includes("gluten-free")));
});

test("creates one day per configured trip day", () => {
  const state = planner.normalizeState({ settings: { days: 5, people: 1 } });
  const plan = planner.planMeals(state);
  assert.equal(plan.days.length, 5);
});

test("creates one meal per enabled meal slot", () => {
  const state = planner.normalizeState({ settings: { days: 2, meals: ["breakfast", "dinner"] } });
  const plan = planner.planMeals(state);
  assert.deepEqual(plan.days[0].meals.map((meal) => meal.meal), ["breakfast", "dinner"]);
});

test("totals calories and weight above zero", () => {
  const plan = planner.planMeals(planner.normalizeState());
  assert.ok(plan.totals.calories > 0);
  assert.ok(plan.totals.weight > 0);
  assert.ok(plan.perPersonDay.calories > 0);
});

test("shopping list aggregates repeated pack groups", () => {
  const state = planner.normalizeState({
    settings: { days: 3, meals: ["breakfast"] },
    foods: [
      {
        name: "Oat cup",
        mealTypes: ["breakfast"],
        calories: 400,
        weight: 100,
        cost: 1,
        packGroup: "Oats",
        tags: ["vegan"]
      }
    ]
  });
  const plan = planner.planMeals(state);
  assert.equal(plan.shoppingList.length, 1);
  assert.equal(plan.shoppingList[0].name, "Oats");
  assert.ok(plan.shoppingList[0].grams > 100);
});

test("budget constraint warns when exceeded", () => {
  const state = planner.normalizeState({ settings: { maxBudget: 1, days: 3, people: 3 } });
  const plan = planner.planMeals(state);
  assert.equal(plan.constraints.budgetExceeded, true);
  assert.ok(plan.warnings.some((warning) => warning.includes("budget")));
});

test("weight constraint lists heavy days", () => {
  const state = planner.normalizeState({ settings: { maxWeightPerPersonDay: 200, people: 1 } });
  const plan = planner.planMeals(state);
  assert.ok(plan.constraints.weightExceededDays.length > 0);
});

test("calorie warnings appear when no foods match restrictions", () => {
  const state = planner.normalizeState({ settings: { restrictions: ["kosher"] } });
  const plan = planner.planMeals(state);
  assert.ok(plan.warnings.some((warning) => warning.includes("No ingredients")));
  assert.equal(plan.totals.calories, 0);
});

test("serialize and deserialize preserves settings and foods", () => {
  const state = planner.normalizeState({ settings: { days: 7, people: 4 } });
  const imported = planner.deserializeState(planner.serializeState(state));
  assert.equal(imported.settings.days, 7);
  assert.equal(imported.settings.people, 4);
  assert.equal(imported.foods.length, state.foods.length);
});

test("deserialize rejects invalid JSON", () => {
  assert.throws(() => planner.deserializeState("{bad"), /valid JSON/);
});

test("deserialize rejects newer schema versions", () => {
  assert.throws(() => planner.deserializeState(JSON.stringify({ version: 99 })), /newer app version/);
});

test("CSV export contains headers and meal rows", () => {
  const csv = planner.makeCsv(planner.planMeals(planner.normalizeState({ settings: { days: 1 } })));
  assert.match(csv.split("\n")[0], /Day,Meal,Item,Grams,Calories,Cost/);
  assert.match(csv, /breakfast|lunch|dinner|snack/);
});

test("manifest declares standalone PWA display", () => {
  const manifest = JSON.parse(fs.readFileSync(path.join(root, "manifest.webmanifest"), "utf8"));
  assert.equal(manifest.display, "standalone");
  assert.ok(manifest.icons.length > 0);
});

test("service worker precaches app shell files", () => {
  const sw = fs.readFileSync(path.join(root, "sw.js"), "utf8");
  for (const file of ["index.html", "styles.css", "planner.js", "app.js", "manifest.webmanifest"]) {
    assert.match(sw, new RegExp(file.replace(".", "\\.")));
  }
  assert.match(sw, /addEventListener\("fetch"/);
});

test("index wires manifest and service scripts", () => {
  const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
  assert.match(html, /rel="manifest"/);
  assert.match(html, /planner\.js/);
  assert.match(html, /app\.js/);
});
