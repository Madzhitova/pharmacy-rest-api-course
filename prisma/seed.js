import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import 'dotenv/config';

const prisma = new PrismaClient();

async function main() {
  const adminEmail = (process.env.ADMIN_EMAIL || 'linamajitova@gmail.com').trim().toLowerCase();
  const adminName = (process.env.ADMIN_NAME || 'Administrator').trim();
  const adminPassword = process.env.ADMIN_PASSWORD || 'Alina21052009a';

  const userEmail = 'user@example.com';

  const adminHash = await bcrypt.hash(adminPassword, 10);
  const userHash = await bcrypt.hash('User123!', 10);

  await prisma.user.upsert({
    where: { email: adminEmail },
    update: { name: adminName, passwordHash: adminHash, role: 'admin' },
    create: {
      email: adminEmail,
      name: adminName,
      passwordHash: adminHash,
      role: 'admin',
    },
  });

  await prisma.user.upsert({
    where: { email: userEmail },
    update: {},
    create: {
      email: userEmail,
      name: 'Покупатель',
      passwordHash: userHash,
      role: 'user',
    },
  });

  const categoriesData = [
    {
      name: 'Кардиология и сосуды',
      slug: 'cardiology',
      description: 'Препараты для поддержки сердечно-сосудистой системы и профилактики тромбозов.',
    },
    {
      name: 'Обезболивающие и жаропонижающие',
      slug: 'analgesics',
      description: 'Средства при головной боли, болях в мышцах, суставах и повышенной температуре.',
    },
    {
      name: 'Витамины и БАД',
      slug: 'vitamins',
      description: 'Витаминно-минеральные комплексы, омега-кислоты и средства для иммунитета.',
    },
    {
      name: 'Желудочно-кишечный тракт',
      slug: 'gastro',
      description: 'Сорбенты, спазмолитики, ферменты и средства для восстановления микрофлоры.',
    },
  ];

  const categoryMap = new Map();
  for (const cat of categoriesData) {
    const record = await prisma.category.upsert({
      where: { slug: cat.slug },
      update: { name: cat.name, description: cat.description },
      create: cat,
    });
    categoryMap.set(cat.slug, record.id);
  }

  const productsData = [
    {
      title: 'Аспирин Кардио 100 мг № 28 табл покр кишечнораст оболочкой',
      sku: 'MED-1001',
      price: '1450.00',
      stock: 42,
      isPopular: true,
      imageUrl: '/images/aspirin-cardio.jpg',
      composition:
        '1 таблетка, покрытая кишечнорастворимой оболочкой, содержит 100 мг ацетилсалициловой кислоты. Вспомогательные вещества: целлюлоза порошкообразная, крахмал кукурузный, метакриловой кислоты и этилакрилата сополимер, тальк, триэтилцитрат.',
      indications:
        'Первичная и вторичная профилактика инфаркта миокарда, стабильная и нестабильная стенокардия, профилактика тромбозов и эмболий после операций на сосудах.',
      dosage:
        'Внутрь, предпочтительно перед едой, запивая большим количеством воды. Таблетку нельзя разламывать, измельчать или разжёвывать. Стандартная доза — 100 мг 1 раз в сутки.',
      contraindications:
        'Гиперчувствительность к ацетилсалициловой кислоте и другим НПВП, эрозивно-язвенные поражения ЖКТ в фазе обострения, геморрагический диатез, бронхиальная астма, вызванная приёмом салицилатов, беременность (I и III триместры), детский возраст до 18 лет.',
      storage:
        'Хранить в недоступном для детей месте при температуре не выше 25 °C.',
      categoryId: categoryMap.get('cardiology'),
    },
    {
      title: 'Нурофен Форте 400 мг № 12 табл п/о',
      sku: 'MED-1002',
      price: '1890.00',
      stock: 30,
      isPopular: true,
      imageUrl: '/images/nurofen-forte.jpg',
      composition:
        '1 таблетка содержит 400 мг ибупрофена. Вспомогательные вещества: кроскармеллоза натрия, натрия лаурилсульфат, натрия цитрат, стеариновая кислота, оболочка.',
      indications:
        'Головная боль, мигрень, зубная боль, болезненные менструации, невралгия, боли в спине и мышцах, лихорадочные состояния при простудных заболеваниях.',
      dosage:
        'Взрослым и детям старше 12 лет — по 1 таблетке (400 мг) до 3 раз в сутки с интервалом между приёмами не менее 6 часов. Максимальная суточная доза — 1200 мг.',
      contraindications:
        'Язвенная болезнь желудка и двенадцатиперстной кишки, тяжёлая печёночная, почечная или сердечная недостаточность, «аспириновая» астма, III триместр беременности, масса тела менее 40 кг.',
      storage:
        'Хранить при температуре не выше 25 °C в оригинальной упаковке, беречь от детей.',
      categoryId: categoryMap.get('analgesics'),
    },
    {
      title: 'Аквадетрим Витамин D3 15000 МЕ/мл капли для приёма внутрь 10 мл',
      sku: 'MED-1003',
      price: '2150.00',
      stock: 25,
      isPopular: true,
      imageUrl: '/images/aquadetrim.jpg',
      composition:
        '1 мл (около 30 капель) содержит 15 000 МЕ колекальциферола (витамина D3). 1 капля содержит около 500 МЕ витамина D3. Вспомогательные компоненты: макрогола глицерилрицинолеат, сахароза, вода очищенная.',
      indications:
        'Профилактика и лечение дефицита витамина D3, поддерживающая терапия остеопороза в составе комбинированного лечения.',
      dosage:
        'Капли растворяют в ложке жидкости. Профилактическая доза для взрослых — 1–2 капли (500–1000 МЕ) в сутки; точный режим подбирает врач по уровню 25(OH)D.',
      contraindications:
        'Гипервитаминоз D, гиперкальциемия, гиперкальциурия, мочекаменная болезнь при повышенном выведении кальция, тяжёлая почечная недостаточность.',
      storage:
        'Хранить при температуре от 5 °C до 25 °C в защищённом от света месте.',
      categoryId: categoryMap.get('vitamins'),
    },
    {
      title: 'Мезим Форте 10000 ЕД № 20 табл кишечнорастворимых',
      sku: 'MED-1004',
      price: '2340.00',
      stock: 19,
      isPopular: true,
      imageUrl: '/images/mezim-forte.jpg',
      composition:
        '1 таблетка содержит панкреатин с минимальной липолитической активностью 10 000 ЕД ЕФ, амилазной — 7500 ЕД ЕФ, протеазной — 375 ЕД ЕФ.',
      indications:
        'Недостаточность внешнесекреторной функции поджелудочной железы (хронический панкреатит, состояние после резекции), дискомфорт после употребления тяжёлой или жирной пищи.',
      dosage:
        'Внутрь перед едой или во время еды, проглатывая целиком и запивая водой. Обычная доза — 1–2 таблетки на приём пищи.',
      contraindications:
        'Острый панкреатит или обострение хронического панкреатита, индивидуальная непереносимость компонентов свиного происхождения.',
      storage:
        'Хранить при температуре не выше 30 °C в сухом месте, недоступном для детей.',
      categoryId: categoryMap.get('gastro'),
    },
  ];

  for (const prod of productsData) {
    await prisma.product.upsert({
      where: { sku: prod.sku },
      update: {
        title: prod.title,
        price: prod.price,
        stock: prod.stock,
        isPopular: prod.isPopular,
        imageUrl: prod.imageUrl,
        composition: prod.composition,
        indications: prod.indications,
        dosage: prod.dosage,
        contraindications: prod.contraindications,
        storage: prod.storage,
        categoryId: prod.categoryId,
      },
      create: prod,
    });
  }

  console.log('Seed completed successfully.');
}

main()
  .catch((err) => {
    console.error('Seed error:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
