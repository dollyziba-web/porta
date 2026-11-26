const fs = require('fs');
const path = require('path');
const auth = require('./auth');

const DATA_DIR = path.join(__dirname, '..', 'data');
const DB_FILE = path.join(DATA_DIR, 'zee_eatery.json');
const BACKUP_FILE = path.join(DATA_DIR, 'zee_eatery.backup.json');

// Ensure data directory exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

// In-memory state
let db = null;

function getInitialData() {
  const adminSalt = auth.generateSalt();
  const adminPasswordHash = auth.hashPassword('ZeeAdmin2026!', adminSalt);

  const customerSalt = auth.generateSalt();
  const customerPasswordHash = auth.hashPassword('Customer123!', customerSalt);

  return {
    meta: {
      version: '1.0.0',
      lastUpdated: new Date().toISOString()
    },
    roles: [
      { id: 'role-admin', name: 'admin', description: 'Restaurant Administrator' },
      { id: 'role-customer', name: 'customer', description: 'Dining Customer' }
    ],
    profiles: [
      {
        id: 'usr-admin-01',
        email: 'admin@zeeeatery.it',
        fullName: 'Zee Executive Management',
        phone: '09129129572',
        role: 'admin',
        passwordHash: adminPasswordHash,
        salt: adminSalt,
        createdAt: new Date().toISOString(),
        addresses: []
      },
      {
        id: 'usr-cust-01',
        email: 'dollyziba@gmail.com',
        fullName: 'Dolly Ziba',
        phone: '09129129572',
        role: 'customer',
        passwordHash: customerPasswordHash,
        salt: customerSalt,
        createdAt: new Date().toISOString(),
        addresses: [
          {
            id: 'addr-01',
            label: 'Home Suite',
            street: 'Corso Vittorio Emanuele II, 142',
            city: 'Rome',
            postalCode: '00186',
            country: 'Italy',
            isDefault: true
          }
        ]
      }
    ],
    restaurant_settings: {
      name: 'Zee Eatery',
      tagline: 'Italian & International Fine Dining',
      phone: '09129129572',
      email: 'dollyziba@gmail.com',
      location: 'Italy',
      currency: 'EUR',
      currencySymbol: '€',
      taxRatePercent: 10,
      deliveryEnabled: true,
      pickupEnabled: true,
      minOrderAmount: 20.00,
      estimatedDeliveryMins: 45,
      estimatedPickupMins: 25,
      operatingHours: {
        lunch: '12:00 PM – 3:30 PM',
        dinner: '6:30 PM – 11:30 PM',
        weekend: '12:00 PM – Midnight'
      },
      paymentMethods: {
        card: true,
        restaurant: true,
        cod: true
      },
      whatsappNumber: '09129129572',
      socialLinks: {
        instagram: 'https://instagram.com/zeeeatery',
        facebook: 'https://facebook.com/zeeeatery',
        tripadvisor: 'https://tripadvisor.com'
      }
    },
    delivery_zones: [
      {
        id: 'zone-01',
        name: 'Centro Storico & City Heart',
        city: 'Rome / Metropolitan Area',
        minOrder: 25.00,
        deliveryFee: 4.50,
        estimatedMinutes: '30–45 mins',
        isActive: true
      },
      {
        id: 'zone-02',
        name: 'North Villa & Residential District',
        city: 'North Sector',
        minOrder: 35.00,
        deliveryFee: 6.00,
        estimatedMinutes: '40–55 mins',
        isActive: true
      },
      {
        id: 'zone-03',
        name: 'South Financial & Embassy Quarter',
        city: 'South Sector',
        minOrder: 35.00,
        deliveryFee: 6.50,
        estimatedMinutes: '45–60 mins',
        isActive: true
      },
      {
        id: 'zone-04',
        name: 'Panoramic Hill & Coast Villas',
        city: 'Suburban Villas',
        minOrder: 50.00,
        deliveryFee: 8.50,
        estimatedMinutes: '50–70 mins',
        isActive: true
      }
    ],
    menu_categories: [
      {
            "id": "cat-appetizers",
            "slug": "appetizers",
            "name": "Appetizers",
            "sortOrder": 1,
            "isActive": true
      },
      {
            "id": "cat-mains",
            "slug": "mains",
            "name": "Main Courses",
            "sortOrder": 2,
            "isActive": true
      },
      {
            "id": "cat-biryani",
            "slug": "biryani-rice",
            "name": "Biryani & Rice",
            "sortOrder": 3,
            "isActive": true
      },
      {
            "id": "cat-seafood",
            "slug": "seafood",
            "name": "Seafood",
            "sortOrder": 4,
            "isActive": true
      },
      {
            "id": "cat-pizza",
            "slug": "pizza",
            "name": "Pizza",
            "sortOrder": 5,
            "isActive": true
      },
      {
            "id": "cat-pasta",
            "slug": "pasta",
            "name": "Pasta",
            "sortOrder": 6,
            "isActive": true
      },
      {
            "id": "cat-desserts",
            "slug": "desserts",
            "name": "Desserts",
            "sortOrder": 7,
            "isActive": true
      },
      {
            "id": "cat-beverages",
            "slug": "beverages",
            "name": "Beverages & Mocktails",
            "sortOrder": 8,
            "isActive": true
      },
      {
            "id": "cat-hot-bev",
            "slug": "hot-beverages",
            "name": "Artisanal Coffee",
            "sortOrder": 9,
            "isActive": true
      }
],
    menu_items: [
      {
            "id": "dish-app-01",
            "categoryId": "cat-appetizers",
            "name": "Chicken Spring Rolls",
            "slug": "chicken-spring-rolls",
            "description": "Crisp golden artisanal rolls stuffed with tender spiced chicken, shredded garden vegetables, and house sweet chili dip.",
            "price": 8.5,
            "image": "assets/images/dish-chicken-rolls.jpg",
            "isAvailable": true,
            "isFeatured": false,
            "dietary": [
                  "Halal"
            ],
            "allergens": [
                  "Gluten",
                  "Soy"
            ],
            "options": [
                  {
                        "name": "Dipping Sauce",
                        "choices": [
                              "Sweet Chili Jus",
                              "Spicy Garlic Aioli",
                              "Truffle Mayo"
                        ],
                        "default": "Sweet Chili Jus"
                  }
            ]
      },
      {
            "id": "dish-app-02",
            "categoryId": "cat-appetizers",
            "name": "Crispy Chicken Wings",
            "slug": "crispy-chicken-wings",
            "description": "Double-cooked tender wings tossed in an Italian glazed herb-honey balsamic reduction with sea salt.",
            "price": 11,
            "image": "assets/images/dish-crispy-chicken.jpg",
            "isAvailable": true,
            "isFeatured": true,
            "dietary": [
                  "Halal"
            ],
            "allergens": [
                  "Gluten"
            ],
            "options": [
                  {
                        "name": "Spice Level",
                        "choices": [
                              "Mild Honey Herb",
                              "Fiery Calabrian Chili",
                              "Classic Garlic Butter"
                        ],
                        "default": "Mild Honey Herb"
                  }
            ]
      },
      {
            "id": "dish-app-03",
            "categoryId": "cat-appetizers",
            "name": "Parmesan Truffle French Fries",
            "slug": "french-fries",
            "description": "Hand-cut russet potatoes dusted with white truffle essence, sea salt, cracked pepper, and shaved Parmigiano-Reggiano.",
            "price": 7,
            "image": "assets/images/dish-truffle-fries.jpg",
            "isAvailable": true,
            "isFeatured": false,
            "dietary": [
                  "Vegetarian",
                  "Gluten-Free Option"
            ],
            "allergens": [
                  "Dairy"
            ],
            "options": []
      },
      {
            "id": "dish-app-04",
            "categoryId": "cat-appetizers",
            "name": "Steamed Chicken Momos",
            "slug": "chicken-momos",
            "description": "Handcrafted dumplings packed with finely minced seasoned chicken, scallions, and served with roasted tomato sesame sauce.",
            "price": 9.5,
            "image": "assets/images/dish-chicken-momos.jpg",
            "isAvailable": true,
            "isFeatured": false,
            "dietary": [
                  "Halal"
            ],
            "allergens": [
                  "Gluten"
            ],
            "options": []
      },
      {
            "id": "dish-app-05",
            "categoryId": "cat-appetizers",
            "name": "Grilled Chicken Club Sandwich",
            "slug": "chicken-sandwich",
            "description": "Toasted brioche layered with herb-marinated chicken breast, heirloom tomatoes, butter lettuce, and grain mustard mayonnaise.",
            "price": 10.5,
            "image": "assets/images/dish-chicken-sandwich.jpg",
            "isAvailable": true,
            "isFeatured": false,
            "dietary": [
                  "Halal"
            ],
            "allergens": [
                  "Gluten",
                  "Egg"
            ],
            "options": []
      },
      {
            "id": "dish-main-01",
            "categoryId": "cat-mains",
            "name": "Grilled Chicken Steak",
            "slug": "grilled-chicken-steak",
            "description": "Charcoal-grilled poultry accompanied by charred seasonal greens, silk potato purée, and an aromatic herb roasting jus.",
            "price": 18.5,
            "image": "assets/images/home-signature-steak.jpg",
            "isAvailable": true,
            "isFeatured": true,
            "dietary": [
                  "Chef Special",
                  "Halal",
                  "Gluten-Free Option"
            ],
            "allergens": [
                  "Dairy"
            ],
            "options": [
                  {
                        "name": "Sauce Choice",
                        "choices": [
                              "Wild Mushroom & Thyme Jus",
                              "Black Peppercorn Cognac",
                              "Garlic Herb Butter"
                        ],
                        "default": "Wild Mushroom & Thyme Jus"
                  },
                  {
                        "name": "Side Dish",
                        "choices": [
                              "Silk Potato Purée",
                              "Rosemary Roasted Potatoes",
                              "Charred Seasonal Greens"
                        ],
                        "default": "Silk Potato Purée"
                  }
            ]
      },
      {
            "id": "dish-main-02",
            "categoryId": "cat-mains",
            "name": "Prime Grilled Beef Tenderloin",
            "slug": "beef-steak",
            "description": "Hand-selected aged tenderloin cut seared to perfection over hot coals, roasted bone marrow jus, and caramelized shallots.",
            "price": 28,
            "image": "assets/images/dish-beef-tenderloin.jpg",
            "isAvailable": true,
            "isFeatured": true,
            "dietary": [
                  "Chef Special",
                  "Gluten-Free"
            ],
            "allergens": [
                  "Dairy"
            ],
            "options": [
                  {
                        "name": "Doneness",
                        "choices": [
                              "Rare",
                              "Medium-Rare",
                              "Medium",
                              "Medium-Well",
                              "Well-Done"
                        ],
                        "default": "Medium-Rare"
                  },
                  {
                        "name": "Sauce",
                        "choices": [
                              "Truffle Jus",
                              "Green Peppercorn Sauce",
                              "Garlic Herb Compound Butter"
                        ],
                        "default": "Truffle Jus"
                  }
            ]
      },
      {
            "id": "dish-main-03",
            "categoryId": "cat-mains",
            "name": "Wood-Smoked BBQ Glazed Chicken",
            "slug": "bbq-chicken",
            "description": "Farm chicken slow-smoked over applewood embers and basted with an artisanal honey-balsamic barbecue glaze.",
            "price": 19,
            "image": "assets/images/dish-bbq-chicken.jpg",
            "isAvailable": true,
            "isFeatured": false,
            "dietary": [
                  "Halal",
                  "Gluten-Free"
            ],
            "allergens": [],
            "options": []
      },
      {
            "id": "dish-main-04",
            "categoryId": "cat-mains",
            "name": "Rosemary Garlic Lamb Chops",
            "slug": "lamb-chops",
            "description": "Tender Australian lamb chops grilled over open wood fire, served with charred broccolini and Chianti demi-glace.",
            "price": 29.5,
            "image": "assets/images/dish-lamb-chops.jpg",
            "isAvailable": true,
            "isFeatured": true,
            "dietary": [
                  "Chef Special",
                  "Halal",
                  "Gluten-Free"
            ],
            "allergens": [
                  "Dairy"
            ],
            "options": [
                  {
                        "name": "Doneness",
                        "choices": [
                              "Medium-Rare",
                              "Medium",
                              "Medium-Well"
                        ],
                        "default": "Medium-Rare"
                  }
            ]
      },
      {
            "id": "dish-main-05",
            "categoryId": "cat-mains",
            "name": "Wok-Tossed Chicken Chowmein",
            "slug": "chicken-chowmein",
            "description": "Artisanal egg noodles flash-fried with marinated chicken slices, julienned peppers, scallions, and light oyster soy.",
            "price": 14.5,
            "image": "assets/images/dish-chicken-chowmein.jpg",
            "isAvailable": true,
            "isFeatured": false,
            "dietary": [
                  "Halal"
            ],
            "allergens": [
                  "Gluten",
                  "Egg",
                  "Soy"
            ],
            "options": []
      },
      {
            "id": "dish-rice-01",
            "categoryId": "cat-biryani",
            "name": "Royal Fragrant Chicken Biryani",
            "slug": "chicken-biryani",
            "description": "Slow-dum cooked aged basmati rice layered with saffron, star anise, caramelised onions, and tender marinated chicken pieces.",
            "price": 16.5,
            "image": "assets/images/dish-chicken-biryani.jpg",
            "isAvailable": true,
            "isFeatured": true,
            "dietary": [
                  "Halal",
                  "Gluten-Free"
            ],
            "allergens": [
                  "Dairy"
            ],
            "options": [
                  {
                        "name": "Spice Level",
                        "choices": [
                              "Mild Aromatic",
                              "Classic Medium",
                              "Spicy Royal"
                        ],
                        "default": "Classic Medium"
                  },
                  {
                        "name": "Accompaniment",
                        "choices": [
                              "Cucumber Mint Raita",
                              "Spiced Gravy Jus"
                        ],
                        "default": "Cucumber Mint Raita"
                  }
            ]
      },
      {
            "id": "dish-rice-02",
            "categoryId": "cat-biryani",
            "name": "Traditional Awadhi Mutton Biryani",
            "slug": "mutton-biryani",
            "description": "Succulent prime bone-in mutton simmered in rich whole spices, sealed in a handi with basmati rice and Kashmiri saffron.",
            "price": 19.5,
            "image": "assets/images/dish-mutton-biryani.jpg",
            "isAvailable": true,
            "isFeatured": true,
            "dietary": [
                  "Chef Special",
                  "Halal",
                  "Gluten-Free"
            ],
            "allergens": [
                  "Dairy"
            ],
            "options": [
                  {
                        "name": "Accompaniment",
                        "choices": [
                              "Cucumber Mint Raita",
                              "Mirchi Ka Salan Gravy"
                        ],
                        "default": "Cucumber Mint Raita"
                  }
            ]
      },
      {
            "id": "dish-sea-01",
            "categoryId": "cat-seafood",
            "name": "Jumbo Grilled Mediterranean Prawns",
            "slug": "grilled-prawns",
            "description": "Charcoal-grilled king prawns brushed with extra virgin olive oil, garlic confit, Meyer lemon, and fresh sea salt.",
            "price": 24.5,
            "image": "assets/images/dish-grilled-prawns.jpg",
            "isAvailable": true,
            "isFeatured": true,
            "dietary": [
                  "Chef Special",
                  "Gluten-Free"
            ],
            "allergens": [
                  "Shellfish"
            ],
            "options": []
      },
      {
            "id": "dish-sea-02",
            "categoryId": "cat-seafood",
            "name": "Butter Garlic Tiger Prawns",
            "slug": "butter-garlic-prawns",
            "description": "Pan-seared jumbo prawns poached in emulsion of cultured French butter, crushed roasted garlic, and chopped parsley.",
            "price": 23,
            "image": "assets/images/dish-garlic-prawns.jpg",
            "isAvailable": true,
            "isFeatured": false,
            "dietary": [
                  "Gluten-Free"
            ],
            "allergens": [
                  "Shellfish",
                  "Dairy"
            ],
            "options": []
      },
      {
            "id": "dish-sea-03",
            "categoryId": "cat-seafood",
            "name": "Pan-Seared Chilean Sea Bass",
            "slug": "grilled-fish",
            "description": "Crisp-skinned Chilean sea bass rested over saffron fennel risotto, accompanied by a light lemon thyme reduction.",
            "price": 32,
            "image": "assets/images/home-gallery-seabass.jpg",
            "isAvailable": true,
            "isFeatured": true,
            "dietary": [
                  "Chef Special",
                  "Gluten-Free"
            ],
            "allergens": [
                  "Fish",
                  "Dairy"
            ],
            "options": []
      },
      {
            "id": "dish-sea-04",
            "categoryId": "cat-seafood",
            "name": "Grand Zee Seafood Platter",
            "slug": "seafood-platters",
            "description": "Lavish collection of grilled lobster tail, king prawns, diver scallops, black mussels, and calamari with dipping emulsions.",
            "price": 48,
            "image": "assets/images/dish-seafood-platter.jpg",
            "isAvailable": true,
            "isFeatured": true,
            "dietary": [
                  "Chef Special",
                  "Gluten-Free"
            ],
            "allergens": [
                  "Shellfish",
                  "Fish",
                  "Dairy"
            ],
            "options": []
      },
      {
            "id": "dish-piz-01",
            "categoryId": "cat-pizza",
            "name": "Authentic Margherita Pizza",
            "slug": "margherita-pizza",
            "description": "Classic 48-hour fermented Neapolitan dough with crushed San Marzano tomatoes, Fior di Latte mozzarella, and fresh basil.",
            "price": 13.5,
            "image": "assets/images/dish-margherita-pizza.jpg",
            "isAvailable": true,
            "isFeatured": true,
            "dietary": [
                  "Vegetarian"
            ],
            "allergens": [
                  "Gluten",
                  "Dairy"
            ],
            "options": [
                  {
                        "name": "Crust Preference",
                        "choices": [
                              "Classic Neapolitan",
                              "Thin & Crisp"
                        ],
                        "default": "Classic Neapolitan"
                  },
                  {
                        "name": "Extra Topping",
                        "choices": [
                              "None",
                              "Bufala Mozzarella (+€2.50)",
                              "Spicy Pepper (+€1.50)"
                        ],
                        "default": "None"
                  }
            ]
      },
      {
            "id": "dish-piz-02",
            "categoryId": "cat-pizza",
            "name": "Gourmet Truffle & Wild Mushroom Pizza",
            "slug": "truffle-pizza",
            "description": "White base pizza with roasted forest mushrooms, smoked scamorza, black truffle shavings, and thyme oil.",
            "price": 16.5,
            "image": "assets/images/dish-truffle-pizza.jpg",
            "isAvailable": true,
            "isFeatured": true,
            "dietary": [
                  "Vegetarian"
            ],
            "allergens": [
                  "Gluten",
                  "Dairy"
            ],
            "options": []
      },
      {
            "id": "dish-pas-01",
            "categoryId": "cat-pasta",
            "name": "Chicken Alfredo Fettuccine",
            "slug": "pasta-chicken-alfredo",
            "description": "Handcrafted egg fettuccine enrobed in double cultured butter, 24-month aged Parmigiano-Reggiano, and pan-seared chicken supreme.",
            "price": 18,
            "image": "assets/images/home-signature-pasta.jpg",
            "isAvailable": true,
            "isFeatured": true,
            "dietary": [
                  "Halal"
            ],
            "allergens": [
                  "Gluten",
                  "Dairy",
                  "Egg"
            ],
            "options": []
      },
      {
            "id": "dish-pas-02",
            "categoryId": "cat-pasta",
            "name": "Classic Baked Beef Lasagna",
            "slug": "beef-lasagna",
            "description": "Layer upon layer of fresh pasta sheets, slow-simmered Bolognese ragù, silky béchamel sauce, and golden grated Parmesan.",
            "price": 17,
            "image": "assets/images/dish-beef-lasagna.jpg",
            "isAvailable": true,
            "isFeatured": true,
            "dietary": [
                  "Chef Special"
            ],
            "allergens": [
                  "Gluten",
                  "Dairy",
                  "Egg"
            ],
            "options": []
      },
      {
            "id": "dish-pas-03",
            "categoryId": "cat-pasta",
            "name": "Penne all'Arrabbiata",
            "slug": "penne-arrabbiata",
            "description": "Al dente penne tossed in spicy garlic tomato sauce infused with fiery Calabrian red chilies and fresh parsley.",
            "price": 14.5,
            "image": "assets/images/dish-penne-arrabbiata.jpg",
            "isAvailable": true,
            "isFeatured": false,
            "dietary": [
                  "Vegetarian",
                  "Vegan Option"
            ],
            "allergens": [
                  "Gluten"
            ],
            "options": [
                  {
                        "name": "Heat Level",
                        "choices": [
                              "Mild Spicy",
                              "Classic Hot",
                              "Fiery Extreme"
                        ],
                        "default": "Classic Hot"
                  }
            ]
      },
      {
            "id": "dish-pas-04",
            "categoryId": "cat-pasta",
            "name": "Pillowy Creamy Pesto Gnocchi",
            "slug": "creamy-pesto-pasta",
            "description": "Handcrafted potato gnocchi dressed in vibrant Genovese basil pesto, toasted pine nuts, and ricotta salata.",
            "price": 16.5,
            "image": "assets/images/dish-pesto-gnocchi.jpg",
            "isAvailable": true,
            "isFeatured": true,
            "dietary": [
                  "Vegetarian"
            ],
            "allergens": [
                  "Gluten",
                  "Dairy",
                  "Tree Nuts"
            ],
            "options": []
      },
      {
            "id": "dish-pas-05",
            "categoryId": "cat-pasta",
            "name": "Seafood Linguine Mare e Monti",
            "slug": "seafood-pasta",
            "description": "Linguine with baby prawns, tender squid, clams, cherry tomatoes, and white wine garlic sauce.",
            "price": 21,
            "image": "assets/images/dish-seafood-pasta.jpg",
            "isAvailable": true,
            "isFeatured": true,
            "dietary": [
                  "Chef Special"
            ],
            "allergens": [
                  "Gluten",
                  "Shellfish"
            ],
            "options": []
      },
      {
            "id": "dish-des-01",
            "categoryId": "cat-desserts",
            "name": "Molten Chocolate Lava Cake",
            "slug": "chocolate-lava-cake",
            "description": "Warm Belgian dark chocolate cake with an oozing liquid ganache core, paired with Madagascar vanilla gelato.",
            "price": 9.5,
            "image": "assets/images/dish-chocolate-lava.jpg",
            "isAvailable": true,
            "isFeatured": true,
            "dietary": [
                  "Vegetarian"
            ],
            "allergens": [
                  "Gluten",
                  "Dairy",
                  "Egg"
            ],
            "options": []
      },
      {
            "id": "dish-des-02",
            "categoryId": "cat-desserts",
            "name": "New York Baked Cheesecake",
            "slug": "cheesecake",
            "description": "Silky cream cheese filling on butter graham cracker crust, topped with wild raspberry compote.",
            "price": 9,
            "image": "assets/images/dish-cheesecake.jpg",
            "isAvailable": true,
            "isFeatured": false,
            "dietary": [
                  "Vegetarian"
            ],
            "allergens": [
                  "Gluten",
                  "Dairy",
                  "Egg"
            ],
            "options": []
      },
      {
            "id": "dish-des-03",
            "categoryId": "cat-desserts",
            "name": "Traditional Venetian Tiramisù",
            "slug": "tiramisu",
            "description": "Espresso-soaked Savoiardi ladyfingers layered with whipped mascarpone cream and dusted with bitter cocoa powder.",
            "price": 8.5,
            "image": "assets/images/dish-tiramisu.jpg",
            "isAvailable": true,
            "isFeatured": true,
            "dietary": [
                  "Vegetarian"
            ],
            "allergens": [
                  "Gluten",
                  "Dairy",
                  "Egg"
            ],
            "options": []
      },
      {
            "id": "dish-bev-01",
            "categoryId": "cat-beverages",
            "name": "Sicilian Mint Mojito & Lemonade",
            "slug": "mint-lemonade",
            "description": "Pressed organic lemons infused with garden spearmint leaves, pure cane sugar, and crushed mountain ice.",
            "price": 5,
            "image": "assets/images/dish-virgin-mojito.jpg",
            "isAvailable": true,
            "isFeatured": true,
            "dietary": [
                  "Vegan",
                  "Gluten-Free"
            ],
            "allergens": [],
            "options": []
      },
      {
            "id": "dish-bev-02",
            "categoryId": "cat-beverages",
            "name": "Trio of Fresh Cold-Pressed Juices",
            "slug": "fresh-juices",
            "description": "Pure cold-pressed juices: Choice of Valencia Orange, Green Detox Apple-Celery, or Pomegranate.",
            "price": 6,
            "image": "assets/images/dish-fresh-juices.jpg",
            "isAvailable": true,
            "isFeatured": false,
            "dietary": [
                  "Vegan",
                  "Gluten-Free"
            ],
            "allergens": [],
            "options": [
                  {
                        "name": "Flavor",
                        "choices": [
                              "Valencia Orange",
                              "Green Apple Celery",
                              "Sicilian Pomegranate"
                        ],
                        "default": "Valencia Orange"
                  }
            ]
      },
      {
            "id": "dish-bev-03",
            "categoryId": "cat-beverages",
            "name": "Blue Lagoon Artisan Mocktail",
            "slug": "mocktails",
            "description": "Curacao-infused citrus nectar, sparkling lemonade, and fresh blueberries served in crystal stemware.",
            "price": 6.5,
            "image": "assets/images/dish-blue-lagoon.jpg",
            "isAvailable": true,
            "isFeatured": true,
            "dietary": [
                  "Vegan",
                  "Gluten-Free"
            ],
            "allergens": [],
            "options": []
      },
      {
            "id": "dish-hot-01",
            "categoryId": "cat-hot-bev",
            "name": "Artisanal Italian Roast Coffee & Espresso",
            "slug": "hot-coffee",
            "description": "Brewed from our signature Italian Arabica blend, displaying notes of toasted hazelnut, dark chocolate, and velvet crema.",
            "price": 3.5,
            "image": "assets/images/dish-hot-coffee.jpg",
            "isAvailable": true,
            "isFeatured": true,
            "dietary": [
                  "Vegan",
                  "Gluten-Free"
            ],
            "allergens": [],
            "options": [
                  {
                        "name": "Preparation Style",
                        "choices": [
                              "Single Espresso",
                              "Double Espresso",
                              "Classic Cappuccino (+€0.50)",
                              "Caffè Latte (+€0.50)"
                        ],
                        "default": "Single Espresso"
                  }
            ]
      }
],
    orders: [
      {
        id: 'ord-seed-01',
        reference: 'ZEE-ORD-2611-948210',
        customerId: 'usr-cust-01',
        customerName: 'Dolly Ziba',
        customerEmail: 'dollyziba@gmail.com',
        customerPhone: '09129129572',
        orderType: 'delivery',
        deliveryAddress: {
          street: 'Corso Vittorio Emanuele II, 142',
          city: 'Rome',
          postalCode: '00186',
          country: 'Italy'
        },
        pickupTime: '',
        status: 'delivered',
        paymentMethod: 'card',
        paymentStatus: 'paid',
        subtotal: 54.50,
        deliveryFee: 4.50,
        tax: 5.45,
        discount: 0,
        total: 64.45,
        specialInstructions: 'Please leave with concierge if unavailable.',
        internalNotes: 'VIP recurring guest.',
        createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
        items: [
          {
            id: 'ord-item-01',
            menuItemId: 'dish-main-02',
            name: 'Prime Grilled Beef Tenderloin',
            price: 28.00,
            quantity: 1,
            options: ['Medium-Rare', 'Truffle Jus'],
            subtotal: 28.00
          },
          {
            id: 'ord-item-02',
            menuItemId: 'dish-pas-01',
            name: 'Fettuccine Chicken Alfredo',
            price: 18.00,
            quantity: 1,
            options: [],
            subtotal: 18.00
          },
          {
            id: 'ord-item-03',
            menuItemId: 'dish-des-03',
            name: 'Traditional Venetian Tiramisù',
            price: 8.50,
            quantity: 1,
            options: [],
            subtotal: 8.50
          }
        ],
        statusHistory: [
          { status: 'received', timestamp: new Date(Date.now() - 86400000 * 2).toISOString(), note: 'Order placed online' },
          { status: 'confirmed', timestamp: new Date(Date.now() - 86400000 * 2 + 180000).toISOString(), note: 'Kitchen confirmed' },
          { status: 'preparing', timestamp: new Date(Date.now() - 86400000 * 2 + 600000).toISOString(), note: 'Chef began preparation' },
          { status: 'out_for_delivery', timestamp: new Date(Date.now() - 86400000 * 2 + 1800000).toISOString(), note: 'Dispatched with courier' },
          { status: 'delivered', timestamp: new Date(Date.now() - 86400000 * 2 + 3000000).toISOString(), note: 'Successfully delivered' }
        ]
      }
    ],
    reservations: [
      {
        id: 'res-seed-01',
        reference: 'ZEE-RES-2611-471923',
        customerId: 'usr-cust-01',
        fullName: 'Dolly Ziba',
        email: 'dollyziba@gmail.com',
        phone: '09129129572',
        date: new Date(Date.now() + 86400000 * 3).toISOString().slice(0, 10),
        time: '20:30',
        guests: 2,
        occasion: 'Anniversary Dinner',
        specialRequests: 'Window table facing garden terrace if possible.',
        status: 'confirmed',
        internalNotes: 'Sommelier pairing requested upon arrival.',
        createdAt: new Date().toISOString()
      }
    ],
    admin_activity_logs: [
      {
        id: 'log-01',
        timestamp: new Date().toISOString(),
        adminEmail: 'admin@zeeeatery.it',
        action: 'SYSTEM_INIT',
        details: 'Initial database provisioning and restaurant configuration completed.'
      }
    ]
  };
}

function loadDb() {
  if (db) return db;
  try {
    if (fs.existsSync(DB_FILE)) {
      const content = fs.readFileSync(DB_FILE, 'utf8');
      db = JSON.parse(content);
      return db;
    }
  } catch (err) {
    console.error('Error reading DB_FILE, falling back to backup or fresh data:', err);
    try {
      if (fs.existsSync(BACKUP_FILE)) {
        const backup = fs.readFileSync(BACKUP_FILE, 'utf8');
        db = JSON.parse(backup);
        return db;
      }
    } catch (e) {
      console.error('Backup load failed:', e);
    }
  }

  db = getInitialData();
  saveDb();
  return db;
}

function saveDb() {
  if (!db) return;
  db.meta.lastUpdated = new Date().toISOString();
  const jsonStr = JSON.stringify(db, null, 2);

  // Write atomically: write to temp file then rename
  const tmpFile = `${DB_FILE}.tmp.${Date.now()}`;
  fs.writeFileSync(tmpFile, jsonStr, 'utf8');
  fs.renameSync(tmpFile, DB_FILE);

  // Create occasional backup
  try {
    fs.writeFileSync(BACKUP_FILE, jsonStr, 'utf8');
  } catch (err) {
    // Ignore backup failure
  }
}

// --------------------------------------------------------------------------
// PROFILES & USERS
// --------------------------------------------------------------------------
function findUserByEmail(email) {
  const data = loadDb();
  if (!email) return null;
  return data.profiles.find(p => p.email.toLowerCase() === email.toLowerCase()) || null;
}

function findUserById(id) {
  const data = loadDb();
  return data.profiles.find(p => p.id === id) || null;
}

function createUser(userData) {
  const data = loadDb();
  const id = `usr-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
  const newUser = {
    id,
    email: userData.email.toLowerCase().trim(),
    fullName: userData.fullName.trim(),
    phone: userData.phone ? userData.phone.trim() : '',
    role: userData.role || 'customer',
    passwordHash: userData.passwordHash,
    salt: userData.salt,
    createdAt: new Date().toISOString(),
    addresses: userData.addresses || []
  };
  data.profiles.push(newUser);
  saveDb();
  return newUser;
}

function updateUser(id, updates) {
  const data = loadDb();
  const index = data.profiles.findIndex(p => p.id === id);
  if (index === -1) return null;
  data.profiles[index] = { ...data.profiles[index], ...updates };
  saveDb();
  return data.profiles[index];
}

function getAllCustomers() {
  const data = loadDb();
  return data.profiles.map(p => ({
    id: p.id,
    fullName: p.fullName,
    email: p.email,
    phone: p.phone,
    role: p.role,
    createdAt: p.createdAt,
    addresses: p.addresses
  }));
}

// --------------------------------------------------------------------------
// MENU & CATEGORIES
// --------------------------------------------------------------------------
function getCategories() {
  const data = loadDb();
  return data.menu_categories.slice().sort((a, b) => a.sortOrder - b.sortOrder);
}

function getMenuItems(includeUnavailable = false) {
  const data = loadDb();
  let items = data.menu_items;
  if (!includeUnavailable) {
    items = items.filter(i => i.isAvailable !== false);
  }
  return items;
}

function getMenuItemById(id) {
  const data = loadDb();
  return data.menu_items.find(i => i.id === id) || null;
}

function addMenuItem(itemData) {
  const data = loadDb();
  const id = `dish-${Date.now()}`;
  const newItem = {
    id,
    categoryId: itemData.categoryId,
    name: itemData.name.trim(),
    slug: itemData.name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
    description: itemData.description || '',
    price: Number(itemData.price) || 0,
    image: itemData.image || 'assets/images/home-signature-pasta.jpg',
    isAvailable: itemData.isAvailable !== false,
    isFeatured: Boolean(itemData.isFeatured),
    dietary: itemData.dietary || [],
    allergens: itemData.allergens || [],
    options: itemData.options || []
  };
  data.menu_items.push(newItem);
  saveDb();
  return newItem;
}

function updateMenuItem(id, updates) {
  const data = loadDb();
  const index = data.menu_items.findIndex(i => i.id === id);
  if (index === -1) return null;
  if (updates.price !== undefined) updates.price = Number(updates.price);
  data.menu_items[index] = { ...data.menu_items[index], ...updates };
  saveDb();
  return data.menu_items[index];
}

function deleteMenuItem(id) {
  const data = loadDb();
  const index = data.menu_items.findIndex(i => i.id === id);
  if (index === -1) return false;
  data.menu_items.splice(index, 1);
  saveDb();
  return true;
}

function addCategory(catData) {
  const data = loadDb();
  const id = `cat-${Date.now()}`;
  const newCat = {
    id,
    slug: catData.slug || catData.name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
    name: catData.name.trim(),
    sortOrder: Number(catData.sortOrder) || data.menu_categories.length + 1,
    isActive: catData.isActive !== false
  };
  data.menu_categories.push(newCat);
  saveDb();
  return newCat;
}

function updateCategory(id, updates) {
  const data = loadDb();
  const index = data.menu_categories.findIndex(c => c.id === id);
  if (index === -1) return null;
  data.menu_categories[index] = { ...data.menu_categories[index], ...updates };
  saveDb();
  return data.menu_categories[index];
}

function deleteCategory(id) {
  const data = loadDb();
  const index = data.menu_categories.findIndex(c => c.id === id);
  if (index === -1) return false;
  data.menu_categories.splice(index, 1);
  saveDb();
  return true;
}

// --------------------------------------------------------------------------
// ORDERS & TRACKING
// --------------------------------------------------------------------------
function createOrder(orderPayload) {
  const data = loadDb();
  const reference = auth.generateReference('ZEE-ORD');
  const id = `ord-${Date.now()}`;

  // Validate items and snapshot current prices directly from server DB
  let subtotal = 0;
  const verifiedItems = [];

  for (const clientItem of orderPayload.items || []) {
    const menuItem = data.menu_items.find(m => m.id === clientItem.id);
    if (!menuItem) continue;
    if (!menuItem.isAvailable) {
      throw new Error(`Item "${menuItem.name}" is currently unavailable.`);
    }

    const qty = Math.max(1, parseInt(clientItem.quantity, 10) || 1);
    const itemSubtotal = menuItem.price * qty;
    subtotal += itemSubtotal;

    verifiedItems.push({
      id: `ord-item-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      menuItemId: menuItem.id,
      name: menuItem.name,
      price: menuItem.price, // Recorded price snapshot
      quantity: qty,
      options: clientItem.options || [],
      subtotal: Number(itemSubtotal.toFixed(2))
    });
  }

  if (verifiedItems.length === 0) {
    throw new Error('No valid items found in order.');
  }

  // Delivery fee calculation
  let deliveryFee = 0;
  if (orderPayload.orderType === 'delivery') {
    if (!data.restaurant_settings.deliveryEnabled) {
      throw new Error('Delivery is currently paused by the restaurant.');
    }
    const zoneId = orderPayload.deliveryZoneId;
    const zone = data.delivery_zones.find(z => z.id === zoneId && z.isActive);
    if (!zone) {
      // Default initial delivery fee if general delivery
      deliveryFee = 4.50;
    } else {
      if (subtotal < zone.minOrder) {
        throw new Error(`Minimum order for ${zone.name} is €${zone.minOrder.toFixed(2)}.`);
      }
      deliveryFee = zone.deliveryFee;
    }
  }

  // Tax calculation
  const taxRate = (data.restaurant_settings.taxRatePercent || 10) / 100;
  const tax = Number((subtotal * taxRate).toFixed(2));
  const discount = Number(orderPayload.discount || 0);
  const total = Number((subtotal + deliveryFee + tax - discount).toFixed(2));

  const newOrder = {
    id,
    reference,
    customerId: orderPayload.customerId || null,
    customerName: orderPayload.customerName.trim(),
    customerEmail: orderPayload.customerEmail.trim(),
    customerPhone: orderPayload.customerPhone.trim(),
    orderType: orderPayload.orderType === 'delivery' ? 'delivery' : 'pickup',
    deliveryAddress: orderPayload.deliveryAddress || null,
    pickupTime: orderPayload.pickupTime || '',
    status: 'received',
    paymentMethod: orderPayload.paymentMethod || 'card',
    paymentStatus: orderPayload.paymentStatus || 'pending',
    subtotal: Number(subtotal.toFixed(2)),
    deliveryFee: Number(deliveryFee.toFixed(2)),
    tax,
    discount,
    total,
    specialInstructions: orderPayload.specialInstructions || '',
    internalNotes: '',
    createdAt: new Date().toISOString(),
    items: verifiedItems,
    statusHistory: [
      {
        status: 'received',
        timestamp: new Date().toISOString(),
        note: 'Order placed by customer'
      }
    ]
  };

  data.orders.unshift(newOrder);
  saveDb();
  return newOrder;
}

function getOrders(filters = {}) {
  const data = loadDb();
  let list = data.orders.slice();

  if (filters.customerId) {
    list = list.filter(o => o.customerId === filters.customerId);
  }
  if (filters.status && filters.status !== 'all') {
    list = list.filter(o => o.status === filters.status);
  }
  if (filters.orderType && filters.orderType !== 'all') {
    list = list.filter(o => o.orderType === filters.orderType);
  }
  if (filters.paymentStatus && filters.paymentStatus !== 'all') {
    list = list.filter(o => o.paymentStatus === filters.paymentStatus);
  }
  if (filters.search) {
    const s = filters.search.toLowerCase();
    list = list.filter(o => 
      o.reference.toLowerCase().includes(s) ||
      o.customerName.toLowerCase().includes(s) ||
      o.customerEmail.toLowerCase().includes(s) ||
      o.customerPhone.includes(s)
    );
  }

  return list;
}

function getOrderByIdOrRef(identifier) {
  const data = loadDb();
  return data.orders.find(o => o.id === identifier || o.reference === identifier) || null;
}

function updateOrderStatus(orderId, newStatus, note = '', adminEmail = '') {
  const data = loadDb();
  const order = data.orders.find(o => o.id === orderId);
  if (!order) return null;

  order.status = newStatus;
  if (!order.statusHistory) order.statusHistory = [];
  order.statusHistory.push({
    status: newStatus,
    timestamp: new Date().toISOString(),
    note: note || `Status updated to ${newStatus}`
  });

  // Log admin activity
  data.admin_activity_logs.unshift({
    id: `log-${Date.now()}`,
    timestamp: new Date().toISOString(),
    adminEmail: adminEmail || 'admin',
    action: 'ORDER_STATUS_UPDATE',
    details: `Order ${order.reference} status set to ${newStatus}`
  });

  saveDb();
  return order;
}

function updateOrderNotes(orderId, internalNotes) {
  const data = loadDb();
  const order = data.orders.find(o => o.id === orderId);
  if (!order) return null;
  order.internalNotes = internalNotes;
  saveDb();
  return order;
}

function updateOrderPayment(orderId, paymentStatus) {
  const data = loadDb();
  const order = data.orders.find(o => o.id === orderId);
  if (!order) return null;
  order.paymentStatus = paymentStatus;
  saveDb();
  return order;
}

// --------------------------------------------------------------------------
// RESERVATIONS
// --------------------------------------------------------------------------
function createReservation(resData) {
  const data = loadDb();
  const reference = auth.generateReference('ZEE-RES');
  const id = `res-${Date.now()}`;

  const guests = parseInt(resData.guests, 10) || 2;
  if (guests < 1 || guests > 30) {
    throw new Error('Guest count must be between 1 and 30.');
  }

  const newRes = {
    id,
    reference,
    customerId: resData.customerId || null,
    fullName: resData.fullName.trim(),
    email: resData.email.trim(),
    phone: resData.phone.trim(),
    date: resData.date,
    time: resData.time,
    guests,
    occasion: resData.occasion || 'Dining',
    specialRequests: resData.specialRequests || '',
    status: 'pending',
    internalNotes: '',
    createdAt: new Date().toISOString()
  };

  data.reservations.unshift(newRes);
  saveDb();
  return newRes;
}

function getReservations(filters = {}) {
  const data = loadDb();
  let list = data.reservations.slice();

  if (filters.customerId) {
    list = list.filter(r => r.customerId === filters.customerId);
  }
  if (filters.status && filters.status !== 'all') {
    list = list.filter(r => r.status === filters.status);
  }
  if (filters.date) {
    list = list.filter(r => r.date === filters.date);
  }
  if (filters.search) {
    const s = filters.search.toLowerCase();
    list = list.filter(r => 
      r.reference.toLowerCase().includes(s) ||
      r.fullName.toLowerCase().includes(s) ||
      r.email.toLowerCase().includes(s) ||
      r.phone.includes(s)
    );
  }

  return list;
}

function updateReservationStatus(id, newStatus, internalNotes = '', adminEmail = '') {
  const data = loadDb();
  const res = data.reservations.find(r => r.id === id);
  if (!res) return null;
  res.status = newStatus;
  if (internalNotes) res.internalNotes = internalNotes;

  data.admin_activity_logs.unshift({
    id: `log-${Date.now()}`,
    timestamp: new Date().toISOString(),
    adminEmail: adminEmail || 'admin',
    action: 'RESERVATION_STATUS_UPDATE',
    details: `Reservation ${res.reference} status set to ${newStatus}`
  });

  saveDb();
  return res;
}

// --------------------------------------------------------------------------
// RESTAURANT SETTINGS & ZONES
// --------------------------------------------------------------------------
function getSettings() {
  const data = loadDb();
  return data.restaurant_settings;
}

function updateSettings(updates) {
  const data = loadDb();
  data.restaurant_settings = { ...data.restaurant_settings, ...updates };
  saveDb();
  return data.restaurant_settings;
}

function getDeliveryZones() {
  const data = loadDb();
  return data.delivery_zones;
}

function updateDeliveryZone(id, updates) {
  const data = loadDb();
  const index = data.delivery_zones.findIndex(z => z.id === id);
  if (index === -1) return null;
  data.delivery_zones[index] = { ...data.delivery_zones[index], ...updates };
  saveDb();
  return data.delivery_zones[index];
}

function addDeliveryZone(zone) {
  const data = loadDb();
  const id = `zone-${Date.now()}`;
  const newZone = {
    id,
    name: zone.name,
    city: zone.city,
    minOrder: Number(zone.minOrder) || 20,
    deliveryFee: Number(zone.deliveryFee) || 4.5,
    estimatedMinutes: zone.estimatedMinutes || '35–50 mins',
    isActive: zone.isActive !== false
  };
  data.delivery_zones.push(newZone);
  saveDb();
  return newZone;
}

// --------------------------------------------------------------------------
// ADMIN STATS
// --------------------------------------------------------------------------
function getAdminStats() {
  const data = loadDb();
  const orders = data.orders || [];
  const reservations = data.reservations || [];

  const totalOrders = orders.length;
  const newOrders = orders.filter(o => o.status === 'received').length;
  const preparingOrders = orders.filter(o => o.status === 'preparing' || o.status === 'confirmed').length;
  const completedOrders = orders.filter(o => o.status === 'delivered' || o.status === 'collected').length;
  const cancelledOrders = orders.filter(o => o.status === 'cancelled').length;

  const totalRevenue = orders
    .filter(o => o.paymentStatus === 'paid')
    .reduce((sum, o) => sum + (o.total || 0), 0);

  const totalReservations = reservations.length;
  const pendingReservations = reservations.filter(r => r.status === 'pending').length;
  const confirmedReservations = reservations.filter(r => r.status === 'confirmed').length;

  const registeredCustomers = data.profiles.filter(p => p.role === 'customer').length;
  const activeMenuItems = data.menu_items.filter(i => i.isAvailable !== false).length;

  return {
    totalRevenue: Number(totalRevenue.toFixed(2)),
    totalOrders,
    newOrders,
    preparingOrders,
    completedOrders,
    cancelledOrders,
    totalReservations,
    pendingReservations,
    confirmedReservations,
    registeredCustomers,
    activeMenuItems,
    recentLogs: data.admin_activity_logs.slice(0, 8),
    recentOrders: orders.slice(0, 5),
    upcomingReservations: reservations.filter(r => r.status === 'confirmed').slice(0, 5)
  };
}

// Initialize on module load
loadDb();

module.exports = {
  loadDb,
  saveDb,
  findUserByEmail,
  findUserById,
  createUser,
  updateUser,
  getAllCustomers,
  getCategories,
  getMenuItems,
  getMenuItemById,
  addMenuItem,
  updateMenuItem,
  deleteMenuItem,
  addCategory,
  updateCategory,
  deleteCategory,
  createOrder,
  getOrders,
  getOrderByIdOrRef,
  updateOrderStatus,
  updateOrderNotes,
  updateOrderPayment,
  createReservation,
  getReservations,
  updateReservationStatus,
  getSettings,
  updateSettings,
  getDeliveryZones,
  updateDeliveryZone,
  addDeliveryZone,
  getAdminStats
};
