-- Renombra el estado «paciente» a «venta» en leads y en el historial.
-- Ejecutar UNA vez en el SQL Editor de Supabase ANTES de publicar el código que usa «venta».
-- Es seguro repetirlo: si ya está aplicado, no cambia nada.

begin;

-- 1) Quita la restricción vieja sobre estado (cualquiera que sea su nombre).
do $$
declare c text;
begin
  for c in
    select conname from pg_constraint
    where conrelid = 'public.leads'::regclass
      and contype = 'c'
      and pg_get_constraintdef(oid) ilike '%estado%'
  loop
    execute format('alter table public.leads drop constraint %I', c);
  end loop;
end $$;

-- 2) Cambia los valores guardados.
update public.leads set estado = 'venta' where estado = 'paciente';
update public.historial_estado set estado_anterior = 'venta' where estado_anterior = 'paciente';
update public.historial_estado set estado_nuevo = 'venta' where estado_nuevo = 'paciente';

-- 3) Restricción nueva con «venta».
alter table public.leads
  add constraint leads_estado_check
  check (estado in ('nuevo', 'contactado', 'agendo', 'asistio', 'venta', 'no_interesa'));

commit;
