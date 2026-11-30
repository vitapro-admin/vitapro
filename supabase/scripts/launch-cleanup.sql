-- Vyčistenie testovacích dát pred ostrým spustením.
-- Spúšťa sa v Supabase → SQL Editor v DVOCH krokoch: najprv len časť 1 (náhľad),
-- skontrolovať výsledok, potom časť 2. Ponechá produkty, nastavenia,
-- adminov (okrem admin.test@vita-pro.sk) a zoznam IČO z importu.

-- ===== 1) NÁHĽAD – čo sa zmaže =====
select
  (select count(*) from public.orders) as objednavky,
  (select count(*) from public.profiles where role <> 'admin') as zakaznicke_ucty,
  (select string_agg(email, ', ' order by email) from public.profiles where role <> 'admin') as emaily_zakaznikov,
  (select count(*) from public.client_whitelist where note = 'pridané pri schválení') as ico_z_testovacich_schvaleni,
  (select string_agg(email, ', ' order by email) from public.profiles where role = 'admin') as admini_ostavaju;

-- ===== 2) VYČISTENIE =====
begin;
-- Objednávky (položky sa zmažú s nimi).
delete from public.orders;
-- Zákaznícke účty aj s profilmi a adresami + testovací admin.
delete from auth.users
where id in (select id from public.profiles where role <> 'admin')
   or email = 'admin.test@vita-pro.sk';
-- IČO, ktoré sa do zoznamu dostali len schválením testovacích účtov.
delete from public.client_whitelist where note = 'pridané pri schválení';
-- Číslovanie objednávok od OBJ-…-00001.
alter sequence public.order_number_seq restart with 1;
commit;
