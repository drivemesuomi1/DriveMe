-- DriveMe — let the database accept the private driver with a car
--
-- 0013 added the columns for the chauffeur service (hours, luggage) but not
-- the service itself: neither the `chauffeur` service key nor the `chauffeur`
-- product is in the 0011 check constraints. Every such request would be
-- refused with 23514, never reach /admin, and survive only as the ops
-- "UNSAVED request" email.
--
-- Run after 0013_chauffeur_hours.sql:  supabase db push
-- Safe to run before the service opens: it only widens what is allowed.

alter table public.bookings drop constraint if exists bookings_service_check;
alter table public.bookings add constraint bookings_service_check
  check (service is null or service in (
    'branchTransfer','homeDelivery','purchasedCarPickup','workshopTransfer',
    'relocation','personalDriver','business',
    -- the driver and the car both come from DriveMe
    'chauffeur',
    'other',
    -- retired keys, kept so existing rows and old deep links stay valid
    'inspection','workshop','tyre','wash','glass','pickupReturn','dealer',
    'journey','safeRideHome','airport'));

alter table public.bookings drop constraint if exists bookings_product_check;
alter table public.bookings add constraint bookings_product_check
  check (product is null or product in (
    'transfer','oneWay','pickupReturn','waitReturn','inspection','serviceRun',
    'handover','journey','airport','personalDriver','designated','longDistance',
    'corporate','chauffeur'));
