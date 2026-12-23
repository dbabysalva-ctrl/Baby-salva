-- SOLO LECTURA. Supabase → SQL Editor → Run → descarga el resultado (CSV)
-- y guárdalo en docs/. Contiene la estructura de tu base, no los datos.
select tipo, nombre, definicion from (
  select 1 o, 'tabla' tipo, c.relname::text nombre,
    string_agg(a.attname||' '||format_type(a.atttypid,a.atttypmod)
      ||case when a.attnotnull then ' not null' else '' end
      ||coalesce(case when a.attgenerated<>'' then ' generated: ' else ' default ' end||pg_get_expr(d.adbin,d.adrelid),''),
      E',\n' order by a.attnum) definicion
  from pg_class c
  join pg_attribute a on a.attrelid=c.oid and a.attnum>0 and not a.attisdropped
  left join pg_attrdef d on d.adrelid=c.oid and d.adnum=a.attnum
  where c.relnamespace='public'::regnamespace and c.relkind='r'
  group by c.relname
  union all
  select 2,'restriccion',conrelid::regclass::text||'.'||conname,pg_get_constraintdef(oid)
  from pg_constraint where connamespace='public'::regnamespace
  union all
  select 3,'indice',indexname::text,indexdef from pg_indexes where schemaname='public'
  union all
  select 4,'vista',viewname::text,definition from pg_views where schemaname='public'
  union all
  select 5,'funcion',proname::text,pg_get_functiondef(oid)
  from pg_proc where pronamespace='public'::regnamespace and prokind in ('f','p')
  union all
  select 6,'trigger',tgrelid::regclass::text||'.'||tgname,pg_get_triggerdef(oid)
  from pg_trigger where not tgisinternal
  union all
  select 7,'rls',relname::text,case when relrowsecurity then 'activado' else 'DESACTIVADO' end
  from pg_class where relnamespace='public'::regnamespace and relkind='r'
  union all
  select 8,'politica',schemaname||'.'||tablename||'.'||policyname,
    permissive||' '||cmd||' to '||array_to_string(roles,',')
    ||coalesce(' using ('||qual||')','')||coalesce(' with check ('||with_check||')','')
  from pg_policies where schemaname in ('public','storage')
) t order by o, nombre;
