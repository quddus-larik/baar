-- Core Tables Only (No indexes, triggers, RLS, views, or samples)

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

CREATE TABLE IF NOT EXISTS categories(
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  name TEXT UNIQUE NOT NULL,
  slug TEXT UNIQUE,
  description TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);


CREATE TABLE IF NOT EXISTS products(
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  images TEXT[],
  name TEXT NOT NULL,
  description_mdx TEXT,
  prices JSONB NOT NULL,
  stocks INTEGER DEFAULT 0,
  sold INTEGER DEFAULT 0,
  details JSONB,
  category_id UUID REFERENCES categories(id) ON DELETE SET NULL,
  features TEXT[],
  shipping_price DECIMAL(10,2) DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);


CREATE TABLE IF NOT EXISTS brands(
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  name TEXT UNIQUE NOT NULL,
  slug TEXT UNIQUE,
  logo_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS product_brands(
  product_id UUID REFERENCES products(id) ON DELETE CASCADE,
  brand_id UUID REFERENCES brands(id) ON DELETE CASCADE,
  PRIMARY KEY(product_id, brand_id)
);

CREATE TABLE IF NOT EXISTS shipping_countries(
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  name TEXT UNIQUE NOT NULL,
  code CHAR(2),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS product_shipping(
  product_id UUID REFERENCES products(id) ON DELETE CASCADE,
  country_id UUID REFERENCES shipping_countries(id) ON DELETE CASCADE,
  PRIMARY KEY(product_id, country_id)
);

CREATE TABLE IF NOT EXISTS reviews(
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  stars INTEGER CHECK (stars >= 1 AND stars <= 5),
  created_at TIMESTAMPTZ DEFAULT NOW()
);
