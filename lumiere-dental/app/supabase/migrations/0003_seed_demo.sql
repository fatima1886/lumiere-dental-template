-- LUMIÈRE Dental: demo seed data (run this THIRD). Safe to edit.

insert into public.clinic_settings (id) values (true)
on conflict (id) do nothing;

insert into public.treatments
  (slug, name, short_description, image_path, duration_minutes, is_published, sort_order)
values
  ('teeth-cleaning', 'Teeth Cleaning',
   'A thorough professional clean that removes plaque and tartar and keeps your gums healthy.',
   '/images/treatments/teeth-cleaning.jpg', 45, true, 1),
  ('teeth-whitening', 'Teeth Whitening',
   'Brighten your smile several shades with a safe, comfortable in-office whitening session.',
   '/images/treatments/teeth-whitening.jpg', 60, true, 2),
  ('dental-implants', 'Dental Implants',
   'A long-lasting, natural-looking way to replace missing teeth. Start with a consultation.',
   '/images/treatments/dental-implants.jpg', 60, true, 3),
  ('dental-veneers', 'Dental Veneers',
   'Thin, custom-made shells that reshape the look of chipped, stained or uneven teeth.',
   '/images/treatments/dental-veneers.jpg', 60, true, 4),
  ('root-canal', 'Root Canal Treatment',
   'Relieve tooth pain and save a damaged tooth with a gentle, carefully planned procedure.',
   '/images/treatments/root-canal.jpg', 90, true, 5),
  ('orthodontics', 'Orthodontics',
   'Braces and clear aligner options to straighten teeth and improve your bite.',
   '/images/treatments/orthodontics.jpg', 45, true, 6)
on conflict (slug) do nothing;

-- Demo schedule (0 = Sunday ... 6 = Saturday). Sunday has no row = closed.
insert into public.working_hours (weekday, opens_at, closes_at) values
  (1, '09:00', '17:00'), (2, '09:00', '17:00'), (3, '09:00', '17:00'),
  (4, '09:00', '17:00'), (5, '09:00', '17:00'), (6, '09:00', '13:00');

insert into public.schedule_breaks (weekday, starts_at, ends_at, label) values
  (1, '12:00', '13:00', 'Lunch'), (2, '12:00', '13:00', 'Lunch'),
  (3, '12:00', '13:00', 'Lunch'), (4, '12:00', '13:00', 'Lunch'),
  (5, '12:00', '13:00', 'Lunch');