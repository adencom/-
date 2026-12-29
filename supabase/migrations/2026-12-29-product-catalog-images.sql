-- كتالوج المنتجات الرسمي (18 منتجًا) مع صور مفصولة لكل منتج
-- المصدر: صورة المنتجات عالية الجودة (صفّان × 9 أكياس)
-- الصور: assets/products/<slug>.jpg (832×1248، خلفية كريمية دافئة بهوية المتجر)

-- 1) تحديث المنتجات الموجودة مسبقًا لترتبط بالصورة والاسم الرسمي
update public.products set
  slug='yamaniyat', name_ar='مزيج يمانيات', name_en='Mazeg Yemenyat',
  category='roasted', price=30, weight='250غ', image_url='assets/products/yamaniyat.jpg',
  badge='مزيج يماني', rating=4.9, reviews=214, origin='يافع — 2000-2300م',
  notes='زبيب • مشمش مجفف • عسل • برتقال',
  description='مزيج من أصناف يمنية مختصة (تيبيكا) بمعالجة طبيعية مجففة وتحميص متوسط. حلاوة عالية وحموضة طويلة ونهاية عسلية.',
  stock=36, is_active=true
where id=11;

update public.products set
  slug='alqara-castle', name_ar='قلعة القارة — قهوة مختصة', name_en='Alqara Castle',
  category='roasted', price=35, weight='250غ', image_url='assets/products/alqara-castle.jpg',
  badge='قهوة مختصة', rating=4.9, reviews=138, origin='حصن القارة — يافع',
  notes='شوكولاتة • تمر • جوز',
  description='من مدرجات حصن القارة التاريخية. قوام ممتلئ ونكهة شوكولاتية عميقة مع حلاوة تمر — مثالية للفلتر والقهوة العربية.',
  stock=28, is_active=true
where id=2;

update public.products set
  slug='espresso-special-beans', name_ar='حبوب إسبريسو سبشل', name_en='Special Espresso Beans',
  category='roasted', price=30, weight='250غ', image_url='assets/products/espresso-special-beans.jpg',
  badge='اسبريسو', rating=4.8, reviews=176, origin='يافع — 2200م',
  notes='شوكولاتة داكنة • بندق • كراميل',
  description='خلطة عالمية للاسبريسو بتحميص أعمق: كريما كثيفة وقوام ممتلئ مع حلاوة كراميل ونهاية بندقية.',
  stock=40, is_active=true
where id=1;

update public.products set
  slug='nuts-coffee', name_ar='قهوة المكسرات', name_en='Nuts Coffee',
  category='roasted', price=24, weight='250غ', image_url='assets/products/nuts-coffee.jpg',
  badge='بالمكسرات', rating=4.7, reviews=92, origin='يافع — خلطة',
  notes='لوز • بندق • جوز',
  description='قهوة محمصة مع مزيج مكسرات مطحونة (لوز، بندق، جوز). طريقة التحضير: ملعقة كبيرة لكل فنجان مع 120 مل حليب ساخن.',
  stock=30, is_active=true
where id=5;

-- 2) إضافة بقية منتجات الكتالوج (14 منتجًا) مع تفادي التكرار
with d(slug,name_ar,name_en,category,price,weight,badge,rating,reviews,origin,notes,description,stock) as (values
 ('jabal-thamar','جبل ثمر','Mount Thamar','roasted',32,'250غ','تيبيكا',4.9,164,'جبل ثمر — يافع','فواكه مجففة • عسل • لوز','صنف تيبيكا من مدرجات جبل ثمر. نظافة كوب عالية، حلاوة واضحة وحموضة رقيقة.',26),
 ('farmers-smile','ابتسامة مزارع','Farmers Smile','roasted',30,'250غ','حصاد المزارع',4.8,121,'مزارع يافع الصغيرة','كرز • سكر بني • برتقال','محصول مختار من صغار المزارعين، معالجة طبيعية وتحميص متوسط فاتح يبرز الفواكه الحمراء.',32),
 ('qatawi','قطوي','Qatawi','roasted',30,'250غ','تراثي',4.8,147,'يافع — تراث','توابل • كاكاو • عسل','نكهة قطوي التراثية: تحميص تقليدي وتوازن بين الكاكاو والتوابل مع حلاوة عسلية.',30),
 ('arabica-cardamom-saffron','قهوة عربية بالهيل والزعفران','Arabica (Cardamom - Saffron)','qahwa',26,'250غ','هيل وزعفران',4.9,203,'يافع — خلطة عربية','هيل • زعفران • قرنفل','قهوة عربية مطحونة مضاف إليها الهيل والزعفران على الطريقة اليمنية، جاهزة للدلة. 250 غرام.',38),
 ('turkish-middle','قهوة تركي سبشل — وسط','Special Turkish Coffee — Medium','qahwa',25,'250غ','تركي وسط',4.7,88,'يافع — تحميص تركي','كاكاو • مكسرات محمصة • سكر بني','طحنة تركية ناعمة بتحميص وسط، رغوة غنية ونكهة كاكاو متوازنة.',34),
 ('royal-espresso','حبوب إسبريسو ملكي','Royal Espresso Beans','roasted',34,'250غ','ملكي',5.0,119,'يافع — إصدار ملكي','فواكه • زهور • شوكولاتة • نبيذ','إصدارنا الملكي للاسبريسو: تعقيد عطري وفواكه وطبقة شوكولاتة ونبيذية في النهاية.',22),
 ('arabic-plain','قهوة عربي سادة','Arabian Coffee — Plain','qahwa',22,'250غ','سادة',4.8,186,'يافع — تراث','تحميص ذهبي • مكسرات • كراميل خفيف','قهوة عربية سادة بدون إضافات، محمصة ومطحونة على الطريقة اليمنية. 250 غرام.',40),
 ('filter-ground-v60','طحنة فلتر (V60)','Ground Filter — V60','roasted',25,'250غ','V60',4.8,109,'يافع — 2350م','برغموت • خوخ • زهور بيضاء','مطحونة بدرجة V60 للتحضير اليدوي. تحميص فاتح يبرز الزهور والفواكه الحجرية. 250 غرام.',30),
 ('turkish-cardamom','قهوة تركي هيل','Turkish Cardamom','qahwa',24,'250غ','هيل',4.7,133,'يافع — تركي','هيل أخضر • كاكاو • حلاوة خفيفة','طحنة تركية ناعمة مع هيل أخضر مطحون طازج. تُحضّر على الرمل أو على النار مباشرة. 250 غرام.',36),
 ('yafei-spices','قهوة يافعي (محوج)','Yafei Coffee — Spices','qahwa',23,'250غ','محوج',4.8,158,'يافع — بهارات يافع','هيل • قرفة • قرنفل • زنجبيل','خلطة يافعي المحوجة ببهارات يمنية أصيلة: هيل، قرفة، قرنفل وزنجبيل. 250 غرام.',34),
 ('hazelnut-french','قهوة فرنسي بندق','Hazelnut French Coffee','roasted',26,'250غ','بندق',4.7,96,'يافع — فرنسي','بندق • كراميل • حليب','قهوة فرنسية بنكهة البندق، سهلة التحضير: تُحضّر مع الحليب ساخنة أو باردة. 250 غرام.',28),
 ('yafei-plain','قهوة يافعي (سادة)','Yafei Coffee — Plain','qahwa',22,'250غ','سادة',4.8,142,'يافع — تقليدي','شوكولاتة خفيفة • مكسرات','خلطة يافعي السادة بتحميص تقليدي متوازن، جاهزة للدلة أو الفنجان. 250 غرام.',36),
 ('espresso-ground','اسبريسو مطحون','Espresso — Ground','roasted',26,'250غ','مطحون',4.8,101,'يافع — اسبريسو','كاكاو • كراميل • بندق','إسبريسو مطحون مسبقًا بدرجة مناسبة لماكينة البيت، كريما غنية ونهاية كراميل. 250 غرام.',30),
 ('turkish-light','قهوة تركي فاتحة','Light Turkish Coffee','qahwa',23,'250غ','فاتح',4.7,87,'يافع — تركي فاتح','فواكه • عسل • حمضية لطيفة','طحنة تركية بتحميص فاتح تحافظ على حموضة الفواكه وحلاوة العسل. 250 غرام.',26)
)
insert into public.products (slug,name_ar,name_en,category,price,weight,badge,rating,reviews,origin,notes,description,stock,image_url,is_active)
select d.slug,d.name_ar,d.name_en,d.category,d.price,d.weight,d.badge,d.rating,d.reviews,d.origin,d.notes,d.description,d.stock,
       'assets/products/' || d.slug || '.jpg', true
from d
where not exists (select 1 from public.products p where p.slug = d.slug);
