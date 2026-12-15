/* Built-in recipes. Every step names a vessel + action so the canvas engine
   knows exactly what to draw. Ingredient "kind" picks the procedural drawing. */
window.RECIPES = [
  {
    id: "pancakes", name: "Fluffy Pancakes", tag: "Breakfast", color: "#D9A441",
    desc: "Golden, puffy pancakes with berries and maple syrup — mixed, poured and flipped live in code.",
    servings: 4, minutes: 25, difficulty: "Easy",
    ingredients: [
      { name: "Flour", kind: "flour", qty: "250 g" },
      { name: "Milk", kind: "cream", qty: "300 ml" },
      { name: "Eggs", kind: "egg", qty: "2" },
      { name: "Sugar", kind: "sugar", qty: "2 tbsp" },
      { name: "Butter", kind: "butter", qty: "40 g" },
      { name: "Berries", kind: "berry", qty: "handful" },
      { name: "Maple syrup", kind: "sauce", qty: "to serve" }
    ],
    steps: [
      { vessel: "bowl", action: "whisk", title: "Whisk the batter", text: "Whisk flour, sugar, eggs and milk in a big bowl until smooth and lump-free. A few lumps are fine — they steam out.", minutes: 4, seconds: 8, heat: 0, ingredients: ["Flour", "Sugar", "Eggs", "Milk"], surface: "#E9CD8F", cookedSurface: "#DFB566" },
      { vessel: "pan", action: "heat", title: "Warm the pan", text: "Heat the frying pan over medium heat and melt a knob of butter until it foams and smells nutty.", minutes: 3, seconds: 6, heat: 2, ingredients: ["Butter"], surface: "#E8B25E", cookedSurface: "#D98E3B" },
      { vessel: "pan", action: "fry", title: "Pour and set the pancakes", text: "Pour in a ladle of batter. Bubbles appear on the surface — that is your cue. Cook until the edges look set.", minutes: 6, seconds: 9, heat: 2, ingredients: ["Flour", "Milk", "Eggs"], surface: "#F0D9A4", cookedSurface: "#DFA64F" },
      { vessel: "pan", action: "flip", title: "Flip!", text: "One confident flip. Cook the second side for a minute until golden underneath too.", minutes: 4, seconds: 6, heat: 2, ingredients: ["Butter"], surface: "#E3B968", cookedSurface: "#C97F33" },
      { vessel: "plate", action: "plate", title: "Stack and serve", text: "Stack them high, scatter the berries and pour over plenty of maple syrup.", minutes: 3, seconds: 6, heat: 0, ingredients: ["Berries", "Maple syrup"] }
    ]
  },
  {
    id: "bolognese", name: "Spaghetti Bolognese", tag: "Dinner", color: "#C7501F",
    desc: "A slow, rich meat sauce folded through pasta. Watch the pot boil, the mince brown and the sauce bubble away.",
    servings: 4, minutes: 45, difficulty: "Medium",
    ingredients: [
      { name: "Spaghetti", kind: "pasta", qty: "400 g" },
      { name: "Beef mince", kind: "meat", qty: "500 g" },
      { name: "Tomato sauce", kind: "sauce", qty: "400 g" },
      { name: "Onion", kind: "onion", qty: "1" },
      { name: "Garlic", kind: "garlic", qty: "2 cloves" },
      { name: "Carrot", kind: "carrot", qty: "1" },
      { name: "Cheese", kind: "cheese", qty: "to grate" },
      { name: "Basil", kind: "herb", qty: "handful" }
    ],
    steps: [
      { vessel: "board", action: "chop", title: "Chop the veg", text: "Finely dice the onion, carrot and garlic. Small pieces melt into the sauce later — big pieces never will.", minutes: 6, seconds: 8, heat: 0, ingredients: ["Onion", "Garlic", "Carrot"] },
      { vessel: "pot", action: "boil", title: "Boil the pasta", text: "Salted water at a rolling boil. Add the spaghetti, stir once so it fans out, and cook until bendy.", minutes: 12, seconds: 9, heat: 3, ingredients: ["Spaghetti"], surface: "#E8B04B", cookedSurface: "#DFA63F" },
      { vessel: "pan", action: "fry", title: "Brown the mince", text: "Fry the beef in the hot pan, breaking it up, until deeply browned. Colour now means flavour later.", minutes: 8, seconds: 8, heat: 3, ingredients: ["Beef mince"], surface: "#A86A44", cookedSurface: "#7C4526" },
      { vessel: "pan", action: "simmer", title: "Simmer the sauce", text: "Add the chopped veg and tomato sauce. Turn the heat down and let it bubble gently, stirring now and then.", minutes: 15, seconds: 9, heat: 1, ingredients: ["Onion", "Garlic", "Carrot", "Tomato sauce"], surface: "#C2502E", cookedSurface: "#A93E22" },
      { vessel: "pan", action: "toss", title: "Marry pasta and sauce", text: "Fold the drained spaghetti through the sauce with a splash of pasta water until every strand shines.", minutes: 3, seconds: 7, heat: 1, ingredients: ["Spaghetti", "Tomato sauce"], surface: "#CE5A35", cookedSurface: "#B44A2A" },
      { vessel: "plate", action: "plate", title: "Serve", text: "Twirl into warm bowls, shower with cheese and tear over the basil.", minutes: 2, seconds: 6, heat: 0, ingredients: ["Cheese", "Basil"] }
    ]
  },
  {
    id: "stirfry", name: "Veggie Stir-Fry", tag: "Weeknight", color: "#667C2E",
    desc: "Crunchy vegetables and noodles in a glossy sauce, cooked fast over fierce heat.",
    servings: 3, minutes: 20, difficulty: "Easy",
    ingredients: [
      { name: "Noodles", kind: "pasta", qty: "250 g" },
      { name: "Broccoli", kind: "broccoli", qty: "1 head" },
      { name: "Carrot", kind: "carrot", qty: "2" },
      { name: "Pepper", kind: "pepper", qty: "1" },
      { name: "Onion", kind: "onion", qty: "1" },
      { name: "Garlic", kind: "garlic", qty: "3 cloves" },
      { name: "Soy sauce", kind: "sauce", qty: "4 tbsp" }
    ],
    steps: [
      { vessel: "board", action: "chop", title: "Chop everything first", text: "Stir-fry waits for no one. Slice the pepper, carrot and onion, break up the broccoli, mince the garlic — all before the pan gets hot.", minutes: 7, seconds: 8, heat: 0, ingredients: ["Broccoli", "Carrot", "Pepper", "Onion", "Garlic"] },
      { vessel: "bowl", action: "mix", title: "Mix the sauce", text: "Stir soy sauce with a splash of water and the garlic in a small bowl. That is the whole sauce.", minutes: 2, seconds: 6, heat: 0, ingredients: ["Soy sauce", "Garlic"], surface: "#7A4A28", cookedSurface: "#6E3F20" },
      { vessel: "pan", action: "fry", title: "Fry hard and fast", text: "Smoking-hot pan, a little oil, veg in. Keep it moving — you want charred edges and a raw crunch in the middle.", minutes: 6, seconds: 9, heat: 3, ingredients: ["Broccoli", "Carrot", "Pepper", "Onion"], surface: "#9C8A4A", cookedSurface: "#7E6B33" },
      { vessel: "pan", action: "toss", title: "Noodles in, toss together", text: "Add the noodles and sauce. Toss, toss, toss until everything is glossy and coated.", minutes: 4, seconds: 7, heat: 3, ingredients: ["Noodles", "Soy sauce"], surface: "#8A6A38", cookedSurface: "#6E4F26" },
      { vessel: "plate", action: "plate", title: "Serve straight away", text: "Straight from pan to plate — stir-fry waits for nobody.", minutes: 1, seconds: 5, heat: 0, ingredients: ["Noodles"] }
    ]
  },
  {
    id: "omelette", name: "Cheese Omelette", tag: "Breakfast", color: "#D9A441",
    desc: "Soft, golden and just set in the middle. Three eggs, ninety seconds of confidence.",
    servings: 1, minutes: 12, difficulty: "Easy",
    ingredients: [
      { name: "Eggs", kind: "egg", qty: "3" },
      { name: "Cheese", kind: "cheese", qty: "40 g" },
      { name: "Pepper", kind: "pepper", qty: "1/2" },
      { name: "Onion", kind: "onion", qty: "1/4" },
      { name: "Butter", kind: "butter", qty: "20 g" },
      { name: "Herbs", kind: "herb", qty: "a pinch" }
    ],
    steps: [
      { vessel: "bowl", action: "whisk", title: "Whisk the eggs", text: "Beat the eggs with a pinch of salt until the yolks disappear. More air now means a puffier omelette.", minutes: 3, seconds: 7, heat: 0, ingredients: ["Eggs"], surface: "#F2C14E", cookedSurface: "#EFB95A" },
      { vessel: "board", action: "chop", title: "Dice the filling", text: "Finely dice the pepper and onion so they cook through in the short time the eggs need.", minutes: 3, seconds: 7, heat: 0, ingredients: ["Pepper", "Onion"] },
      { vessel: "pan", action: "heat", title: "Melt the butter", text: "Butter into a warm pan over medium-low heat. Swirl it around so the whole base is coated.", minutes: 2, seconds: 6, heat: 1, ingredients: ["Butter"], surface: "#F0C45E", cookedSurface: "#E0A83C" },
      { vessel: "pan", action: "fry", title: "Pour, stir, set", text: "Pour in the eggs. Gently push the set edges into the middle with a spatula and let the runny egg flow into the gaps.", minutes: 3, seconds: 9, heat: 1, ingredients: ["Eggs", "Pepper", "Onion"], surface: "#F2C86B", cookedSurface: "#E5A83E" },
      { vessel: "pan", action: "fold", title: "Fill and fold", text: "Scatter the cheese, slide a spatula under one half and fold it over like closing a book.", minutes: 2, seconds: 6, heat: 1, ingredients: ["Cheese"], surface: "#EFB95A", cookedSurface: "#DE9A35" },
      { vessel: "plate", action: "plate", title: "Slide out and serve", text: "Slide onto a warm plate, sprinkle with herbs and eat immediately, standing up if necessary.", minutes: 1, seconds: 5, heat: 0, ingredients: ["Herbs", "Cheese"] }
    ]
  },
  {
    id: "pizza", name: "Margherita Pizza", tag: "Weekend", color: "#C7501F",
    desc: "Blistered crust, bright tomato, milky mozzarella. The oven does the singing.",
    servings: 2, minutes: 35, difficulty: "Medium",
    ingredients: [
      { name: "Flour", kind: "flour", qty: "300 g" },
      { name: "Tomato sauce", kind: "sauce", qty: "150 g" },
      { name: "Mozzarella", kind: "cheese", qty: "125 g" },
      { name: "Basil", kind: "herb", qty: "a handful" },
      { name: "Olive oil", kind: "cream", qty: "1 tbsp" }
    ],
    steps: [
      { vessel: "bowl", action: "knead", title: "Knead the dough", text: "Mix flour with warm water and a pinch of salt, then knead until smooth and springy. Rest it while the oven heats.", minutes: 12, seconds: 8, heat: 0, ingredients: ["Flour"], surface: "#F3E3BC", cookedSurface: "#EFD9A8" },
      { vessel: "board", action: "roll", title: "Stretch it thin", text: "Push and stretch the dough out on a floured board — from the middle to the edges, leaving a puffy rim.", minutes: 5, seconds: 7, heat: 0, ingredients: ["Flour"] },
      { vessel: "oven", action: "bake", title: "Sauce, cheese, bake", text: "A thin smear of tomato, torn mozzarella, and into the hottest oven you have. Watch for blistered, leopard-spotted crust.", minutes: 12, seconds: 10, heat: 3, ingredients: ["Tomato sauce", "Mozzarella", "Olive oil"] },
      { vessel: "plate", action: "plate", title: "Basil and serve", text: "Tear over fresh basil, slice while it crackles, and serve at once.", minutes: 3, seconds: 6, heat: 0, ingredients: ["Basil"] }
    ]
  },
  {
    id: "soup", name: "Golden Tomato Soup", tag: "Comfort", color: "#667C2E",
    desc: "Sweet roasted tomatoes blended silky-smooth with a swirl of cream and crunchy toast.",
    servings: 4, minutes: 30, difficulty: "Easy",
    ingredients: [
      { name: "Tomatoes", kind: "tomato", qty: "800 g" },
      { name: "Onion", kind: "onion", qty: "1" },
      { name: "Garlic", kind: "garlic", qty: "3 cloves" },
      { name: "Cream", kind: "cream", qty: "150 ml" },
      { name: "Bread", kind: "bread", qty: "4 slices" },
      { name: "Basil", kind: "herb", qty: "to serve" }
    ],
    steps: [
      { vessel: "board", action: "chop", title: "Chop the vegetables", text: "Roughly chop the tomatoes, onion and garlic. Rough is fine — they are about to be blended.", minutes: 6, seconds: 8, heat: 0, ingredients: ["Tomatoes", "Onion", "Garlic"] },
      { vessel: "pot", action: "simmer", title: "Simmer until soft", text: "Everything into the pot with a splash of water. Simmer gently until the tomatoes collapse into sauce.", minutes: 15, seconds: 10, heat: 1, ingredients: ["Tomatoes", "Onion", "Garlic"], surface: "#C95A34", cookedSurface: "#AE4426" },
      { vessel: "pot", action: "mix", title: "Blend it silky", text: "Blend until completely smooth, then stir through the cream. Taste for salt — it needs more than you think.", minutes: 4, seconds: 8, heat: 1, ingredients: ["Cream", "Tomatoes"], surface: "#D2693C", cookedSurface: "#C05A30" },
      { vessel: "plate", action: "plate", title: "Serve with toast", text: "Ladle into bowls, swirl with cream, add basil and serve with buttery toast for dunking.", minutes: 3, seconds: 6, heat: 0, ingredients: ["Bread", "Basil", "Cream"] }
    ]
  },
  {
    id: "chicken-curry", name: "Chicken Curry", tag: "Dinner", color: "#B45A26",
    desc: "Golden seared chicken simmered in a spiced coconut sauce, served over fluffy rice.",
    servings: 4, minutes: 46, difficulty: "Medium",
    ingredients: [
      { name: "Chicken", kind: "chicken", qty: "600 g" },
      { name: "Onion", kind: "onion", qty: "1" },
      { name: "Garlic", kind: "garlic", qty: "3 cloves" },
      { name: "Pepper", kind: "pepper", qty: "1" },
      { name: "Curry paste", kind: "sauce", qty: "3 tbsp" },
      { name: "Coconut milk", kind: "cream", qty: "400 ml" },
      { name: "Rice", kind: "rice", qty: "300 g" },
      { name: "Coriander", kind: "herb", qty: "handful" }
    ],
    steps: [
      { vessel: "board", action: "chop", title: "Dice everything", text: "Chop the onion, pepper, garlic and chicken into bite-size pieces. Bite-size now, perfect later.", minutes: 6, seconds: 8, heat: 0, ingredients: ["Chicken", "Onion", "Garlic", "Pepper"] },
      { vessel: "pan", action: "fry", title: "Sear the chicken", text: "Fry the chicken in a hot pan until golden on every side. Do not crowd it — colour is flavour.", minutes: 8, seconds: 8, heat: 3, ingredients: ["Chicken"], surface: "#E3B27A", cookedSurface: "#B97C36" },
      { vessel: "pot", action: "simmer", title: "Simmer the curry", text: "Soften the onion, garlic and pepper, stir in the curry paste, then add coconut milk and the chicken. Simmer until rich and thick.", minutes: 18, seconds: 10, heat: 1, ingredients: ["Onion", "Garlic", "Pepper", "Curry paste", "Coconut milk", "Chicken"], surface: "#D98E3B", cookedSurface: "#B45A26" },
      { vessel: "pot", action: "boil", title: "Boil the rice", text: "Meanwhile, boil the rice until tender, then drain and let it steam for a minute off the heat.", minutes: 12, seconds: 9, heat: 3, ingredients: ["Rice"], surface: "#F7EFDA", cookedSurface: "#EFE3C8" },
      { vessel: "plate", action: "plate", title: "Serve over rice", text: "Spoon rice into bowls, ladle the curry over and scatter coriander.", minutes: 2, seconds: 6, heat: 0, ingredients: ["Rice", "Chicken", "Coriander"] }
    ]
  },
  {
    id: "fried-rice", name: "Egg Fried Rice", tag: "Weeknight", color: "#D9A441",
    desc: "Day-old rice, soft scrambled egg and crunchy veg, wok-tossed in soy. Fifteen minutes, no compromises.",
    servings: 3, minutes: 22, difficulty: "Easy",
    ingredients: [
      { name: "Rice", kind: "rice", qty: "300 g cooked" },
      { name: "Eggs", kind: "egg", qty: "3" },
      { name: "Carrot", kind: "carrot", qty: "1" },
      { name: "Pepper", kind: "pepper", qty: "1" },
      { name: "Onion", kind: "onion", qty: "1" },
      { name: "Soy sauce", kind: "sauce", qty: "3 tbsp" },
      { name: "Spring onions", kind: "herb", qty: "4" }
    ],
    steps: [
      { vessel: "board", action: "chop", title: "Dice the veg", text: "Small dice on the carrot, pepper and onion, and slice the spring onions. Fried rice forgives nothing big.", minutes: 6, seconds: 8, heat: 0, ingredients: ["Carrot", "Pepper", "Onion", "Spring onions"] },
      { vessel: "pan", action: "fry", title: "Scramble the eggs soft", text: "Scramble the eggs in a hot pan until just set and still soft — they finish cooking later.", minutes: 4, seconds: 7, heat: 2, ingredients: ["Eggs"], surface: "#F2C14E", cookedSurface: "#E5A83E" },
      { vessel: "pan", action: "fry", title: "Fry rice and veg", text: "Rice and veg into the same fierce pan. Leave it alone for a minute to catch, then toss. Soy sauce down the side of the pan.", minutes: 7, seconds: 9, heat: 3, ingredients: ["Rice", "Carrot", "Pepper", "Onion", "Soy sauce"], surface: "#E8C98A", cookedSurface: "#B97C36" },
      { vessel: "pan", action: "toss", title: "Eggs back in", text: "Fold the eggs through, one final toss, and taste for salt.", minutes: 3, seconds: 7, heat: 3, ingredients: ["Eggs", "Rice"], surface: "#DFA64F", cookedSurface: "#C98F3B" },
      { vessel: "plate", action: "plate", title: "Serve", text: "Straight into bowls with spring onions showered over.", minutes: 2, seconds: 6, heat: 0, ingredients: ["Spring onions", "Rice"] }
    ]
  },
  {
    id: "berry-smoothie", name: "Berry Smoothie", tag: "Drinks", color: "#B03A50",
    desc: "Banana, berries and yogurt blitzed silky-smooth. Sixty seconds in the blender, gone in thirty.",
    servings: 2, minutes: 7, difficulty: "Easy",
    ingredients: [
      { name: "Banana", kind: "banana", qty: "1" },
      { name: "Berries", kind: "berry", qty: "200 g" },
      { name: "Yogurt", kind: "cream", qty: "300 g" },
      { name: "Milk", kind: "cream", qty: "200 ml" },
      { name: "Honey", kind: "sauce", qty: "1 tbsp" }
    ],
    steps: [
      { vessel: "blender", action: "pour", title: "Load the blender", text: "Banana, berries, yogurt and milk into the jug. Liquid first keeps the blades happy.", minutes: 3, seconds: 7, heat: 0, ingredients: ["Banana", "Berries", "Yogurt", "Milk"], surface: "#C2505E", cookedSurface: "#B03A50" },
      { vessel: "blender", action: "blend", title: "Blend until silky", text: "Lid on, blitz for a full minute until completely smooth. Add honey if the berries were tart.", minutes: 2, seconds: 8, heat: 0, ingredients: ["Honey", "Berries"], surface: "#C2505E", cookedSurface: "#B03A50" },
      { vessel: "plate", action: "plate", title: "Pour and serve", text: "Pour into cold glasses and drink immediately — smoothies wait for no one.", minutes: 2, seconds: 6, heat: 0, ingredients: ["Berries"] }
    ]
  }
];