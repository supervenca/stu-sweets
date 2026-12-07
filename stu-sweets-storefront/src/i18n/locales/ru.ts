// Source language: texts are taken from the Figma screens (designed in Russian).
// en.ts and bg.ts must have exactly the same keys — TypeScript checks it via the
// `Translation` type. Plural keys use i18next suffixes: _one / _few / _many / _other
// (Russian needs all four; English and Bulgarian only _one / _other).

export const ru = {
  common: {
    home: 'Главная',
    addToCart: 'В корзину',
    addToCartFor: 'В корзину за {{price}}',
    priceFrom: 'от {{price}}',
    yes: 'Да',
    no: 'Нет',
    remove: 'Удалить',
    optional: 'необязательно',
    continueShopping: 'Продолжить покупки',
    toHome: 'На главную',
    loadingProducts: 'Загрузка товаров…',
    underConstruction: 'Страница в разработке',
    quantity: 'Количество',
    decreaseQuantity: 'Уменьшить количество',
    increaseQuantity: 'Увеличить количество',
  },
  header: {
    deliveryAndPayment: 'Доставка и оплата',
    cart: 'Корзина',
    language: 'Язык',
    menu: 'Меню',
  },
  footer: {
    workingHours: 'Рабочее время',
    contacts: 'Контакты',
    phoneWhatsapp: 'Телефон / WhatsApp',
    faq: 'FAQ',
    terms: 'Условия использования',
    delivery: 'Доставка и оплата',
    privacy: 'Политика конфиденциальности',
    legal: 'Юридическая информация',
    hours: 'Пн–Вс: 10:00–20:00',
    navigation: 'Информация',
    copyright: '© {{year}} Stu Sweets. Все права защищены.',
  },
  home: {
    bestsellers: 'Бестселлеры',
    bestsellersSubtitle:
      'Десерты, которые чаще всего выбирают наши гости для главных событий сезона.',
  },
  catalog: {
    title: 'Каталог',
  },
  product: {
    title: 'Товар',
    sizeAndFlavor: 'Размер и начинка',
    size: 'Размер',
    flavor: 'Начинка',
    decoration: 'Оформление',
    cakeColor: 'Цвет торта',
    addInscription: 'Добавить надпись на торт',
    inscriptionText: 'Текст надписи',
    inscriptionPlaceholder: 'Например: С днём рождения!',
    inscriptionColor: 'Цвет надписи',
    orderDetails: 'Детали заказа',
    date: 'Дата',
    selectDate: 'Выберите дату',
    time: 'Время',
    selectTime: 'Выберите время',
    certificate: 'Сертификат',
    orderComment: 'Комментарий к заказу',
    commentPlaceholder: 'Ваши пожелания, надписи, особые детали…',
    dontForget: 'Не забудьте заказать',
  },
  // API size codes → customer-facing names (shared/utils/cakeSize.ts)
  cakeSizes: {
    SMALL: 'Бенто',
    MEDIUM: '8–10 кусков',
    LARGE: '16 кусков',
    XL: '22 куска',
  },
  cart: {
    title: 'Корзина',
    itemsInCart_one: 'В корзине {{count}} товар',
    itemsInCart_few: 'В корзине {{count}} товара',
    itemsInCart_many: 'В корзине {{count}} товаров',
    itemsInCart_other: 'В корзине {{count}} товара',
    size: 'Размер: {{value}}',
    flavor: 'Начинка: {{value}}',
    color: 'Цвет: {{value}}',
    inscription: 'Надпись: {{value}}',
    certificate: 'Сертификат: {{value}}',
    quantity: 'Количество: {{value}}',
    editOptions: 'Изменить параметры',
    pickup: 'Самовывоз',
    pickupHint: 'Проверьте дату и время получения заказа.',
    summaryTitle: 'Ваш заказ',
    items: 'Товары ({{count}})',
    total: 'Итого',
    toCheckout: 'Перейти к оформлению',
    nextStepHint: 'Контактные данные и подтверждение заказа — на следующем шаге.',
  },
  checkout: {
    title: 'Оформление заказа',
    contactDetails: 'Контактные данные',
    name: 'Имя',
    namePlaceholder: 'Введите имя',
    phone: 'Телефон',
    phonePlaceholder: 'Введите телефон',
    email: 'Email',
    emailPlaceholder: 'Введите email',
    comment: 'Комментарий',
    pickupSummary: 'Самовывоз · {{date}} · {{time}}',
    changeDateTime: 'Изменить дату и время',
    payment: 'Оплата',
    paymentHint: 'Реквизиты для оплаты придут на электронную почту после оформления заказа.',
    // <terms> / <privacy> are replaced with links via the <Trans> component
    consent:
      'Я ознакомлен(а) и согласен(а) с <terms>Условиями использования</terms> и <privacy>Политикой конфиденциальности</privacy>.',
    submit: 'Подтвердить заказ',
  },
  orderConfirmation: {
    breadcrumb: 'Заказ оформлен',
    title: 'Спасибо! Заказ оформлен',
    orderNumber: 'Заказ № {{number}}',
  },
  pages: {
    delivery: 'Доставка и оплата',
    about: 'О нас',
    privacy: 'Политика конфиденциальности',
    terms: 'Условия использования',
    faq: 'FAQ',
    feedback: 'Обратная связь',
    contacts: 'Контакты',
    legal: 'Юридическая информация',
    notFound: 'Страница не найдена',
    notFoundHint: 'Возможно, ссылка устарела или в адресе опечатка.',
  },
}

type OnlySomeLangsPlural = `${string}_few` | `${string}_many`

/**
 * Shape every translation must follow: same keys as `ru`, all values strings.
 * `_few` / `_many` plural forms are optional — they exist only in Russian.
 */
export type Translation<T = typeof ru> = {
  [K in keyof T as K extends OnlySomeLangsPlural ? never : K]: T[K] extends string
    ? string
    : Translation<T[K]>
} & {
  [K in keyof T as K extends OnlySomeLangsPlural ? K : never]?: string
}
