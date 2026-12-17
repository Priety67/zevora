-- Run AFTER you have registered on the website with your admin email.
-- Replace the email below with yours, then Run. Only you become super admin; there is no public admin sign-up.
insert into public.user_roles (user_id, role)
select id, 'super_admin' from auth.users where email = 'YOUR_EMAIL_HERE';
