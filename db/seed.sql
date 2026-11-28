insert into product_categories(slug,title,description,sort_order) values
('teke','تکه','مجموعهٔ نقش‌های منسوب به تکه',1),
('yomut','یموت','مجموعهٔ نقش‌های منسوب به یموت',2),
('salor','سالور','مجموعهٔ نقش‌های منسوب به سالور',3),
('ersari','ارساری','مجموعهٔ نقش‌های منسوب به ارساری',4),
('bazubandi','بازوبندی','عنوان دسته‌بندی فروش؛ نیازمند تأیید بافنده',5),
('shah-bazubandi','شاه‌بازوبندی','عنوان دسته‌بندی فروش؛ نیازمند تأیید بافنده',6)
on conflict(slug) do nothing;
insert into products(sku,slug,title,description,category_id,tribe_label,pattern_label,dimensions,material,price_amount,currency_code,inventory_quantity,is_published)
select v.sku,v.slug,v.title,v.description,c.id,v.tribe,v.pattern,v.dimensions,v.material,v.price,'IRT',0,false
from (values
('GN-101','aftab-gol-teke','آفتاب‌گل تکه','نمونهٔ اولیه؛ اطلاعات و تصویر واقعی باید جایگزین شود.','تکه','گل تکه','۲ × ۳ متر','پشم دست‌ریس',48500000),
('GN-102','lalehzar-yomut','لاله‌زار یموت','نمونهٔ اولیه؛ اطلاعات و تصویر واقعی باید جایگزین شود.','یموت','گل یموت','۱٫۵ × ۲٫۲ متر','پشم طبیعی',36200000),
('GN-103','salor-sorkh','سالور سرخ','نمونهٔ اولیه؛ اطلاعات و تصویر واقعی باید جایگزین شود.','سالور','گل سالور','۲ × ۲٫۸ متر','پشم و ابریشم',59700000),
('GN-104','ghab-sabz-ersari','قاب سبز ارساری','نمونهٔ اولیه؛ اطلاعات و تصویر واقعی باید جایگزین شود.','ارساری','قاب هندسی','۱٫۷ × ۲٫۴ متر','پشم دست‌ریس',41800000),
('GN-105','bazubandi-do-rang','بازوبندی دو‌رنگ','نمونهٔ اولیه؛ اطلاعات و تصویر واقعی باید جایگزین شود.','یموت','بازوبندی','۱ × ۱٫۵ متر','پشم طبیعی',19800000),
('GN-106','shah-bazubandi','شاه‌بازوبندی','نمونهٔ اولیه؛ اطلاعات و تصویر واقعی باید جایگزین شود.','تکه','شاه‌بازوبندی','۲ × ۳ متر','پشم و پنبه',52800000)
) as v(sku,slug,title,description,tribe,pattern,dimensions,material,price)
join product_categories c on c.title=v.tribe
on conflict(sku) do nothing;
