-- WARNING: This schema is for context only and is not meant to be run.
-- Table order and constraints may not be valid for execution.

CREATE TABLE public.brands (
  id uuid NOT NULL DEFAULT uuid_generate_v4(),
  name text NOT NULL UNIQUE,
  slug text UNIQUE,
  logo_url text,
  created_at timestamp with time zone DEFAULT now(),
  CONSTRAINT brands_pkey PRIMARY KEY (id)
);
CREATE TABLE public.categories (
  id uuid NOT NULL DEFAULT uuid_generate_v4(),
  name text NOT NULL UNIQUE,
  slug text UNIQUE,
  description text,
  created_at timestamp with time zone DEFAULT now(),
  CONSTRAINT categories_pkey PRIMARY KEY (id)
);
CREATE TABLE public.product_brands (
  product_id uuid NOT NULL,
  brand_id uuid NOT NULL,
  CONSTRAINT product_brands_pkey PRIMARY KEY (product_id, brand_id),
  CONSTRAINT product_brands_product_id_fkey FOREIGN KEY (product_id) REFERENCES public.products(id),
  CONSTRAINT product_brands_brand_id_fkey FOREIGN KEY (brand_id) REFERENCES public.brands(id)
);
CREATE TABLE public.product_shipping (
  product_id uuid NOT NULL,
  country_id uuid NOT NULL,
  CONSTRAINT product_shipping_pkey PRIMARY KEY (product_id, country_id),
  CONSTRAINT product_shipping_product_id_fkey FOREIGN KEY (product_id) REFERENCES public.products(id),
  CONSTRAINT product_shipping_country_id_fkey FOREIGN KEY (country_id) REFERENCES public.shipping_countries(id)
);
CREATE TABLE public.products (
  id uuid NOT NULL DEFAULT uuid_generate_v4(),
  images ARRAY,
  name text NOT NULL,
  description_mdx text,
  prices jsonb NOT NULL,
  stocks integer DEFAULT 0,
  sold integer DEFAULT 0,
  details jsonb,
  category_id uuid,
  features ARRAY,
  shipping_price numeric DEFAULT 0,
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now(),
  CONSTRAINT products_pkey PRIMARY KEY (id),
  CONSTRAINT products_category_id_fkey FOREIGN KEY (category_id) REFERENCES public.categories(id)
);
CREATE TABLE public.reviews (
  id uuid NOT NULL DEFAULT uuid_generate_v4(),
  product_id uuid NOT NULL,
  title text NOT NULL,
  description text,
  stars integer CHECK (stars >= 1 AND stars <= 5),
  created_at timestamp with time zone DEFAULT now(),
  CONSTRAINT reviews_pkey PRIMARY KEY (id),
  CONSTRAINT reviews_product_id_fkey FOREIGN KEY (product_id) REFERENCES public.products(id)
);
CREATE TABLE public.shipping_countries (
  id uuid NOT NULL DEFAULT uuid_generate_v4(),
  name text NOT NULL UNIQUE,
  code character,
  created_at timestamp with time zone DEFAULT now(),
  slug text,
  CONSTRAINT shipping_countries_pkey PRIMARY KEY (id)
);
