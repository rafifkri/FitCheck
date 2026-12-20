-- Skema awal FitCheck: lemari digital dan log OOTD.

CREATE TABLE wardrobe_items (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name          text        NOT NULL CHECK (char_length(btrim(name)) BETWEEN 1 AND 120),
  brand         text        NOT NULL CHECK (char_length(btrim(brand)) BETWEEN 1 AND 80),
  category      text        NOT NULL CHECK (category IN ('Top', 'Bottom', 'Footwear', 'Outer')),
  price         integer     NOT NULL CHECK (price >= 0),
  wear_count    integer     NOT NULL DEFAULT 0 CHECK (wear_count >= 0),
  status        text        NOT NULL DEFAULT 'BERSIH' CHECK (status IN ('BERSIH', 'KOTOR', 'DIPAKAI')),
  image_url     text        NOT NULL DEFAULT '',
  color_hex     text        NOT NULL CHECK (color_hex ~ '^#[0-9A-Fa-f]{6}$'),
  color_name    text        NOT NULL,
  size          text        NOT NULL,
  purchase_date date        NOT NULL,
  sleeve_type   text        CHECK (sleeve_type IN ('pendek', 'panjang', 'tiga-perempat', 'tanpa-lengan')),
  created_at    timestamptz NOT NULL DEFAULT now(),
  updated_at    timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_wardrobe_items_category   ON wardrobe_items (category);
CREATE INDEX idx_wardrobe_items_status     ON wardrobe_items (status);
CREATE INDEX idx_wardrobe_items_created_at ON wardrobe_items (created_at DESC);

CREATE TABLE ootd_logs (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  log_date    date        NOT NULL,
  total_value integer     NOT NULL DEFAULT 0 CHECK (total_value >= 0),
  created_at  timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_ootd_logs_date ON ootd_logs (log_date DESC, created_at DESC);

-- Item pada sebuah log. Nama dan harga disimpan sebagai snapshot agar riwayat
-- tetap utuh walaupun item dihapus dari lemari (item_id menjadi NULL).
CREATE TABLE ootd_log_items (
  id         bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  log_id     uuid    NOT NULL REFERENCES ootd_logs (id) ON DELETE CASCADE,
  item_id    uuid    REFERENCES wardrobe_items (id) ON DELETE SET NULL,
  item_name  text    NOT NULL,
  item_price integer NOT NULL CHECK (item_price >= 0)
);

CREATE INDEX idx_ootd_log_items_log ON ootd_log_items (log_id);
CREATE UNIQUE INDEX uq_ootd_log_items_log_item ON ootd_log_items (log_id, item_id) WHERE item_id IS NOT NULL;

-- Perbarui updated_at otomatis.
CREATE FUNCTION set_updated_at() RETURNS trigger AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_wardrobe_items_updated_at
  BEFORE UPDATE ON wardrobe_items
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();
