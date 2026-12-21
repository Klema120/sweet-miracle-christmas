import type { Business } from '../types/business'

const packaging = ['Крафтовая коробка', 'Красная коробка с лентой']
const deadline = '2026-12-28T18:00:00+03:00'
const timeZone = 'Europe/Moscow'
export const endLabel = new Intl.DateTimeFormat('ru-RU', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  timeZone,
  timeZoneName: 'short',
}).format(new Date(deadline))

export const business: Business = {
  name: 'Сладкое чудо',
  logo: 'logo.svg',
  collection: 'Новогодняя коллекция',
  headline: ['Подарите', 'близким', 'сладкое чудо'],
  description: 'Имбирные пряники, шоколад и праздничные наборы для тех, кого хочется порадовать.',
  palette: {
    red: '#B91C32',
    forest: '#123D2C',
    dark: '#081F16',
    gold: '#D4AF37',
    cream: '#FFF5E1',
    white: '#FFFFFF',
  },
  demo: true,
  sections: {
    countdown: true,
    certificates: true,
    delivery: true,
    faq: true,
    three: true,
    sound: true,
  },
  seo: {
    title: 'Сладкое чудо | Новогодние подарки и десерты',
    description:
      'Демонстрационный каталог кондитерской. Выберите новогодние сладости, упаковку и добавьте личное поздравление.',
    image: 'images/premium.webp',
    noindex: true,
  },
  contacts: {},
  legal: [],
  promotions: [],
  deadline,
  timeZone,
  categories: [
    { id: 'all', name: 'Все товары' },
    { id: 'sets', name: 'Подарочные наборы' },
    { id: 'cakes', name: 'Торты' },
    { id: 'cookies', name: 'Пряники' },
    { id: 'cocoa', name: 'Шоколад' },
    { id: 'cupcakes', name: 'Капкейки' },
  ],
  products: [
    {
      id: 'gingerbread',
      name: 'Имбирные пряники',
      category: 'cookies',
      price: 690,
      image: 'gingerbread.webp',
      description: 'Пряные ёлочки, звёзды и человечки в белой глазури.',
      details:
        'Тонкие узоры из сахарной глазури и тёплый аромат корицы. Подойдут к чаю или в качестве небольшого подарка.',
      ingredients: 'Пшеничная мука, мёд, имбирь, корица, сливочное масло, яйца, сахарная глазурь.',
      available: true,
      packaging,
    },
    {
      id: 'cupcakes',
      name: 'Новогодние капкейки',
      category: 'cupcakes',
      price: 890,
      image: 'cupcakes.webp',
      description: 'Ванильные кексы с кремовыми ёлочками и ягодами.',
      details:
        'Внутри мягкого бисквита прячется ягодная начинка. Сверху шапочка из сливочного крема с сахарными бусинами.',
      ingredients: 'Мука, яйца, сахар, сливочный сыр, ваниль, сливки, ягодное пюре.',
      available: true,
      packaging,
    },
    {
      id: 'chocolate',
      name: 'Подарочный набор шоколада',
      category: 'cocoa',
      giftSet: true,
      price: 1290,
      image: 'chocolate.webp',
      description: 'Ассорти конфет из тёмного и молочного шоколада.',
      details: 'В одной коробке собраны конфеты с нежным ганашем, карамелью и ореховым пралине.',
      ingredients: 'Какао тёртое, масло какао, сухое молоко, сахар, сливки, фундук.',
      available: true,
      packaging,
    },
    {
      id: 'bento',
      name: 'Новогодний бенто-торт',
      category: 'cakes',
      price: 1490,
      image: 'bento.webp',
      description: 'Мини-торт со сливочным кремом и ягодной прослойкой.',
      details:
        'Ванильные коржи с тонким слоем ягодного конфи. Кремовая ёлочка и красные ягоды украшают верх торта.',
      ingredients: 'Пшеничная мука, яйца, сливочный сыр, сахар, сливки, ягоды.',
      available: true,
      packaging,
    },
    {
      id: 'family',
      name: 'Семейный набор сладостей',
      category: 'sets',
      price: 1990,
      image: 'family.webp',
      description: 'Пряники, леденцы и шоколад к семейному чаепитию.',
      details:
        'За общим столом каждый найдёт своё угощение. В наборе есть расписное печенье, карамельные трости и конфеты.',
      ingredients: 'Пряничное тесто, глазурь, шоколад, карамель, маршмеллоу.',
      available: true,
      packaging,
    },
    {
      id: 'premium',
      name: 'Премиальный подарочный бокс',
      category: 'sets',
      price: 2990,
      image: 'premium.webp',
      description: 'Миндальные пирожные макарон и конфеты с пралине.',
      details:
        'Праздничный бокс с хрупкими миндальными пирожными, ягодной начинкой и шоколадным ассорти.',
      ingredients: 'Миндальная мука, яичный белок, сахар, шоколад, сливки, ягодное пюре, фундук.',
      available: true,
      packaging: [...packaging].reverse(),
    },
  ],
  certificates: {
    values: [1000, 2000, 3000],
    name: 'Подарочный сертификат',
    packaging: 'Подарочный конверт',
    description:
      'Пусть близкие сами выберут любимые сладости. Выберите номинал сертификата и добавьте его к заказу.',
  },
  delivery: {
    methods: [
      { name: 'Доставка', details: 'Район, время и стоимость доставки согласуйте с кондитерской.' },
      {
        name: 'Самовывоз',
        cost: 0,
        details: 'Место и время получения уточните при подтверждении заказа.',
      },
    ],
    preparation: 'Срок зависит от десерта и количества порций.',
    preorder: 'Уточните дату приготовления и дождитесь подтверждения от кондитерской.',
  },
  faq: [
    {
      question: 'Как оформить заказ?',
      answer:
        'Добавьте товары в корзину, выберите способ получения и нажмите «Сформировать заказ». Скопируйте получившийся текст.',
    },
    {
      question: 'Можно ли изменить состав набора?',
      answer:
        'В каталоге показаны готовые наборы. Возможность замены отдельных сладостей уточните у кондитера до оформления.',
    },
    {
      question: 'Можно ли добавить поздравление?',
      answer:
        'Откройте карточку товара и напишите пожелание в поле «Поздравление». Для разных получателей добавьте товар в корзину по отдельности.',
    },
    {
      question: 'Как получить заказ?',
      answer:
        'Выберите один из доступных способов в корзине. Точный адрес и время получения согласуйте при подтверждении.',
    },
    {
      question: 'Когда заканчивается приём новогодних заказов?',
      answer: 'Приём заказов заканчивается ' + endLabel + '.',
    },
    {
      question: 'Как узнать состав и информацию об аллергенах?',
      answer:
        'Состав указан в карточке десерта. При аллергии обязательно уточните ингредиенты и возможные следы аллергенов у производителя.',
    },
  ],
}
