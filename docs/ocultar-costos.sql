-- Impide que visitantes de la tienda lean el costo de las prendas.
revoke select on public.product_variants from anon;
grant select (id, product_id, size, color, color_hex, sku, price, stock, is_active)
  on public.product_variants to anon;
