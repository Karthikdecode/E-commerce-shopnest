-- Run while connected to the "shopnest" database.
CREATE SCHEMA shopnest;

CREATE TABLE shopnest.masterdata (
  id            SERIAL PRIMARY KEY,
  domain        VARCHAR(50)  NOT NULL,              -- group, e.g. PRODUCT_STATUS
  key           VARCHAR(50)  NOT NULL,              -- code used in the program, e.g. ACTIVE
  display_text  VARCHAR(100) NOT NULL,              -- text shown on screen
  value         VARCHAR(100),                       -- extra setting, e.g. low stock limit
  color         VARCHAR(20),                        -- chip colour
  display_order INTEGER      NOT NULL DEFAULT 1,
  is_active     BOOLEAN      NOT NULL DEFAULT TRUE,
  is_system     BOOLEAN      NOT NULL DEFAULT FALSE, -- the program needs it, cannot be deleted
  UNIQUE (domain, key)
);

CREATE TABLE shopnest.roles (
  id   SERIAL PRIMARY KEY,
  code VARCHAR(50)  NOT NULL UNIQUE,
  name VARCHAR(100) NOT NULL
);

CREATE TABLE shopnest.permissions (
  id     SERIAL PRIMARY KEY,
  code   VARCHAR(100) NOT NULL UNIQUE,              -- e.g. products:create
  module VARCHAR(50)  NOT NULL,
  action VARCHAR(30)  NOT NULL
);

CREATE TABLE shopnest.role_permissions (
  role_id     INTEGER      PRIMARY KEY REFERENCES shopnest.roles(id) ON DELETE CASCADE,
  role_name   VARCHAR(100) NOT NULL,
  permissions JSONB        NOT NULL DEFAULT '[]'::jsonb
);

CREATE TABLE shopnest.users (
  id            SERIAL PRIMARY KEY,
  name          VARCHAR(100) NOT NULL,
  email         VARCHAR(160) NOT NULL UNIQUE,
  password_hash VARCHAR(200) NOT NULL,
  user_type     VARCHAR(20)  NOT NULL,              -- masterdata USER_TYPE: ADMIN | CUSTOMER
  role_id       INTEGER      NOT NULL REFERENCES shopnest.roles(id),
  is_active     BOOLEAN      NOT NULL DEFAULT TRUE,
  mobile        VARCHAR(15),
  address       VARCHAR(300),
  pincode       VARCHAR(10),
  created_at    TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE TABLE shopnest.brands (
  id         SERIAL PRIMARY KEY,
  name       VARCHAR(100) NOT NULL UNIQUE,
  created_at TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE TABLE shopnest.categories (
  id         SERIAL PRIMARY KEY,
  name       VARCHAR(100) NOT NULL UNIQUE,
  parent_id  INTEGER      REFERENCES shopnest.categories(id), -- NULL = main category
  created_at TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE TABLE shopnest.products (
  id             SERIAL PRIMARY KEY,
  name           VARCHAR(150)  NOT NULL,
  sku            VARCHAR(40)   NOT NULL UNIQUE,
  brand_id       INTEGER       NOT NULL REFERENCES shopnest.brands(id),
  category_id    INTEGER       NOT NULL REFERENCES shopnest.categories(id),
  price          NUMERIC(10,2) NOT NULL CHECK (price > 0),
  stock          INTEGER       NOT NULL CHECK (stock >= 0),
  description    TEXT          NOT NULL,
  image_path     VARCHAR(255)  NOT NULL,
  images         JSONB         NOT NULL DEFAULT '[]'::jsonb,
  status         VARCHAR(50)   NOT NULL DEFAULT 'ACTIVE', -- masterdata PRODUCT_STATUS
  version        INTEGER       NOT NULL DEFAULT 1,        -- edit lock
  specifications TEXT          NOT NULL DEFAULT '',
  delivery_info  TEXT          NOT NULL DEFAULT 'Delivered in 3 to 5 working days
Free delivery on all orders
Cash on delivery available',
  return_policy  TEXT          NOT NULL DEFAULT '7 day return for damaged items
Keep the original box and bill
Refund in 5 working days after pickup',
  reviews        JSONB         NOT NULL DEFAULT '[]'::jsonb,
  created_at     TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
  updated_at     TIMESTAMPTZ   NOT NULL DEFAULT NOW()
);

CREATE TABLE shopnest.orders (
  id             SERIAL PRIMARY KEY,
  user_id        INTEGER       NOT NULL REFERENCES shopnest.users(id),
  full_name      VARCHAR(100)  NOT NULL,
  items          JSONB         NOT NULL,                  -- [{product_id, name, price, qty}]
  total          NUMERIC(12,2) NOT NULL,
  payment_method VARCHAR(20)   NOT NULL,                  -- masterdata PAYMENT_METHOD
  payment_status VARCHAR(20)   NOT NULL,                  -- PENDING | PAID | REFUNDED
  status         VARCHAR(20)   NOT NULL DEFAULT 'PLACED', -- masterdata ORDER_STATUS
  history        JSONB         NOT NULL DEFAULT jsonb_build_array(jsonb_build_object('status', 'PLACED', 'at', NOW())),
  created_at     TIMESTAMPTZ   NOT NULL DEFAULT NOW()
);

CREATE TABLE shopnest.notifications (
  id         SERIAL PRIMARY KEY,
  message    VARCHAR(300) NOT NULL,
  link       VARCHAR(100) NOT NULL,        -- page to open
  permission VARCHAR(100) NOT NULL,        -- only roles with this permission see it
  is_read    BOOLEAN      NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);
