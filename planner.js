(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.TrailMealPlanner = factory();
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  const MEALS = ["breakfast", "lunch", "dinner", "snack"];

  const DEFAULT_FOODS = [
    {
      id: "oats",
      name: "Instant oats",
      category: "Breakfast",
      mealTypes: ["breakfast"],
      calories: 389,
      weight: 100,
      cost: 1.1,
      protein: 13,
      tags: ["vegan", "vegetarian", "nut-free"],
      packGroup: "Oats"
    },
    {
      id: "powdered-milk",
      name: "Powdered milk",
      category: "Breakfast",
      mealTypes: ["breakfast"],
      calories: 496,
      weight: 100,
      cost: 2.4,
      protein: 26,
      tags: ["vegetarian", "nut-free"],
      packGroup: "Dairy"
    },
    {
      id: "granola",
      name: "Granola",
      category: "Breakfast",
      mealTypes: ["breakfast", "snack"],
      calories: 471,
      weight: 100,
      cost: 2.0,
      protein: 10,
      tags: ["vegetarian"],
      packGroup: "Granola"
    },
    {
      id: "tortilla",
      name: "Flour tortillas",
      category: "Lunch",
      mealTypes: ["lunch", "dinner"],
      calories: 312,
      weight: 100,
      cost: 1.2,
      protein: 8,
      tags: ["vegan", "vegetarian", "nut-free"],
      packGroup: "Tortillas"
    },
    {
      id: "peanut-butter",
      name: "Peanut butter",
      category: "Lunch",
      mealTypes: ["lunch", "snack"],
      calories: 588,
      weight: 100,
      cost: 1.4,
      protein: 25,
      tags: ["vegan", "vegetarian", "gluten-free"],
      packGroup: "Nut butter"
    },
    {
      id: "tuna-pouch",
      name: "Tuna pouch",
      category: "Lunch",
      mealTypes: ["lunch", "dinner"],
      calories: 116,
      weight: 100,
      cost: 2.1,
      protein: 26,
      tags: ["gluten-free", "nut-free"],
      packGroup: "Tuna"
    },
    {
      id: "couscous",
      name: "Instant couscous",
      category: "Dinner",
      mealTypes: ["dinner"],
      calories: 376,
      weight: 100,
      cost: 1.3,
      protein: 13,
      tags: ["vegan", "vegetarian", "nut-free"],
      packGroup: "Couscous"
    },
    {
      id: "dehydrated-beans",
      name: "Dehydrated refried beans",
      category: "Dinner",
      mealTypes: ["dinner", "lunch"],
      calories: 350,
      weight: 100,
      cost: 2.2,
      protein: 21,
      tags: ["vegan", "vegetarian", "gluten-free", "nut-free"],
      packGroup: "Beans"
    },
    {
      id: "olive-oil",
      name: "Olive oil",
      category: "Boosters",
      mealTypes: ["lunch", "dinner"],
      calories: 884,
      weight: 100,
      cost: 1.8,
      protein: 0,
      tags: ["vegan", "vegetarian", "gluten-free", "nut-free"],
      packGroup: "Oil"
    },
    {
      id: "trail-mix",
      name: "Trail mix",
      category: "Snacks",
      mealTypes: ["snack"],
      calories: 520,
      weight: 100,
      cost: 2.5,
      protein: 14,
      tags: ["vegan", "vegetarian", "gluten-free"],
      packGroup: "Trail mix"
    },
    {
      id: "jerky",
      name: "Beef jerky",
      category: "Snacks",
      mealTypes: ["snack", "lunch"],
      calories: 410,
      weight: 100,
      cost: 5.2,
      protein: 33,
      tags: ["gluten-free", "nut-free"],
      packGroup: "Jerky"
    },
    {
      id: "rice-noodles",
      name: "Rice noodles",
      category: "Dinner",
      mealTypes: ["dinner"],
      calories: 364,
      weight: 100,
      cost: 1.1,
      protein: 6,
      tags: ["vegan", "vegetarian", "gluten-free", "nut-free"],
      packGroup: "Rice noodles"
    },
    {
      id: "freeze-dried-veg",
      name: "Freeze-dried vegetables",
      category: "Dinner",
      mealTypes: ["dinner", "lunch"],
      calories: 300,
      weight: 100,
      cost: 4.8,
      protein: 10,
      tags: ["vegan", "vegetarian", "gluten-free", "nut-free"],
      packGroup: "Vegetables"
    },
    {
      id: "dark-chocolate",
      name: "Dark chocolate",
      category: "Snacks",
      mealTypes: ["snack"],
      calories: 546,
      weight: 100,
      cost: 2.0,
      protein: 5,
      tags: ["vegan", "vegetarian", "gluten-free", "nut-free"],
      packGroup: "Chocolate"
    },
    {
      id: "instant-rice",
      name: "Instant rice",
      category: "Dinner",
      mealTypes: ["dinner"],
      calories: 365,
      weight: 100,
      cost: 1.0,
      protein: 7,
      tags: ["vegan", "vegetarian", "gluten-free", "nut-free"],
      packGroup: "Rice"
    },
    {
      id: "protein-powder",
      name: "Plant protein powder",
      category: "Boosters",
      mealTypes: ["breakfast", "snack"],
      calories: 390,
      weight: 100,
      cost: 4.0,
      protein: 70,
      tags: ["vegan", "vegetarian", "gluten-free"],
      packGroup: "Protein"
    }
  ];

  const DEFAULT_SETTINGS = {
    days: 3,
    people: 2,
    meals: ["breakfast", "lunch", "dinner", "snack"],
    caloriesPerPersonDay: 2800,
    maxWeightPerPersonDay: 900,
    maxBudget: 120,
    restrictions: [],
    variety: true
  };

  const STORAGE_KEY = "trail-meal-pwa-state-v1";
  const SCHEMA_VERSION = 1;

  function clampNumber(value, min, max, fallback) {
    const number = Number(value);
    if (!Number.isFinite(number)) return fallback;
    return Math.min(max, Math.max(min, number));
  }

  function round(value, digits = 1) {
    const factor = 10 ** digits;
    return Math.round((value + Number.EPSILON) * factor) / factor;
  }

  function normalizeId(value) {
    return String(value || "")
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
  }

  function normalizeFood(food, index = 0) {
    const name = String(food.name || `Food ${index + 1}`).trim();
    const calories = clampNumber(food.calories, 1, 1200, 100);
    const weight = clampNumber(food.weight, 1, 1000, 100);
    const mealTypes = Array.isArray(food.mealTypes)
      ? food.mealTypes.filter((meal) => MEALS.includes(meal))
      : [];

    return {
      id: normalizeId(food.id || name) || `food-${index + 1}`,
      name,
      category: String(food.category || "Pantry").trim(),
      mealTypes: mealTypes.length ? mealTypes : ["snack"],
      calories,
      weight,
      cost: clampNumber(food.cost, 0, 1000, 0),
      protein: clampNumber(food.protein, 0, 100, 0),
      tags: Array.isArray(food.tags)
        ? Array.from(new Set(food.tags.map((tag) => String(tag).trim()).filter(Boolean)))
        : [],
      packGroup: String(food.packGroup || name).trim()
    };
  }

  function normalizeSettings(settings) {
    const source = settings || {};
    const meals = Array.isArray(source.meals)
      ? source.meals.filter((meal) => MEALS.includes(meal))
      : DEFAULT_SETTINGS.meals.slice();

    return {
      days: Math.round(clampNumber(source.days, 1, 30, DEFAULT_SETTINGS.days)),
      people: Math.round(clampNumber(source.people, 1, 20, DEFAULT_SETTINGS.people)),
      meals: meals.length ? Array.from(new Set(meals)) : DEFAULT_SETTINGS.meals.slice(),
      caloriesPerPersonDay: Math.round(
        clampNumber(
          source.caloriesPerPersonDay,
          800,
          7000,
          DEFAULT_SETTINGS.caloriesPerPersonDay
        )
      ),
      maxWeightPerPersonDay: Math.round(
        clampNumber(source.maxWeightPerPersonDay, 200, 3000, DEFAULT_SETTINGS.maxWeightPerPersonDay)
      ),
      maxBudget: round(clampNumber(source.maxBudget, 0, 100000, DEFAULT_SETTINGS.maxBudget), 2),
      restrictions: Array.isArray(source.restrictions)
        ? Array.from(new Set(source.restrictions.map((item) => String(item).trim()).filter(Boolean)))
        : [],
      variety: source.variety !== false
    };
  }

  function normalizeState(state) {
    const source = state || {};
    return {
      version: SCHEMA_VERSION,
      settings: normalizeSettings(source.settings || DEFAULT_SETTINGS),
      foods: Array.isArray(source.foods) && source.foods.length
        ? source.foods.map(normalizeFood)
        : DEFAULT_FOODS.map(normalizeFood),
      updatedAt: source.updatedAt || new Date().toISOString()
    };
  }

  function foodMatchesRestrictions(food, restrictions) {
    return restrictions.every((restriction) => food.tags.includes(restriction));
  }

  function filterFoods(foods, settings) {
    return foods.filter((food) => foodMatchesRestrictions(food, settings.restrictions));
  }

  function scoreFood(food, targetCalories, currentWeight, settings, usedIds, meal) {
    const density = food.calories / food.weight;
    const costPerCalorie = food.cost / food.calories;
    const targetFit = Math.abs(food.calories - targetCalories) / Math.max(targetCalories, 1);
    const weightPressure = currentWeight > settings.maxWeightPerPersonDay ? 0.6 : 0;
    const varietyPenalty = settings.variety && usedIds.has(`${meal}:${food.id}`) ? 0.3 : 0;
    return density * 0.58 - costPerCalorie * 90 - targetFit * 1.2 - weightPressure - varietyPenalty;
  }

  function chooseFood(candidates, targetCalories, currentWeight, settings, usedIds, meal) {
    if (!candidates.length) return null;
    return candidates
      .slice()
      .sort((a, b) => {
        const scoreDiff =
          scoreFood(b, targetCalories, currentWeight, settings, usedIds, meal) -
          scoreFood(a, targetCalories, currentWeight, settings, usedIds, meal);
        return scoreDiff || a.name.localeCompare(b.name);
      })[0];
  }

  function gramsForCalories(food, targetCalories) {
    return Math.max(15, Math.round((targetCalories / food.calories) * food.weight));
  }

  function targetForMeal(meal, dailyCalories, mealCount) {
    const defaultShare = 1 / mealCount;
    const shares = {
      breakfast: 0.24,
      lunch: 0.28,
      dinner: 0.32,
      snack: 0.16
    };
    return dailyCalories * (shares[meal] || defaultShare);
  }

  function itemNutrition(food, grams) {
    const factor = grams / food.weight;
    return {
      calories: food.calories * factor,
      weight: grams,
      cost: food.cost * factor,
      protein: food.protein * factor
    };
  }

  function planMeals(stateInput) {
    const state = normalizeState(stateInput);
    const settings = state.settings;
    const allowedFoods = filterFoods(state.foods, settings);
    const days = [];
    const shoppingMap = new Map();
    const warnings = [];
    const usedIds = new Set();
    const dailyTarget = settings.caloriesPerPersonDay * settings.people;
    const maxDailyWeight = settings.maxWeightPerPersonDay * settings.people;

    if (!allowedFoods.length) {
      warnings.push("No ingredients match the selected dietary restrictions.");
    }

    for (let dayNumber = 1; dayNumber <= settings.days; dayNumber += 1) {
      const day = {
        day: dayNumber,
        meals: [],
        totals: { calories: 0, weight: 0, cost: 0, protein: 0 }
      };

      for (const meal of settings.meals) {
        const mealCandidates = allowedFoods.filter((food) => food.mealTypes.includes(meal));
        const candidates = mealCandidates.length ? mealCandidates : allowedFoods;
        const targetCalories = targetForMeal(meal, dailyTarget, settings.meals.length);
        const food = chooseFood(candidates, targetCalories, day.totals.weight, settings, usedIds, meal);

        if (!food) {
          day.meals.push({ meal, items: [], totals: { calories: 0, weight: 0, cost: 0, protein: 0 } });
          warnings.push(`No ingredient available for ${meal}.`);
          continue;
        }

        const grams = gramsForCalories(food, targetCalories);
        const nutrition = itemNutrition(food, grams);
        const mealEntry = {
          meal,
          items: [
            {
              foodId: food.id,
              name: food.name,
              grams,
              calories: round(nutrition.calories, 0),
              weight: round(nutrition.weight, 0),
              cost: round(nutrition.cost, 2),
              protein: round(nutrition.protein, 1),
              tags: food.tags.slice()
            }
          ],
          totals: {
            calories: round(nutrition.calories, 0),
            weight: round(nutrition.weight, 0),
            cost: round(nutrition.cost, 2),
            protein: round(nutrition.protein, 1)
          }
        };

        usedIds.add(`${meal}:${food.id}`);
        day.meals.push(mealEntry);
        addTotals(day.totals, nutrition);
        addShoppingItem(shoppingMap, food, grams, nutrition);
      }

      day.totals = roundedTotals(day.totals);
      if (day.totals.calories < dailyTarget * 0.9) {
        warnings.push(`Day ${dayNumber} is below 90% of the calorie target.`);
      }
      if (day.totals.weight > maxDailyWeight) {
        warnings.push(`Day ${dayNumber} exceeds the daily pack weight target.`);
      }
      days.push(day);
    }

    const totals = roundedTotals(
      days.reduce(
        (sum, day) => addTotals(sum, day.totals),
        { calories: 0, weight: 0, cost: 0, protein: 0 }
      )
    );
    const budgetExceeded = settings.maxBudget > 0 && totals.cost > settings.maxBudget;
    if (budgetExceeded) warnings.push("Estimated food cost exceeds the trip budget.");

    const shoppingList = Array.from(shoppingMap.values())
      .map((item) => ({
        ...item,
        grams: round(item.grams, 0),
        calories: round(item.calories, 0),
        cost: round(item.cost, 2),
        protein: round(item.protein, 1)
      }))
      .sort((a, b) => a.name.localeCompare(b.name));

    return {
      settings,
      days,
      shoppingList,
      totals,
      perPersonDay: {
        calories: round(totals.calories / settings.people / settings.days, 0),
        weight: round(totals.weight / settings.people / settings.days, 0),
        cost: round(totals.cost / settings.people / settings.days, 2),
        protein: round(totals.protein / settings.people / settings.days, 1)
      },
      constraints: {
        budgetExceeded,
        weightExceededDays: days.filter((day) => day.totals.weight > maxDailyWeight).map((day) => day.day),
        calorieShortDays: days.filter((day) => day.totals.calories < dailyTarget * 0.9).map((day) => day.day)
      },
      warnings: Array.from(new Set(warnings))
    };
  }

  function addTotals(target, nutrition) {
    target.calories += nutrition.calories;
    target.weight += nutrition.weight;
    target.cost += nutrition.cost;
    target.protein += nutrition.protein;
    return target;
  }

  function roundedTotals(totals) {
    return {
      calories: round(totals.calories, 0),
      weight: round(totals.weight, 0),
      cost: round(totals.cost, 2),
      protein: round(totals.protein, 1)
    };
  }

  function addShoppingItem(map, food, grams, nutrition) {
    const key = food.packGroup || food.name;
    const existing = map.get(key) || {
      name: key,
      grams: 0,
      calories: 0,
      cost: 0,
      protein: 0,
      items: new Set()
    };
    existing.grams += grams;
    existing.calories += nutrition.calories;
    existing.cost += nutrition.cost;
    existing.protein += nutrition.protein;
    existing.items.add(food.name);
    map.set(key, existing);
  }

  function serializeState(state) {
    const normalized = normalizeState({ ...state, updatedAt: new Date().toISOString() });
    return JSON.stringify(normalized, null, 2);
  }

  function deserializeState(json) {
    let parsed;
    try {
      parsed = JSON.parse(json);
    } catch (error) {
      throw new Error("Import file is not valid JSON.");
    }

    if (!parsed || typeof parsed !== "object") {
      throw new Error("Import file must contain an object.");
    }
    if (parsed.version && parsed.version > SCHEMA_VERSION) {
      throw new Error("This plan was created by a newer app version.");
    }
    return normalizeState(parsed);
  }

  function makeCsv(plan) {
    const rows = [["Day", "Meal", "Item", "Grams", "Calories", "Cost"]];
    for (const day of plan.days) {
      for (const meal of day.meals) {
        for (const item of meal.items) {
          rows.push([
            day.day,
            meal.meal,
            item.name,
            item.grams,
            item.calories,
            item.cost.toFixed(2)
          ]);
        }
      }
    }
    return rows.map((row) => row.map(csvCell).join(",")).join("\n");
  }

  function csvCell(value) {
    const text = String(value);
    return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
  }

  return {
    MEALS,
    DEFAULT_FOODS,
    DEFAULT_SETTINGS,
    STORAGE_KEY,
    SCHEMA_VERSION,
    normalizeState,
    normalizeSettings,
    normalizeFood,
    filterFoods,
    planMeals,
    serializeState,
    deserializeState,
    makeCsv,
    round
  };
});
