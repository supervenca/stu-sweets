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
    close: 'Закрыть',
    loadError: 'Не удалось загрузить данные. Проверьте подключение и попробуйте ещё раз.',
    retry: 'Повторить',
    breadcrumbs: 'Вы здесь',
    previous: 'Назад',
    next: 'Вперёд',
    loading: 'Загрузка…',
    goToCart: 'Перейти в корзину',
    cancel: 'Отмена',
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
    // Banner text is fixed on the storefront; only the image comes from the admin (2026-12-02)
    heroTitle: 'Специальное\nпредложение',
    heroText: 'Индивидуальные торты и десерты ручной работы —\nдля событий, которые заслуживают тишины и вкуса, а не суеты',
    heroCta: 'Сделать заказ',
    slide: 'Слайд {{current}} из {{total}}',
    map: 'Карта: как нас найти',
    bestsellers: 'Бестселлеры',
    bestsellersSubtitle:
      'Десерты, которые чаще всего выбирают наши гости для главных событий сезона.',
  },
  contacts: {
    pickupAddress: 'ж.к. Стрелбище, ул. „Котленски проход“ 20, 1408 София',
  },
  catalog: {
    title: 'Каталог',
    categories: 'Категории',
    empty: 'В этой категории пока нет товаров.',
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
    sizeGuideLink: 'Как выбрать размер?',
    addedTitle: 'Товар добавлен в корзину',
    photoOf: 'фото {{current}} из {{total}}',
    previousPhoto: 'Предыдущее фото',
    nextPhoto: 'Следующее фото',
    inscriptionRequired: 'Введите текст надписи или снимите галочку',
    saveChanges: 'Сохранить изменения',
    notAvailable: 'Этот торт пока нельзя заказать на сайте. Напишите нам — поможем с заказом.',
  },
  // Size guide modal («Как выбрать размер?»)
  sizeGuide: {
    title: 'Размеры тортов',
    dimensions: 'Диаметр {{diameter}} см · высота {{height}} см',
    ok: 'Понятно',
    cm: '{{value}} см',
    cmUnit: 'см',
  },
  // Size names in the size guide (chips show cakeSizes)
  cakeSizeNames: {
    SMALL: 'Бенто',
    MEDIUM: 'Средний',
    LARGE: 'Большой',
    XL: 'На большую компанию',
  },
  // Size chips on the product page: number of pieces (RU куски, BG парчета, EN servings — decided 2026-12-08).
  // API codes: shared/utils/cakeSize.ts
  cakeSizes: {
    SMALL: '2–3 куска',
    MEDIUM: '8–10 кусков',
    LARGE: '16 кусков',
    XL: '22 куска',
  },
  pickup: {
    availableTimes: 'Доступное время самовывоза',
    chooseAvailableDate: 'Выберите доступную дату',
    dateRequired: 'Выберите дату самовывоза',
    timeRequired: 'Выберите время самовывоза',
    dateUnavailable: 'Эта дата больше недоступна — выберите другую',
    previousMonth: 'Предыдущий месяц',
    nextMonth: 'Следующий месяц',
    otherDateTitle: 'В корзине заказ на другую дату',
    otherDateText: 'В корзине уже есть заказ на {{date}}. Чтобы заказать торт на другую дату, оформите его отдельным заказом.',
    timeConflictTitle: 'Какое время самовывоза оставить?',
    timeConflictText: 'В корзине уже есть торт на {{date}}, {{time}}. Весь заказ забирают за один раз — выберите время для всего заказа. Его можно будет поменять при оформлении.',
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
    comment: 'Комментарий: {{value}}',
    empty: 'В корзине пока ничего нет',
    emptyHint: 'Загляните в каталог — там торты и десерты на любой повод.',
    removeQuestion: 'Вы точно хотите удалить товар?',
    removeItem: 'Удалить: {{name}}',
    unavailable: 'Этот товар больше недоступен. Удалите его, чтобы оформить заказ.',
    optionsChanged: 'Варианты этого торта изменились. Выберите параметры заново.',
    fixProblems: 'В корзине есть товары, которые нельзя заказать. Удалите их или измените параметры.',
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
    // Order Summary → «Pickup slot»
    pickupSlotDate: 'Самовывоз · {{date}}',
    pickupSlotTime: '{{time}} · София',
    pickupNotSelected: 'Самовывоз · дата и время не выбраны',
    pickupRequired: 'Выберите дату и время самовывоза',
    // Checkout / Edit pickup
    editPickupText: 'Проверьте дату и время получения заказа',
    save: 'Сохранить',
    nameRequired: 'Введите имя',
    phoneRequired: 'Введите телефон',
    phoneInvalid: 'Введите номер полностью, например +359 88 123 4567',
    emailRequired: 'Введите email',
    emailInvalid: 'Проверьте email, например anna@example.com',
    consentRequired: 'Чтобы оформить заказ, примите условия',
    backToCart: 'Вернуться в корзину',
    // Line comments from the product page, merged into the order comment
    itemComments: 'Комментарии к товарам:',
    // «Ошибка оформления заказа»
    errorTitle: 'Не удалось оформить заказ',
    errorText: 'Проверьте данные и попробуйте ещё раз.',
    errorNetwork: 'Не удалось связаться с сервером. Проверьте подключение и попробуйте ещё раз.',
    errorTooMany: 'Слишком много заказов за короткое время. Попробуйте позже или позвоните нам: {{phone}}.',
    errorContactUs: 'Оформить этот заказ на сайте не получилось. Позвоните или напишите нам: {{phone}}.',
    errorPickupNotice: 'При повторной попытке проверьте доступность выбранного времени.',
    orderData: 'Данные заказа',
    backToCheckout: 'Вернуться к оформлению',
  },
  orderConfirmation: {
    breadcrumb: 'Заказ оформлен',
    title: 'Спасибо! Заказ оформлен',
    orderNumber: 'Заказ № {{number}}',
    nextSteps: 'Мы проверим заказ и пришлём подтверждение и реквизиты для оплаты на {{email}}.',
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
