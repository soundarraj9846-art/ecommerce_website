-- ShopEase Sample Products Seed Script
-- Safe to run multiple times (skips products that already exist by name).

USE shopease;

INSERT INTO products (name, description, price, image, category, stock)
SELECT * FROM (
  SELECT
    'Wireless Noise-Cancelling Headphones' AS name,
    'Over-ear Bluetooth 5.3 headphones with active noise cancellation, 35-hour battery life, soft memory-foam ear cushions, and USB-C fast charging.' AS description,
    2499.00 AS price,
    '/images/headphones.svg' AS image,
    'Electronics' AS category,
    18 AS stock
  UNION ALL SELECT
    'Smart Fitness Watch Pro',
    'Water-resistant smartwatch featuring heart-rate monitoring, sleep tracking, step counter, 1.4-inch AMOLED display, and 7-day battery backup.',
    1899.00,
    '/images/smartwatch.svg',
    'Electronics',
    25
  UNION ALL SELECT
    'Mechanical RGB Keyboard',
    'Compact 87-key mechanical keyboard with tactile switches, durable keycaps, customizable backlight modes, and detachable braided cable.',
    2199.00,
    '/images/keyboard.svg',
    'Electronics',
    12
  UNION ALL SELECT
    'Portable Bluetooth Speaker',
    'Punchy 12W stereo speaker with IPX6 splash resistance, deep bass radiator, built-in microphone, and 14 hours of wireless playtime.',
    1299.00,
    '/images/speaker.svg',
    'Electronics',
    30
  UNION ALL SELECT
    'Classic Cotton Crew T-Shirt',
    'Breathable 100% combed cotton everyday tee with a tailored regular fit, reinforced stitching, and pre-shrunk fabric for lasting comfort.',
    499.00,
    '/images/tshirt.svg',
    'Fashion',
    50
  UNION ALL SELECT
    'Urban Everyday Backpack',
    'Lightweight 24L water-repellent laptop backpack fitting up to 15.6-inch laptops, with padded shoulder straps and organizer pockets.',
    1199.00,
    '/images/backpack.svg',
    'Fashion',
    22
  UNION ALL SELECT
    'Lightweight Running Sneakers',
    'Breathable knit running shoes with cushioned EVA midsole, supportive heel counter, and flexible anti-slip rubber outsole.',
    1799.00,
    '/images/sneakers.svg',
    'Fashion',
    16
  UNION ALL SELECT
    'Insulated Stainless Steel Bottle',
    'Double-wall vacuum-insulated 750ml bottle that keeps drinks cold for 24 hours or hot for 12 hours. BPA-free and leak-proof lid.',
    599.00,
    '/images/bottle.svg',
    'Home & Kitchen',
    40
  UNION ALL SELECT
    'Minimalist Ceramic Coffee Mug Set',
    'Set of 2 handcrafted 320ml matte ceramic mugs with ergonomic handles. Dishwasher and microwave safe for daily coffee or tea.',
    649.00,
    '/images/mug-set.svg',
    'Home & Kitchen',
    28
  UNION ALL SELECT
    'LED Study Desk Lamp',
    'Adjustable folding LED lamp with 3 color temperatures, touch dimming, eye-care flicker-free light, and built-in phone holder.',
    899.00,
    '/images/desk-lamp.svg',
    'Home & Kitchen',
    20
  UNION ALL SELECT
    'Clean Code Architecture Guide',
    'Practical beginner-friendly paperback covering modular design, API patterns, testing strategies, and maintainable full-stack engineering.',
    549.00,
    '/images/book.svg',
    'Books',
    35
  UNION ALL SELECT
    'Polarized Classic Sunglasses',
    'UV400 polarized lenses with lightweight matte frame, scratch-resistant coating, and hard travel case included.',
    799.00,
    '/images/sunglasses.svg',
    'Accessories',
    24
) AS seed_data
WHERE NOT EXISTS (
  SELECT 1 FROM products p WHERE p.name = seed_data.name
);
