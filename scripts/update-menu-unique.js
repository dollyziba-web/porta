const fs = require('fs');
const path = require('path');

const uniqueCategories = [
  { id: 'cat-appetizers', slug: 'appetizers', name: 'Appetizers', sortOrder: 1, isActive: true },
  { id: 'cat-mains', slug: 'mains', name: 'Main Courses', sortOrder: 2, isActive: true },
  { id: 'cat-biryani', slug: 'biryani-rice', name: 'Biryani & Rice', sortOrder: 3, isActive: true },
  { id: 'cat-seafood', slug: 'seafood', name: 'Seafood', sortOrder: 4, isActive: true },
  { id: 'cat-pizza', slug: 'pizza', name: 'Pizza', sortOrder: 5, isActive: true },
  { id: 'cat-pasta', slug: 'pasta', name: 'Pasta', sortOrder: 6, isActive: true },
  { id: 'cat-desserts', slug: 'desserts', name: 'Desserts', sortOrder: 7, isActive: true },
  { id: 'cat-beverages', slug: 'beverages', name: 'Beverages & Mocktails', sortOrder: 8, isActive: true },
  { id: 'cat-hot-bev', slug: 'hot-beverages', name: 'Artisanal Coffee', sortOrder: 9, isActive: true }
];

const uniqueDishes = [
  // 1. APPETIZERS (5 unique images)
  {
    id: 'dish-app-01',
    categoryId: 'cat-appetizers',
    name: 'Chicken Spring Rolls',
    slug: 'chicken-spring-rolls',
    description: 'Crisp golden artisanal rolls stuffed with tender spiced chicken, shredded garden vegetables, and house sweet chili dip.',
    price: 8.50,
    image: 'assets/images/dish-chicken-rolls.jpg',
    isAvailable: true,
    isFeatured: false,
    dietary: ['Halal'],
    allergens: ['Gluten', 'Soy'],
    options: [{ name: 'Dipping Sauce', choices: ['Sweet Chili Jus', 'Spicy Garlic Aioli', 'Truffle Mayo'], default: 'Sweet Chili Jus' }]
  },
  {
    id: 'dish-app-02',
    categoryId: 'cat-appetizers',
    name: 'Crispy Chicken Wings',
    slug: 'crispy-chicken-wings',
    description: 'Double-cooked tender wings tossed in an Italian glazed herb-honey balsamic reduction with sea salt.',
    price: 11.00,
    image: 'assets/images/dish-crispy-chicken.jpg',
    isAvailable: true,
    isFeatured: true,
    dietary: ['Halal'],
    allergens: ['Gluten'],
    options: [{ name: 'Spice Level', choices: ['Mild Honey Herb', 'Fiery Calabrian Chili', 'Classic Garlic Butter'], default: 'Mild Honey Herb' }]
  },
  {
    id: 'dish-app-03',
    categoryId: 'cat-appetizers',
    name: 'Parmesan Truffle French Fries',
    slug: 'french-fries',
    description: 'Hand-cut russet potatoes dusted with white truffle essence, sea salt, cracked pepper, and shaved Parmigiano-Reggiano.',
    price: 7.00,
    image: 'assets/images/dish-truffle-fries.jpg',
    isAvailable: true,
    isFeatured: false,
    dietary: ['Vegetarian', 'Gluten-Free Option'],
    allergens: ['Dairy'],
    options: []
  },
  {
    id: 'dish-app-04',
    categoryId: 'cat-appetizers',
    name: 'Steamed Chicken Momos',
    slug: 'chicken-momos',
    description: 'Handcrafted dumplings packed with finely minced seasoned chicken, scallions, and served with roasted tomato sesame sauce.',
    price: 9.50,
    image: 'assets/images/dish-chicken-momos.jpg',
    isAvailable: true,
    isFeatured: false,
    dietary: ['Halal'],
    allergens: ['Gluten'],
    options: []
  },
  {
    id: 'dish-app-05',
    categoryId: 'cat-appetizers',
    name: 'Grilled Chicken Club Sandwich',
    slug: 'chicken-sandwich',
    description: 'Toasted brioche layered with herb-marinated chicken breast, heirloom tomatoes, butter lettuce, and grain mustard mayonnaise.',
    price: 10.50,
    image: 'assets/images/dish-chicken-sandwich.jpg',
    isAvailable: true,
    isFeatured: false,
    dietary: ['Halal'],
    allergens: ['Gluten', 'Egg'],
    options: []
  },

  // 2. MAIN COURSES (5 unique images)
  {
    id: 'dish-main-01',
    categoryId: 'cat-mains',
    name: 'Grilled Chicken Steak',
    slug: 'grilled-chicken-steak',
    description: 'Charcoal-grilled poultry accompanied by charred seasonal greens, silk potato purée, and an aromatic herb roasting jus.',
    price: 18.50,
    image: 'assets/images/home-signature-steak.jpg',
    isAvailable: true,
    isFeatured: true,
    dietary: ['Chef Special', 'Halal', 'Gluten-Free Option'],
    allergens: ['Dairy'],
    options: [
      { name: 'Sauce Choice', choices: ['Wild Mushroom & Thyme Jus', 'Black Peppercorn Cognac', 'Garlic Herb Butter'], default: 'Wild Mushroom & Thyme Jus' },
      { name: 'Side Dish', choices: ['Silk Potato Purée', 'Rosemary Roasted Potatoes', 'Charred Seasonal Greens'], default: 'Silk Potato Purée' }
    ]
  },
  {
    id: 'dish-main-02',
    categoryId: 'cat-mains',
    name: 'Prime Grilled Beef Tenderloin',
    slug: 'beef-steak',
    description: 'Hand-selected aged tenderloin cut seared to perfection over hot coals, roasted bone marrow jus, and caramelized shallots.',
    price: 28.00,
    image: 'assets/images/dish-beef-tenderloin.jpg',
    isAvailable: true,
    isFeatured: true,
    dietary: ['Chef Special', 'Gluten-Free'],
    allergens: ['Dairy'],
    options: [
      { name: 'Doneness', choices: ['Rare', 'Medium-Rare', 'Medium', 'Medium-Well', 'Well-Done'], default: 'Medium-Rare' },
      { name: 'Sauce', choices: ['Truffle Jus', 'Green Peppercorn Sauce', 'Garlic Herb Compound Butter'], default: 'Truffle Jus' }
    ]
  },
  {
    id: 'dish-main-03',
    categoryId: 'cat-mains',
    name: 'Wood-Smoked BBQ Glazed Chicken',
    slug: 'bbq-chicken',
    description: 'Farm chicken slow-smoked over applewood embers and basted with an artisanal honey-balsamic barbecue glaze.',
    price: 19.00,
    image: 'assets/images/dish-bbq-chicken.jpg',
    isAvailable: true,
    isFeatured: false,
    dietary: ['Halal', 'Gluten-Free'],
    allergens: [],
    options: []
  },
  {
    id: 'dish-main-04',
    categoryId: 'cat-mains',
    name: 'Rosemary Garlic Lamb Chops',
    slug: 'lamb-chops',
    description: 'Tender Australian lamb chops grilled over open wood fire, served with charred broccolini and Chianti demi-glace.',
    price: 29.50,
    image: 'assets/images/dish-lamb-chops.jpg',
    isAvailable: true,
    isFeatured: true,
    dietary: ['Chef Special', 'Halal', 'Gluten-Free'],
    allergens: ['Dairy'],
    options: [{ name: 'Doneness', choices: ['Medium-Rare', 'Medium', 'Medium-Well'], default: 'Medium-Rare' }]
  },
  {
    id: 'dish-main-05',
    categoryId: 'cat-mains',
    name: 'Wok-Tossed Chicken Chowmein',
    slug: 'chicken-chowmein',
    description: 'Artisanal egg noodles flash-fried with marinated chicken slices, julienned peppers, scallions, and light oyster soy.',
    price: 14.50,
    image: 'assets/images/dish-chicken-chowmein.jpg',
    isAvailable: true,
    isFeatured: false,
    dietary: ['Halal'],
    allergens: ['Gluten', 'Egg', 'Soy'],
    options: []
  },

  // 3. BIRYANI AND RICE (2 unique images)
  {
    id: 'dish-rice-01',
    categoryId: 'cat-biryani',
    name: 'Royal Fragrant Chicken Biryani',
    slug: 'chicken-biryani',
    description: 'Slow-dum cooked aged basmati rice layered with saffron, star anise, caramelised onions, and tender marinated chicken pieces.',
    price: 16.50,
    image: 'assets/images/dish-chicken-biryani.jpg',
    isAvailable: true,
    isFeatured: true,
    dietary: ['Halal', 'Gluten-Free'],
    allergens: ['Dairy'],
    options: [
      { name: 'Spice Level', choices: ['Mild Aromatic', 'Classic Medium', 'Spicy Royal'], default: 'Classic Medium' },
      { name: 'Accompaniment', choices: ['Cucumber Mint Raita', 'Spiced Gravy Jus'], default: 'Cucumber Mint Raita' }
    ]
  },
  {
    id: 'dish-rice-02',
    categoryId: 'cat-biryani',
    name: 'Traditional Awadhi Mutton Biryani',
    slug: 'mutton-biryani',
    description: 'Succulent prime bone-in mutton simmered in rich whole spices, sealed in a handi with basmati rice and Kashmiri saffron.',
    price: 19.50,
    image: 'assets/images/dish-mutton-biryani.jpg',
    isAvailable: true,
    isFeatured: true,
    dietary: ['Chef Special', 'Halal', 'Gluten-Free'],
    allergens: ['Dairy'],
    options: [{ name: 'Accompaniment', choices: ['Cucumber Mint Raita', 'Mirchi Ka Salan Gravy'], default: 'Cucumber Mint Raita' }]
  },

  // 4. SEAFOOD (4 unique images)
  {
    id: 'dish-sea-01',
    categoryId: 'cat-seafood',
    name: 'Jumbo Grilled Mediterranean Prawns',
    slug: 'grilled-prawns',
    description: 'Charcoal-grilled king prawns brushed with extra virgin olive oil, garlic confit, Meyer lemon, and fresh sea salt.',
    price: 24.50,
    image: 'assets/images/dish-grilled-prawns.jpg',
    isAvailable: true,
    isFeatured: true,
    dietary: ['Chef Special', 'Gluten-Free'],
    allergens: ['Shellfish'],
    options: []
  },
  {
    id: 'dish-sea-02',
    categoryId: 'cat-seafood',
    name: 'Butter Garlic Tiger Prawns',
    slug: 'butter-garlic-prawns',
    description: 'Pan-seared jumbo prawns poached in emulsion of cultured French butter, crushed roasted garlic, and chopped parsley.',
    price: 23.00,
    image: 'assets/images/dish-garlic-prawns.jpg',
    isAvailable: true,
    isFeatured: false,
    dietary: ['Gluten-Free'],
    allergens: ['Shellfish', 'Dairy'],
    options: []
  },
  {
    id: 'dish-sea-03',
    categoryId: 'cat-seafood',
    name: 'Pan-Seared Chilean Sea Bass',
    slug: 'grilled-fish',
    description: 'Crisp-skinned Chilean sea bass rested over saffron fennel risotto, accompanied by a light lemon thyme reduction.',
    price: 32.00,
    image: 'assets/images/home-gallery-seabass.jpg',
    isAvailable: true,
    isFeatured: true,
    dietary: ['Chef Special', 'Gluten-Free'],
    allergens: ['Fish', 'Dairy'],
    options: []
  },
  {
    id: 'dish-sea-04',
    categoryId: 'cat-seafood',
    name: 'Grand Zee Seafood Platter',
    slug: 'seafood-platters',
    description: 'Lavish collection of grilled lobster tail, king prawns, diver scallops, black mussels, and calamari with dipping emulsions.',
    price: 48.00,
    image: 'assets/images/dish-seafood-platter.jpg',
    isAvailable: true,
    isFeatured: true,
    dietary: ['Chef Special', 'Gluten-Free'],
    allergens: ['Shellfish', 'Fish', 'Dairy'],
    options: []
  },

  // 5. PIZZA (2 unique images)
  {
    id: 'dish-piz-01',
    categoryId: 'cat-pizza',
    name: 'Authentic Margherita Pizza',
    slug: 'margherita-pizza',
    description: 'Classic 48-hour fermented Neapolitan dough with crushed San Marzano tomatoes, Fior di Latte mozzarella, and fresh basil.',
    price: 13.50,
    image: 'assets/images/dish-margherita-pizza.jpg',
    isAvailable: true,
    isFeatured: true,
    dietary: ['Vegetarian'],
    allergens: ['Gluten', 'Dairy'],
    options: [
      { name: 'Crust Preference', choices: ['Classic Neapolitan', 'Thin & Crisp'], default: 'Classic Neapolitan' },
      { name: 'Extra Topping', choices: ['None', 'Bufala Mozzarella (+€2.50)', 'Spicy Pepper (+€1.50)'], default: 'None' }
    ]
  },
  {
    id: 'dish-piz-02',
    categoryId: 'cat-pizza',
    name: 'Gourmet Truffle & Wild Mushroom Pizza',
    slug: 'truffle-pizza',
    description: 'White base pizza with roasted forest mushrooms, smoked scamorza, black truffle shavings, and thyme oil.',
    price: 16.50,
    image: 'assets/images/dish-truffle-pizza.jpg',
    isAvailable: true,
    isFeatured: true,
    dietary: ['Vegetarian'],
    allergens: ['Gluten', 'Dairy'],
    options: []
  },

  // 6. PASTA (5 unique images)
  {
    id: 'dish-pas-01',
    categoryId: 'cat-pasta',
    name: 'Chicken Alfredo Fettuccine',
    slug: 'pasta-chicken-alfredo',
    description: 'Handcrafted egg fettuccine enrobed in double cultured butter, 24-month aged Parmigiano-Reggiano, and pan-seared chicken supreme.',
    price: 18.00,
    image: 'assets/images/home-signature-pasta.jpg',
    isAvailable: true,
    isFeatured: true,
    dietary: ['Halal'],
    allergens: ['Gluten', 'Dairy', 'Egg'],
    options: []
  },
  {
    id: 'dish-pas-02',
    categoryId: 'cat-pasta',
    name: 'Classic Baked Beef Lasagna',
    slug: 'beef-lasagna',
    description: 'Layer upon layer of fresh pasta sheets, slow-simmered Bolognese ragù, silky béchamel sauce, and golden grated Parmesan.',
    price: 17.00,
    image: 'assets/images/dish-beef-lasagna.jpg',
    isAvailable: true,
    isFeatured: true,
    dietary: ['Chef Special'],
    allergens: ['Gluten', 'Dairy', 'Egg'],
    options: []
  },
  {
    id: 'dish-pas-03',
    categoryId: 'cat-pasta',
    name: 'Penne all\'Arrabbiata',
    slug: 'penne-arrabbiata',
    description: 'Al dente penne tossed in spicy garlic tomato sauce infused with fiery Calabrian red chilies and fresh parsley.',
    price: 14.50,
    image: 'assets/images/dish-penne-arrabbiata.jpg',
    isAvailable: true,
    isFeatured: false,
    dietary: ['Vegetarian', 'Vegan Option'],
    allergens: ['Gluten'],
    options: [{ name: 'Heat Level', choices: ['Mild Spicy', 'Classic Hot', 'Fiery Extreme'], default: 'Classic Hot' }]
  },
  {
    id: 'dish-pas-04',
    categoryId: 'cat-pasta',
    name: 'Pillowy Creamy Pesto Gnocchi',
    slug: 'creamy-pesto-pasta',
    description: 'Handcrafted potato gnocchi dressed in vibrant Genovese basil pesto, toasted pine nuts, and ricotta salata.',
    price: 16.50,
    image: 'assets/images/dish-pesto-gnocchi.jpg',
    isAvailable: true,
    isFeatured: true,
    dietary: ['Vegetarian'],
    allergens: ['Gluten', 'Dairy', 'Tree Nuts'],
    options: []
  },
  {
    id: 'dish-pas-05',
    categoryId: 'cat-pasta',
    name: 'Seafood Linguine Mare e Monti',
    slug: 'seafood-pasta',
    description: 'Linguine with baby prawns, tender squid, clams, cherry tomatoes, and white wine garlic sauce.',
    price: 21.00,
    image: 'assets/images/dish-seafood-pasta.jpg',
    isAvailable: true,
    isFeatured: true,
    dietary: ['Chef Special'],
    allergens: ['Gluten', 'Shellfish'],
    options: []
  },

  // 7. DESSERTS (3 unique images)
  {
    id: 'dish-des-01',
    categoryId: 'cat-desserts',
    name: 'Molten Chocolate Lava Cake',
    slug: 'chocolate-lava-cake',
    description: 'Warm Belgian dark chocolate cake with an oozing liquid ganache core, paired with Madagascar vanilla gelato.',
    price: 9.50,
    image: 'assets/images/dish-chocolate-lava.jpg',
    isAvailable: true,
    isFeatured: true,
    dietary: ['Vegetarian'],
    allergens: ['Gluten', 'Dairy', 'Egg'],
    options: []
  },
  {
    id: 'dish-des-02',
    categoryId: 'cat-desserts',
    name: 'New York Baked Cheesecake',
    slug: 'cheesecake',
    description: 'Silky cream cheese filling on butter graham cracker crust, topped with wild raspberry compote.',
    price: 9.00,
    image: 'assets/images/dish-cheesecake.jpg',
    isAvailable: true,
    isFeatured: false,
    dietary: ['Vegetarian'],
    allergens: ['Gluten', 'Dairy', 'Egg'],
    options: []
  },
  {
    id: 'dish-des-03',
    categoryId: 'cat-desserts',
    name: 'Traditional Venetian Tiramisù',
    slug: 'tiramisu',
    description: 'Espresso-soaked Savoiardi ladyfingers layered with whipped mascarpone cream and dusted with bitter cocoa powder.',
    price: 8.50,
    image: 'assets/images/dish-tiramisu.jpg',
    isAvailable: true,
    isFeatured: true,
    dietary: ['Vegetarian'],
    allergens: ['Gluten', 'Dairy', 'Egg'],
    options: []
  },

  // 8. BEVERAGES & MOCKTAILS (3 unique images)
  {
    id: 'dish-bev-01',
    categoryId: 'cat-beverages',
    name: 'Sicilian Mint Mojito & Lemonade',
    slug: 'mint-lemonade',
    description: 'Pressed organic lemons infused with garden spearmint leaves, pure cane sugar, and crushed mountain ice.',
    price: 5.00,
    image: 'assets/images/dish-virgin-mojito.jpg',
    isAvailable: true,
    isFeatured: true,
    dietary: ['Vegan', 'Gluten-Free'],
    allergens: [],
    options: []
  },
  {
    id: 'dish-bev-02',
    categoryId: 'cat-beverages',
    name: 'Trio of Fresh Cold-Pressed Juices',
    slug: 'fresh-juices',
    description: 'Pure cold-pressed juices: Choice of Valencia Orange, Green Detox Apple-Celery, or Pomegranate.',
    price: 6.00,
    image: 'assets/images/dish-fresh-juices.jpg',
    isAvailable: true,
    isFeatured: false,
    dietary: ['Vegan', 'Gluten-Free'],
    allergens: [],
    options: [{ name: 'Flavor', choices: ['Valencia Orange', 'Green Apple Celery', 'Sicilian Pomegranate'], default: 'Valencia Orange' }]
  },
  {
    id: 'dish-bev-03',
    categoryId: 'cat-beverages',
    name: 'Blue Lagoon Artisan Mocktail',
    slug: 'mocktails',
    description: 'Curacao-infused citrus nectar, sparkling lemonade, and fresh blueberries served in crystal stemware.',
    price: 6.50,
    image: 'assets/images/dish-blue-lagoon.jpg',
    isAvailable: true,
    isFeatured: true,
    dietary: ['Vegan', 'Gluten-Free'],
    allergens: [],
    options: []
  },

  // 9. ARTISANAL COFFEE (1 unique image)
  {
    id: 'dish-hot-01',
    categoryId: 'cat-hot-bev',
    name: 'Artisanal Italian Roast Coffee & Espresso',
    slug: 'hot-coffee',
    description: 'Brewed from our signature Italian Arabica blend, displaying notes of toasted hazelnut, dark chocolate, and velvet crema.',
    price: 3.50,
    image: 'assets/images/dish-hot-coffee.jpg',
    isAvailable: true,
    isFeatured: true,
    dietary: ['Vegan', 'Gluten-Free'],
    allergens: [],
    options: [{ name: 'Preparation Style', choices: ['Single Espresso', 'Double Espresso', 'Classic Cappuccino (+€0.50)', 'Caffè Latte (+€0.50)'], default: 'Single Espresso' }]
  }
];

// Check uniqueness
const imageSet = new Set();
const duplicates = [];
uniqueDishes.forEach(d => {
  if (imageSet.has(d.image)) {
    duplicates.push(d.image);
  }
  imageSet.add(d.image);
});

console.log(`Unique dishes count: ${uniqueDishes.length}`);
console.log(`Unique images count: ${imageSet.size}`);
console.log(`Duplicate images: ${duplicates.length ? duplicates.join(', ') : 'NONE (100% UNIQUE)'}`);

// Update JSON database directly
const dbPath = path.join(__dirname, '..', 'data', 'zee_eatery.json');
if (fs.existsSync(dbPath)) {
  const data = JSON.parse(fs.readFileSync(dbPath, 'utf8'));
  data.menu_categories = uniqueCategories;
  data.menu_items = uniqueDishes;
  fs.writeFileSync(dbPath, JSON.stringify(data, null, 2), 'utf8');
  console.log('Successfully updated data/zee_eatery.json');
}

// Also update server/db.js initial data seeder
const serverDbPath = path.join(__dirname, '..', 'server', 'db.js');
let dbCode = fs.readFileSync(serverDbPath, 'utf8');

const catRegex = /menu_categories:\s*\[[\s\S]*?\],\s*menu_items:\s*\[[\s\S]*?\],\s*orders:/;
const replacement = `menu_categories: ${JSON.stringify(uniqueCategories, null, 6)},\n    menu_items: ${JSON.stringify(uniqueDishes, null, 6)},\n    orders:`;

dbCode = dbCode.replace(catRegex, replacement);
fs.writeFileSync(serverDbPath, dbCode, 'utf8');
console.log('Successfully updated server/db.js initial dataset');
