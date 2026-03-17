-- ============================================================
-- Funt Coffee Express — Database Initialization Script
-- ============================================================

-- ===================== ENUM TYPES =====================

-- "status" is used by multiple tables with different value sets.
-- Combined into a single enum with all possible values.
CREATE TYPE "status" AS ENUM (
  'published',
  'draft',
  'archived',
  'completed',
  'in_processing',
  'dependent'
);

-- "type" is used by coffee_details (brands) and banners (image types).
-- Combined into a single enum with all possible values.
CREATE TYPE "type" AS ENUM (
  'Фунт Кави',
  'TBB',
  'ПУСК',
  'Brew Bag',
  'Coffee Caps',
  'Extra Lot',
  'main',
  'coffee',
  'accessory',
  'blackFox',
  'merch',
  'FuntCoffee',
  'Pusk',
  'BrewBag',
  'CoffeeCaps',
  'ExtraLot'
);

CREATE TYPE "productTypes" AS ENUM (
  'coffee',
  'accessory',
  'merch',
  'black_fox'
);

CREATE TYPE "typeSms" AS ENUM (
  'in_processing',
  'completed',
  'completed_pickup',
  'completed_another_country'
);

-- ===================== TABLES =====================

-- 1. clients
CREATE TABLE clients (
  id SERIAL PRIMARY KEY,
  email VARCHAR(50),
  password VARCHAR(255),
  access_token TEXT,
  refresh_token TEXT,
  restore_id VARCHAR(100),
  basket JSON,
  custom_details JSON,
  autocomplete_data JSON,
  date_created DATE
);

-- 2. orders
CREATE TABLE orders (
  id SERIAL PRIMARY KEY,
  status "status",
  payment_id VARCHAR(200),
  cost DECIMAL(15, 2),
  delivery_information TEXT,
  products_information TEXT,
  client_id INTEGER,
  email VARCHAR(255),
  phone VARCHAR(255),
  delivery_json JSON,
  products_json JSON,
  callback_body_mono_checkout_json JSON,
  waybill_number VARCHAR(255),
  date_created DATE,
  date_updated DATE
);

-- 3. statistics
CREATE TABLE statistics (
  id SERIAL PRIMARY KEY,
  status "status",
  date_updated DATE
);

-- 4. coffee_details
CREATE TABLE coffee_details (
  id SERIAL PRIMARY KEY,
  product_id INTEGER,
  brand "type",
  map_image VARCHAR(200),
  description_table TEXT,
  description_table_en TEXT,
  description TEXT,
  description_en TEXT,
  roasting TEXT,
  roasting_en TEXT,
  grind TEXT,
  grind_en TEXT,
  weight INTEGER
);

-- 5. accessories_details
CREATE TABLE accessories_details (
  id SERIAL PRIMARY KEY,
  product_id INTEGER,
  brand VARCHAR,
  description TEXT,
  description_en TEXT
);

-- 6. merch_details
CREATE TABLE merch_details (
  id SERIAL PRIMARY KEY,
  product_id INTEGER,
  size_and_quantity JSON,
  description_header TEXT,
  description_header_en TEXT,
  description_body TEXT,
  description_body_en TEXT
);

-- 7. black_fox_details
CREATE TABLE black_fox_details (
  id SERIAL PRIMARY KEY,
  product_id INTEGER,
  description TEXT,
  description_en TEXT
);

-- 8. products
CREATE TABLE products (
  id SERIAL PRIMARY KEY,
  coffee_detail_sort INTEGER,
  accessory_detail_sort INTEGER,
  merch_detail_sort INTEGER,
  status "status",
  type "productTypes",
  name TEXT,
  name_en TEXT,
  price DECIMAL(15, 2),
  discount_price DECIMAL(15, 2),
  image VARCHAR(200),
  stock_quantity INTEGER,
  limit_value INTEGER,
  do_not_track BOOLEAN,
  weight INTEGER,
  coffee_detail_id INTEGER,
  accessory_detail_id INTEGER,
  merch_detail_id INTEGER,
  propose BOOLEAN,
  participate_in_promotion BOOLEAN,
  free_shipping BOOLEAN,
  date_created TIMESTAMP
);

-- 9. promo_codes
CREATE TABLE promo_codes (
  id SERIAL PRIMARY KEY,
  status "status",
  code VARCHAR,
  discount INTEGER,
  date_created DATE
);

-- 10. promotion_rules
CREATE TABLE promotion_rules (
  id SERIAL PRIMARY KEY,
  status "status",
  discount_rules JSON,
  date_created DATE
);

-- 11. about_us
CREATE TABLE about_us (
  id SERIAL PRIMARY KEY,
  status "status",
  text TEXT,
  text_en TEXT,
  image VARCHAR(200)
);

-- 12. banners
CREATE TABLE banners (
  id SERIAL PRIMARY KEY,
  status "status",
  title VARCHAR(150),
  type "type",
  mobile VARCHAR(200),
  tablet VARCHAR(200),
  laptop VARCHAR(200),
  big_laptop VARCHAR(200)
);

-- 13. brew_guides
CREATE TABLE brew_guides (
  id SERIAL PRIMARY KEY,
  status "status",
  type VARCHAR(50),
  link VARCHAR(255)
);

-- 14. faq
CREATE TABLE faq (
  id SERIAL PRIMARY KEY,
  status "status",
  sort INTEGER,
  type VARCHAR(50),
  title VARCHAR(255),
  title_en VARCHAR(255),
  text TEXT,
  text_en TEXT
);

-- 15. interesting_information_img
CREATE TABLE interesting_information_img (
  id SERIAL PRIMARY KEY,
  status "status",
  img VARCHAR(200)
);

-- 16. our_coffee_shops
CREATE TABLE our_coffee_shops (
  id SERIAL PRIMARY KEY,
  status "status",
  name TEXT,
  city VARCHAR(50),
  city_en VARCHAR(50),
  address TEXT,
  address_en TEXT,
  logo VARCHAR(200),
  image VARCHAR(200)
);

-- 17. partners
CREATE TABLE partners (
  id SERIAL PRIMARY KEY,
  status "status",
  name TEXT,
  name_en TEXT,
  city VARCHAR(50),
  city_en VARCHAR(50),
  address TEXT,
  address_en TEXT,
  logo VARCHAR(200)
);

-- 18. black_fox
CREATE TABLE black_fox (
  id SERIAL PRIMARY KEY,
  status "status",
  title TEXT,
  title_en TEXT,
  description TEXT,
  description_en TEXT,
  quantity_drinks INTEGER
);

-- 19. contacts
CREATE TABLE contacts (
  id SERIAL PRIMARY KEY,
  status "status",
  phone VARCHAR(50),
  email VARCHAR(100),
  telegram VARCHAR(200),
  facebook VARCHAR(200),
  instagram VARCHAR(200),
  address VARCHAR(250),
  address_en VARCHAR(250)
);

-- 20. localization
CREATE TABLE localization (
  id SERIAL PRIMARY KEY,
  status "status",
  english_language BOOLEAN
);

-- 21. payment_setting
CREATE TABLE payment_setting (
  id SERIAL PRIMARY KEY,
  status "status",
  cash_on_delivery BOOLEAN
);

-- 22. policy_info
CREATE TABLE policy_info (
  id SERIAL PRIMARY KEY,
  status "status",
  payment_and_delivery TEXT,
  payment_and_delivery_en TEXT,
  guarantees_and_repayment TEXT,
  guarantees_and_repayment_en TEXT
);

-- 23. popups
CREATE TABLE popups (
  id SERIAL PRIMARY KEY,
  status "status",
  text VARCHAR(255)
);

-- 24. sms_editor
CREATE TABLE sms_editor (
  id SERIAL PRIMARY KEY,
  status "status",
  text VARCHAR(255),
  type "typeSms"
);

-- ===================== SEED DATA: promotion_rules =====================
INSERT INTO promotion_rules (status, discount_rules, date_created)
VALUES (
  'published',
  '{"level1_limit": 3, "level1_discount": 10, "level2_limit": 5, "level2_discount": 15}',
  CURRENT_DATE
);
