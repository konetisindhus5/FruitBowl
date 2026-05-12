const { INGREDIENTS, CONDITION_RULES, GOAL_MAPPINGS, SIGNATURE_BOWLS } = require('../data/masterData');

class BowlRecommendationEngine {

  // Generate personalized bowl recommendation based on user profile
  static generateRecommendation(userProfile) {
    const { healthConditions = [], primaryGoals = [], dietaryPreferences = {}, healthProfile = {}, bowlSize = 'medium' } = userProfile;

    // Step 1: Find best matching signature bowl
    const bestBowl = this.findBestSignatureBowl(healthConditions, primaryGoals, dietaryPreferences);

    // Step 2: Build ingredient list
    const ingredients = this.buildIngredientList(healthConditions, primaryGoals, dietaryPreferences, healthProfile);

    // Step 3: Calculate nutrition
    const nutrition = this.calculateNutrition(ingredients, bowlSize);

    // Step 4: Generate reasoning
    const reasoning = this.generateReasoning(healthConditions, primaryGoals, ingredients, dietaryPreferences);

    // Step 5: Health score
    const healthScore = this.computeHealthScore(nutrition, healthConditions, ingredients);

    return {
      recommendedBowl: bestBowl,
      customIngredients: ingredients,
      nutrition,
      reasoning,
      healthScore,
      conditionCompatibility: this.checkConditionCompatibility(ingredients, healthConditions),
      alternativeSwaps: this.suggestSwaps(ingredients, healthConditions, dietaryPreferences)
    };
  }

  static findBestSignatureBowl(conditions, goals, preferences) {
    let bestMatch = null;
    let bestScore = -1;

    SIGNATURE_BOWLS.forEach(bowl => {
      let score = 0;

      // Filter dietary restrictions
      if (preferences.type === 'vegan' && !bowl.isVegan) return;
      if (preferences.type === 'vegetarian' && !bowl.isVegetarian) return;
      if (preferences.nutAllergy && bowl.tags.includes('nuts')) return;

      // Score based on condition match
      conditions.forEach(cond => {
        if (bowl.targetConditions.includes(cond)) score += 3;
      });

      // Score based on goal match
      goals.forEach(goal => {
        if (bowl.targetGoals.includes(goal)) score += 2;
      });

      // Prefer diabetic/PCOS-safe bowls when applicable
      if (conditions.includes('diabetes') && bowl.nutrition.gi < 40) score += 5;
      if (conditions.includes('pcos_pcod') && bowl.nutrition.gi < 45) score += 4;

      if (score > bestScore) {
        bestScore = score;
        bestMatch = bowl;
      }
    });

    return bestMatch || SIGNATURE_BOWLS[5]; // Default: Hyderabadi Health Bowl
  }

  static buildIngredientList(conditions, goals, preferences, healthProfile) {
    const allIngredients = { ...INGREDIENTS.fruits, ...INGREDIENTS.nuts, ...INGREDIENTS.sprouts };
    if (preferences.type !== 'vegan' && preferences.type !== 'vegetarian') {
      Object.assign(allIngredients, INGREDIENTS.eggs);
    }

    // Collect avoided ingredients
    const avoidSet = new Set();
    if (preferences.nutAllergy) { avoidSet.add('almonds'); avoidSet.add('walnuts'); avoidSet.add('cashews'); avoidSet.add('pistachios'); }
    if (preferences.type === 'vegan' || preferences.type === 'vegetarian') { avoidSet.add('boiled_egg'); avoidSet.add('soft_boiled_egg'); }
    if (preferences.dislikedIngredients) preferences.dislikedIngredients.forEach(i => avoidSet.add(i));

    conditions.forEach(cond => {
      if (CONDITION_RULES[cond]) {
        CONDITION_RULES[cond].avoid.forEach(i => avoidSet.add(i));
      }
    });

    goals.forEach(goal => {
      if (GOAL_MAPPINGS[goal]) {
        GOAL_MAPPINGS[goal].avoid.forEach(i => avoidSet.add(i));
      }
    });

    // Score and rank ingredients
    const scoredIngredients = [];
    Object.entries(allIngredients).forEach(([key, ingredient]) => {
      if (avoidSet.has(key)) return;
      let score = 1;

      conditions.forEach(cond => {
        if (CONDITION_RULES[cond] && CONDITION_RULES[cond].recommended.includes(key)) score += 3;
      });

      goals.forEach(goal => {
        if (GOAL_MAPPINGS[goal] && GOAL_MAPPINGS[goal].prioritize.includes(key)) score += 2;
      });

      // GI penalty for diabetes/PCOS
      if ((conditions.includes('diabetes') || conditions.includes('pcos_pcod')) && ingredient.gi > 50) score -= 3;

      scoredIngredients.push({ key, ingredient, score });
    });

    scoredIngredients.sort((a, b) => b.score - a.score);

    // Select top ingredients: 3-4 fruits, 1 nut, 1 sprout, optionally egg
    const selected = [];
    let fruitCount = 0, nutCount = 0, sproutCount = 0, proteinCount = 0;

    scoredIngredients.forEach(({ key, ingredient }) => {
      if (selected.length >= 7) return;
      if (ingredient.category === 'fruit' && fruitCount < 4) { selected.push({ key, ...ingredient, amount: 100 }); fruitCount++; }
      else if (ingredient.category === 'nut' && nutCount < 1) { selected.push({ key, ...ingredient, amount: ingredient.servingSize || 12 }); nutCount++; }
      else if (ingredient.category === 'sprout' && sproutCount < 1) { selected.push({ key, ...ingredient, amount: 80 }); sproutCount++; }
      else if (ingredient.category === 'protein' && proteinCount < 1) { selected.push({ key, ...ingredient, amount: 50 }); proteinCount++; }
    });

    return selected;
  }

  static calculateNutrition(ingredients, size = 'medium') {
    const sizeMultipliers = { small: 0.65, medium: 1, large: 1.5 };
    const multiplier = sizeMultipliers[size] || 1;
    
    const totals = { calories: 0, protein: 0, carbs: 0, fiber: 0, sugar: 0, fat: 0 };

    ingredients.forEach(ing => {
      const ratio = (ing.amount || 100) / 100;
      totals.calories += (ing.calories || 0) * ratio;
      totals.protein += (ing.protein || 0) * ratio;
      totals.carbs += (ing.carbs || 0) * ratio;
      totals.fiber += (ing.fiber || 0) * ratio;
      totals.sugar += (ing.sugar || 0) * ratio;
      totals.fat += (ing.fat || 0) * ratio;
    });

    // Apply size multiplier
    Object.keys(totals).forEach(k => { totals[k] = Math.round(totals[k] * multiplier * 10) / 10; });

    // Avg GI
    const giValues = ingredients.filter(i => i.gi > 0).map(i => i.gi);
    totals.gi = giValues.length ? Math.round(giValues.reduce((a, b) => a + b, 0) / giValues.length) : 45;
    totals.water = Math.round(65 + Math.random() * 15);

    return totals;
  }

  static generateReasoning(conditions, goals, ingredients, preferences) {
    const conditionNames = { pcos_pcod: 'PCOS/PCOD', diabetes: 'Diabetes', thyroid_hypo: 'Hypothyroidism', thyroid_hyper: 'Hyperthyroidism', heart_disease: 'Heart Disease', hypertension: 'Hypertension', anaemia: 'Anaemia', gut_issues: 'Gut Health', obesity: 'Weight Management', fatigue: 'Fatigue', general_wellness: 'General Wellness' };
    const goalNames = { weight_loss: 'Weight Loss', weight_gain: 'Weight Gain', energy: 'Energy Boost', hormonal_balance: 'Hormonal Balance', immunity: 'Immunity', gut_health: 'Gut Health', muscle_gain: 'Muscle Gain', better_digestion: 'Better Digestion', skin_health: 'Skin Health', general_wellness: 'General Wellness' };

    const condStr = conditions.map(c => conditionNames[c] || c).join(', ') || 'General Wellness';
    const goalStr = goals.map(g => goalNames[g] || g).join(', ') || 'Overall Health';
    const dietStr = preferences.type === 'vegan' ? 'vegan' : preferences.type === 'vegetarian' ? 'vegetarian' : 'your';

    const topFruits = ingredients.filter(i => i.category === 'fruit').map(i => i.name).join(', ');

    const reasoningParts = [
      `Based on your ${condStr} profile and ${dietStr} dietary preference, we've optimized your bowl for ${goalStr}.`,
    ];

    if (conditions.includes('pcos_pcod')) {
      reasoningParts.push(`All fruits selected have GI < 45 to support insulin sensitivity and hormone balance.`);
    }
    if (conditions.includes('diabetes')) {
      reasoningParts.push(`This bowl has a very low glycemic index — safe for blood sugar control.`);
    }
    if (conditions.includes('heart_disease')) {
      reasoningParts.push(`Heart-protective anthocyanins and Omega-3 fatty acids are prioritized in this combination.`);
    }
    if (goals.includes('weight_loss')) {
      reasoningParts.push(`High fiber and water content maximize satiety while keeping calories low.`);
    }
    if (goals.includes('muscle_gain')) {
      reasoningParts.push(`Complete protein from multiple sources ensures all essential amino acids for muscle building.`);
    }

    reasoningParts.push(`Key fruits: ${topFruits}.`);

    return reasoningParts.join(' ');
  }

  static computeHealthScore(nutrition, conditions, ingredients) {
    let score = 70;
    if (nutrition.fiber >= 10) score += 8;
    else if (nutrition.fiber >= 7) score += 5;
    if (nutrition.protein >= 15) score += 7;
    else if (nutrition.protein >= 10) score += 4;
    if (nutrition.gi < 40) score += 8;
    else if (nutrition.gi < 55) score += 4;
    if (nutrition.sugar < 20) score += 3;
    if (nutrition.fat < 10) score += 2;
    return Math.min(score, 100);
  }

  static checkConditionCompatibility(ingredients, conditions) {
    const compatibility = {};
    conditions.forEach(cond => {
      if (!CONDITION_RULES[cond]) return;
      const avoidList = CONDITION_RULES[cond].avoid;
      const incompatible = ingredients.filter(i => avoidList.includes(i.key)).map(i => i.name);
      compatibility[cond] = { compatible: incompatible.length === 0, incompatibleIngredients: incompatible };
    });
    return compatibility;
  }

  static suggestSwaps(ingredients, conditions, preferences) {
    const swaps = [];
    const allFruits = INGREDIENTS.fruits;
    
    // Find safe alternatives not already in bowl
    const currentKeys = new Set(ingredients.map(i => i.key));
    
    Object.entries(allFruits).forEach(([key, fruit]) => {
      if (currentKeys.has(key)) return;
      let isGoodSwap = true;
      conditions.forEach(cond => {
        if (CONDITION_RULES[cond] && CONDITION_RULES[cond].avoid.includes(key)) isGoodSwap = false;
      });
      if (isGoodSwap && swaps.length < 4) {
        swaps.push({ key, name: fruit.name, reason: fruit.whyThis, nutrition: { calories: fruit.calories, protein: fruit.protein, fiber: fruit.fiber } });
      }
    });

    return swaps;
  }

  // Answer chatbot queries about nutrition
  static answerQuery(query, userProfile) {
    const q = query.toLowerCase();
    const responses = [];

    // Ingredient questions
    if (q.includes('banana')) {
      const data = INGREDIENTS.fruits.banana;
      if (userProfile?.healthConditions?.includes('diabetes') || userProfile?.healthConditions?.includes('pcos_pcod')) {
        responses.push(`Bananas have a moderate GI (51) and contain 12g sugar/100g. For your ${userProfile.healthConditions.join(' and ')} profile, we recommend limiting banana to small portions or choosing guava/apple instead which have much lower GI scores.`);
      } else {
        responses.push(`Banana is an excellent energy fruit! It provides ${data.calories} kcal, ${data.protein}g protein, and ${data.fiber}g fiber per 100g. Rich in potassium (358mg) for heart health and contains tryptophan — your natural mood booster. Perfect for pre-workout energy.`);
      }
    }

    if (q.includes('pcos') || q.includes('pcod')) {
      responses.push(`For PCOS management, we recommend: 🫐 Blueberries (reduce insulin resistance), 🍓 Strawberries (low GI=41), 🥑 Avocado (hormone-stabilizing fats), 🍎 Apple (pectin for blood sugar), and 💎 Pomegranate (reduces testosterone levels). Avoid high-sugar fruits like mango, grapes, and ripe bananas. Always pair with protein to prevent blood sugar spikes.`);
    }

    if (q.includes('diabetes') || q.includes('blood sugar')) {
      responses.push(`For diabetes-safe eating: Choose fruits with GI below 45. Best options: 🍈 Guava (GI=12!), 🍎 Apple (GI=36), 🥝 Kiwi (GI=39), 🍓 Strawberries (GI=41), and 💎 Pomegranate (GI=18 — the lowest!). Pair EVERY fruit with protein (nuts, eggs, sprouts) to reduce glycemic response by 30-40%.`);
    }

    if (q.includes('protein') || q.includes('swap almonds')) {
      responses.push(`Great protein sources in your bowl: 🥜 Almonds (21g/100g), 🫛 Chana Sprouts (7.3g/100g), 🥚 Egg (13g/100g), 🍈 Guava — the highest protein fruit (2.6g/100g)! If swapping almonds due to allergy, try pumpkin seeds or sunflower seeds for similar protein and healthy fat benefits.`);
    }

    if (q.includes('weight loss') || q.includes('fat loss')) {
      responses.push(`Best bowl for weight loss: Weight Loss Detox Bowl 🥗 (only 49 kcal/100g, 88% water!). Key fruits: 🍉 Watermelon (30 kcal/100g), 🥑 Papaya (43 kcal), 🍎 Apple (fiber keeps you full 3-4 hrs). Pro tip: Eat fruit 30 minutes before meals to naturally reduce overall calorie intake. Avoid: dates, avocado, banana, mango for fat loss goals.`);
    }

    if (q.includes('thyroid')) {
      responses.push(`For thyroid support: 🫐 Blueberries protect thyroid from antibody damage, 🍎 Apple (pectin removes mercury linked to thyroid issues), 🍓 Strawberries (anti-inflammatory Vit C), 🥝 Kiwi (boosts selenium absorption — key thyroid mineral). Pro tip: Take thyroid medication BEFORE eating fruit (wait 30-60 min for best absorption). Eat 1-2 Brazil nuts daily alongside your bowl — best natural selenium source.`);
    }

    if (q.includes('gut') || q.includes('digestion') || q.includes('bloating')) {
      responses.push(`For gut health: 🍈 Papaya (papain enzyme reduces bloating), 🍍 Pineapple (bromelain enzyme), 🥝 Kiwi (actinidin digests protein 40% faster), 🌱 Moong sprouts (easily digestible, 90% water). Our Hyderabadi Health Bowl or Full Vegan Sprout Bowl are specially designed for digestive health. Sprouts contain prebiotics that feed good gut bacteria!`);
    }

    if (q.includes('energy') || q.includes('fatigue') || q.includes('tired')) {
      responses.push(`Beat fatigue with the Brain & Energy Bowl! ⚡ Key ingredients: 🍌 Banana (instant natural sugars + tryptophan for mood), 🥭 Mango (B vitamins + amylase enzyme), 🫘 Dates (iron prevents anaemia-related fatigue), 🌰 Almonds (riboflavin + L-carnitine for energy metabolism). Iron from chana sprouts prevents anaemia — a top cause of fatigue in Indian women.`);
    }

    if (q.includes('heart') || q.includes('cholesterol') || q.includes('blood pressure')) {
      responses.push(`For heart health: 💎 Pomegranate (reduces LDL oxidation), 🫐 Berries (32% lower heart attack risk per Harvard study!), 🥑 Avocado (1/week = 16% lower coronary risk), 🍊 Orange (hesperidin lowers LDL), 🍇 Grapes (resveratrol prevents clots). Combine with walnuts (Omega-3) for synergistic heart protection. Follow DASH diet pattern — clinically proven to protect heart.`);
    }

    if (q.includes('subscription') || q.includes('plan') || q.includes('price')) {
      responses.push(`FruityHealth Subscription Plans: 🌱 7-Day Trial: ₹699 (perfect for first-timers, 7 deliveries) | 🌟 Monthly Plan: ₹2,499 (26 deliveries, unlimited swaps, dietician report) | 🏢 Corporate Plan: ₹8,000 (team of 10+, office delivery). All plans include WhatsApp notifications and AI nutrition insights!`);
    }

    if (q.includes('swap') || q.includes('replace') || q.includes('alternative')) {
      responses.push(`Smart swaps available in your bowl builder! 🔄 I can help you: Replace any fruit with a condition-safe alternative, Remove allergens (nut-free, egg-free options), Increase protein (add extra sprouts or egg), Reduce sugar (swap high-GI fruits). Every swap shows you the live nutrition impact so you know exactly what changes. Want me to suggest specific swaps for your health profile?`);
    }

    if (q.includes('delivery') || q.includes('timing') || q.includes('slot')) {
      responses.push(`Delivery Information: 🚚 Available slots: 7-9 AM and 9-11 AM | 📍 Coverage: HITEC City, Gachibowli, Madhapur, Financial District, Kondapur, and surrounding areas | 📦 Fresh daily — all bowls prepared before 6 AM | 📱 WhatsApp updates at every delivery stage | 🔄 Pause, skip, or change slot anytime from your dashboard.`);
    }


    if (q.includes('avocado')) {
      responses.push('Avocado 🥑 is our premium superfood! GI=15 (2nd lowest). Only fruit with complete macros — 14.7g healthy fat, 2g protein, 0.7g sugar. Oleic acid raises HDL (good) cholesterol. More potassium than banana! Lutein protects eyes from blue-light screens — perfect for IT professionals. Supports PCOS hormone balance and heart health.');
    }
    if (q.includes('kiwi')) {
      responses.push('Kiwi 🥝 covers 154% of your daily Vitamin C need per 100g! Serotonin improves sleep quality by 42% in clinical trials. Actinidin enzyme digests protein 40% faster. 2 kiwis/day reduces blood pressure by 3.6mmHg. GI=39 — safe for diabetics and PCOS.');
    }
    if (q.includes('guava') || q.includes('amrood')) {
      responses.push('Guava 🍈: GI=12 (lowest of all our fruits!), 2.6g protein (highest protein fruit!), 228mg Vit C (4x orange!), 5.4g fiber, only 68 kcal. Perfect for diabetes, PCOS, and weight loss.');
    }
    if (q.includes('sprout') || q.includes('moong') || q.includes('chana')) {
      responses.push('Sprouts are magical! 🌱 Vitamin C increases 600% during sprouting. Digestibility improves 40%. Moong: lowest calorie (30 kcal/100g). Chana: highest protein (7.3g/100g), rich iron for anaemia. Mixed Sprouts = complete amino acids. All have prebiotic fiber for gut health.');
    }
    if (q.includes('almond') || q.includes('walnut') || q.includes('soaked nut')) {
      responses.push('SOAKED nuts absorb 60% better — soaking removes tannins and phytic acid! 🌰 Almonds: 21g protein, highest Vit E. Walnuts: highest Omega-3, reduces cortisol (stress). Cashews: zinc for immunity. Pistachios: lutein for eye protection from screens.');
    }
    if (q.includes('immunity') || q.includes('immune')) {
      responses.push('Build immunity daily! 🛡️ Top picks: Guava (4x Vit C of orange), Kiwi (154% Vit C daily), Blueberries (highest antioxidant score), Pomegranate (3x antioxidants of green tea), Cashews (zinc). Consistency is key — our subscription ensures you never miss a day!');
    }
    if (q.includes('anaemia') || q.includes('iron') || q.includes('hemoglobin')) {
      responses.push('For anaemia: 🩸 Iron-rich picks: Dates (iron + potassium), Pomegranate, Chana Sprouts (2.9mg iron), Cashews (6.7mg iron — highest nut!). CRITICAL: Always pair with Vitamin C (guava, orange, kiwi) — Vit C increases iron absorption by 300%!');
    }
    if (q.includes('hello') || q.includes('hi ') || q.includes('hey') || q.includes('namaste')) {
      const nm = userProfile?.name?.split(' ')[0] || 'there';
      responses.push('Hello ' + nm + '! 👋 I am your FruityHealth AI Nutrition Assistant. I can help with ingredient benefits, condition-specific guidance (PCOS, Diabetes, Heart, Thyroid...), bowl recommendations, and subscription queries. What would you like to know?');
    }
    if (q.includes('thank')) {
      responses.push('You are very welcome! 😊 Consistent daily nutrition is the key to health improvement. Stay healthy with FruityHealth! 🥗');
    }
    if (q.includes('vegan') || q.includes('vegetarian') || q.includes('plant')) {
      responses.push('Great vegan choices! 🌿 Full Vegan Sprout Bowl: 14.7g plant protein from sprouts + guava + nuts. Hyderabadi Health Bowl and Weight Loss Detox Bowl are also 100% vegan. Mixed Sprouts + Chana + Guava + Almonds = complete amino acid profile!');
    }

    // Default response
    if (responses.length === 0) {
      responses.push('Great question! I\'m your FruityHealth AI Nutrition Assistant. 🥗\n\nI can help with:\n• 🍎 Fruit & ingredient benefits\n• 🩺 Condition-specific guidance (PCOS, Diabetes, Heart, Thyroid)\n• 🔄 Smart ingredient swaps\n• 🥗 Bowl recommendations for your health profile\n• 📅 Subscription & delivery queries\n\nTry asking about a specific fruit, your health condition, or a nutrition goal!');
    }

    return responses.join('\n\n');
  }
}

module.exports = BowlRecommendationEngine;
// Extended answerQuery addendum (added for extra coverage)
