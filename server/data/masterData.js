// Master Ingredient Database from FruityHealth PDFs
const INGREDIENTS = {
  fruits: {
    banana: { name: 'Banana', calories: 89, protein: 1.1, carbs: 23, fiber: 2.6, sugar: 12, fat: 0.3, gi: 51, vitamins: { B6: '0.4mg', C: '8.7mg', potassium: '358mg' }, benefits: ['Instant energy', 'Heart health', 'Gut health', 'Mood booster'], whyThis: 'Natural sugars provide instant energy. Potassium supports heart health. Tryptophan converts to serotonin — your mood booster.', conditions: ['hypertension', 'heart_disease', 'general_wellness'], avoid: ['diabetes'], category: 'fruit' },
    mango: { name: 'Mango', calories: 60, protein: 0.8, carbs: 15, fiber: 1.6, sugar: 13.7, fat: 0.4, gi: 51, vitamins: { A: '54mcg', C: '36mg', folate: '43mcg' }, benefits: ['Immunity', 'Digestion', 'Skin health', 'Eye health'], whyThis: 'Rich in Vit A and C. Amylase enzymes help digest starch. Anti-inflammatory polyphenols.', conditions: ['general_wellness', 'gut_health'], avoid: ['diabetes', 'pcos_pcod'], category: 'fruit' },
    papaya: { name: 'Papaya', calories: 43, protein: 0.5, carbs: 11, fiber: 1.7, sugar: 7.8, fat: 0.3, gi: 60, vitamins: { C: '62mg', A: '47mcg', folate: '37mcg' }, benefits: ['Digestion', 'Anti-bloating', 'Immunity', 'Fat digestion'], whyThis: 'Papain enzyme is a powerful digestive aid. Low calorie — perfect for fat loss. High Vit C for immunity.', conditions: ['gut_issues', 'obesity', 'general_wellness'], avoid: [], category: 'fruit' },
    apple: { name: 'Apple', calories: 52, protein: 0.3, carbs: 14, fiber: 2.4, sugar: 10, fat: 0.2, gi: 36, vitamins: { C: '4.6mg', potassium: '107mg', quercetin: '4.4mg' }, benefits: ['Cholesterol reduction', 'Blood sugar control', 'Gut health', 'Heart health'], whyThis: 'Pectin reduces cholesterol by 15-23%. Low GI (36) — ideal for diabetics and PCOS. Prebiotic effect feeds good gut bacteria.', conditions: ['diabetes', 'pcos_pcod', 'heart_disease', 'thyroid_hypo', 'thyroid_hyper'], avoid: [], category: 'fruit' },
    orange: { name: 'Orange', calories: 47, protein: 0.9, carbs: 12, fiber: 2.4, sugar: 9.4, fat: 0.1, gi: 43, vitamins: { C: '53mg', folate: '30mcg', potassium: '181mg' }, benefits: ['Immunity boost', 'Cholesterol reduction', 'Hydration', 'Heart health'], whyThis: 'Vit C covers 89% daily need. Hesperidin lowers LDL cholesterol. Natural hydration — 86% water.', conditions: ['heart_disease', 'hypertension', 'general_wellness'], avoid: [], category: 'fruit' },
    grapes: { name: 'Grapes', calories: 69, protein: 0.7, carbs: 18, fiber: 0.9, sugar: 15.5, fat: 0.2, gi: 53, vitamins: { C: '3.2mg', resveratrol: '0.16mg', potassium: '191mg' }, benefits: ['Anti-aging', 'Brain health', 'Heart protection', 'Sleep regulation'], whyThis: 'Resveratrol in black grapes reduces heart disease risk. Pterostilbene improves memory — ideal for IT employees.', conditions: ['heart_disease', 'general_wellness'], avoid: ['diabetes', 'pcos_pcod'], category: 'fruit' },
    strawberry: { name: 'Strawberries', calories: 32, protein: 0.7, carbs: 7.7, fiber: 2, sugar: 4.9, fat: 0.3, gi: 41, vitamins: { C: '59mg', folate: '24mcg', manganese: '0.4mg' }, benefits: ['Insulin sensitivity', 'Anti-inflammatory', 'Skin health', 'Brain health'], whyThis: 'Low GI (41) — insulin-friendly, safe for diabetics and PCOS. Ellagic acid fights inflammation and brightens skin.', conditions: ['pcos_pcod', 'diabetes', 'thyroid_hypo', 'thyroid_hyper', 'heart_disease'], avoid: [], category: 'fruit' },
    blueberry: { name: 'Blueberries', calories: 57, protein: 0.7, carbs: 14, fiber: 2.4, sugar: 9.9, fat: 0.3, gi: 53, vitamins: { C: '97mg', K: '19mcg', manganese: '0.3mg' }, benefits: ['Brain boost', 'Anti-inflammatory', 'Blood sugar control', 'Heart health'], whyThis: 'Highest antioxidant fruit. Anthocyanins reduce insulin resistance. Flavonoids improve memory by 50%.', conditions: ['pcos_pcod', 'diabetes', 'thyroid_hypo', 'thyroid_hyper', 'heart_disease', 'general_wellness'], avoid: [], category: 'fruit' },
    guava: { name: 'Guava', calories: 68, protein: 2.6, carbs: 14, fiber: 5.4, sugar: 8.9, fat: 1, gi: 12, vitamins: { C: '228mg', potassium: '417mg', lycopene: '5500mcg' }, benefits: ['Highest protein fruit', 'Immunity', 'Diabetes safe', 'Gut health'], whyThis: 'Highest protein fruit (2.6g/100g). GI=12 — extremely safe for diabetics and PCOS. 4x Vit C of orange!', conditions: ['diabetes', 'pcos_pcod', 'gut_issues', 'obesity', 'general_wellness'], avoid: [], category: 'fruit' },
    kiwi: { name: 'Kiwi', calories: 61, protein: 1.1, carbs: 15, fiber: 3, sugar: 9, fat: 0.5, gi: 39, vitamins: { C: '92.7mg', K: '40mcg', folate: '25mcg' }, benefits: ['Immunity', 'Sleep quality', 'Blood pressure', 'Protein digestion'], whyThis: 'Vit C covers 154% daily need! Serotonin improves sleep quality. Clinical study: 2 kiwis/day reduces BP.', conditions: ['hypertension', 'pcos_pcod', 'diabetes', 'thyroid_hypo', 'thyroid_hyper', 'general_wellness'], avoid: [], category: 'fruit' },
    pomegranate: { name: 'Pomegranate', calories: 83, protein: 1.7, carbs: 19, fiber: 4, sugar: 13.7, fat: 1.2, gi: 18, vitamins: { C: '10.2mg', potassium: '236mg', folate: '38mcg' }, benefits: ['Lowest GI fruit', 'Heart protection', 'Anti-inflammatory', 'Hormone balance'], whyThis: 'GI=18 — lowest of all fruits. 3x antioxidants of green tea. Reduces testosterone in PCOS. Clinically proven heart protection.', conditions: ['pcos_pcod', 'diabetes', 'heart_disease', 'hypertension', 'general_wellness'], avoid: [], category: 'fruit' },
    pineapple: { name: 'Pineapple', calories: 50, protein: 0.5, carbs: 13, fiber: 1.4, sugar: 9.9, fat: 0.1, gi: 59, vitamins: { C: '47.8mg', manganese: '1.6mg', thiamine: '0.1mg' }, benefits: ['Digestion', 'Anti-inflammatory', 'Energy', 'Immunity'], whyThis: 'Bromelain enzyme reduces inflammation and aids protein digestion. Manganese covers 70% daily value.', conditions: ['thyroid_hypo', 'gut_issues', 'general_wellness'], avoid: ['diabetes'], category: 'fruit' },
    watermelon: { name: 'Watermelon', calories: 30, protein: 0.6, carbs: 7.6, fiber: 0.4, sugar: 6.2, fat: 0.2, gi: 72, vitamins: { C: '8.1mg', lycopene: '4532mcg', citrulline: '250mg' }, benefits: ['Maximum hydration', 'Blood flow', 'Heart health', 'Weight management'], whyThis: '92% water — most hydrating fruit. Only 30 kcal/100g. Citrulline improves blood flow and reduces muscle soreness.', conditions: ['hypertension', 'heart_disease', 'obesity', 'general_wellness'], avoid: ['diabetes'], category: 'fruit' },
    chiku: { name: 'Chiku (Sapota)', calories: 83, protein: 0.4, carbs: 20, fiber: 5.3, sugar: 17, fat: 1.1, gi: 55, vitamins: { C: '14.7mg', A: '3mcg', iron: '0.8mg' }, benefits: ['Sustained energy', 'Gut health', 'Eye health', 'Natural sweetener'], whyThis: 'High fiber (5.3g) for gut health. Natural caramel-like sweetness. Sustained energy for long work hours.', conditions: ['general_wellness', 'gut_issues'], avoid: ['diabetes', 'pcos_pcod'], category: 'fruit' },
    dates: { name: 'Dates', calories: 282, protein: 2.5, carbs: 75, fiber: 6.7, sugar: 63, fat: 0.4, gi: 42, vitamins: { potassium: '696mg', magnesium: '54mg', iron: '0.9mg' }, benefits: ['Iron boost', 'Potassium powerhouse', 'Natural energy', 'Muscle recovery'], whyThis: 'Best fruit source of potassium for heart health. Iron prevents anaemia. Natural mass gainer — dense calories for gym-goers.', conditions: ['anaemia', 'heart_disease', 'hypertension', 'general_wellness'], avoid: ['diabetes', 'pcos_pcod'], category: 'fruit' },
    avocado: { name: 'Avocado', calories: 160, protein: 2, carbs: 9, fiber: 6.7, sugar: 0.7, fat: 14.7, gi: 15, vitamins: { E: '2.1mg', potassium: '485mg', K: '21mcg' }, benefits: ['Heart health', 'Hormone support', 'Eye health', 'Maximum satiety'], whyThis: 'Only fruit that is a complete macro food. Oleic acid raises HDL. More potassium than banana! Lutein protects eyes from blue light.', conditions: ['pcos_pcod', 'heart_disease', 'hypertension', 'thyroid_hypo', 'thyroid_hyper'], avoid: [], category: 'fruit' }
  },
  nuts: {
    almonds: { name: 'Soaked Almonds', calories: 578, protein: 21, carbs: 22, fiber: 12.5, sugar: 4.4, fat: 50, gi: 0, vitamins: { E: '25mg', magnesium: '270mg', calcium: '264mg' }, benefits: ['Brain health', 'Memory', 'Energy', 'Vit E powerhouse'], whyThis: 'Soaking peels skin, removing tannins — 60% better nutrient absorption. Riboflavin and L-carnitine boost brain and energy.', conditions: [], avoid: [], category: 'nut', servingSize: 12 },
    walnuts: { name: 'Soaked Walnuts', calories: 654, protein: 15, carbs: 14, fiber: 6.7, sugar: 2.6, fat: 65, gi: 0, vitamins: { omega3: '9g', magnesium: '158mg', copper: '1.6mg' }, benefits: ['Brain health', 'Stress relief', 'Heart health', 'Anti-inflammatory'], whyThis: 'Highest Omega-3 of all nuts. Reduces cortisol (stress hormone). Best nut for brain, heart, and stress relief for IT employees.', conditions: [], avoid: [], category: 'nut', servingSize: 12 },
    cashews: { name: 'Soaked Cashews', calories: 553, protein: 18, carbs: 30, fiber: 3.3, sugar: 5.9, fat: 44, gi: 22, vitamins: { zinc: '5.8mg', magnesium: '292mg', iron: '6.7mg' }, benefits: ['Immunity', 'Skin health', 'Bone strength', 'Energy'], whyThis: 'Rich in zinc for immune system. Soaking makes them creamy. Lower fat than other nuts. Very popular with customers.', conditions: [], avoid: ['nutAllergy'], category: 'nut', servingSize: 10 },
    pistachios: { name: 'Soaked Pistachios', calories: 562, protein: 20, carbs: 28, fiber: 10.3, sugar: 7.7, fat: 45, gi: 15, vitamins: { B6: '1.7mg', potassium: '1025mg', lutein: '1.4mg' }, benefits: ['Highest protein nut', 'Eye health', 'Gut health', 'Heart protection'], whyThis: 'Highest protein of all nuts (20g/100g). Lutein + zeaxanthin protect eyes from blue light. Natural prebiotic effect.', conditions: [], avoid: ['nutAllergy'], category: 'nut', servingSize: 15 }
  },
  sprouts: {
    moong: { name: 'Moong Sprouts', calories: 30, protein: 3, carbs: 5.9, fiber: 1.8, sugar: 4, fat: 0.2, gi: 25, vitamins: { C: '14mg', iron: '0.9mg', folate: '63mcg' }, benefits: ['Ultra-low calorie', 'Very digestible', 'Hydrating', 'Blood sugar safe'], whyThis: 'Lowest calorie sprouted food. Vit C increases 600% during sprouting. Easy to digest — ideal for sensitive stomachs.', conditions: ['diabetes', 'pcos_pcod', 'obesity', 'gut_issues'], avoid: [], category: 'sprout' },
    chana: { name: 'Chana Sprouts', calories: 120, protein: 7.3, carbs: 22, fiber: 6.2, sugar: 3.8, fat: 2, gi: 33, vitamins: { iron: '2.9mg', zinc: '1.5mg', folate: '83mcg' }, benefits: ['Highest protein sprout', 'Fights anaemia', 'Immunity', 'Muscle building'], whyThis: 'Highest protein sprouted legume. Iron fights anaemia and boosts energy. Best for gym-goers and weight gain bowls.', conditions: ['anaemia', 'obesity', 'general_wellness'], avoid: [], category: 'sprout' },
    matki: { name: 'Matki Sprouts', calories: 95, protein: 6.8, carbs: 18, fiber: 4.5, sugar: 2, fat: 0.8, gi: 38, vitamins: { magnesium: '67mg', phosphorus: '143mg', iron: '1.9mg' }, benefits: ['Muscle recovery', 'Energy ATP', 'Gut health', 'Traditional superfood'], whyThis: 'Rich in Magnesium for muscle recovery. Traditional Hyderabadi sprout — high customer acceptance. Crunchy texture adds interest.', conditions: ['general_wellness', 'gut_issues'], avoid: [], category: 'sprout' },
    mixed_sprouts: { name: 'Mixed Sprouts', calories: 65, protein: 5.5, carbs: 12, fiber: 4, sugar: 2.5, fat: 0.5, gi: 30, vitamins: { C: '10mg', iron: '1.8mg', folate: '72mcg' }, benefits: ['Complete amino acids', 'Diverse texture', 'Gut health', 'High nutrition'], whyThis: 'Combining moong + chana + matki = complete amino acid profile. Best nutritional value. Recommended as DEFAULT blend.', conditions: ['diabetes', 'pcos_pcod', 'general_wellness', 'gut_issues'], avoid: [], category: 'sprout' }
  },
  eggs: {
    boiled_egg: { name: 'Hard Boiled Egg', calories: 155, protein: 13, carbs: 1.1, fiber: 0, sugar: 1.1, fat: 11, gi: 0, vitamins: { B12: '1.1mcg', D: '2mcg', choline: '294mg', selenium: '30mcg' }, benefits: ['Complete protein', 'Brain health', 'Choline source', 'Vit D'], whyThis: 'All 9 essential amino acids. Choline supports brain health. Easy to pack for office delivery bowls.', conditions: [], avoid: ['vegan', 'vegetarian'], category: 'protein' },
    soft_boiled_egg: { name: 'Soft Boiled Egg', calories: 143, protein: 12.6, carbs: 0.7, fiber: 0, sugar: 0.7, fat: 10, gi: 0, vitamins: { B12: '1.1mcg', choline: '147mg' }, benefits: ['Maximum nutrients', 'Brain health', 'Premium feel'], whyThis: 'Runny yolk retains maximum nutrients. Choline (147mg) for brain health. Best for Power Bowl.', conditions: [], avoid: ['vegan', 'vegetarian'], category: 'protein' }
  }
};

// Health Condition Rules Engine
const CONDITION_RULES = {
  pcos_pcod: {
    recommended: ['blueberry', 'strawberry', 'pomegranate', 'kiwi', 'guava', 'avocado', 'apple', 'mixed_sprouts', 'moong', 'almonds', 'walnuts'],
    avoid: ['mango', 'grapes', 'banana', 'chiku', 'dates', 'pineapple', 'watermelon'],
    rationale: 'Low GI fruits reduce insulin resistance. Anti-inflammatory ingredients support hormone balance.',
    keyNutrients: ['fiber', 'omega3', 'antioxidants', 'lowGI'],
    maxGI: 45
  },
  diabetes: {
    recommended: ['guava', 'apple', 'pomegranate', 'kiwi', 'strawberry', 'blueberry', 'moong', 'chana', 'walnuts', 'almonds'],
    avoid: ['mango', 'grapes', 'banana', 'chiku', 'dates', 'pineapple', 'watermelon'],
    rationale: 'Very low GI fruits (GI < 45) prevent blood sugar spikes. Pectin and fiber slow glucose absorption.',
    keyNutrients: ['fiber', 'lowGI', 'pectin', 'chromium'],
    maxGI: 45
  },
  thyroid_hypo: {
    recommended: ['apple', 'blueberry', 'pineapple', 'strawberry', 'kiwi', 'avocado', 'almonds', 'walnuts'],
    avoid: [],
    rationale: 'Vit C boosts selenium absorption. Avocado supports T3/T4 hormone production.',
    keyNutrients: ['selenium', 'vitC', 'manganese', 'iodine'],
    maxGI: 60
  },
  thyroid_hyper: {
    recommended: ['apple', 'kiwi', 'strawberry', 'blueberry', 'avocado', 'almonds'],
    avoid: ['pineapple'],
    rationale: 'Cooling fruits like pear, kiwi, apple are ideal. Avoid excess high-Vit-K fruits.',
    keyNutrients: ['selenium', 'antioxidants', 'flavonoids'],
    maxGI: 55
  },
  heart_disease: {
    recommended: ['pomegranate', 'blueberry', 'strawberry', 'avocado', 'orange', 'grapes', 'apple', 'watermelon', 'banana', 'walnuts'],
    avoid: [],
    rationale: 'Resveratrol, anthocyanins, and oleic acid protect the heart. Regular berry consumption = 32% lower heart attack risk.',
    keyNutrients: ['omega3', 'potassium', 'antioxidants', 'fiber'],
    maxGI: 60
  },
  hypertension: {
    recommended: ['banana', 'orange', 'watermelon', 'kiwi', 'pomegranate', 'avocado', 'blueberry', 'walnuts'],
    avoid: [],
    rationale: 'Potassium flushes sodium. Citrulline relaxes blood vessels. Clinical studies confirm multiple BP reductions.',
    keyNutrients: ['potassium', 'magnesium', 'citrulline', 'anthocyanins'],
    maxGI: 60
  },
  anaemia: {
    recommended: ['dates', 'pomegranate', 'guava', 'strawberry', 'chana', 'matki', 'cashews'],
    avoid: [],
    rationale: 'Iron-rich fruits and sprouts combat anaemia. Vitamin C enhances iron absorption.',
    keyNutrients: ['iron', 'vitC', 'folate', 'vitB12'],
    maxGI: 60
  },
  gut_issues: {
    recommended: ['papaya', 'kiwi', 'apple', 'guava', 'pineapple', 'moong', 'mixed_sprouts'],
    avoid: [],
    rationale: 'Papain and bromelain enzymes support digestion. Prebiotic fiber feeds good gut bacteria.',
    keyNutrients: ['fiber', 'probiotics', 'enzymes', 'water'],
    maxGI: 60
  },
  obesity: {
    recommended: ['watermelon', 'papaya', 'apple', 'kiwi', 'guava', 'strawberry', 'blueberry', 'moong'],
    avoid: ['dates', 'avocado', 'banana', 'mango', 'chiku'],
    rationale: 'Low calorie, high fiber, high water content fruits maximize satiety while minimizing calories.',
    keyNutrients: ['fiber', 'water', 'lowCalorie', 'antioxidants'],
    maxGI: 50
  },
  fatigue: {
    recommended: ['banana', 'dates', 'mango', 'orange', 'pomegranate', 'guava', 'almonds', 'cashews'],
    avoid: [],
    rationale: 'Iron and B vitamins combat fatigue. Natural sugars provide quick energy. Magnesium supports energy production.',
    keyNutrients: ['iron', 'vitB', 'potassium', 'naturalSugars'],
    maxGI: 70
  },
  general_wellness: {
    recommended: ['apple', 'banana', 'orange', 'mango', 'papaya', 'grapes', 'pomegranate', 'kiwi', 'guava', 'mixed_sprouts', 'almonds'],
    avoid: [],
    rationale: 'Balanced mix of all nutrients for everyday wellness.',
    keyNutrients: ['vitC', 'fiber', 'antioxidants', 'protein'],
    maxGI: 70
  }
};

// Goal Mappings
const GOAL_MAPPINGS = {
  weight_loss: { prioritize: ['watermelon', 'papaya', 'apple', 'kiwi', 'moong', 'strawberry'], avoid: ['dates', 'banana', 'mango', 'chiku'], calorieTarget: 'low' },
  weight_gain: { prioritize: ['dates', 'banana', 'mango', 'avocado', 'chana', 'cashews'], avoid: [], calorieTarget: 'high' },
  energy: { prioritize: ['banana', 'dates', 'mango', 'orange', 'almonds', 'chana'], avoid: [], calorieTarget: 'medium' },
  hormonal_balance: { prioritize: ['blueberry', 'strawberry', 'pomegranate', 'avocado', 'kiwi'], avoid: ['mango', 'grapes'], calorieTarget: 'medium' },
  immunity: { prioritize: ['guava', 'kiwi', 'orange', 'strawberry', 'blueberry', 'pomegranate'], avoid: [], calorieTarget: 'medium' },
  gut_health: { prioritize: ['papaya', 'kiwi', 'apple', 'guava', 'moong', 'mixed_sprouts'], avoid: [], calorieTarget: 'medium' },
  muscle_gain: { prioritize: ['guava', 'avocado', 'chana', 'matki', 'boiled_egg', 'almonds'], avoid: [], calorieTarget: 'high' },
  better_digestion: { prioritize: ['papaya', 'pineapple', 'kiwi', 'apple', 'moong'], avoid: [], calorieTarget: 'medium' },
  skin_health: { prioritize: ['blueberry', 'strawberry', 'kiwi', 'mango', 'avocado', 'pomegranate'], avoid: [], calorieTarget: 'medium' },
  general_wellness: { prioritize: ['apple', 'banana', 'orange', 'pomegranate', 'guava', 'mixed_sprouts', 'almonds'], avoid: [], calorieTarget: 'medium' }
};

// Signature Bowl Definitions (from PDF)
const SIGNATURE_BOWLS = [
  {
    name: 'Power Protein Bowl',
    slug: 'power-protein-bowl',
    description: 'Maximum protein, complete amino acids from egg + nuts + sprouts. High fiber ensures satiety for 4-5 hours.',
    targetConditions: ['general_wellness', 'fatigue', 'anaemia'],
    targetGoals: ['muscle_gain', 'energy', 'weight_gain'],
    tags: ['high-protein', 'gym-goers', 'bodybuilders', 'energy'],
    basePrice: 165,
    isVegan: false, isVegetarian: false, isDairyFree: true, isGlutenFree: true,
    nutrition: { calories: 514, protein: 21.7, carbs: 16.8, fiber: 17.1, sugar: 8.9, fat: 3.2, water: 72, gi: 42, healthScore: 91 },
    sizes: { small: { weight: 250, priceMultiplier: 0.75 }, medium: { weight: 410, priceMultiplier: 1 }, large: { weight: 600, priceMultiplier: 1.35 } }
  },
  {
    name: 'Weight Loss Detox Bowl',
    slug: 'weight-loss-detox-bowl',
    description: 'Ultra-low calorie, ultra-high hydration. High fiber kills hunger. Papain + bromelain enzymes support fat digestion.',
    targetConditions: ['obesity', 'gut_issues'],
    targetGoals: ['weight_loss', 'gut_health', 'better_digestion'],
    tags: ['low-calorie', 'weight-loss', 'detox', 'hydrating'],
    basePrice: 130,
    isVegan: true, isVegetarian: true, isDairyFree: true, isGlutenFree: true,
    nutrition: { calories: 259, protein: 6.7, carbs: 11.2, fiber: 9.5, sugar: 7.6, fat: 0.5, water: 88, gi: 35, healthScore: 94 },
    sizes: { small: { weight: 200, priceMultiplier: 0.75 }, medium: { weight: 350, priceMultiplier: 1 }, large: { weight: 500, priceMultiplier: 1.35 } }
  },
  {
    name: 'Brain & Energy Bowl',
    slug: 'brain-energy-bowl',
    description: 'Omega-3 + anthocyanins + choline = triple brain boost. Tryptophan in banana reduces cortisol. Sustained energy 5+ hours.',
    targetConditions: ['fatigue', 'general_wellness'],
    targetGoals: ['energy', 'general_wellness'],
    tags: ['brain-boost', 'IT-professionals', 'students', 'focus'],
    basePrice: 180,
    isVegan: false, isVegetarian: false, isDairyFree: true, isGlutenFree: true,
    nutrition: { calories: 489, protein: 13.7, carbs: 19.4, fiber: 9.8, sugar: 11.2, fat: 5.1, water: 66, gi: 48, healthScore: 88 },
    sizes: { small: { weight: 220, priceMultiplier: 0.75 }, medium: { weight: 360, priceMultiplier: 1 }, large: { weight: 520, priceMultiplier: 1.35 } }
  },
  {
    name: 'Full Vegan Sprout Bowl',
    slug: 'full-vegan-sprout-bowl',
    description: 'Complete plant protein from sprouts + nuts + guava. Highest fiber bowl — exceptional gut health. Suitable for all health conditions.',
    targetConditions: ['gut_issues', 'general_wellness', 'obesity'],
    targetGoals: ['gut_health', 'weight_loss', 'general_wellness'],
    tags: ['vegan', 'vegetarian', 'high-fiber', 'gut-health'],
    basePrice: 115,
    isVegan: true, isVegetarian: true, isDairyFree: true, isGlutenFree: true,
    nutrition: { calories: 400, protein: 14.7, carbs: 16.5, fiber: 17.9, sugar: 7.6, fat: 1.8, water: 78, gi: 38, healthScore: 95 },
    sizes: { small: { weight: 200, priceMultiplier: 0.75 }, medium: { weight: 320, priceMultiplier: 1 }, large: { weight: 460, priceMultiplier: 1.35 } }
  },
  {
    name: 'Premium Avocado Bowl',
    slug: 'premium-avocado-bowl',
    description: 'Heart-protective oleic acid + Omega-3 combo. Highest Vit E bowl. Lutein from avocado + Vit C from kiwi = eye + immunity powerhouse.',
    targetConditions: ['heart_disease', 'hypertension', 'pcos_pcod'],
    targetGoals: ['hormonal_balance', 'skin_health', 'general_wellness'],
    tags: ['premium', 'heart-health', 'corporate', 'avocado'],
    basePrice: 250,
    isVegan: false, isVegetarian: false, isDairyFree: true, isGlutenFree: true,
    nutrition: { calories: 452, protein: 12.4, carbs: 10.2, fiber: 14.3, sugar: 6.8, fat: 6.8, water: 74, gi: 35, healthScore: 93 },
    sizes: { small: { weight: 200, priceMultiplier: 0.75 }, medium: { weight: 340, priceMultiplier: 1 }, large: { weight: 480, priceMultiplier: 1.35 } }
  },
  {
    name: 'Hyderabadi Health Bowl',
    slug: 'hyderabadi-health-bowl',
    description: 'All locally-sourced fruits — best value. Balanced across all macronutrients. High water content for Hyderabad heat. Safe for all conditions.',
    targetConditions: ['general_wellness', 'gut_issues', 'hypertension'],
    targetGoals: ['general_wellness', 'immunity'],
    tags: ['local', 'value', 'balanced', 'hyderabad-special'],
    basePrice: 95,
    isVegan: true, isVegetarian: true, isDairyFree: true, isGlutenFree: true,
    nutrition: { calories: 312, protein: 8.2, carbs: 15.7, fiber: 15.5, sugar: 7.2, fat: 0.7, water: 82, gi: 36, healthScore: 90 },
    sizes: { small: { weight: 180, priceMultiplier: 0.75 }, medium: { weight: 300, priceMultiplier: 1 }, large: { weight: 440, priceMultiplier: 1.35 } }
  },
  {
    name: 'Mass Gain Power Bowl',
    slug: 'mass-gain-power-bowl',
    description: 'Calorie-dense natural mass gainer. Complete protein from eggs + nuts + sprouts. Natural sugars provide carbohydrate fuel for training.',
    targetConditions: ['anaemia', 'fatigue'],
    targetGoals: ['weight_gain', 'muscle_gain', 'energy'],
    tags: ['mass-gain', 'gym', 'bodybuilder', 'high-calorie'],
    basePrice: 200,
    isVegan: false, isVegetarian: false, isDairyFree: true, isGlutenFree: true,
    nutrition: { calories: 753, protein: 28.2, carbs: 23.5, fiber: 14.9, sugar: 14.8, fat: 5.2, water: 58, gi: 52, healthScore: 82 },
    sizes: { small: { weight: 250, priceMultiplier: 0.75 }, medium: { weight: 420, priceMultiplier: 1 }, large: { weight: 600, priceMultiplier: 1.35 } }
  },
  {
    name: 'Diabetic-Safe Bowl',
    slug: 'diabetic-safe-bowl',
    description: 'GI=32 — safe for all diabetic patients. Pectin from apple reduces insulin requirement by 35%. Omega-3 from walnuts reduces insulin resistance.',
    targetConditions: ['diabetes', 'pcos_pcod'],
    targetGoals: ['weight_loss', 'general_wellness'],
    tags: ['diabetic-safe', 'low-gi', 'pcos', 'insulin-friendly'],
    basePrice: 145,
    isVegan: false, isVegetarian: false, isDairyFree: true, isGlutenFree: true,
    nutrition: { calories: 406, protein: 16.6, carbs: 12.3, fiber: 13.8, sugar: 6.4, fat: 2.8, water: 79, gi: 32, healthScore: 96 },
    sizes: { small: { weight: 200, priceMultiplier: 0.75 }, medium: { weight: 340, priceMultiplier: 1 }, large: { weight: 480, priceMultiplier: 1.35 } }
  }
];

// SUBSCRIPTION PLANS
const SUBSCRIPTION_PLANS = {
  trial_weekly: {
    name: '7-Day Wellness Trial',
    price: 699,
    deliveriesPerWeek: 7,
    totalDeliveries: 7,
    swapsAllowed: 2,
    features: ['7 daily deliveries', '2 free swaps', 'AI nutrition score', 'WhatsApp support'],
    tag: 'Most Popular Start',
    color: '#22c55e'
  },
  monthly: {
    name: 'Monthly Wellness Plan',
    price: 2499,
    deliveriesPerWeek: 6,
    totalDeliveries: 26,
    swapsAllowed: -1,
    features: ['26 deliveries/month', 'Unlimited swaps', 'AI insights', 'Dietician report', 'Pause anytime', 'Priority support'],
    tag: 'Best Value',
    color: '#f97316'
  },
  corporate: {
    name: 'Corporate Wellness Plan',
    price: 8000,
    deliveriesPerWeek: 5,
    totalDeliveries: 22,
    swapsAllowed: -1,
    features: ['Team of 10+ employees', 'Office delivery', 'HR dashboard', 'Bulk pricing', 'Dedicated dietician', 'Monthly health report'],
    tag: 'For Teams',
    color: '#6366f1'
  }
};

module.exports = { INGREDIENTS, CONDITION_RULES, GOAL_MAPPINGS, SIGNATURE_BOWLS, SUBSCRIPTION_PLANS };
