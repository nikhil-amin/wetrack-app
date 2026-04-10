export const DEFAULT_CATEGORIES = [
  { name: "Food", icon: "🍔" },
  { name: "Travel", icon: "✈️" },
  { name: "Rent", icon: "🏠" },
  { name: "Shopping", icon: "🛒" },
  { name: "Transport", icon: "🚌" },
  { name: "Utilities", icon: "💡" },
  { name: "Entertainment", icon: "🎬" },
  { name: "Health", icon: "🩺" },
  { name: "Education", icon: "📚" },
  { name: "Gifts", icon: "🎁" },
  { name: "Bills", icon: "🧾" },
  { name: "Subscriptions", icon: "🔁" },
];

export const DEFAULT_CATEGORY_NAME = DEFAULT_CATEGORIES[0].name;

const categoryIconMap = Object.fromEntries(DEFAULT_CATEGORIES.map(({ name, icon }) => [name, icon]));

export function getCategoryIcon(category) {
  return categoryIconMap[category] || "💸";
}

export function mergeCategories(customCategories = []) {
  const mergedCategories = [...DEFAULT_CATEGORIES];
  const existingNames = new Set(DEFAULT_CATEGORIES.map((category) => category.name.toLowerCase()));

  customCategories.forEach((category) => {
    const trimmedName = category?.name?.trim();

    if (!trimmedName || existingNames.has(trimmedName.toLowerCase())) {
      return;
    }

    mergedCategories.push({
      name: trimmedName,
      icon: "🏷️",
    });
    existingNames.add(trimmedName.toLowerCase());
  });

  return mergedCategories;
}
