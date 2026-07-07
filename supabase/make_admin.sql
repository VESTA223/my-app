-- Назначить роль лидера (админа) по email
-- Выполните ПОСЛЕ создания пользователя в Authentication → Users

update public.profiles
set
  app_role = 'leader',
  display_name = coalesce(display_name, 'Арина')
where id = (
  select id from auth.users where email = 'priluckaaarina213@gmail.com'
);

-- Проверка
select p.id, u.email, p.display_name, p.app_role
from public.profiles p
join auth.users u on u.id = p.id
where u.email = 'priluckaaarina213@gmail.com';
