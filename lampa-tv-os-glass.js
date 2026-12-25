/* Lampa tvOS Glass — experimental adaptation of AppleTV AgNative NG v0.4.3.
 * Original: https://github.com/Llowmikee/AppleTVAGNativeNG/tree/v0.4.3
 * Original authors retained in PLUGIN_AUTHORS. No upstream license identified.
 */
(function () {
  'use strict';

  const PLUGIN_GUARD_KEY = '__LAMPAGLASS_TEST_TOPNAV__';

  function canBootPlugin() {
    if (typeof window === 'undefined') return false;
    if (window[PLUGIN_GUARD_KEY]) return false;
    window[PLUGIN_GUARD_KEY] = true;
    return true;
  }

  const AGNATIVE_KEYS = {
    STYLE_ID: 'appletv-agnative-topnav-style',
    BODY_CLASS: 'appletv-agnative-topnav',
    CLOCK_ID: 'agnative-topnav-clock',
    TMDB_KEY: '4ef0d7355d9ffb5151e987764708ce96',
    ENABLE_KEY: 'appletv_agnative_topnav_enabled',
    GLARE_KEY: 'appletv_agnative_topnav_glare_enabled',
    CARD_ANIM_KEY: 'appletv_agnative_card_anim',
    CARD_ANIM_ATTR: 'data-agnative-card-anim',
    CARD_ANIM_ORBIT_KEY: 'appletv_agnative_card_anim_orbit',
    TOPNAV_ITEMS_KEY: 'appletv_agnative_topnav_items',
    FONT_SIZE_KEY: 'appletv_agnative_font_size',
    UI_LANG_KEY: 'appletv_agnative_ui_lang',
    BACKDROP_KEY: 'appletv_agnative_backdrop',
    BADGE_KEY: 'appletv_agnative_badge',
    RATING_KEY: 'appletv_agnative_rating',
    RATING_STYLE_KEY: 'appletv_agnative_rating_style',
    CATEGORY_SIZE_KEY: 'appletv_agnative_category_size',
    CARD_SIZE_KEY: 'appletv_agnative_card_size',
    CLOCK_SECONDS_KEY: 'appletv_agnative_clock_seconds',

    PERF_MODE_KEY: 'appletv_agnative_perf_mode',
    FOCUS_BG_QUALITY_KEY: 'appletv_agnative_focus_bg_quality',
    FOCUS_BG_PROFILE_KEY: 'appletv_agnative_focus_bg_profile',
    SETTINGS_COMPONENT: 'agnative',
    TOPNAV_SETTINGS_COMPONENT: 'agnative_topnav',
    GLARE_CLASS: 'appletv-agnative-topnav-glare',
    FONT_SIZE_ATTR: 'data-agnative-font',
    BACKDROP_ATTR: 'data-agnative-backdrop',
    BADGE_ATTR: 'data-agnative-badge',
    RATING_ATTR: 'data-agnative-rating',
    RATING_STYLE_ATTR: 'data-agnative-rating-style',
    CATEGORY_SIZE_ATTR: 'data-agnative-category',
    CARD_SIZE_ATTR: 'data-agnative-card-size',
    LOGO_SIZE_KEY: 'appletv_agnative_logo_size',
    LOGO_SIZE_ATTR: 'data-agnative-logo-size',
    CACHE_SIZE_KEY: 'appletv_agnative_cache_size',
    POSTER_QUALITY_KEY: 'appletv_agnative_poster_quality',
    PERF_ATTR: 'data-agnative-perf',
    FLEX_GAP_ATTR: 'data-agnative-flex-gap',
    OVERLAY_ALIGN_KEY: 'appletv_agnative_overlay_align',
    OVERLAY_ALIGN_ATTR: 'data-agnative-overlay-align',
    CARD_IMAGE_MODE_KEY: 'appletv_agnative_card_image_mode',
    CARD_IMAGE_MODE_ATTR: 'data-agnative-card-image-mode',
    LOGO_TITLE_KEY: 'appletv_agnative_logo_title_fallback',















    TOPNAV_SIZE_KEY: 'appletv_agnative_topnav_size',
    TOPNAV_SIZE_ATTR: 'data-agnative-topnav-size',
    LEFTDOCK_HIDE_SERVICE_KEY: 'appletv_agnative_leftdock_hide_service',
    SETTINGS_HIDE_KEY: 'appletv_agnative_settings_hide',
    SETTINGS_HIDE_COMPONENT: 'agnative_settings_hide'
  };

  const PLUGIN_VERSION = '0.8.65 (бета)';
  const PLUGIN_AUTHORS = 'llowmikee, nrsua, gwynnbleiidd, arabianq, ang3el7z, dimir96';
  const PLUGIN_UPSTREAM = 'Llowmikee/AppleTVAGNativeNG';

  const ru = {
    nav_feed: 'Лента',
    badge_movie: 'ФИЛЬМ', badge_tv: 'СЕРИАЛ',
    set_about_version: 'Версия',
    set_focus_bg_quality: 'Качество фонового изображения',
    set_focus_bg_quality_desc: 'Разрешение фона при фокусе на карточке. Смена режима производительности снова выбирает качество автоматически.',
    val_focus_bg_original: 'Оригинал', val_focus_bg_medium: 'Средний', val_focus_bg_low: 'Низкий',
    set_main_title: 'Основные настройки',
    set_enable_name: 'Lampa tvOS Glass',
    set_enable_desc: 'Включает и выключает плагин',
    set_card_anim_name: 'Анимация карточек',
    set_card_anim_desc: 'Эффект при наведении/фокусе на карточку',
    val_card_anim_off: 'Выключено',
    val_card_anim_veoveo: 'Наклон veoveo.ru (arabian_q)',
    val_card_anim_appletv: 'DepthTV (based on marcreichel)',
    set_card_anim_orbit_name: 'Авто-анимация на ТВ',
    set_card_anim_orbit_desc: 'На сфокусированной карточке имитировать круговое движение',
    set_topnav_name: 'Пункты верхней панели', set_topnav_desc: 'Меню вверху страницы',
    set_topnav_title: 'Пункты верхней панели',
    set_topnav_item_desc: 'Пункт menu_list: ',
    set_font_size_name: 'Размер шрифта',
    set_font_size_desc: 'Масштаб текста',
    set_ui_lang_desc: 'Язык плагина',
    val_on: 'Включить', val_off: 'Выключить',
    val_hide: 'Скрыть',
    val_auto: 'Автоматически',
    val_size_xs: 'Мелкий', val_size_sm: 'Маленький',
    val_size_md: 'Обычный', val_size_lg: 'Крупный', val_size_xl: 'Огромный',
    val_rating_color: 'Цветной', val_rating_mono: 'Монохромный',
    set_backdrop_name: 'Горизонтальные карточки медиаконтента',
    set_backdrop_desc: 'Горизонтальные — 3 ряда, вертикальные — 2 ряда. После переключения плотность можно изменить вручную.',
    set_badge_name: 'Бейдж «Фильм/Сериал»',
    set_badge_desc: 'Бейдж в левом верхнем углу карточки',
    set_rating_desc: 'Показывать оценку в правом верхнем углу карточки',
    set_rating_style_name: 'Стиль рейтинга TMDB',
    set_rating_style_desc: 'Цветной или монохромный стиль рейтинга tmdb',
    set_reset_name: 'Сбросить настройки',
    set_reset_desc: 'Вернуть все параметры плагина к значениям по умолчанию',
    set_reset_done: 'Настройки Lampa tvOS Glass сброшены',
    set_category_size_name: 'Размер названий категорий',
    set_category_size_desc: 'Заголовки полок (Популярное, Новинки и т.д.)',
    set_card_size_name: 'Плотность каталога',
    set_card_size_desc: 'Размер карточек, надписей и заголовков под экран. Ручной выбор плотности не меняет ориентацию карточек.',
    val_density_2: '2 ряда — крупно',
    val_density_3: '3 ряда — стандарт',
    val_density_4: '4 ряда — компактно',
    val_density_manual: 'Ручной:',
    set_card_rows_name: 'Строк на экране',
    set_card_rows_desc: 'В режиме «Авто»: целевое число обычных рядов. Ширина определяет число карточек.',
    set_logo_size_name: 'Размер логотипа фильма',
    set_logo_size_desc: 'Максимальная ширина логотипа на карточке относительно карточки медиаконтента',
    set_clock_seconds_name: 'Секунды в часах',
    set_clock_seconds_desc: 'Показывать секунды рядом с часами в шапке',


    val_unlimited: 'Без ограничений',
    set_cache_size_name: 'Размер кеша изображений',
    set_cache_size_desc: 'Максимальный объём изображений в локальном кеше. При превышении удаляются самые старые записи',
    set_poster_quality_name: 'Качество постеров',
    set_poster_quality_desc: 'Разрешение изображений постеров с TMDB',
    set_overlay_align_name: 'Выравнивание подписи карточки',
    set_overlay_align_desc: 'Горизонтальное выравнивание названия и метаданных на карточке',
    val_overlay_align_start: 'По левому краю',
    val_overlay_align_center: 'По центру',
    val_overlay_align_end: 'По правому краю',
    set_section_cards: 'Карточки',
    set_section_text: 'Текст и шрифты',
    set_section_clock: 'Часы',
    set_section_data: 'Данные',
    set_card_image_mode_name: 'Тип изображения карточки',
    set_card_image_mode_desc: 'Бекдроп + логотип или постер без логотипа',
    val_card_image_backdrop: 'Бекдроп + Логотип',
    val_card_image_poster: 'Постер',
    set_logo_title_name: 'Название на локальном языке',
    set_logo_title_desc: 'Показывать перевод названия на постерах иностранных фильмов и сериалов',




























    val_sec_short: 'сек',

    set_section_beta: 'Beta - функции',
    set_section_topnav: 'Верхняя панель',

    set_section_logos: 'Логотипы и постеры',
    set_scale_player_name: 'Масштаб интерфейса плеера',
    set_scale_torrents_name: 'Масштаб списка торрентов',
    set_scale_episodes_name: 'Масштаб списка серий и файлов',
    set_topnav_size_name: 'Размер верхней панели',
    set_topnav_size_desc: 'Масштаб панели сверху (пункты меню, иконки, часы)',
    nav_reload: 'Перезагрузить Lampa',
    nav_menu: 'Открыть меню',
    set_topnav_position: 'Позиция',
    set_settings_hide_name: 'Скрыть разделы настроек',
    set_settings_hide_desc: 'Выбрать какие разделы верхнего уровня скрыть в настройках Lampa',
    set_settings_hide_title: 'Скрыть разделы',
    set_settings_hide_item_desc: 'Скрыть этот раздел из главных настроек Lampa'
  };

  const en = {
    nav_feed: 'Feed',
    badge_movie: 'MOVIE', badge_tv: 'TV SHOW',
    set_about_version: 'Version',
    set_focus_bg_quality: 'Background image quality',
    set_focus_bg_quality_desc: 'Background resolution when focusing a card. Changing the performance mode selects quality again.',
    val_focus_bg_original: 'Original', val_focus_bg_medium: 'Medium', val_focus_bg_low: 'Low',
    set_main_title: 'Main settings',
    set_enable_name: 'Lampa tvOS Glass',
    set_enable_desc: 'Enables and disables the plugin',
    set_card_anim_name: 'Card animation',
    set_card_anim_desc: 'Effect on card hover / focus',
    val_card_anim_off: 'Off',
    val_card_anim_veoveo: 'veoveo.ru tilt (arabian_q)',
    val_card_anim_appletv: 'DepthTV (based on marcreichel)',
    set_card_anim_orbit_name: 'Auto animation on TV',
    set_card_anim_orbit_desc: 'Simulate a circular motion on the focused card',
    set_topnav_name: 'Top navigation items', set_topnav_desc: 'Top page menu',
    set_topnav_title: 'Top navigation items',
    set_topnav_item_desc: 'menu_list item: ',
    set_font_size_name: 'Font size',
    set_font_size_desc: 'Text scale',
    set_ui_lang_desc: 'Plugin language',
    val_on: 'Enable', val_off: 'Disable',
    val_hide: 'Hide',
    val_auto: 'Auto',
    val_size_xs: 'Extra small', val_size_sm: 'Small',
    val_size_md: 'Normal', val_size_lg: 'Large', val_size_xl: 'Extra large',
    val_rating_color: 'Colored', val_rating_mono: 'Monochrome',
    set_backdrop_name: 'Landscape media cards',
    set_backdrop_desc: 'If enabled shows landscape cards, if disabled shows portrait cards',
    set_badge_name: '"Movie/TV" badge',
    set_badge_desc: 'Badge in the top-left corner of the card',
    set_rating_desc: 'Show score in the top-right corner of the card',
    set_rating_style_name: 'TMDB rating style',
    set_rating_style_desc: 'Colored or monochrome tmdb rating style',
    set_reset_name: 'Reset settings',
    set_reset_desc: 'Restore all plugin options to defaults',
    set_reset_done: 'Lampa tvOS Glass settings reset',
    set_category_size_name: 'Category title size',
    set_category_size_desc: 'Section titles (Popular, New, etc.)',
    set_card_size_name: 'Catalog density',
    set_card_size_desc: 'Automatically scales cards, labels and headings to the screen. Three rows recommended.',
    val_density_2: '2 rows — large',
    val_density_3: '3 rows — standard',
    val_density_4: '4 rows — compact',
    val_density_manual: 'Manual:',
    set_card_rows_name: 'Rows on screen',
    set_card_rows_desc: 'Auto mode: target number of ordinary rows. Width determines the number of cards.',
    set_logo_size_name: 'Movie logo size',
    set_logo_size_desc: 'Maximum logo width relative to the media card',
    set_clock_seconds_name: 'Seconds in clock',
    set_clock_seconds_desc: 'Show seconds next to the header clock',


    val_unlimited: 'Unlimited',
    set_cache_size_name: 'Image cache size',
    set_cache_size_desc: 'Maximum size of locally cached images. Oldest entries are removed when the limit is exceeded',
    set_poster_quality_name: 'Poster quality',
    set_poster_quality_desc: 'Resolution of poster images from TMDB',
    set_overlay_align_name: 'Card overlay alignment',
    set_overlay_align_desc: 'Horizontal alignment of title and metadata on the card',
    val_overlay_align_start: 'Left',
    val_overlay_align_center: 'Center',
    val_overlay_align_end: 'Right',
    set_section_cards: 'Cards',
    set_section_text: 'Text & Fonts',
    set_section_clock: 'Clock',
    set_section_data: 'Data',
    set_card_image_mode_name: 'Card image type',
    set_card_image_mode_desc: 'Backdrop + logo or poster without logo',
    val_card_image_backdrop: 'Backdrop + Logo',
    val_card_image_poster: 'Poster',
    set_logo_title_name: 'Local language title',
    set_logo_title_desc: 'Show translated titles on posters of foreign films and series',




























    val_sec_short: 'sec',

    set_section_beta: 'Beta features',
    set_section_topnav: 'Top navigation',

    set_section_logos: 'Logos and posters',
    set_scale_player_name: 'Player interface scale',
    set_scale_torrents_name: 'Torrent results scale',
    set_scale_episodes_name: 'Episode and file list scale',
    set_topnav_size_name: 'Top navigation size',
    set_topnav_size_desc: 'Scale of the top navigation bar (menu items, icons, clock)',
    nav_reload: 'Reload Lampa',
    nav_menu: 'Open menu',
    set_topnav_position: 'Position',
    set_settings_hide_name: 'Hide settings sections',
    set_settings_hide_desc: 'Choose which top-level sections to hide in Lampa settings',
    set_settings_hide_title: 'Hide sections',
    set_settings_hide_item_desc: 'Hide this section from main Lampa settings'
  };

  const uk = {
    nav_feed: 'Стрічка',
    badge_movie: 'ФІЛЬМ', badge_tv: 'СЕРІАЛ',
    set_about_version: 'Версія',
    set_focus_bg_quality: 'Якість фонового зображення',
    set_focus_bg_quality_desc: 'Роздільна здатність фону при фокусі на картці. Зміна режиму продуктивності знову вибирає якість.',
    val_focus_bg_original: 'Оригінал', val_focus_bg_medium: 'Середня', val_focus_bg_low: 'Низька',
    set_main_title: 'Основні налаштування',
    set_enable_name: 'Lampa tvOS Glass',
    set_enable_desc: 'Вмикає та вимикає плагін',
    set_card_anim_name: 'Анімація карток',
    set_card_anim_desc: 'Ефект при наведенні/фокусі на картку',
    val_card_anim_off: 'Вимкнено',
    val_card_anim_veoveo: 'Нахил veoveo.ru (arabian_q)',
    val_card_anim_appletv: 'DepthTV (based on marcreichel)',
    set_card_anim_orbit_name: 'Авто-анімація на ТВ',
    set_card_anim_orbit_desc: 'На сфокусованій картці імітувати круговий рух',
    set_topnav_name: 'Пункти верхньої панелі', set_topnav_desc: 'Меню вгорі сторінки',
    set_topnav_title: 'Пункти верхньої панелі',
    set_topnav_item_desc: 'Пункт menu_list: ',
    set_font_size_name: 'Розмір шрифту',
    set_font_size_desc: 'Масштаб тексту',
    set_ui_lang_desc: 'Мова плагіна',
    val_on: 'Увімкнути', val_off: 'Вимкнути',
    val_hide: 'Приховати',
    val_auto: 'Автоматично',
    val_size_xs: 'Дрібний', val_size_sm: 'Малий',
    val_size_md: 'Звичайний', val_size_lg: 'Великий', val_size_xl: 'Величезний',
    val_rating_color: 'Кольоровий', val_rating_mono: 'Монохромний',
    set_backdrop_name: 'Горизонтальні картки медіаконтенту',
    set_backdrop_desc: 'Якщо опція увімкнена відображаються горизонтальні картки, якщо вимкнена то вертикальні',
    set_badge_name: 'Бейдж «Фільм/Серіал»',
    set_badge_desc: 'Бейдж у лівому верхньому куті картки',
    set_rating_desc: 'Показувати оцінку у правому верхньому куті картки',
    set_rating_style_name: 'Стиль рейтингу TMDB',
    set_rating_style_desc: 'Кольоровий або монохромний вигляд стилю рейтингу tmdb',
    set_reset_name: 'Скинути налаштування',
    set_reset_desc: 'Повернути всі параметри плагіна до значень за замовчуванням',
    set_reset_done: 'Налаштування Lampa tvOS Glass скинуто',
    set_category_size_name: 'Розмір назв категорій',
    set_category_size_desc: 'Заголовки поличок (Популярне, Новинки тощо)',
    set_card_size_name: 'Щільність каталогу',
    set_card_size_desc: 'Автоматично масштабує картки, написи та заголовки. Рекомендовано 3 ряди.',
    val_density_2: '2 ряди — великі',
    val_density_3: '3 ряди — стандарт',
    val_density_4: '4 ряди — компактні',
    val_density_manual: 'Ручний:',
    set_card_rows_name: 'Рядів на екрані',
    set_card_rows_desc: 'В авторежимі: кількість звичайних рядів. Ширина визначає число карток.',
    set_logo_size_name: 'Розмір логотипу фільму',
    set_logo_size_desc: 'Максимальна ширина логотипу на картці відносно картки медіаконтенту',
    set_clock_seconds_name: 'Секунди в годиннику',
    set_clock_seconds_desc: 'Показувати секунди поруч із годинником у шапці',


    val_unlimited: 'Без обмежень',
    set_cache_size_name: 'Розмір кешу зображень',
    set_cache_size_desc: 'Максимальний обсяг зображень у локальному кеші. При перевищенні видаляються найстаріші записи',
    set_poster_quality_name: 'Якість постерів',
    set_poster_quality_desc: 'Роздільна здатність зображень постерів з TMDB',
    set_overlay_align_name: 'Вирівнювання підпису картки',
    set_overlay_align_desc: 'Горизонтальне вирівнювання назви та метаданих на картці',
    val_overlay_align_start: 'Ліворуч',
    val_overlay_align_center: 'По центру',
    val_overlay_align_end: 'Праворуч',
    set_section_cards: 'Картки',
    set_section_text: 'Текст і шрифти',
    set_section_clock: 'Годинник',
    set_section_data: 'Дані',
    set_card_image_mode_name: 'Тип зображення картки',
    set_card_image_mode_desc: 'Бекдроп + логотип або постер без логотипу',
    val_card_image_backdrop: 'Бекдроп + Логотип',
    val_card_image_poster: 'Постер',
    set_logo_title_name: 'Назва на локальній мові',
    set_logo_title_desc: 'Показувати переклад назви на постерах іноземних фільмів і серіалів',




























    val_sec_short: 'сек',

    set_section_beta: 'Beta - функції',
    set_section_topnav: 'Верхня панель',

    set_section_logos: 'Логотипи та постери',
    set_scale_player_name: 'Масштаб інтерфейсу плеєра',
    set_scale_torrents_name: 'Масштаб списку торрентів',
    set_scale_episodes_name: 'Масштаб списку серій і файлів',
    set_topnav_size_name: 'Розмір верхньої панелі',
    set_topnav_size_desc: 'Масштаб панелі вгорі (пункти меню, іконки, годинник)',
    nav_reload: 'Перезавантажити Lampa',
    nav_menu: 'Відкрити меню',
    set_topnav_position: 'Позиція',
    set_settings_hide_name: 'Сховати розділи налаштувань',
    set_settings_hide_desc: 'Вибрати які розділи верхнього рівня сховати в налаштуваннях Lampa',
    set_settings_hide_title: 'Сховати розділи',
    set_settings_hide_item_desc: 'Сховати цей розділ з головних налаштувань Lampa'
  };

  const be = {
    nav_feed: 'Стужка',
    badge_movie: 'ФІЛЬМ', badge_tv: 'СЕРЫЯЛ',
    set_about_version: 'Версія',
    set_focus_bg_quality: 'Якасць фонавай выявы',
    set_focus_bg_quality_desc: 'Раздзяляльнасць фону пры фокусе на картцы. Змена рэжыму прадукцыйнасці зноў выбірае якасць.',
    val_focus_bg_original: 'Арыгінал', val_focus_bg_medium: 'Сярэдняя', val_focus_bg_low: 'Нізкая',
    set_main_title: 'Асноўныя налады',
    set_enable_name: 'Lampa tvOS Glass',
    set_enable_desc: 'Уключае і выключае плагін',
    set_card_anim_name: 'Анімацыя картак',
    set_card_anim_desc: 'Эфект пры навядзенні/фокусе на картку',
    val_card_anim_off: 'Выключана',
    val_card_anim_veoveo: 'Нахіл veoveo.ru (arabian_q)',
    val_card_anim_appletv: 'DepthTV (based on marcreichel)',
    set_card_anim_orbit_name: 'Аўта-анімацыя на ТВ',
    set_card_anim_orbit_desc: 'На сфакусаванай картцы імітаваць кругавы рух',
    set_topnav_name: 'Пункты верхняй панэлі', set_topnav_desc: 'Меню ўверсе старонкі',
    set_topnav_title: 'Пункты верхняй панэлі',
    set_topnav_item_desc: 'Пункт menu_list: ',
    set_font_size_name: 'Памер шрыфту',
    set_font_size_desc: 'Маштаб тэксту',
    set_ui_lang_desc: 'Мова плагіна',
    val_on: 'Уключыць', val_off: 'Выключыць',
    val_hide: 'Схаваць',
    val_auto: 'Аўтаматычна',
    val_size_xs: 'Дробны', val_size_sm: 'Маленькі',
    val_size_md: 'Звычайны', val_size_lg: 'Крупны', val_size_xl: 'Велізарны',
    val_rating_color: 'Каляровы', val_rating_mono: 'Манахромны',
    set_backdrop_name: 'Гарызантальныя карткі медыякантэнту',
    set_backdrop_desc: 'Калі опцыя ўключана адлюстроўваюцца гарызантальныя карткі, калі выключана то вертыкальныя',
    set_badge_name: 'Бэйдж «Фільм/Серыял»',
    set_badge_desc: 'Бэйдж у левым верхнім куце карткі',
    set_rating_desc: 'Паказваць ацэнку ў правым верхнім куце карткі',
    set_rating_style_name: 'Стыль рэйтынгу TMDB',
    set_rating_style_desc: 'Каляровы ці манахромны выгляд стылю рэйтынгу tmdb',
    set_reset_name: 'Скінуць налады',
    set_reset_desc: 'Вярнуць усе параметры плагіна да значэнняў па змаўчанні',
    set_reset_done: 'Налады Lampa tvOS Glass скінуты',
    set_category_size_name: 'Памер назваў катэгорый',
    set_category_size_desc: 'Загалоўкі паліц (Папулярнае, Навінкі і г.д.)',
    set_card_size_name: 'Шчыльнасць каталога',
    set_card_size_desc: 'Аўтаматычна маштабуе карткі, надпісы і загалоўкі. Рэкамендавана 3 рады.',
    val_density_2: '2 рады — буйна',
    val_density_3: '3 рады — стандарт',
    val_density_4: '4 рады — кампактна',
    val_density_manual: 'Ручны:',
    set_card_rows_name: 'Радкоў на экране',
    set_card_rows_desc: 'У аўтарэжыме: колькасць звычайных радкоў. Шырыня вызначае колькасць картак.',
    set_logo_size_name: 'Памер лагатыпа фільма',
    set_logo_size_desc: 'Максімальная шырыня лагатыпа на картцы адносна карткі медыякантэнту',
    set_clock_seconds_name: 'Секунды ў гадзінніку',
    set_clock_seconds_desc: 'Паказваць секунды побач з гадзіннікам у шапцы',


    val_unlimited: 'Без абмежаванняў',
    set_cache_size_name: 'Памер кэша выяў',
    set_cache_size_desc: 'Максімальны аб\'ём выяў у лакальным кэшы. Пры перавышэнні выдаляюцца самыя старыя запісы',
    set_poster_quality_name: 'Якасць постэраў',
    set_poster_quality_desc: 'Разрозненне выяў постэраў з TMDB',
    set_overlay_align_name: 'Выраўноўванне подпісу карткі',
    set_overlay_align_desc: 'Гарызантальнае выраўноўванне назвы і метададзеных на картцы',
    val_overlay_align_start: 'Па левым краі',
    val_overlay_align_center: 'Па цэнтры',
    val_overlay_align_end: 'Па правым краі',
    set_section_cards: 'Карткі',
    set_section_text: 'Тэкст і шрыфты',
    set_section_clock: 'Гадзіннік',
    set_section_data: 'Даныя',
    set_card_image_mode_name: 'Тып выявы карткі',
    set_card_image_mode_desc: 'Бэкдроп + лагатып ці постэр без лагатыпа',
    val_card_image_backdrop: 'Бэкдроп + Лагатып',
    val_card_image_poster: 'Постэр',
    set_logo_title_name: 'Назва на мясцовай мове',
    set_logo_title_desc: 'Паказваць пераклад назвы на постарах замежных фільмаў і серыялаў',




























    val_sec_short: 'сек',

    set_section_beta: 'Beta - функцыі',
    set_section_topnav: 'Верхняя панэль',

    set_section_logos: 'Лагатыпы і постэры',
    set_scale_player_name: 'Маштаб інтэрфейсу плэера',
    set_scale_torrents_name: 'Маштаб спіса торэнтаў',
    set_scale_episodes_name: 'Маштаб спіса серый і файлаў',
    set_topnav_size_name: 'Памер верхняй панэлі',
    set_topnav_size_desc: 'Маштаб верхняй панэлі (пункты меню, значкі, гадзіннік)',
    nav_reload: 'Перазагрузіць Lampa',
    nav_menu: 'Адкрыць меню',
    set_topnav_position: 'Пазіцыя',
    set_settings_hide_name: 'Схаваць раздзелы налад',
    set_settings_hide_desc: 'Выбраць якія раздзелы верхняга ўзроўню схаваць у наладах Lampa',
    set_settings_hide_title: 'Схаваць раздзелы',
    set_settings_hide_item_desc: 'Схаваць гэты раздзел з галоўных налад Lampa'
  };

  const GENRE_MAP_LOCALIZED = {
    ru: {
      28: 'Боевик', 12: 'Приключения', 16: 'Мультфильм', 35: 'Комедия', 80: 'Криминал',
      99: 'Документальный', 18: 'Драма', 10751: 'Семейный', 14: 'Фэнтези', 36: 'История',
      27: 'Ужасы', 10402: 'Музыка', 9648: 'Детектив', 10749: 'Мелодрама', 878: 'Фантастика',
      10770: 'Телефильм', 53: 'Триллер', 10752: 'Военный', 37: 'Вестерн', 10759: 'Боевик',
      10762: 'Детский', 10765: 'Фантастика', 10767: 'Ток-шоу'
    },
    en: {
      28: 'Action', 12: 'Adventure', 16: 'Animation', 35: 'Comedy', 80: 'Crime',
      99: 'Documentary', 18: 'Drama', 10751: 'Family', 14: 'Fantasy', 36: 'History',
      27: 'Horror', 10402: 'Music', 9648: 'Mystery', 10749: 'Romance', 878: 'Sci-Fi',
      10770: 'TV Movie', 53: 'Thriller', 10752: 'War', 37: 'Western', 10759: 'Action',
      10762: 'Kids', 10765: 'Sci-Fi', 10767: 'Talk'
    },
    uk: {
      28: 'Бойовик', 12: 'Пригоди', 16: 'Мультфільм', 35: 'Комедія', 80: 'Кримінал',
      99: 'Документальний', 18: 'Драма', 10751: 'Сімейний', 14: 'Фентезі', 36: 'Історичний',
      27: 'Жахи', 10402: 'Музика', 9648: 'Детектив', 10749: 'Мелодрама', 878: 'Фантастика',
      10770: 'Телефільм', 53: 'Трилер', 10752: 'Воєнний', 37: 'Вестерн', 10759: 'Бойовик',
      10762: 'Дитячий', 10765: 'Фантастика', 10767: 'Ток-шоу'
    },
    be: {
      28: 'Баявік', 12: 'Прыгоды', 16: 'Мультфільм', 35: 'Камедыя', 80: 'Крымінал',
      99: 'Дакументальны', 18: 'Драма', 10751: 'Сямейны', 14: 'Фэнтэзі', 36: 'Гісторыя',
      27: 'Жахі', 10402: 'Музыка', 9648: 'Дэтэктыў', 10749: 'Меладрама', 878: 'Фантастыка',
      10770: 'Тэлефільм', 53: 'Трылер', 10752: 'Вайсковы', 37: 'Вэстэрн', 10759: 'Баявік',
      10762: 'Дзіцячы', 10765: 'Фантастыка', 10767: 'Ток-шоу'
    }
  };

  const I18N = { ru, en, uk, be };
  const I18N_CODES = Object.keys(I18N);

  function hasI18nCode(code) {
    return I18N_CODES.indexOf(code) !== -1;
  }

  function registerI18nToLampa() {
    if (!window.Lampa || !Lampa.Lang || typeof Lampa.Lang.add !== 'function') return;
    if (window.__APPLETV_AGNATIVE_I18N_REGISTERED__) return;

    var payload = {};

    I18N_CODES.forEach(function (code) {
      var dict = I18N[code] || {};
      Object.keys(dict).forEach(function (key) {
        if (!payload[key]) payload[key] = {};
        payload[key][code] = dict[key];
      });
    });

    Lampa.Lang.add(payload);
    window.__APPLETV_AGNATIVE_I18N_REGISTERED__ = true;
  }

  // Only exceptional paths call this bridge. The optional diagnostics plugin
  // owns the journal and requests a snapshot only for a new incident.
  var glassSnapshot;
  function reportGlassIssue(site, error, data) {
    try {
      if (typeof window.__lampautilsGlassIssue !== 'function' || !glassSnapshot) return;
      if (Lampa.Storage && Lampa.Storage.get(AGNATIVE_KEYS.ENABLE_KEY, 'on') === 'off') return;
      window.__lampautilsGlassIssue(site, error, PLUGIN_VERSION, function () {
        return glassSnapshot(data);
      });
    } catch (ignored) {}
  }

  var DB_NAME = 'agnative-cache';
  var DB_VERSION = 4;
  var STORE_META = 'meta', STORE_IMG = 'img', STORE_USAGE = 'usage', STORE_VIDEO = 'video';
  var DAY = 86400000, META_LIMIT = 2000;
  var _db = null, _dbQueue = [], _dbOpening = false;
  var imageCacheClearing = false, imageEpoch = 0, cacheMaxBytes = 100 * 1024 * 1024;

  function openDB(callback) {
    if (_db) return callback(_db);
    // A previous tab can keep the old schema open for an arbitrary time.
    // Keep only one open request. Stop accumulating callbacks while blocked.
    if (_dbOpening && !_dbQueue.length) return callback(null);
    _dbQueue.push(callback);
    if (_dbOpening) return;
    _dbOpening = true;
    var timer = setTimeout(function () { drain(null); }, 1000);
    function drain(db) {
      clearTimeout(timer);
      var q = _dbQueue.splice(0);
      q.forEach(function (cb) { try { cb(db); } catch (e) { reportGlassIssue('openDB', e); } });
    }
    try {
      var req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = function (e) {
        var db = e.target.result;
        [STORE_META, STORE_IMG].forEach(function (name) {
          var store = db.objectStoreNames.contains(name) ? e.target.transaction.objectStore(name) :
            db.createObjectStore(name, {keyPath:'key'});
          if (!store.indexNames.contains('byTime')) store.createIndex('byTime','t');
        });
        if (!db.objectStoreNames.contains(STORE_USAGE)) db.createObjectStore(STORE_USAGE);
        if (db.objectStoreNames.contains(STORE_VIDEO)) db.deleteObjectStore(STORE_VIDEO);
      };
      req.onblocked = function () { drain(null); };
      req.onsuccess = function () {
        var db = _db = req.result;
        _dbOpening = false;
        db.onversionchange = db.onclose = function () {
          if (_db === db) _db = null;
          db.close();
        };
        drain(db);
      };
      req.onerror = function () { _dbOpening = false; drain(null); };
    } catch (e) { _dbOpening = false; drain(null); }
  }

  function cacheRead(store, key, callback) {
    var ended = false, epoch = imageEpoch;
    var timer = setTimeout(function () { finish(null, false); }, 350);
    function finish(record, available) {
      if (ended) return;
      ended = true;
      clearTimeout(timer);
      if (epoch === imageEpoch) callback(record, available);
    }
    openDB(function (db) {
      if (ended || !db) return finish(null, false);
      try {
        var req = db.transaction(store).objectStore(store).get(key);
        req.onsuccess = function () { finish(req.result, true); };
        req.onerror = function () { finish(null, false); };
      } catch (e) { reportGlassIssue('cacheRead', e); finish(null, false); }
    });
  }

  function validMeta(record) {
    if (!record) return false;
    if (record.key.indexOf('logo-v3/') === 0) return record.v && record.v.until > Date.now();
    // In v3 a null could be a 429/5xx response. Revalidate it on first use.
    return (record.until || (record.v && record.t + 7 * DAY)) > Date.now();
  }

  function metaGet(key, callback) {
    cacheRead(STORE_META, key, function (record) {
      callback(validMeta(record) ? record.v : undefined);
    });
  }

  function limitMeta(store) {
    var count = store.count();
    count.onsuccess = function () {
      var extra = count.result - META_LIMIT;
      if (extra <= 0) return;
      store.index('byTime').openCursor().onsuccess = function (e) {
        var cursor = e.target.result;
        if (!cursor || extra <= 0) return;
        cursor.delete();
        if (--extra > 0) cursor.continue();
      };
    };
  }

  function metaSet(key, value) {
    var epoch = imageEpoch;
    if (imageCacheClearing) return;
    openDB(function (db) {
      if (!db || imageCacheClearing || epoch !== imageEpoch) return;
      try {
        var store = db.transaction(STORE_META,'readwrite').objectStore(STORE_META);
        var now = Date.now();
        store.put({key:key,v:value,t:now,until:now + (value ? 7 : 1) * DAY});
        limitMeta(store);
      } catch (e) {}
    });
  }

  function idbPruneMeta() {
    openDB(function (db) {
      if (!db) return;
      try {
        var store = db.transaction(STORE_META,'readwrite').objectStore(STORE_META);
        store.openCursor().onsuccess = function (e) {
          var cursor = e.target.result;
          if (!cursor) return limitMeta(store);
          if (!validMeta(cursor.value)) cursor.delete();
          cursor.continue();
        };
      } catch (e) {}
    });
  }

  // Serialise accounting, replacement and oldest-first eviction in one IDB
  // transaction. Only the first v3 migration reads every stored image.
  function updateImageStore(change, done) {
    var epoch = imageEpoch, ended = false;
    function finish() { if (!ended) { ended = true; if (done) done(); } }
    if (imageCacheClearing) return finish();
    openDB(function (db) {
      if (!db || imageCacheClearing || epoch !== imageEpoch) return finish();
      try {
        var tx = db.transaction([STORE_IMG, STORE_USAGE], 'readwrite');
        tx.oncomplete = tx.onabort = finish;
        var store = tx.objectStore(STORE_IMG), usage = tx.objectStore(STORE_USAGE);
        var limit = cacheMaxBytes, total = 0;
        function size(entry) { return entry && entry.v ? entry.v.size || entry.s || 0 : 0; }
        function trim() {
          if (total <= limit) return usage.put(total, STORE_IMG);
          store.index('byTime').openCursor().onsuccess = function (e) {
            var cursor = e.target.result;
            if (!cursor) return usage.put(0, STORE_IMG);
            total -= size(cursor.value);
            cursor.delete();
            if (total > limit) cursor.continue();
            else usage.put(total, STORE_IMG);
          };
        }
        function apply() {
          if (!change || (change.v && change.v.size > limit)) return trim();
          var old = store.get(change.key);
          old.onsuccess = function () {
            if (change.v) {
              total += size(change) - size(old.result);
              store.put(change);
            } else if (old.result && old.result.t === change.t) {
              total -= size(old.result);
              store.delete(change.key);
            }
            trim();
          };
        }
        var read = usage.get(STORE_IMG);
        read.onsuccess = function () {
          if (typeof read.result === 'number' && read.result >= 0) {
            total = read.result;
            return apply();
          }
          store.openCursor().onsuccess = function (e) {
            var cursor = e.target.result;
            if (!cursor) return apply();
            var entry = cursor.value;
            if (!size(entry) || !entry.t || entry.failed) cursor.delete();
            else total += size(entry);
            cursor.continue();
          };
        };
      } catch (e) { reportGlassIssue('updateImageStore', e); finish(); }
    });
  }

  function prune(maxImgBytes) {
    cacheMaxBytes = maxImgBytes === undefined ? Infinity : maxImgBytes;
    idbPruneMeta();
    updateImageStore(null);
  }

  function clearImageStores(db,names,done) {
    if(!db)return done(false);
    try {
      var stores=names.filter(function(name){return db.objectStoreNames.contains(name);});
      if(stores.indexOf('img')>=0 && db.objectStoreNames.contains('usage'))stores.push('usage');
      if(!stores.length)return done(true);
      var tx=db.transaction(stores,'readwrite'),finished=false;
      function finish(ok){if(!finished){finished=true;done(ok);}}
      tx.oncomplete=function(){finish(true);};
      tx.onabort=tx.onerror=function(){finish(false);};
      stores.forEach(function(name){tx.objectStore(name).clear();});
    }catch(e){done(false);}
  }
  function clearNativeImageCache(done){
    try{
      var base=window.indexedDB||window.webkitIndexedDB||window.mozIndexedDB;
      if(!base)return done(true);
      var req=base.open('lampa_cache'),missing=false;
      req.onupgradeneeded=function(e){missing=e.oldVersion===0;e.target.transaction.abort();};
      req.onerror=function(){done(missing);};
      req.onblocked=function(){done(false);};
      req.onsuccess=function(e){
        var db=e.target.result;
        clearImageStores(db,['images','backgrounds','screensavers'],function(ok){db.close();done(ok);});
      };
    }catch(e){done(false);}
  }

  var _fetchTried = Object.create(null);
  var imageWrites = [], activeWrites = 0;

  // Separate queues for metadata and cache copies. The actual <img> remains
  // usable when storage, fetch or a remote server is unavailable.
  function fetchAsset(url, binary, done) {
    var ended = false, controller, timer, status = 0, retryAt = 0, cacheable = false;
    function finish(value) {
      if (ended) return;
      ended = true;
      clearTimeout(timer);
      done(value, status, retryAt, cacheable);
    }
    function cancel() {
      if (ended) return;
      try { if (controller) controller.abort(); } catch (e) {}
      finish(null);
    }
    try {
      controller = typeof AbortController === 'function' ? new AbortController() : null;
      timer = setTimeout(cancel, 8000);
      var options=controller?{signal:controller.signal}:{};
      if(binary)options.credentials='omit'; // The optional public image cache never needs account cookies.
      fetch(url, options).then(function (response) {
        if (ended) return null;
        status = response.status || 0;
        if (!response.ok) {
          var wait = response.headers && response.headers.get('Retry-After');
          if (wait) retryAt = /^\d+$/.test(wait) ? Date.now() + Number(wait) * 1000 : Date.parse(wait) || 0;
          return null;
        }
        if (binary) {
          var policy = response.headers && response.headers.get('Cache-Control');
          // Do not turn private/non-cacheable HTTP responses into persistent copies.
          cacheable = !!response.headers && !/\b(?:no-store|no-cache|private)\b/i.test(policy || '');
        }
        return binary ? response.blob() : response.json();
      }).then(finish, function () { finish(null); });
    } catch (e) { finish(null); }
    return cancel;
  }

  function resetImageWrites() {
    imageEpoch++;
    imageWrites.length = 0;
    var old = _fetchTried;
    _fetchTried = Object.create(null);
    Object.keys(old).forEach(function (key) { if (old[key].cancel) old[key].cancel(); });
  }

  function imgKey(url) {
    if (typeof url !== 'string') return url;
    var i = url.indexOf('/t/p/');
    if (i < 0) return url;
    var key = url.substring(i);
    var q = key.indexOf('?');
    if (q >= 0) key = key.substring(0, q);
    return key;
  }

  function getImgEntry(key, callback) {
    cacheRead(STORE_IMG, key, function (record, available) {
      callback(record && record.v && !record.failed ? record : null, available);
    });
  }

  function pumpImageWrites() {
    while (activeWrites < 3 && imageWrites.length) {
      var job = imageWrites.shift();
      activeWrites++;
      storeImage(job);
    }
  }

  function storeImage(job) {
    function release() {
      if (_fetchTried[job.key] === job) delete _fetchTried[job.key];
      activeWrites--;
      pumpImageWrites();
    }
    job.cancel = fetchAsset(job.url, true, function (blob, status, retryAt, cacheable) {
      var live = _fetchTried[job.key] === job && !imageCacheClearing;
      var valid = live && blob && blob.size && /^image\//i.test(blob.type);
      var stamp = Date.now();
      // A foreground request uses the fetched bytes; never follow a successful
      // fetch with a second unconditional request to the same image URL.
      job.delivered = true;
      if (live) job.waiters.forEach(function (cb) { try { cb(valid ? blob : null, stamp); } catch (e) { reportGlassIssue('cacheRead',e); } });
      if (!valid || !cacheable || !publicImage(job.url)) return release();
      updateImageStore({key:job.key,v:blob,t:stamp,s:blob.size,cacheable:true}, release);
    });
  }

  function publicImage(url) {
    // Only the public TMDB image path, not URLs with credentials or queries.
    return typeof url === 'string' && !/[?#@]/.test(url) && /\/t\/p\/(?:w\d+|h\d+|original)\/[^/]+$/.test(url);
  }

  function attemptStore(url, key, waiter) {
    if (imageCacheClearing || typeof fetch !== 'function') return false;
    var existing = _fetchTried[key];
    if (existing) {
      if (!waiter || existing.url !== url || existing.waiters.length >= 24) return false;
      if (existing.cancel && !existing.delivered) { existing.waiters.push(waiter); return true; }
      return false;
    }
    // Rendering must not wait behind the optional-cache background queue.
    if (waiter ? activeWrites >= 3 || imageWrites.length : imageWrites.length >= 96) return false;
    var job = _fetchTried[key] = {key:key,url:url,waiters:waiter?[waiter]:[]};
    imageWrites.push(job);
    pumpImageWrites();
    return true;
  }

  function imgLoad(url, callback, foreground) {
    var key = imgKey(url), epoch = imageEpoch;
    if (!publicImage(url)) return callback(url);
    function render(blob, stamp) {
      if (epoch !== imageEpoch) return;
      var src;
      if (blob) { try { src = URL.createObjectURL(blob); } catch (e) {} }
      if (!src) return callback(url);
      callback(src, function () {
        if (epoch === imageEpoch) updateImageStore({key:key,t:stamp});
      });
    }
    getImgEntry(key, function (entry, available) {
      if (entry && entry.cacheable === true) return render(entry.v, entry.t);
      // Older records lack an HTTP cache-policy check; do not reuse them.
      if (entry) updateImageStore({key:key,t:entry.t});
      if (foreground) {
        if (available && epoch === imageEpoch && attemptStore(url, key, render)) return;
        return callback(url);
      }
      callback(url);
      if (available && epoch === imageEpoch) attemptStore(url, key);
    });
  }

  (function () {
    'use strict';

    if (!canBootPlugin()) return;
    registerI18nToLampa();

    // Explicit bindings keep startup parseable on older Samsung TV engines.
    var STYLE_ID = AGNATIVE_KEYS.STYLE_ID;
    var BODY_CLASS = AGNATIVE_KEYS.BODY_CLASS;
    var CLOCK_ID = AGNATIVE_KEYS.CLOCK_ID;
    var TMDB_KEY = AGNATIVE_KEYS.TMDB_KEY;
    var ENABLE_KEY = AGNATIVE_KEYS.ENABLE_KEY;
    var GLARE_KEY = AGNATIVE_KEYS.GLARE_KEY;
    var CARD_ANIM_KEY = AGNATIVE_KEYS.CARD_ANIM_KEY;
    var CARD_ANIM_ATTR = AGNATIVE_KEYS.CARD_ANIM_ATTR;
    var CARD_ANIM_ORBIT_KEY = AGNATIVE_KEYS.CARD_ANIM_ORBIT_KEY;
    var TOPNAV_ITEMS_KEY = AGNATIVE_KEYS.TOPNAV_ITEMS_KEY;
    var FONT_SIZE_KEY = AGNATIVE_KEYS.FONT_SIZE_KEY;
    var UI_LANG_KEY = AGNATIVE_KEYS.UI_LANG_KEY;
    var BACKDROP_KEY = AGNATIVE_KEYS.BACKDROP_KEY;
    var BADGE_KEY = AGNATIVE_KEYS.BADGE_KEY;
    var RATING_KEY = AGNATIVE_KEYS.RATING_KEY;
    var RATING_STYLE_KEY = AGNATIVE_KEYS.RATING_STYLE_KEY;
    var CATEGORY_SIZE_KEY = AGNATIVE_KEYS.CATEGORY_SIZE_KEY;
    var CARD_SIZE_KEY = AGNATIVE_KEYS.CARD_SIZE_KEY;
    var LOGO_SIZE_KEY = AGNATIVE_KEYS.LOGO_SIZE_KEY;
    var CACHE_SIZE_KEY = AGNATIVE_KEYS.CACHE_SIZE_KEY;
    var POSTER_QUALITY_KEY = AGNATIVE_KEYS.POSTER_QUALITY_KEY;
    var CLOCK_SECONDS_KEY = AGNATIVE_KEYS.CLOCK_SECONDS_KEY;
    var PERF_MODE_KEY = AGNATIVE_KEYS.PERF_MODE_KEY;
    var FOCUS_BG_QUALITY_KEY = AGNATIVE_KEYS.FOCUS_BG_QUALITY_KEY;
    var FOCUS_BG_PROFILE_KEY = AGNATIVE_KEYS.FOCUS_BG_PROFILE_KEY;
    var SETTINGS_COMPONENT = AGNATIVE_KEYS.SETTINGS_COMPONENT;
    var TOPNAV_SETTINGS_COMPONENT = AGNATIVE_KEYS.TOPNAV_SETTINGS_COMPONENT;
    var GLARE_CLASS = AGNATIVE_KEYS.GLARE_CLASS;
    var FONT_SIZE_ATTR = AGNATIVE_KEYS.FONT_SIZE_ATTR;
    var BACKDROP_ATTR = AGNATIVE_KEYS.BACKDROP_ATTR;
    var BADGE_ATTR = AGNATIVE_KEYS.BADGE_ATTR;
    var RATING_ATTR = AGNATIVE_KEYS.RATING_ATTR;
    var RATING_STYLE_ATTR = AGNATIVE_KEYS.RATING_STYLE_ATTR;
    var CATEGORY_SIZE_ATTR = AGNATIVE_KEYS.CATEGORY_SIZE_ATTR;
    var CARD_SIZE_ATTR = AGNATIVE_KEYS.CARD_SIZE_ATTR;
    var LOGO_SIZE_ATTR = AGNATIVE_KEYS.LOGO_SIZE_ATTR;
    var PERF_ATTR = AGNATIVE_KEYS.PERF_ATTR;
    var FLEX_GAP_ATTR = AGNATIVE_KEYS.FLEX_GAP_ATTR;
    var OVERLAY_ALIGN_KEY = AGNATIVE_KEYS.OVERLAY_ALIGN_KEY;
    var OVERLAY_ALIGN_ATTR = AGNATIVE_KEYS.OVERLAY_ALIGN_ATTR;
    var CARD_IMAGE_MODE_KEY = AGNATIVE_KEYS.CARD_IMAGE_MODE_KEY;
    var CARD_IMAGE_MODE_ATTR = AGNATIVE_KEYS.CARD_IMAGE_MODE_ATTR;
    var LOGO_TITLE_KEY = AGNATIVE_KEYS.LOGO_TITLE_KEY;
    var TOPNAV_SIZE_KEY = AGNATIVE_KEYS.TOPNAV_SIZE_KEY;
    var TOPNAV_SIZE_ATTR = AGNATIVE_KEYS.TOPNAV_SIZE_ATTR;
    var LEFTDOCK_HIDE_SERVICE_KEY = AGNATIVE_KEYS.LEFTDOCK_HIDE_SERVICE_KEY;
    var SETTINGS_HIDE_KEY = AGNATIVE_KEYS.SETTINGS_HIDE_KEY;
    var SETTINGS_HIDE_COMPONENT = AGNATIVE_KEYS.SETTINGS_HIDE_COMPONENT;

    var scheduled = 0, startTimer = 0, activityTimer = 0, scrollTimer = 0, scrollResetTimer = 0;
    var cardObserver = null, settingsAttachTimer = 0;
    var pendingScroll = null, running = false;
    var clockTimer = null;
    var logoCache = {};
    var logoPending = {};
    var logoQueue = [], logoActive = 0, logoObserver = null;
    var artworkRecords = Object.create(null), artworkOrder = [], artworkQueue = [], artworkActive = 0, artworkTimer = null;
    var posterCache = {};
    var posterPending = Object.create(null), posterQueue = [], posterActive = 0;
    var posterOverflow = false, posterRetryTimer = 0, posterWakeAt = 0;
    var titledBackdropCache = {};

    var storageListenerBound = false;
    var activityListenerBound = false;
    var fullListenerBound = false;
    var topnavSettingsOpen = false;
    var perfModeDirty = false;





    var topnavControllerReady = false;
    var leftdockAuthorized = false;
    var leftdockReturn = null;
    var catalogReturn = null;
    var leftdockEdgePatch = null;
    var activityPushPatched = false;
    var activityPushOriginal = null;
    var leftdockControllerReady = false;
    var leftdockHoverHideTimer = 0;
    var controllerTogglePatched = false;
    var controllerToggleOriginal = null;
    var menuChangesObserver = null;
    var menuListObservedNode = null;
    var menuRebuildTimer = 0;
    var settingsOutsideHandler = null;
    var settingsLifecycleObserver = null;

    var styleSignature = '';






    var flexGapSupport = null;
    var cardPatchTimer = 0;
    var queueCardRoot = null, activityWork = null, startupMissing = null, cardsDirty = false;

    function qs(sel, root) {
      return (root || document).querySelector(sel);
    }

    function qsa(sel, root) {
      return Array.prototype.slice.call((root || document).querySelectorAll(sel));
    }

    glassSnapshot = function (data) {
      var active, mode = getPerfMode();
      try { active = Lampa.Activity && Lampa.Activity.active && Lampa.Activity.active(); } catch (ignored) {}
      if (data && data.nodeType === 1) data = extractCardData(data);
      var context = {profile:mode, image_mode:getCardImageMode(), horizontal:backdropEnabled(),
        section:active && active.component, source:(data && data.source) || (active && active.source),
        poster_queue:posterQueue.length, logo_queue:logoQueue.length};
      var id = logoIdOf(data), type = logoTypeOf(data);
      if (id && type) {
        context.card_id = id;
        context.media_type = type;
      }
      return context;
    };

    function pluginEnabled() {
      try {
        if (!window.Lampa || !Lampa.Storage) return true;
        return Lampa.Storage.get(ENABLE_KEY, 'on') !== 'off';
      } catch (e) {
        return true;
      }
    }

    // Native CUB and TMDB full-card sources honor disable_features.discuss.
    // Preserve the host's previous value; do not intercept network transport.
    var discussionPolicy = null;
    function syncDiscussionPolicy(active) {
      var features = window.lampa_settings && window.lampa_settings.disable_features;
      if (discussionPolicy && (!active || discussionPolicy.features !== features)) {
        var old = discussionPolicy;
        discussionPolicy = null;
        if (old.features.discuss === true) {
          if (old.hadOwn) old.features.discuss = old.value;
          else delete old.features.discuss;
        }
      }
      if (!active || !features || typeof features !== 'object') return;
      if (!discussionPolicy) {
        discussionPolicy = { features: features, hadOwn: Object.prototype.hasOwnProperty.call(features, 'discuss'), value: features.discuss };
      }
      features.discuss = true;
    }

    function detectLampaLang() {
      try {
        if (!window.Lampa) return 'ru';
        var l = '';
        if (Lampa.Storage && Lampa.Storage.get) l = Lampa.Storage.get('language', '') || '';
        if (!l && Lampa.Lang && Lampa.Lang.selected) l = Lampa.Lang.selected();
        l = (l || '').toLowerCase();
        if (l.indexOf('uk') === 0 || l === 'ua') return 'uk';
        if (l.indexOf('en') === 0) return 'en';
        if (l.indexOf('ru') === 0) return 'ru';
        if (l.indexOf('be') === 0) return 'be';
        return 'ru';
      } catch (e) { return 'ru'; }
    }

    // Native metadata requests are optional. Restore the host flag on disable.
    var cinemaMetadataPolicy = null;
    function syncCinemaMetadataPolicy(active) {
      var features = window.lampa_settings && window.lampa_settings.disable_features;
      if (cinemaMetadataPolicy && (!active || cinemaMetadataPolicy.features !== features)) {
        var old = cinemaMetadataPolicy;
        cinemaMetadataPolicy = null;
        if (old.features.metadata === true) {
          if (old.hadOwn) old.features.metadata = old.value;
          else delete old.features.metadata;
        }
      }
      if (!active || !features || typeof features !== 'object') return;
      if (!cinemaMetadataPolicy) {
        cinemaMetadataPolicy = {features:features,hadOwn:Object.prototype.hasOwnProperty.call(features,'metadata'),value:features.metadata};
      }
      features.metadata = true;
    }

    function getUiLang() {
      try {
        if (!window.Lampa || !Lampa.Storage) return detectLampaLang();
        var v = Lampa.Storage.get(UI_LANG_KEY, 'auto');
        if (!v || v === 'auto') return detectLampaLang();
        if (hasI18nCode(v)) return v;
        return 'ru';
      } catch (e) { return 'ru'; }
    }

    function logoTitleEnabled() {
      try {
        if (!window.Lampa || !Lampa.Storage) return false;
        var v = Lampa.Storage.get(LOGO_TITLE_KEY, 'false');
        return v === true || v === 'true' || v === 'on';
      } catch (e) { return false; }
    }

    function getFontSize() {
      try {
        if (!window.Lampa || !Lampa.Storage) return 'md';
        return Lampa.Storage.get(FONT_SIZE_KEY, 'md') || 'md';
      } catch (e) { return 'md'; }
    }

    function getCategorySize() {
      try {
        if (!window.Lampa || !Lampa.Storage) return 'md';
        return Lampa.Storage.get(CATEGORY_SIZE_KEY, 'md') || 'md';
      } catch (e) { return 'md'; }
    }

    function getCardSize() {
      try {
        var size = Lampa.Storage.get(CARD_SIZE_KEY, 'auto');
        return /^(xs|sm|md|lg|xl)$/.test(size) ? size : 'auto';
      } catch (e) { return 'auto'; }
    }

    function getLogoSize() {
      try {
        if (!window.Lampa || !Lampa.Storage) return 'md';
        return Lampa.Storage.get(LOGO_SIZE_KEY, 'md') || 'md';
      } catch (e) { return 'md'; }
    }

    function getCacheMaxBytes() {
      try {
        if (!window.Lampa || !Lampa.Storage) return 100 * 1024 * 1024;
        var v = Lampa.Storage.get(CACHE_SIZE_KEY, '100');
        if (v === 'unlimited') return Infinity;
        return (parseInt(v, 10) || 100) * 1024 * 1024;
      } catch (e) { return 100 * 1024 * 1024; }
    }

    function getPosterQuality() {
      try {
        if (!window.Lampa || !Lampa.Storage) return 'w500';
        var v = Lampa.Storage.get(POSTER_QUALITY_KEY, 'w500') || 'w500';
        var valid = ['w185', 'w342', 'w500', 'w780', 'original'];
        return valid.indexOf(v) > -1 ? v : 'w500';
      } catch (e) { return 'w500'; }
    }

    function getCardImageMode() {
      try {
        if (!window.Lampa || !Lampa.Storage) return 'backdrop';
        var v = Lampa.Storage.get(CARD_IMAGE_MODE_KEY, 'backdrop') || 'backdrop';
        return v === 'poster' ? 'poster' : 'backdrop';
      } catch (e) { return 'backdrop'; }
    }

    function getBackdropQuality() {
      var q = getPosterQuality();
      if (q === 'w185' || q === 'w342') return 'w300';
      if (q === 'w500') return 'w780';
      if (q === 'w780') return 'w1280';
      return 'original';
    }

    // Change only the backdrop URL returned by Lampa's own focus helper.
    // Keep its background toggle/type, routing, debounce, cache and fallback.
    function focusBackgroundProfileQuality(level) {
      return level === 'high' ? 'original' : level === 'low' ? 'medium' : 'low';
    }

    function getFocusBackgroundQuality() {
      var def = focusBackgroundProfileQuality(resolvePerfLevel());
      if(getPerfMode()!=='custom')return def;
      try {
        var value = Lampa.Storage.get(FOCUS_BG_QUALITY_KEY, def);
        return ['original', 'medium', 'low'].indexOf(value) >= 0 ? value : def;
      } catch (e) { return def; }
    }

    function syncFocusBackgroundProfile(level) {
      if (!pluginEnabled() || getPerfMode() === 'custom') return;
      try {
        var profile = getPerfMode() + ':' + level;
        if (Lampa.Storage.get(FOCUS_BG_PROFILE_KEY, '') === profile) return;
        // Set the marker first: storage change listeners may run synchronously.
        Lampa.Storage.set(FOCUS_BG_PROFILE_KEY, profile);
        var quality = focusBackgroundProfileQuality(level);
        if (Lampa.Storage.get(FOCUS_BG_QUALITY_KEY, '') !== quality) {
          Lampa.Storage.set(FOCUS_BG_QUALITY_KEY, quality);
        }
      } catch (e) { }
    }

    function resizeFocusBackgroundUrl(url, path, quality) {
      if (typeof url !== 'string' || typeof path !== 'string' ||
          !/^\/[A-Za-z0-9_-]+\.(?:jpg|jpeg|png|webp)$/i.test(path)) return url;
      var match = /\/t\/p\/(?:w\d+|original)\/+([A-Za-z0-9_-]+\.(?:jpg|jpeg|png|webp))(?=[?#]|$)/i.exec(url);
      if (!match || '/' + match[1] !== path) return url;
      var size = quality === 'original' ? 'original' : quality === 'medium' ? 'w1280' : 'w780';
      return url.replace(/(\/t\/p\/)(?:w\d+|original)(?=\/)/i, '$1' + size);
    }

    // A single decoded image follows the focused title into its detail page.
    var homeBackdrop=null, homeBackdropHost=null;
    function useCinemaBackdrop(data){
      return !!(homeBackdropHost && window.innerWidth>=791 && window.innerWidth>window.innerHeight &&
        cinemaArtworkEligible(data) && qs('.background'));
    }
    function matchingBackdrop(data){
      if(!homeBackdrop || !data || data.adult || homeBackdrop.quality!==getFocusBackgroundQuality()) return null;
      var id=logoIdOf(data);
      return id && homeBackdrop.key===logoTypeOf(data)+'/'+id ? homeBackdrop.image : null;
    }
    function detachBridge(){
      if(homeBackdrop && homeBackdrop.image.className==='glass-backdrop-bridge') homeBackdrop.image.remove();
    }
    function bridgeBackdrop(page){
      detachBridge();
      var layer=qs('.background');
      var image=layer && page && matchingBackdrop(page.card);
      if(!image || !image.naturalWidth) return;
      image.className='glass-backdrop-bridge';
      image.style.opacity='1';
      layer.appendChild(image);
    }
    var cinemaQuality=null;
    function discardBackdrop(img){
      if(!img)return;
      img.__glassPreviewPending=false;
      img.onload=img.onerror=null;
      img.remove();
      img.removeAttribute('src');
    }
    function syncBackdropQuality(){
      var quality=getFocusBackgroundQuality(),previous=cinemaQuality;
      cinemaQuality=quality;
      if(!previous || quality===previous)return;
      // These images are direct TMDB URLs, not poster/logo IndexedDB records.
      // Drop the outgoing resolution before starting any replacement requests.
      if(homeBackdrop)discardBackdrop(homeBackdrop.image);
      homeBackdrop=null;
      clearCinemaLayer();
      qsa('.full-start-new.glass-cinematic').forEach(function(root){
        discardBackdrop(root.__glassCinemaRequest);
        root.__glassArtQuality=root.__glassCinemaRequest=root.__glassCinemaArt=null;
      });
      homeScreens.forEach(function(main){main.__glassHome.refreshBackdrop();});
      syncCinemaLayer(false);
    }
    function showHomeBackdrop(panel,data,current){
      var img=matchingBackdrop(data);
      var quality=getFocusBackgroundQuality();
      var id=logoIdOf(data);
      var fresh=!img;
      if(fresh){
        if(homeBackdrop && homeBackdrop.image.__glassPreviewPending)discardBackdrop(homeBackdrop.image);
        img=new Image();
        homeBackdrop={image:img,key:id ? logoTypeOf(data)+'/'+id : '',quality:quality};
      }
      function valid(){
        return current() && homeBackdrop && homeBackdrop.image===img &&
          quality===getFocusBackgroundQuality() && img.__glassPreviewPending;
      }
      function attach(){
        if(!valid())return;
        img.__glassPreviewPending=false;
        img.onload=img.onerror=null;
        if(panel.lastChild===img)return;
        img.className=fresh?'glass-home-art':'glass-home-art glass-reused';
        img.style.display='';
        img.style.opacity='1';
        // Fade the new image over an opaque one. Keep at most two layers.
        var old=panel.lastChild;
        if(old && panel.firstChild!==old)panel.firstChild.remove();
        if(old)old.className='glass-home-art glass-reused';
        panel.appendChild(img);
        if(old){
          if(!fresh)old.remove();
          else setTimeout(function(){
            if(old.parentNode===panel && panel.lastChild===img)old.remove();
          },220);
        }
      }
      function failed(){
        if(!valid())return;
        img.__glassPreviewPending=false;
        img.onload=img.onerror=null;
        homeBackdrop=null;
        panel.textContent='';
      }
      function loaded(){
        if(!valid())return;
        if(fresh && img.decode){
          try{img.decode().then(attach,function(){if(img.naturalWidth)attach();else failed();});return;}catch(e){}
        }
        attach();
      }
      img.__glassPreviewPending=true;
      if(img.naturalWidth)return attach();
      img.onload=loaded;
      img.onerror=failed;
      if(fresh){
        var url=Lampa.TMDB.image('t/p/'+(quality==='low'?'w780':quality==='medium'?'w1280':'original')+data.backdrop_path);
        if(url)img.src=url;else failed();
      }
    }

    var focusBackgroundHook = null;
    function installFocusBackgroundHook() {
      try {
        var utils = Lampa.Utils;
        if (!utils || typeof utils.cardImgBackground !== 'function' || focusBackgroundHook) return;
        var native = utils.cardImgBackground;
        var hook = function (data) {
          var url = native.apply(this, arguments);
          if (!pluginEnabled() || !data || !data.backdrop_path) return url;
          if(homeBackdropHost && homeBackdropHost.closest('.activity--active') && !data.adult) return '';
          return resizeFocusBackgroundUrl(url, data.backdrop_path, getFocusBackgroundQuality());
        };
        utils.cardImgBackground = hook;
        focusBackgroundHook = hook;
      } catch (e) { }
    }


    // Full cards normally load a second masked w1280 IMG and redraw the
    // global background with cardImgBackgroundBlur. Reuse the main renderer
    // for eligible cards instead. Weak maps do not retain closed activities.
    var sharedFullRoots = null;
    var sharedFullMovies = null;
    var sharedFullHook = false;
    var sharedFullImmediate = null;

    function sharedFullUrl(movie) {
      if (!pluginEnabled() || !movie || movie.adult || !Lampa.Storage ||
          typeof Lampa.Storage.field !== 'function') return null;
      try {
        if (!Lampa.Storage.field('background') || Lampa.Storage.field('light_version')) return '';
        var url = Lampa.Utils.cardImgBackground(movie);
        return typeof url === 'string' && url ? url : null;
      } catch (e) { return null; }
    }

    function isSharedFullActive(object) {
      try {
        var active = Lampa.Activity.active();
        return !!(object && active && (active === object ||
          (object.activity && active.activity === object.activity)));
      } catch (e) { return false; }
    }

    function prepareSharedFullBackground(e) {
      if (!sharedFullHook || !e || !e.data || !e.data.movie || !e.object) return;
      var html = e.link && e.link.html;
      var root = html && (html.nodeType === 1 ? html : html[0]);
      if (!root || root.nodeType !== 1 || sharedFullUrl(e.data.movie) === null) return;
      sharedFullRoots.set(root, e.data.movie);
      sharedFullMovies.set(e.data.movie, e.object);
    }

    function showSharedFullBackground(e) {
      if (!sharedFullHook || !e || !e.data || !e.data.movie ||
          !isSharedFullActive(e.object) || sharedFullMovies.get(e.data.movie) !== e.object) return;
      var url = sharedFullUrl(e.data.movie);
      if (url !== null && !useCinemaBackdrop(e.data.movie)) Lampa.Background.change(url);
    }

    // Mount the loaded artwork in the viewport background, not the scroll box.
    var cinemaLayerRoot = null;
    function clearCinemaLayer() {
      if(cinemaLayerRoot){
        [cinemaLayerRoot.__glassCinemaArt,cinemaLayerRoot.__glassCinemaShade].forEach(function(node){
          if(node&&node.parentNode && !(node.parentNode.classList && node.parentNode.classList.contains('glass-home-preview')))node.parentNode.removeChild(node);
        });
        cinemaLayerRoot=null;
      }
      if(document.body)document.body.classList.remove('glass-cinema-active');
    }
    function cinemaAvailableHeight(viewportHeight, scrollTop, scrollBottom, initialInset, bottomReserve) {
      var top=Math.max(0,scrollTop)+Math.max(0,initialInset);
      var bottom=Math.min(viewportHeight,scrollBottom)-Math.max(0,bottomReserve);
      return Math.max(0,Math.floor(bottom-top));
    }
    function cinemaFormat(w,h,tv){
      var ratio=w/h;
      if(ratio>=2.05) return {width:'42%',unit:Math.min(32,h*.0205),gap:.05};
      if(ratio<1.6) return {width:'61%',unit:h*.0205,gap:.045};
      return {width:tv?'54%':'50%',unit:h*(tv ? .026:.021),gap:tv ? .06:.045};
    }
    var cinemaScaleKey = 'appletv_agnative_cinema_scale';
    var cinemaScales = {'80':'80%','85':'85%','90':'90%','92':'92%','95':'95%','100':'100%','105':'105%','110':'110%'};
    var cinemaOverviewMaxLines = 10;

    function cinemaScale() {
      var value = Lampa.Storage.get ? Lampa.Storage.get(cinemaScaleKey,'92') : '92';
      return Object.prototype.hasOwnProperty.call(cinemaScales,value) ? Number(value)/100 : .92;
    }

    function cinemaInitialInset(root, scroll, sr) {
      // Both native scrollTop and TV translate3d move the scroll body.
      // Measure against that body, not its changing viewport position.
      var body=scroll&&scroll.querySelector&&scroll.querySelector('.scroll__body');
      var content=scroll&&scroll.querySelector&&scroll.querySelector('.scroll__content');
      var rect=root.getBoundingClientRect();
      if(body&&content&&window.getComputedStyle){
        var padding=parseFloat(window.getComputedStyle(content).paddingTop)||0;
        return Math.max(0,rect.top-body.getBoundingClientRect().top+padding);
      }
      if(typeof root.__glassCinemaInset==='number')return root.__glassCinemaInset;
      return Math.max(0,rect.top-Math.max(0,sr.top));
    }
    function cinemaOverviewLabels() {
      var lang=getUiLang();
      return lang==='ru'?['Полное описание','Закрыть']:lang==='uk'?['Повний опис','Закрити']:
        lang==='be'?['Поўнае апісанне','Закрыць']:['Full description','Close'];
    }
    function showCinemaOverview(movie, button, item) {
      if(!pluginEnabled()||!Lampa.Modal||typeof Lampa.Modal.open!=='function'||!window.$)return;
      var labels=cinemaOverviewLabels();
      var content=document.createElement('div');
      content.className='glass-cinema-description-dialog';
      content.textContent=movie.overview||'';
      var controller=Lampa.Controller;
      var previous=controller&&controller.enabled&&controller.enabled();
      var activity=Lampa.Activity&&Lampa.Activity.active&&Lampa.Activity.active();
      var closed=false;
      if(item)item.last=button;
      function close(){
        if(closed)return;
        closed=true;
        Lampa.Modal.close();
        // Native Modal.close does not restore the underlying content controller.
        // Never steal focus from another screen or a window restored by Lampa.
        if(!controller||!controller.toggle||!controller.enabled)return;
        var current=controller.enabled();
        if(!current||current.name!=='modal')return;
        if(activity&&Lampa.Activity.active()!==activity)return;
        if(document.body&&button&&!document.body.contains(button))return;
        if(item)item.last=button;
        if(item&&typeof item.toggle==='function')item.toggle();
        else controller.toggle(previous&&previous.name!=='modal'&&previous.name||'content');
      }
      Lampa.Modal.open({title:labels[0],size:'medium',align:'center',html:$(content),
        buttons_position:'outside',buttons:[{name:labels[1],onSelect:close}],onBack:close});
    }
    function installCinemaOverviewButton(root,right,movie,item) {
      if(!movie.overview||root.__glassCinemaMore)return;
      var button=document.createElement('div');
      button.className='glass-cinema-more selector hide';
      button.setAttribute('role','button');
      button.textContent=cinemaOverviewLabels()[0]+' ›';
      // Append after native buttons in DOM order while CSS places it under
      // the overview. Initial focus stays on the native controls.
      right.appendChild(button);
      root.__glassCinemaMore=button;
      bindAction(button,function(){showCinemaOverview(movie,button,item);});
      if(item&&window.$)$(button).on('hover:focus hover:hover hover:touch',function(){item.last=button;});
    }
    function measureCinemaOverview(root,key,budget) {
      if(root.__glassCinemaOverviewKey===key)return;
      var button=root.__glassCinemaMore;
      var text=root.querySelector&&root.querySelector('.glass-cinema-overview');
      if(!text||!button)return;
      var line=window.getComputedStyle ? parseFloat(window.getComputedStyle(text).lineHeight) : 0;
      var right=budget && text.parentNode;
      function fit() {
        if(!text.style)return cinemaOverviewMaxLines;
        if(!right||!(line>0)){
          text.style.removeProperty('--glass-cinema-lines');
          return cinemaOverviewMaxLines;
        }
        var space=budget-(right.offsetHeight-text.offsetHeight);
        var lines=Math.max(1,Math.min(cinemaOverviewMaxLines,Math.floor(space/line)));
        text.style.setProperty('--glass-cinema-lines',String(lines));
        return lines;
      }
      button.classList.toggle('hide',true);
      var lines=fit(), height=text.clientHeight;
      if(!height){root.__glassCinemaOverviewKey=null;return;}
      var overflow=text.scrollHeight>height+1;
      // Old WebKit may report the clamped scrollHeight. Check natural height
      // only when the text already fills its preview.
      if(!overflow&&line>0&&height>=line*lines-2&&text.style){
        var clamp=text.style.getPropertyValue('-webkit-line-clamp');
        var max=text.style.getPropertyValue('max-height');
        var cp=text.style.getPropertyPriority('-webkit-line-clamp');
        var mp=text.style.getPropertyPriority('max-height');
        try{
          text.style.setProperty('-webkit-line-clamp','unset','important');
          text.style.setProperty('max-height','none','important');
          overflow=text.scrollHeight>height+1||text.clientHeight>height+1;
        }finally{
          if(clamp)text.style.setProperty('-webkit-line-clamp',clamp,cp);else text.style.removeProperty('-webkit-line-clamp');
          if(max)text.style.setProperty('max-height',max,mp);else text.style.removeProperty('max-height');
        }
      }
      button.classList.toggle('hide',!overflow);
      if(overflow&&right)fit();
      root.__glassCinemaOverviewKey=key;
    }
    function syncCinemaLayer(resize) {
      if(!document.body||!pluginEnabled()||!Lampa.Storage||typeof Lampa.Storage.field!=='function'||
         !Lampa.Storage.field('background')||Lampa.Storage.field('light_version')){clearCinemaLayer();return;}
      var root=qs('.activity--active .full-start-new.glass-cinematic');
      if(!root){clearCinemaLayer();return;}
      var w=window.innerWidth,h=window.innerHeight;
      if(w<791||w<=h){
        clearCinemaLayer();
        if(root.classList&&root.classList.contains('glass-cinema-summary'))measureCinemaOverview(root,'portrait:'+w+':'+h);
        return;
      }
      var layer=qs('.background');
      if(root.__glassReloadArt && root.__glassArtQuality!==getFocusBackgroundQuality()){
        // Activities may have been detached from the DOM during the switch.
        if(cinemaLayerRoot===root)clearCinemaLayer();
        discardBackdrop(root.__glassCinemaRequest);
        root.__glassCinemaRequest=root.__glassCinemaArt=null;
        document.body.classList.add('glass-full-loading');
        root.__glassReloadArt();
      }
      var changed=cinemaLayerRoot!==root;
      if(!layer||!root.__glassCinemaArt||!root.__glassCinemaShade)clearCinemaLayer();
      else if(changed){
        clearCinemaLayer();
        detachBridge();
        root.__glassCinemaArt.className='glass-cinema-art';
        layer.appendChild(root.__glassCinemaArt);
        layer.appendChild(root.__glassCinemaShade);
        cinemaLayerRoot=root;
        document.body.classList.add('glass-cinema-active');
        document.body.classList.remove('glass-full-loading');
      }
      if(resize||!root.__glassCinemaMeasured){
        var scroll=root.closest&&root.closest('.scroll');
        var sr=scroll?scroll.getBoundingClientRect():{top:0,bottom:h};
        root.__glassCinemaInset=cinemaInitialInset(root,scroll,sr);
        var reserve=0,nav=qs('.navigation-bar');
        if(nav&&nav.offsetHeight){
          var nr=nav.getBoundingClientRect();
          if(nr.top>=h*.6&&nr.bottom<=h+2)
            reserve=Math.max(0,h-nr.top+8);
        }
        // The native scroll height may still belong to the previous layout during activity.toggle.
        // Lampa slides .activity__body from translateY(14%). Its viewport
        // position during opening must never become part of the height budget.
        var top=sr.top;
        var body=scroll && scroll.closest && scroll.closest('.activity__body');
        if(body && body.offsetParent){
          top+=body.offsetParent.getBoundingClientRect().top+body.offsetTop-body.getBoundingClientRect().top;
        }
        var height=cinemaAvailableHeight(h,top,h,root.__glassCinemaInset,reserve);
        var tv=false;
        try{tv=!!(Lampa.Platform&&Lampa.Platform.tv&&Lampa.Platform.tv());}catch(e){}
        var format=cinemaFormat(w,h,tv);
        var scale=cinemaScale(), unit=Math.max(15,format.unit*scale);
        var bottom=Math.round(h*format.gap);
        if(height>0){
          var key=[w,h,height,unit,bottom,scale,tv].join(':');
          if(root.__glassCinemaLayoutKey!==key){
            root.style.setProperty('--glass-cinema-width',format.width);
            root.style.setProperty('--glass-cinema-height',height+'px');
            root.style.setProperty('--glass-cinema-unit',unit.toFixed(2)+'px');
            root.style.setProperty('--glass-cinema-bottom',bottom+'px');
            root.style.setProperty('--glass-cinema-logo-limit',String((tv?20:15)*scale)+'vh');
            if(root.classList)root.classList.toggle('glass-cinema-compact',!tv);
            root.__glassCinemaLayoutKey=key;
          }
          root.__glassCinemaOverviewBudget=height-bottom;
          root.__glassCinemaMeasured=true;
        }
      }
      if(root.__glassCinemaLayoutKey)measureCinemaOverview(root,root.__glassCinemaLayoutKey,root.__glassCinemaOverviewBudget);
    }

    function cinemaArtworkEligible(movie) {
      return !!(pluginEnabled()&&movie&&!movie.adult&&/^\/[A-Za-z0-9._-]+$/.test(movie.backdrop_path||'')&&
        Lampa.Storage&&typeof Lampa.Storage.field==='function'&&Lampa.Storage.field('background')&&!Lampa.Storage.field('light_version'));
    }

    // Remove the native Details row before it is built, not by hiding its DOM:
    // otherwise the native vertical controller can still enter an invisible row.
    function removeCinemaDetailsRow(e) {
      // This event precedes creation of metadata_chart / metadata_tags rows.
      // Drop data already returned by a request started before the flag was set.
      if(pluginEnabled()&&e&&e.data&&e.data.metadata)delete e.data.metadata;
      var movie=e&&e.data&&e.data.movie, link=e&&e.link;
      if(!cinemaArtworkEligible(movie)||window.innerWidth<791||window.innerWidth<=window.innerHeight||
         !link||!Array.isArray(link.rows)||link.rows.indexOf('start')<0)return;
      for(var i=link.rows.length-1;i>=0;i--){
        var row=link.rows[i];
        if(row==='description'||(Array.isArray(row)&&row[0]==='description')){
          link.rows.splice(i,1);
          link.__glassCinemaDetailsRemoved=true;
        }
      }
    }

    // Cinematic full card, inspired by Tvigl / Applecation. Keep the native
    // activity loader until the initial artwork is ready, with a hard deadline.
    function holdCinemaActivity(activity,onRelease) {
      var finished=false,loaderArgs=null,toggleArgs=null,timer;
      var loader=activity&&activity.loader,toggle=activity&&activity.toggle;
      var canHold=typeof loader==='function'&&typeof toggle==='function';
      function delayedLoader(status){
        if(status===false){loaderArgs=arguments;return;}
        return loader.apply(this,arguments);
      }
      function delayedToggle(){toggleArgs=arguments;}
      function release(){
        if(finished)return;
        finished=true;
        clearTimeout(timer);
        if(canHold){
          if(activity.loader===delayedLoader)activity.loader=loader;
          if(activity.toggle===delayedToggle)activity.toggle=toggle;
        }
        try{onRelease();}catch(e){}
        if(canHold&&!(activity.component&&activity.component.destroyed)){
          try{if(loaderArgs)loader.apply(activity,loaderArgs);}finally{
            if(toggleArgs&&activity.is_started!==false)toggle.apply(activity,toggleArgs);
          }
        }
      }
      if(canHold){
        activity.loader=delayedLoader;
        activity.toggle=delayedToggle;
      }
      timer=setTimeout(release,900);
      return release;
    }

    function decorateCinematicFull(e) {
      var movie=e&&e.data&&e.data.movie;
      if(!pluginEnabled()||!movie||movie.adult||(!cinemaArtworkEligible(movie)&&!(e.link&&e.link.__glassCinemaDetailsRemoved)))return;
      var host=e.body&&(e.body.nodeType===1?e.body:e.body[0]);
      if(!host&&e.link&&e.link.html)host=e.link.html.nodeType===1?e.link.html:e.link.html[0];
      if(!host||!host.querySelector)return;
      var root=host.classList&&host.classList.contains('full-start-new')?host:host.querySelector('.full-start-new');
      if(!root||root.__glassCinematic)return;
      var right=root.querySelector('.full-start-new__right'),title=root.querySelector('.full-start-new__title');
      if(!right||!title)return;
      var overview=right.querySelector('.glass-cinema-overview');
      if(!overview){
        overview=document.createElement('div');overview.className='glass-cinema-overview';overview.style.display='none';
        overview.textContent=movie.overview||'';
        var details=root.querySelector('.full-start-new__details');
        if(details&&details.parentNode===right)right.insertBefore(overview,details);
        else right.appendChild(overview);
      }
      var item = e.link && e.link.items && e.link.items[0];
      root.__glassFullInfo = {movie:movie,item:item,summary:!!(e.link && e.link.__glassCinemaDetailsRemoved)};
      installCinemaOverviewButton(root,right,movie,item);
      if(e.link&&e.link.__glassCinemaDetailsRemoved)root.classList.add('glass-cinema-summary');
      if(!cinemaArtworkEligible(movie))return;
      // Layout is installed synchronously, before native loader(false).
      // Background failure must never revert the geometry to the old card.
      var key=logoTypeOf(movie)+'/'+logoIdOf(movie)+'/'+movie.backdrop_path;
      root.__glassCinematic=key;
      root.classList.add('glass-cinematic');
      if(host.classList)host.classList.add('glass-cinema-host');
      var wide=window.innerWidth>=791&&window.innerWidth>window.innerHeight;
      var revealed=false,bgDone=false,logoDone=false;
      var release=wide?holdCinemaActivity(e.object&&e.object.activity||e.link&&e.link.activity,function(){
        revealed=true;
        var full=e.link;
        if(current() && full && full.active===0 && full.scroll && full.scroll.reset &&
           root===qs('.activity--active .full-start-new.glass-cinematic')) full.scroll.reset();
        syncCinemaLayer(true);
        if(window.requestAnimationFrame) window.requestAnimationFrame(function(){
          if(current() && root===qs('.activity--active .full-start-new.glass-cinematic')){
            root.__glassCinemaOverviewKey=null;
            syncCinemaLayer(true);
          }
        });
      }):function(){revealed=true;};
      root.__glassReleaseCinema=release;
      function current(){return pluginEnabled()&&root.__glassCinematic===key&&document.body.contains(root);}
      function logoCurrent(){
        return current()&&(!wide||!revealed||root===qs('.activity--active .full-start-new.glass-cinematic'));
      }
      function ready(){if(bgDone&&logoDone)release();}
      function finishLogo(){logoDone=true;ready();}
      function finishBg(){bgDone=true;ready();}
      try{syncCinemaLayer(true);}catch(err){reportGlassIssue('syncCinemaLayer',err,movie);}
      root.__glassReloadArt=function(){
        try{
          var quality=root.__glassArtQuality=getFocusBackgroundQuality();
          var reused=wide && isSharedFullActive(e.object) && matchingBackdrop(movie);
          var bg=reused || document.createElement('img');
          // Opening before the preview debounce has elapsed starts the one shared request here.
          if(!reused && homeBackdropHost && wide && isSharedFullActive(e.object) && logoIdOf(movie)){
            detachBridge();
            if(homeBackdrop && homeBackdrop.image.__glassPreviewPending)discardBackdrop(homeBackdrop.image);
            homeBackdrop={image:bg,key:logoTypeOf(movie)+'/'+logoIdOf(movie),quality:quality};
          }
          root.__glassCinemaRequest=bg;
          bg.__glassPreviewPending=false;
          bg.className='glass-cinema-art';bg.alt='';bg.style.display='none';
          var shade=document.createElement('div');shade.className='glass-cinema-shade';shade.style.display='none';
          bg.onerror=function(){
            if(root.__glassCinemaRequest!==bg || quality!==getFocusBackgroundQuality())return;
            bg.onload=bg.onerror=null;
            if(homeBackdrop && homeBackdrop.image===bg) homeBackdrop=null;
            if(current() && root===qs('.activity--active .full-start-new.glass-cinematic')) document.body.classList.remove('glass-full-loading');
            finishBg();
          };
          bg.onload=function(){
            if(root.__glassCinemaRequest!==bg || quality!==getFocusBackgroundQuality())return;
            bg.onload=bg.onerror=null;
            if(current()){
              root.__glassCinemaArt=bg;root.__glassCinemaShade=shade;
              try{syncCinemaLayer(true);}catch(err){reportGlassIssue('syncCinemaLayer',err,movie);}
            }
            finishBg();
          };
          if(reused){
            if(bg.naturalWidth) bg.onload();
            else if(bg.complete) bg.onerror();
          }else{
            var url=Lampa.TMDB.image('t/p/'+(quality==='low'?'w780':quality==='medium'?'w1280':'original')+movie.backdrop_path);
            if(url)bg.src=url;else bg.onerror();
          }
        }catch(err){
          if(current() && root===qs('.activity--active .full-start-new.glass-cinematic'))document.body.classList.remove('glass-full-loading');
          reportGlassIssue('cinemaBackground',err,movie);finishBg();
        }
      };
      root.__glassReloadArt();
      // Load logo in parallel with backdrop, rather than starting it afterwards.
      try{
        var logo=document.createElement('img');logo.className='glass-cinema-logo';logo.alt=movie.title||movie.name||'';logo.style.display='none';
        title.parentNode.insertBefore(logo,title);
        function received(logos,reason,ruTitle){
          if(logoCurrent()&&ruTitle)title.textContent=ruTitle;
          if(!logoCurrent()||!logos||!logos.length){finishLogo();return;}
          root.__glassCancelCinemaLogo=renderLogo(logo,logos,logoCurrent,function(){
            if(logoCurrent()){
              root.classList.add('glass-cinema-has-logo');
              root.__glassCinemaOverviewKey=null;
              if(wide&&revealed)syncCinemaLayer(true);
            }
            finishLogo();
          },finishLogo,'w500');
        }
        root.__glassCinemaLookup=fetchCinemaLogo(movie,received,root);
      }catch(err){reportGlassIssue('cinemaLogo',err,movie);finishLogo();}
    }

    function installSharedFullBackgroundHook() {
      if (sharedFullHook || !focusBackgroundHook || typeof WeakMap !== 'function' ||
          typeof Promise !== 'function') return;
      try {
        var utils = Lampa.Utils, bg = Lampa.Background;
        if (!utils || !bg || !Lampa.Activity || typeof Lampa.Activity.active !== 'function' ||
            typeof utils.imgLoad !== 'function' ||
            typeof utils.cardImgBackgroundBlur !== 'function' ||
            typeof bg.immediately !== 'function' || typeof bg.change !== 'function') return;
        var nativeLoad = utils.imgLoad, nativeBlur = utils.cardImgBackgroundBlur;
        var nativeImmediate = bg.immediately;
        sharedFullRoots = new WeakMap();
        sharedFullMovies = new WeakMap();

        utils.imgLoad = function (image) {
          var el = image && (image.nodeType === 1 ? image : image[0]);
          if (pluginEnabled() && el && el.classList && el.classList.contains('full-start__background') &&
              el.parentNode && sharedFullRoots.has(el.parentNode) &&
              sharedFullUrl(sharedFullRoots.get(el.parentNode)) !== null) {
            // Skip the separate native image before its src is assigned.
            el.parentNode.removeChild(el);
            return;
          }
          return nativeLoad.apply(this, arguments);
        };
        utils.cardImgBackgroundBlur = function (movie) {
          if (movie && sharedFullMovies.has(movie) && isSharedFullActive(sharedFullMovies.get(movie))) {
            var url = sharedFullUrl(movie);
            if (url !== null) {
              var token = {url:url,shared:useCinemaBackdrop(movie)};
              sharedFullImmediate = token;
              // Native full:onStart immediately calls Background.immediately
              // with this result. Never redirect a later unrelated invocation.
              Promise.resolve().then(function () {
                if (sharedFullImmediate === token) sharedFullImmediate = null;
              });
              return url;
            }
          }
          return nativeBlur.apply(this, arguments);
        };
        bg.immediately = function (url) {
          var token = sharedFullImmediate;
          sharedFullImmediate = null;
          if (pluginEnabled() && token && token.url === url) {
            if(token.shared) return;
            // change() retains the main-screen tint and skips the same URL.
            return bg.change(url);
          }
          return nativeImmediate.apply(this, arguments);
        };
        sharedFullHook = true;
      } catch (e) { }
    }

    function getRatingStyle() {
      try {
        if (!window.Lampa || !Lampa.Storage) return 'color';
        var value = Lampa.Storage.get(RATING_STYLE_KEY, 'color') || 'color';
        return value === 'mono' ? 'mono' : 'color';
      } catch (e) { return 'color'; }
    }

    function storageFlagOn(key, def) {
      try {
        if (!window.Lampa || !Lampa.Storage) return def !== 'off';
        return Lampa.Storage.get(key, def) !== 'off';
      } catch (e) { return def !== 'off'; }
    }

    function backdropEnabled() { return storageFlagOn(BACKDROP_KEY, 'off'); }
    function badgeEnabled() { return storageFlagOn(BADGE_KEY, 'on'); }
    function ratingEnabled() { return storageFlagOn(RATING_KEY, 'on'); }
    function clockSecondsEnabled() { return storageFlagOn(CLOCK_SECONDS_KEY, 'off'); }


    var EXPERIMENTAL_COMPONENT = 'agnative_performance';
    var ADVANCED_COMPONENT = 'agnative_advanced';
    var SERVICE_COMPONENT = 'agnative_service';
    var homeDragKey='appletv_agnative_home_mouse_drag', seasonCollapseKey='appletv_agnative_season_collapse';
    var contentScaleIds=['player','torrents','episodes'], contentScalePrefix='appletv_agnative_scale_';
    var contentScaleStyleId='agnative-content-scales';
    var GRAPHICS = [
      {id:'panel_blur',name:'Стекло панелей и меню',desc:'Размытие и прозрачность верхней панели, бокового меню и окон. Размытие повышает нагрузку на GPU, особенно на слабых ТВ.',values:{high:'Размытие',low:'Без размытия, плотнее',ultra:'Непрозрачные'}},
      {id:'badge_blur',name:'Стекло плашек',desc:'Размытие и фон рейтинга, типа фильма и номера серии. Размытие множества плашек заметно увеличивает нагрузку GPU; без размытия предпочтительнее.',values:{high:'Размытие',low:'Без размытия',ultra:'Плотный фон'}},
      {id:'shadows',name:'Тени и подсветка',desc:'Тени карточек, текста, кнопок и окон. Полные тени увеличивают расходы на отрисовку.',values:{high:'Полные',low:'Облегчённые',ultra:'Минимальные',off:'Без теней'}},
      {id:'clip',name:'Обрезка по форме',desc:'Дополнительный clip-path; обычное скругление сохраняется. Включённая обрезка может увеличить нагрузку на отрисовку.',values:{high:'Включена',ultra:'Выключена'},lowAs:'high'},
      {id:'filters',name:'Цветовые фильтры',desc:'Яркость и насыщенность выбранных карточек. Включённые фильтры повышают нагрузку GPU.',values:{high:'Включены',ultra:'Выключены'},lowAs:'ultra'},
      {id:'focus',name:'Увеличение при выборе',desc:'Карточки, серии, актёры и элементы меню; без наклонов. Обычное увеличение может потребовать больше перерисовок.',values:{high:'Обычное',low:'Умеренное',ultra:'Без увеличения'}},
      {id:'card_motion',name:'Переходы карточек',desc:'Плавность изменения масштаба и оформления. Плавные переходы увеличивают работу отрисовки при перемещении фокуса.',values:{high:'Плавные',low:'Короткие',ultra:'Мгновенные'}},
      {id:'ui_motion',name:'Переходы меню и списков',desc:'Анимации окон, кнопок, бокового меню, торрентов и источников. Плавные переходы повышают нагрузку во время движения меню.',values:{high:'Плавные',low:'Упрощённые',ultra:'Минимальные'}},
      {id:'layers',name:'Подготовка слоёв карточек',desc:'Подсказки GPU will-change. Могут повышать расход памяти. Включение может увеличить расход видеопамяти; ускорение не гарантировано.',values:{high:'Включена',ultra:'Выключена'},lowAs:'high'},
      {id:'overlay',name:'Фон метаданных карточек',desc:'Дополнительный фон текстового блока; основной градиент остаётся. Обычный дополнительный фон немного увеличивает работу отрисовки.',values:{high:'Обычный',ultra:'Прозрачный'},lowAs:'high'},


      {id:'logo_quality',name:'Разрешение логотипов',desc:'Размер запрашиваемых PNG логотипов; исходник остаётся fallback. w300 требует больше трафика и памяти, чем w185.',values:{high:'w300',ultra:'w185'},lowAs:'ultra'},
      {id:'logo_queue',name:'Параллельная загрузка логотипов',desc:'Количество одновременно выполняемых запросов. 4 запроса одновременно повышают пиковую нагрузку сети и декодирования.',values:{high:'4',low:'2',ultra:'1'}},
      {id:'art_queue',name:'Проверка изображений',desc:'Количество параллельных проверок метаданных изображений. 2 проверки одновременно повышают пиковую сетевую нагрузку.',values:{high:'2',ultra:'1'},lowAs:'ultra'},
      {id:'poster_logos',name:'Логотипы на горизонтальных постерах',desc:'Дополнительные логотипы в режиме исходных постеров. Да — дополнительные запросы, декодирование и память.',values:{high:'Да',ultra:'Нет'},lowAs:'high'},
      {id:'episodes',name:'Оформление карточек серий',desc:'Дополнительная обработка карточек серий и их логотипов. Да — дополнительная обработка DOM и изображений.',values:{high:'Да',ultra:'Нет'},lowAs:'high'},
      {id:'patch_delay',name:'Обработка новых карточек',desc:'Пауза перед пакетной обработкой добавленного DOM. 60 мс — обработка чаще, выше риск нагрузки при массовом добавлении карточек.',values:{high:'60 мс',ultra:'160 мс'},lowAs:'high'}
    ];
    var graphicsDefs={},graphicsRuntimeValues=null,graphicsSnapshotKey='';
    GRAPHICS.forEach(function(def){graphicsDefs[def.id]=def;});
    function graphicsKey(id){return 'appletv_agnative_graphics_'+id;}
    function graphicsDef(id){return graphicsDefs[id];}
    var MIN_GRAPHICS={panel_blur:'low',badge_blur:'low',shadows:'off',clip:'ultra',filters:'ultra',
      focus:'ultra',card_motion:'ultra',ui_motion:'ultra',layers:'ultra',overlay:'high',
      logo_quality:'high',logo_queue:'high',art_queue:'high',poster_logos:'ultra',episodes:'ultra',patch_delay:'ultra'};
    var COMMON_GRAPHICS={panel_blur:'high',badge_blur:'low',shadows:'low',clip:'high',filters:'ultra',
      focus:'high',card_motion:'high',ui_motion:'high',layers:'ultra',overlay:'ultra',
      logo_quality:'high',logo_queue:'high',art_queue:'high',poster_logos:'high',episodes:'high',patch_delay:'ultra'};
    function presetGraphics(id,mode){
      if(mode==='min')return MIN_GRAPHICS[id];
      return mode==='max' ? (id==='badge_blur'?'low':'high') : COMMON_GRAPHICS[id]||'high';
    }
    function graphicsLevel(id,mode,level){
      var def=graphicsDef(id);
      if(!def)return 'high';
      mode=mode||getPerfMode();
      if(mode==='custom'){
        try{
          var saved=Lampa.Storage.get(graphicsKey(id),'');
          if(Object.prototype.hasOwnProperty.call(def.values,saved))return saved;
          return presetGraphics(id,Lampa.Storage.get(graphicsKey('base'),'common'));
        }catch(e){}
      }
      return presetGraphics(id,mode);
    }
    function graphicsRuntimeLevel(id){
      return graphicsRuntimeValues&&graphicsRuntimeValues[id]||graphicsLevel(id);
    }
    function invalidateGraphicsSnapshot(){graphicsRuntimeValues=null;graphicsSnapshotKey='';}
    function syncGraphicsEffects(){
      if(!document.body)return;
      var enabled=pluginEnabled(),mode=getPerfMode(),level=resolvePerfLevel(),key=mode+':'+level;
      if(enabled&&(!graphicsRuntimeValues||graphicsSnapshotKey!==key)){
        var snapshot={};
        GRAPHICS.forEach(function(def){snapshot[def.id]=graphicsLevel(def.id,mode,level);});
        graphicsRuntimeValues=snapshot;graphicsSnapshotKey=key;
      }
      GRAPHICS.forEach(function(def){
        var attr='data-glass-opt-'+def.id.replace(/_/g,'-');
        if(enabled){
          var value=graphicsRuntimeValues[def.id];
          if(document.body.getAttribute(attr)!==value)document.body.setAttribute(attr,value);
        }else document.body.removeAttribute(attr);
      });
      if(!enabled)invalidateGraphicsSnapshot();
    }
    function enterManualGraphics(){
      if(getPerfMode()==='custom')return;
      var base=getPerfMode(),quality=getFocusBackgroundQuality();
      Lampa.Storage.set(FOCUS_BG_QUALITY_KEY,quality);
      GRAPHICS.forEach(function(def){Lampa.Storage.set(graphicsKey(def.id),graphicsLevel(def.id));});
      Lampa.Storage.set(graphicsKey('base'),base);
      Lampa.Storage.set(PERF_MODE_KEY,'custom');
    }
    function applyGraphicsChanges(){
      invalidateGraphicsSnapshot();
      syncPerfMode();
      perfModeDirty=true;
      schedulePatch();
    }
    function chooseGraphicsValue(id,value){
      var def=graphicsDef(id);
      if(!def||!Object.prototype.hasOwnProperty.call(def.values,value))return;
      enterManualGraphics();
      Lampa.Storage.set(graphicsKey(id),value);
      applyGraphicsChanges();
    }
    // Split inherited low/ultra declarations by effect, not by entire preset.
    // The fallback profile selector is retained only for old external benchmark
    // fixtures which do not set the new attributes.
    function performanceCSSGroup(selector,property){
      var card=/\.card(?:[.:\s\[]|$)|\.card-episode|\.full-episode|\.nfx-card|\.full-person|\.full-start-new__poster|\.full-start__img/.test(selector);
      var badge=/\.nfx-card-(?:logo|rating)|\.full-episode__num/.test(selector);
      if(/backdrop-filter/.test(property)||(/^(background|background-color)$/.test(property)&&!/\.nfx-card-overlay|\.focus|\.hover|\.selector/.test(selector)))return badge?'badge_blur':'panel_blur';
      if(/^(box-shadow|text-shadow)$/.test(property))return 'shadows';
      if(/clip-path/.test(property))return 'clip';
      if(property==='filter')return 'filters';
      if(/^(will-change|transform-style)$/.test(property))return 'layers';
      if(/^(transition|animation)/.test(property))return card?'card_motion':'ui_motion';
      if(/\.nfx-card-overlay/.test(selector)&&/^background/.test(property))return 'overlay';
      if(/^(transform|outline|outline-offset|border-color|background|background-color|box-sizing)$/.test(property)&&/\.focus|\.hover|\.traverse|\.is-active/.test(selector))return 'focus';
      return 'ui_motion';
    }
    function splitPerformanceCSS(css){
      return css.replace(/([^{}]+)\{([^{}]*)\}/g,function(rule,selectors,body){
        if(!/\[data-agnative-perf="(?:low|ultra)"\]/.test(selectors))return rule;
        var out=[];
        selectors.split(',').forEach(function(raw){
          var selector=raw.trim();
          var match=/\[data-agnative-perf="(low|ultra)"\]/.exec(selector);
          if(!match){out.push(selector+'{'+body+'}');return;}
          var grouped={};
          body.split(';').forEach(function(decl){
            decl=decl.trim();if(!decl)return;
            var colon=decl.indexOf(':');if(colon<1)return;
            var group=performanceCSSGroup(selector,decl.slice(0,colon).trim());
            (grouped[group]||(grouped[group]=[])).push(decl);
          });
          Object.keys(grouped).forEach(function(group){
            var attr='data-glass-opt-'+group.replace(/_/g,'-');
            var val=match[1],def=graphicsDef(group);
            // Collapse equal levels for binary settings without losing either
            // profile's original declaration. The dedicated overrides below
            // cover reductions that the old presets did not specify.
            if(def&&def.lowAs&&val==='low'){
              if(def.lowAs==='high')return;
              val=def.lowAs;
            }
            var normal=selector.replace(match[0],'['+attr+'="'+val+'"]');
            var fallback=selector.replace(match[0],match[0]+':not(['+attr+'])');
            out.push(normal+','+fallback+'{'+grouped[group].join(';')+';}');
          });
        });
        return '\n'+out.join('\n');
      });
    }
    var profileDescriptions={min:'Для телевизоров',common:'Для ТВ-приставок',max:'Все эффекты на максимум. Только для мощных систем.'};
    function profileLabels(){
      var labels={min:'Минимальный',common:'Общий',max:'Максимальный'};
      if(getPerfMode()==='custom')labels.custom='Ручные настройки';
      return labels;
    }
    function currentGraphicsProfileLabel(){return profileLabels()[getPerfMode()];}
    function tvCatalogSettings(){
      // Only theme keys. Apply once, so subsequent edits survive restarts.
      var settings=[[TOPNAV_SIZE_KEY,'md'],[BACKDROP_KEY,'off'],
        [CARD_IMAGE_MODE_KEY,'poster'],[CARD_SIZE_KEY,'auto2'],[CARD_SIZE_KEY+'_rows','2'],
        [OVERLAY_ALIGN_KEY,'start'],[BADGE_KEY,'on'],[RATING_KEY,'on'],[RATING_STYLE_KEY,'color'],
        [LOGO_TITLE_KEY,'false'],[POSTER_QUALITY_KEY,'w500'],[CLOCK_SECONDS_KEY,'off']];
      settings.forEach(function(pair){Lampa.Storage.set(pair[0],pair[1],true);});
    }
    function chooseProfile(value){
      if(value==='custom')return;
      if(!Object.prototype.hasOwnProperty.call(profileDescriptions,value))return;
      Lampa.Storage.set(FOCUS_BG_PROFILE_KEY,'');
      Lampa.Storage.set(PERF_MODE_KEY,value);
      applyGraphicsChanges();
    }
    function refreshGraphicsLabels(){
      try{
        qsa('[data-name="agnative_graphics_profile"] .glass-graphics-value').forEach(function(n){n.textContent=currentGraphicsProfileLabel();});
        qsa('[data-name="agnative_graphics_background_quality"] .glass-graphics-value').forEach(function(n){n.textContent=backgroundQualityLabels()[getFocusBackgroundQuality()];});
        GRAPHICS.forEach(function(def){
          qsa('[data-name="'+graphicsKey(def.id)+'"] .glass-graphics-value').forEach(function(n){n.textContent=def.values[graphicsLevel(def.id)];});
        });
      }catch(e){}
    }
    function graphicsSelect(title,values,current,changed,descriptions,done){
      var prev=Lampa.Controller.enabled().name;
      Lampa.Select.show({title:title,items:Object.keys(values).map(function(v){return {title:values[v],subtitle:descriptions&&descriptions[v]||'',value:v,selected:v===current};}),
        onBack:function(){try{if(done)done();}finally{Lampa.Controller.toggle(prev);}},
        onSelect:function(item){
          try{
            if(item&&Object.prototype.hasOwnProperty.call(values,item.value)){
              changed(item.value);
              if(done)done();
            }
            refreshGraphicsLabels();
          }finally{Lampa.Controller.toggle(prev);}
        }});
    }
    function graphicsButton(id,title,description,read,values,write){
      Lampa.SettingsApi.addParam({component:EXPERIMENTAL_COMPONENT,param:{name:id,type:'button'},
        field:{name:title,description:description},
        onRender:function(item){
          var el=item&&item[0];if(!el)return;
          var node=document.createElement('div');node.className='settings-param__value glass-graphics-value';
          node.textContent=values()[read()]||'Недоступно';
          el.insertBefore(node,el.querySelector('.settings-param__descr')||null);
        },
        onChange:function(){graphicsSelect(title,values(),read(),write,id==='agnative_graphics_profile'?profileDescriptions:null);}});
    }
    function backgroundQualityLabels(){return {original:'Оригинал',medium:'w1280',low:'w780'};}
    function registerGraphicsSettings(){
      var title=function(name){Lampa.SettingsApi.addParam({component:EXPERIMENTAL_COMPONENT,param:{type:'title'},field:{name:name}});};
      graphicsButton('agnative_graphics_profile','Профиль','Минимальный — для телевизоров, с кинематографическим каталогом и вертикальными постерами. Общий — для ТВ-приставок. Максимальный — все эффекты на максимум. Только для мощных систем.',
        getPerfMode,profileLabels,chooseProfile);
      graphicsButton('agnative_graphics_background_quality','Качество фонового изображения','Меняется профилем; ручной выбор сохраняется. Оригинал требует больше трафика, памяти и декодирования, чем w1280 и w780.',
        getFocusBackgroundQuality,backgroundQualityLabels,function(value){enterManualGraphics();Lampa.Storage.set(FOCUS_BG_QUALITY_KEY,value);applyGraphicsChanges();});
      title('Графика темы');
      GRAPHICS.slice(0,10).forEach(function(def){graphicsButton(graphicsKey(def.id),def.name,def.desc,function(){return graphicsLevel(def.id);},function(){return def.values;},function(v){chooseGraphicsValue(def.id,v);});});
      title('Обработка изображений');
      GRAPHICS.slice(10).forEach(function(def){graphicsButton(graphicsKey(def.id),def.name,def.desc,function(){return graphicsLevel(def.id);},function(){return def.values;},function(v){chooseGraphicsValue(def.id,v);});});
    }
    function getPerfMode() {
      try {
        var v = Lampa.Storage.get(PERF_MODE_KEY, 'min');
        return v==='min'||v==='max'||v==='custom' ? v : 'common';
      } catch(e){return 'min';}
    }

    function resolvePerfLevel() {
      var mode=getPerfMode();
      return mode==='min'||mode==='common' ? 'low' : 'high';
    }

    function detectFlexGapSupport() {
      if (flexGapSupport !== null) return flexGapSupport;
      try {
        if (!document.body) return true;
        var test = document.createElement('div');
        test.style.cssText = 'display:flex;flex-direction:column;row-gap:1px;position:absolute;visibility:hidden;';
        test.appendChild(document.createElement('div'));
        test.appendChild(document.createElement('div'));
        document.body.appendChild(test);
        flexGapSupport = test.scrollHeight === 1;
        document.body.removeChild(test);
      } catch (e) { flexGapSupport = true; }
      return flexGapSupport;
    }

    function t(key) {
      try {
        if (window.Lampa && Lampa.Lang && typeof Lampa.Lang.translate === 'function') {
          registerI18nToLampa();
          return Lampa.Lang.translate(key, getUiLang());
        }
      } catch (e) { }
      return key;
    }

    function sceneActive() {
      return true;
    }

    function cancelArtworkWork() {
      if(typeof homeBackdrop!=='undefined' && homeBackdrop){detachBridge();homeBackdrop=null;}
      resetImageWrites();
      clearTimeout(posterRetryTimer);
      posterRetryTimer = posterWakeAt = 0;
      posterOverflow = false;
      if (logoObserver) logoObserver.disconnect();
      logoObserver = null;
      var logos = logoPending, posters = posterPending;
      logoOverflow=false;
      logoQueue.length = posterQueue.length = 0;
      logoPending = {};
      posterPending = Object.create(null);
      logoActive = posterActive = 0;
      [logos,posters].forEach(function (pending) {
        Object.keys(pending).forEach(function (key) {
          if (pending[key].cancel) pending[key].cancel();
        });
      });
      clearTimeout(artworkTimer);
      artworkTimer = null;
      artworkQueue.length = 0;
      Object.keys(artworkRecords).forEach(function (key) {
        var record = artworkRecords[key];
        if (record.cancel) record.cancel();
      });
      artworkRecords = Object.create(null);
      artworkOrder.length = 0;
    }

    function cleanThemeNodes(root) {
      resetCardSwitches(root);
      qsa('[data-glass-kp-label]',root).forEach(function(el){syncKpLabel(el,false);});
      if(typeof clearHomePosterCard==='function')qsa('.glass-poster-progress-active',root).forEach(clearHomePosterCard);
      qsa('.agnative-explorer-back',root).forEach(function (button) {
        if (button.parentNode) button.parentNode.__agnativeBackInjected = false;
        button.remove();
      });
      qsa('.full-start-new__buttons',root).forEach(function (bar) {
        if (bar.__glassWatchItem) clearDirectWatchButtons(bar.__glassWatchItem, false);
      });
      qsa('.full-start-new',root).forEach(function (el) {
        if (!el.__glassCinematic && !el.__glassCinemaMore) return;
        if (el.__glassReleaseCinema) el.__glassReleaseCinema();
        if (typeof el.__glassCinemaLookup==='function') el.__glassCinemaLookup();
        el.__glassCinemaLookup=null;
        if (el.__glassCancelCinemaLogo) el.__glassCancelCinemaLogo();
        el.__glassCancelCinemaLogo = el.__glassReleaseCinema = null;
        if (el.__glassCinemaMore) el.__glassCinemaMore.remove();
        el.__glassCinemaMore = el.__glassCinematic = el.__glassCinemaOverviewKey = null;
        el.__glassReloadArt=el.__glassCinemaRequest=el.__glassCinemaArt=el.__glassArtQuality=null;
        el.__glassCinemaMeasured = false;
        el.__glassCinemaLayoutKey = null;
        el.classList.remove('glass-cinematic','glass-cinema-summary','glass-cinema-has-logo');
        qsa('.glass-cinema-overview,.glass-cinema-logo',el).forEach(function (child) { child.remove(); });
      });
      qsa('.glass-cinema-host',root).forEach(function (el) { el.classList.remove('glass-cinema-host'); });
    }

    function resumeFullCards(container) {
      qsa('.full-start-new',container).forEach(function (root) {
        var info = root.__glassFullInfo;
        if (!info || root.__glassCinematic || root.querySelector('.glass-cinema-overview')) return;
        var link = {items:[info.item],__glassCinemaDetailsRemoved:info.summary};
        decorateCinematicFull({body:root,data:{movie:info.movie},link:link});
      });
      qsa('.full-start-new__buttons',container).forEach(function (bar) {
        if (bar.__glassWatchItem && !bar.querySelector('.glass-direct-source')) syncDirectWatchButtons(bar.__glassWatchItem);
      });
    }

    function stopCardWork() {
      if(typeof resetPosterTimelineIndex==='function')resetPosterTimelineIndex();
      if(typeof bindPosterWatchedEvents==='function')bindPosterWatchedEvents(false);
      if(typeof gridScreens!=='undefined')gridScreens.slice().forEach(function(g){g.__glassGrid.release(true);});
      if(typeof homeScreens!=='undefined') homeScreens.slice().forEach(function(m){
        m.__glassHome.onDestroy();
        if(m.items[m.active]) m.scroll.update(m.items[m.active].render(true));
        if(Lampa.Layer && Lampa.Layer.visible && document.body.contains(m.html))Lampa.Layer.visible(m.html);
      });
      window.removeEventListener && window.removeEventListener('online', resumeOnlinePosters);
      if (cardObserver) cardObserver.disconnect();
      cardObserver = queueCardRoot = activityWork = startupMissing = null;
      cardsDirty = false;
      clearTimeout(cardPatchTimer);
      clearTimeout(scheduled);
      clearTimeout(startTimer);
      clearTimeout(activityTimer);
      clearTimeout(settingsAttachTimer);
      clearTimeout(resizeTimer);
      clearTimeout(leftdockHoverHideTimer);
      clearTimeout(catalogSourceTimer);
      catalogSourceTimer = null;
      scheduled = startTimer = activityTimer = cardPatchTimer = 0;
      clearInterval(clockTimer);
      clockTimer = null;
      cancelRowRender();
      if (topnavResizeBound) window.removeEventListener('resize', onTopnavResize);
      topnavResizeBound = false;
      disconnectMenuObserver();
      disconnectSettingsLifecycle();
      cancelArtworkWork();
      cleanThemeNodes(document);
      // Lampa keeps stopped activities outside document.body until Back.
      try {
        var pages = Lampa.Activity && Lampa.Activity.all && Lampa.Activity.all();
        if (Array.isArray(pages)) pages.forEach(function (page) {
          var el = page.activity && page.activity.render && page.activity.render(true);
          if (el && el.nodeType === 1 && !document.body.contains(el)) cleanThemeNodes(el);
        });
      } catch (e) {}
    }

    function removePluginUi() {
      try {
        syncDiscussionPolicy(false);
        syncContentScales(false);
        if(typeof releaseTopnavController==='function')releaseTopnavController();
        syncCinemaMetadataPolicy(false);
        releaseShotsGuard();
        releaseMixedHome();
        if (running || cardObserver || scheduled || startTimer || clockTimer || logoObserver || logoActive || posterActive) {
          running = false;
          stopCardWork();
        }
        restorePlayerLayout();
        if(integratedMkvSubtitles)integratedMkvSubtitles.stop();
        restoreSeasonLists();
        clearTorrentPreloadSkip(true);
        playerAudioState=null;
        try { var playerRender=Lampa.Player&&Lampa.Player.render(); var cacheNode=playerRender&&playerRender.find('.value--pieces')[0]; if(cacheNode){cacheNode.removeAttribute('data-glass-cache');cacheNode.removeAttribute('data-glass-cache-compact');} if(playerRender){playerRender.find('.value--stat').removeAttr('data-glass-peers data-glass-peers-label');playerRender.find('.value--speed').removeAttr('data-glass-speed');} } catch(e) {}
        clearCinemaLayer();
        invalidateGraphicsSnapshot();
        if (document.body) {
          document.body.classList.remove('glass-full-loading');
          document.body.classList.remove(BODY_CLASS);
          document.body.classList.remove(GLARE_CLASS);
          GRAPHICS.forEach(function(def){document.body.removeAttribute('data-glass-opt-'+def.id.replace(/_/g,'-'));});
          document.body.removeAttribute(CARD_ANIM_ATTR);
          document.body.removeAttribute(FONT_SIZE_ATTR);
          document.body.removeAttribute(CATEGORY_SIZE_ATTR);
          document.body.removeAttribute(CARD_SIZE_ATTR);
          document.body.removeAttribute(LOGO_SIZE_ATTR);
          document.body.removeAttribute(BACKDROP_ATTR);
          document.body.removeAttribute(BADGE_ATTR);
          document.body.removeAttribute(RATING_ATTR);
          document.body.removeAttribute(RATING_STYLE_ATTR);
          document.body.removeAttribute(OVERLAY_ALIGN_ATTR);
          document.body.removeAttribute(PERF_ATTR);
          document.body.removeAttribute(FLEX_GAP_ATTR);
          document.body.removeAttribute(CARD_IMAGE_MODE_ATTR);
          document.body.removeAttribute(TOPNAV_SIZE_ATTR);
          document.body.removeAttribute('data-glass-touch-nav');
          document.body.style.removeProperty('--glass-nav-unit');
          document.body.style.removeProperty('--glass-header-reserve');
          ['--glass-row-unit','--glass-portrait-cols','--glass-landscape-cols','--glass-portrait-width','--glass-landscape-width','--glass-portrait-unit','--glass-landscape-unit'].forEach(function (key) { document.body.style.removeProperty(key); });
        }
        var style = document.getElementById(STYLE_ID);
        if (style) style.remove();
        var hiddenStyle = document.getElementById('appletv-agnative-settings-hide-style');
        if (hiddenStyle) hiddenStyle.remove();
        styleSignature = '';
        var shell = document.querySelector('.agnative-topnav-shell');
        if (shell) shell.remove();
        var dock = document.querySelector('.agnative-topnav-rightdock');
        if (dock) dock.remove();
        var clock = document.getElementById(CLOCK_ID);
        if (clock) clock.remove();

        leftdockAuthorized = false;
        var previousDock=leftdockReturn;leftdockReturn=null;catalogReturn=null;releaseLeftdockEdge();
        var leftdock = document.querySelector('.agnative-leftdock');
        if (leftdock && leftdock.__agnativeAutoScrollObserver) leftdock.__agnativeAutoScrollObserver.disconnect();
        if (leftdock) leftdock.remove();
        try {
          var active = Lampa.Controller && Lampa.Controller.enabled && Lampa.Controller.enabled();
          if (active && active.name === 'agnative_leftdock') Lampa.Controller.toggle(previousDock&&previousDock.name||'content');
          else if(active&&active.name==='head')Lampa.Controller.toggle('content');
        } catch (e) {}
        var icon = qs('.head__menu-icon');
        if (icon && icon.__agnativeMenuIconRelease) icon.__agnativeMenuIconRelease();


        var headEl = document.querySelector('.head');
        if (headEl && headEl.__agnativeWheelBound) {
          headEl.removeEventListener('wheel', forwardWheelBelowTopnav, { passive: false });
          headEl.__agnativeWheelBound = false;
        }
        if (activityPushPatched && activityPushOriginal && window.Lampa && Lampa.Activity) {
          if (Lampa.Activity.push === activityPushPatched) Lampa.Activity.push = activityPushOriginal;
          activityPushPatched = false;
          activityPushOriginal = null;
        }
        if (controllerTogglePatched && controllerToggleOriginal && window.Lampa && Lampa.Controller) {
          if (Lampa.Controller.toggle === controllerTogglePatched) Lampa.Controller.toggle = controllerToggleOriginal;
          controllerTogglePatched = false;
          controllerToggleOriginal = null;
        }
      } catch (e) { }
    }

    function showReloadConfirm(cancel, beforeReload) {
      try {
        if (!window.Lampa || !Lampa.Modal || !Lampa.Lang || !window.$) return;
        Lampa.Modal.open({
          title: '',
          align: 'center',
          zIndex: 300,
          html: $('<div class="about">' + Lampa.Lang.translate('plugins_need_reload') + '</div>'),
          buttons: [
            {
              name: Lampa.Lang.translate('settings_param_no'),
              onSelect: function () {
                Lampa.Modal.close();
                if (typeof cancel === 'function') cancel();
              }
            },
            {
              name: Lampa.Lang.translate('settings_param_yes'),
              onSelect: function () {
                if (typeof beforeReload === 'function') beforeReload();
                window.location.reload();
              }
            }
          ]
        });
      } catch (e) { }
    }

    function settingsReturnIndex(buttonName) {
      // Lampa Component uses the index in its .selector collection, including
      // static rows, not the index in SettingsApi's full parameter list.
      var rows = qsa('.settings__body .selector');
      for (var i = 0; i < rows.length; i++) {
        if (rows[i].getAttribute('data-name') === buttonName) return i;
      }
      return 0;
    }

    // Each owned section remembers its own Back callback and the row that
    // opened it. Recreating a parent after a nested menu must preserve that
    // parent's original Back path, not silently revert to native settings root.
    var settingsSectionFrame = null;
    function openSettingsSection(name, buttonName, beforeOpen, afterBack, parent) {
      if (!name || !window.Lampa || !Lampa.Settings || !Lampa.Settings.create) return;
      var lastIndex=settingsReturnIndex(buttonName),parentName=parent||SETTINGS_COMPONENT;
      var ancestor=parentName!==SETTINGS_COMPONENT&&settingsSectionFrame&&
        settingsSectionFrame.name===parentName&&name!==parentName?settingsSectionFrame:null;
      var frame={name:name,back:function(){
        if(settingsSectionFrame!==frame)return;
        settingsSectionFrame=ancestor;
        var options={last_index:lastIndex};
        if(ancestor)options.onBack=ancestor.back;
        Lampa.Settings.create(parentName,options);
        if(afterBack)afterBack();
      }};
      settingsSectionFrame=frame;
      if(beforeOpen)beforeOpen();
      setTimeout(function(){
        if(settingsSectionFrame===frame)Lampa.Settings.create(name,{onBack:frame.back});
      },0);
    }

    function openTopnavSettingsSection() {
      openSettingsSection(TOPNAV_SETTINGS_COMPONENT, 'agnative_open_topnav_settings', function () {
        topnavSettingsOpen = true;
        syncTopnavPositions();
      }, function () {
        topnavSettingsOpen = false;
        schedulePatch();
      }, ADVANCED_COMPONENT);
    }

    function openSettingsHideSection() {
      openSettingsSection(SETTINGS_HIDE_COMPONENT, 'agnative_open_settings_hide', null, function () {
        schedulePatch();
      }, SERVICE_COMPONENT);
    }

    // Standard Lampa top-level settings sections (data-component values in settings/main template).
    function getSettingsSectionDefs() {
      return [
        { id: 'account',          label: langText('settings_cub_sync', 'Sync') },
        { id: 'interface',        label: langText('settings_main_interface', 'Interface') },
        { id: 'player',           label: langText('settings_main_player', 'Player') },
        { id: 'parser',           label: langText('settings_main_parser', 'Parser') },
        { id: 'server',           label: langText('settings_main_torrserver', 'TorrServer') },
        { id: 'tmdb',             label: 'TMDB' },
        { id: 'plugins',          label: langText('settings_main_plugins', 'Plugins') },
        { id: 'parental_control', label: langText('title_parental_control', 'Parental control') },
        { id: 'more',             label: langText('settings_main_rest', 'More') }
      ];
    }

    function getHiddenSettingsSections() {
      try {
        if (!window.Lampa || !Lampa.Storage) return ['account'];
        var raw = Lampa.Storage.get(SETTINGS_HIDE_KEY, ['account']);
        if (typeof raw === 'string') {
          if (!raw.trim()) return ['account'];
          try { raw = JSON.parse(raw); }
          catch (e) { raw = raw.split(',').map(function (s) { return s.trim(); }).filter(Boolean); }
        }
        return Array.isArray(raw) ? raw : ['account'];
      } catch (e) { return ['account']; }
    }

    function setHiddenSettingsSections(list) {
      try {
        if (!window.Lampa || !Lampa.Storage) return;
        Lampa.Storage.set(SETTINGS_HIDE_KEY, Array.isArray(list) ? list : []);
      } catch (e) { }
    }

    function toggleSettingsSectionHidden(id, hidden) {
      var list = getHiddenSettingsSections();
      var idx = list.indexOf(id);
      if (hidden && idx === -1) list.push(id);
      if (!hidden && idx !== -1) list.splice(idx, 1);
      setHiddenSettingsSections(list);
    }

    function getFallbackTopnavItems() {
      return [
        { action: 'main', label: langText('menu_main', t('nav_main')) },
        { action: 'movie', label: langText('menu_movies', t('nav_movie')) },
        { action: 'cartoon', label: langText('menu_multmovie', t('nav_cartoon')) },
        { action: 'tv', label: langText('menu_tv', t('nav_tv')) },
        { action: 'anime', label: langText('menu_anime', t('nav_anime')) },
        { action: 'release', label: langText('title_new', t('nav_release')) },
        { action: 'releases', label: langText('title_new', t('nav_release')) },
        { action: 'collection', label: langText('menu_collections', t('nav_collection')) },
        { action: 'collections', label: langText('menu_collections', t('nav_collection')) },
        { action: 'schedule', label: langText('menu_timeline', t('nav_schedule')) },
        { action: 'history', label: langText('menu_history', t('nav_history')) },
        { action: 'bookmarks', label: langText('menu_bookmark', t('nav_bookmarks')) },
        { action: 'notice', label: langText('title_notice', t('nav_notice')) },
        { action: 'feed', label: t('nav_feed') },
        { action: 'console', label: langText('menu_torrents', t('nav_console')) }
      ];
    }

    function getAvailableTopnavItems() {
      var defs = [];
      var seen = {};

      qsa('.menu .menu__item.selector[data-action]').forEach(function (item) {
        var action = item.getAttribute('data-action');
        if (!action || seen[action]) return;
        if (action === 'search' || action === 'settings') return;
        var label = '';
        var labelNode = qs('.menu__text, .menu__item-name, .menu__item-text', item);
        if (labelNode) label = (labelNode.textContent || '').trim();
        if (!label) label = (item.textContent || '').trim();
        if (!label) label = action;
        seen[action] = true;
        defs.push({ action: action, label: label });
      });

      getFallbackTopnavItems().forEach(function (item) {
        if (seen[item.action]) return;
        seen[item.action] = true;
        defs.push(item);
      });

      return defs;
    }

    function getStoredTopnavActions() {
      var defaults = ['main', 'movie', 'cartoon', 'tv'];
      try {
        if (!window.Lampa || !Lampa.Storage) return defaults;
        // Lampa.Storage.get can return '' for a missing key (even with null fallback).
        var raw = Lampa.Storage.get(TOPNAV_ITEMS_KEY, defaults);
        if (raw === null || typeof raw === 'undefined') return defaults;
        if (typeof raw === 'string') {
          raw = raw.trim();
          if (!raw) return defaults;
          try {
            raw = JSON.parse(raw);
          } catch (e) {
            raw = raw.split(',').map(function (item) { return item.trim(); }).filter(Boolean);
            if (!raw.length) return defaults;
          }
        }
        // An explicitly saved empty array means the user hid every item.
        return Array.isArray(raw) ? raw : defaults;
      } catch (e) {
        return defaults;
      }
    }

    // The ordered list is canonical. Keep the individual Lampa select values
    // consistent after moving/hiding an item or reopening/resetting settings.
    function syncTopnavPositions() {
      var actions = getStoredTopnavActions();
      if (!window.Lampa || !Lampa.Storage) return;
      getAvailableTopnavItems().forEach(function (item) {
        var index = actions.indexOf(item.action);
        var value = index < 0 ? 'off' : 'p' + (index + 1);
        var key = 'agnative_topnav_item_' + item.action;
        if (Lampa.Storage.get(key, null) !== value) Lampa.Storage.set(key, value);
        var label = index < 0 ? t('val_hide') : t('set_topnav_position') + ' ' + (index + 1);
        qsa('.settings__body [data-name="' + key.replace(/[^a-zA-Z0-9_-]/g, '') + '"] .settings-param__value').forEach(function (el) {
          el.textContent = label;
        });
      });
    }

    function setStoredTopnavActions(actions) {
      try {
        if (!window.Lampa || !Lampa.Storage) return;
        Lampa.Storage.set(TOPNAV_ITEMS_KEY, actions);
        syncTopnavPositions();
      } catch (e) { }
    }

    function syncGlareClass() {
      if (!document.body || !pluginEnabled()) return;
      document.body.classList.remove(GLARE_CLASS);
      if(document.body.getAttribute(CARD_ANIM_ATTR)!=='off')document.body.setAttribute(CARD_ANIM_ATTR, 'off');
    }

    function syncFontSize() {
      if (!document.body || !pluginEnabled()) return;
      document.body.setAttribute(FONT_SIZE_ATTR, getFontSize());
      document.body.setAttribute(CATEGORY_SIZE_ATTR, getCategorySize());
    }

    function syncCardSize() {
      if (!document.body || !pluginEnabled()) return;
      document.body.setAttribute(CARD_SIZE_ATTR, getCardSize());
    }

    function syncLogoSize() {
      if (!document.body || !pluginEnabled()) return;
      document.body.setAttribute(LOGO_SIZE_ATTR, getLogoSize());
    }

    function syncCardFlags() {
      if (!document.body || !pluginEnabled()) return;
      document.body.setAttribute(BACKDROP_ATTR, backdropEnabled() ? 'on' : 'off');
      document.body.setAttribute(BADGE_ATTR, badgeEnabled() ? 'on' : 'off');
      document.body.setAttribute(RATING_ATTR, ratingEnabled() ? 'on' : 'off');
      document.body.setAttribute(RATING_STYLE_ATTR, getRatingStyle());
      document.body.setAttribute(CARD_IMAGE_MODE_ATTR, getCardImageMode());
    }

    function syncPerfMode() {
      if (!document.body || !pluginEnabled()) return;
      var level = resolvePerfLevel();
      syncFocusBackgroundProfile(level);
      syncBackdropQuality();
      if(document.body.getAttribute(PERF_ATTR)!==level)document.body.setAttribute(PERF_ATTR, level);
      var previousEpisodes = document.body.getAttribute('data-glass-opt-episodes');
      syncGraphicsEffects();
      if (previousEpisodes !== graphicsRuntimeLevel('episodes')) syncEpisodeCards();
      syncGlareClass();
    }

    function syncFlexGapFlag() {
      if (!document.body) return;
      document.body.setAttribute(FLEX_GAP_ATTR, detectFlexGapSupport() ? 'yes' : 'no');
    }

    function getOverlayAlign() {
      try {
        if (!window.Lampa || !Lampa.Storage) return 'start';
        var v = Lampa.Storage.get(OVERLAY_ALIGN_KEY, 'start') || 'start';
        return (v === 'center' || v === 'end') ? v : 'start';
      } catch (e) { return 'start'; }
    }

    function syncOverlayAlign() {
      if (!document.body || !pluginEnabled()) return;
      document.body.setAttribute(OVERLAY_ALIGN_ATTR, getOverlayAlign());
    }

    // Lampa owns onload/onerror and uses both in its own retry timer. Listen
    // only for our temporary Blob and let all direct URL events reach Lampa.
    var cardBlobLeases=0;
    function setCardImage(img, src, url, current, discard) {
      if (img.__glassRelease) img.__glassRelease();
      var isImg = img.tagName === 'IMG', style = img.style;
      if (!img.__glassOriginal) {
        img.__glassOriginal = isImg ?
          {src:img.getAttribute('src'),fit:style.objectFit,position:style.objectPosition} :
          {bg:style.backgroundImage,size:style.backgroundSize,position:style.backgroundPosition};
      }
      if (isImg) {
        if (img.__glassSource && img.getAttribute('src') !== img.__glassSource) img.__glassOriginal.src = img.getAttribute('src');
        style.objectFit = 'cover';
        style.objectPosition = 'center';
      } else {
        style.backgroundSize = 'cover';
        style.backgroundPosition = 'center';
      }
      if (src !== url) {
        // A DIV background must retain its URL while painted, but not after
        // removal/replacement. Use the existing card observer, not a new scan.
        cardBlobLeases++;
        if (img.setAttribute) img.setAttribute('data-glass-blob-image','');
        function release() {
          if (img.__glassRelease !== release) return;
          img.__glassRelease = null;cardBlobLeases--;
          if (img.removeAttribute) img.removeAttribute('data-glass-blob-image');
          if (isImg) {
            img.removeEventListener('load', release, true);
            img.removeEventListener('error', fallback, true);
          }
          try { URL.revokeObjectURL(src); } catch (e) {}
        }
        function fallback(event) {
          release();
          if (img.getAttribute('src') !== src || !current()) return;
          // Do not report a damaged local copy as a broken upstream server.
          event.stopImmediatePropagation();
          if (discard) discard();
          img.src = img.__glassSource = url;
        }
        img.__glassRelease = release;
        if (isImg) {
          img.addEventListener('load', release, true);
          img.addEventListener('error', fallback, true);
        }
      }
      if (isImg) {
        img.__glassSource = src;
        if (img.getAttribute('src') !== src || (img.complete && !img.naturalWidth && img.closest && img.closest('.mapping--grid'))) img.src = src;
      } else {
        style.backgroundImage = 'url(' + src + ')';
        img.__glassSource = style.backgroundImage;
      }
    }

    function releaseDetachedCardImage(img) {
      if (!img.__glassRelease || document.body.contains(img)) return;
      var card = img.closest && img.closest('.card[data-nfx-switched]');
      if (card && !document.body.contains(card)) resetOneCard(card);
      else img.__glassRelease();
    }

    function restoreOriginalImg(cardEl) {
      var img = cardEl.querySelector('.card__img'), old = img && img.__glassOriginal;
      if (!old) return;
      if (img.__glassRelease) img.__glassRelease();
      if (img.tagName === 'IMG') {
        if (img.getAttribute('src') === img.__glassSource && old.src !== img.__glassSource) {
          if (old.src) img.src = old.src;
          else img.removeAttribute('src');
        }
        img.style.objectFit = old.fit;
        img.style.objectPosition = old.position;
      } else {
        if (img.style.backgroundImage === img.__glassSource) img.style.backgroundImage = old.bg;
        img.style.backgroundSize = old.size;
        img.style.backgroundPosition = old.position;
      }
      img.__glassOriginal = img.__glassSource = null;
    }

    function resetOneCard(c) {
      if(typeof clearHomePosterCard==='function')clearHomePosterCard(c);
      forgetLogo(c);
      clearPosterWait(c);
      if (c.__glassCheckGrid) {
        c.removeEventListener('visible', c.__glassCheckGrid);
        c.removeEventListener('load', c.__glassCheckGrid, true);
      }
      c.__glassCheckGrid = null;
      c.__glassArtToken = c.__glassApplyArtwork = c.__glassResumeArt = null;
      c.removeAttribute('data-glass-art-key');
      c.removeAttribute('data-glass-art-path');
      restoreOriginalImg(c);
      c.removeAttribute('data-nfx-switched');
      qsa('.nfx-card-overlay,.nfx-card-logo,.nfx-card-rating', c).forEach(function (el) { el.remove(); });
    }

    function resetEpisode(c) {
      forgetLogo(c);
      c.removeAttribute('data-nfx-ep-switched');
      qsa('.nfx-episode-title,.nfx-episode-logo', c).forEach(function (el) { el.remove(); });
      var pos = c.__glassEpisodeNumber;
      if (pos && c.contains(pos.parent) && c.contains(pos.node)) {
        pos.parent.insertBefore(pos.node, pos.next && pos.next.parentNode === pos.parent ? pos.next : null);
      }
      c.__glassEpisodeNumber = null;
    }

    function resetCardSwitches(root) {
      if (!root) cardsDirty = true;
      qsa('.card[data-nfx-switched]',root).forEach(resetOneCard);
      qsa('.card-episode[data-nfx-ep-switched]',root).forEach(resetEpisode);
    }

    function clearImagesAndReload(){
      if(imageCacheClearing||!Lampa.Select||!Lampa.Controller)return;
      var prev=Lampa.Controller.enabled().name;
      Lampa.Select.show({title:'Очистить кэш изображений?',items:[{title:'Очистить и перезагрузить',value:true},{title:'Отмена',value:false}],
        onBack:function(){Lampa.Controller.toggle(prev);},onSelect:function(item){Lampa.Controller.toggle(prev);if(item&&item.value)performImageCacheClear();}});
    }
    function performImageCacheClear(){
      if(imageCacheClearing)return;
      imageCacheClearing=true;
      cancelArtworkWork();
      logoCache = {};
      posterCache = {};
      titledBackdropCache = {};
      var ended=false,timer=setTimeout(function(){finish(false);},10000);
      function finish(ok){
        if(ended)return;ended=true;clearTimeout(timer);
        if(ok){window.location.reload();return;}
        imageCacheClearing=false;
        if (pluginEnabled()) { resetCardSwitches(); processCards(document.body); schedulePatch(); }
        if(Lampa.Noty&&Lampa.Noty.show)Lampa.Noty.show('Не удалось полностью очистить кэш изображений. Попробуйте ещё раз.');
      }
      openDB(function(db){
        if(ended)return;
        clearImageStores(db,[STORE_IMG,STORE_META],function(ok){
          if(!ok||ended)return finish(false);
          clearNativeImageCache(finish);
        });
      });
    }
    function resetSettings() {
      try {
        if (!window.Lampa || !Lampa.Storage) return;
        Lampa.Storage.set(ENABLE_KEY, 'on');
        Lampa.Storage.set(GLARE_KEY, 'off');
        Lampa.Storage.set(CARD_ANIM_KEY, 'off');
        Lampa.Storage.set(CARD_ANIM_ORBIT_KEY, 'false');
        Lampa.Storage.set(UI_LANG_KEY, 'auto');
        Lampa.Storage.set(FONT_SIZE_KEY, 'md');
        Lampa.Storage.set(CATEGORY_SIZE_KEY, 'md');
        tvCatalogSettings();
        Lampa.Storage.set(homeModeKey,defaultHomeMode,true);
        if(Lampa.Activity && Lampa.Activity.active) syncHome(Lampa.Activity.active());
        Lampa.Storage.set(LEFTDOCK_HIDE_SERVICE_KEY, 'true');
        Lampa.Storage.set(PLAYER_AUDIO_REMEMBER_KEY, true);
        Lampa.Storage.set(CACHE_SIZE_KEY, '100');
        prune(getCacheMaxBytes());
        Lampa.Storage.set('glass_mkv_subtitles', false);
        if(integratedMkvSubtitles) integratedMkvSubtitles.stop();
        Lampa.Storage.set('appletv_agnative_home_poster_progress',true);
        refreshHomePosterProgress();
        Lampa.Storage.set(homeDragKey,false);
        Lampa.Storage.set(seasonCollapseKey,false);
        contentScaleIds.forEach(function(id){Lampa.Storage.set(contentScalePrefix+id,'100');});
        setHiddenSettingsSections(['account']);
        getSettingsSectionDefs().forEach(function (sec) { Lampa.Storage.set('agnative_settings_hide_' + sec.id, sec.id === 'account' ? 'true' : 'false'); });
        applyHiddenSettingsSectionsCSS();

        Lampa.Storage.set(PERF_MODE_KEY, 'min');
        GRAPHICS.forEach(function(def){Lampa.Storage.set(graphicsKey(def.id),'');Lampa.Storage.set('appletv_agnative_exp_'+def.id,'on');});
        Lampa.Storage.set(graphicsKey('base'),'min');
        Lampa.Storage.set(FOCUS_BG_QUALITY_KEY, focusBackgroundProfileQuality(resolvePerfLevel()));
        Lampa.Storage.set(LOGO_SIZE_KEY, 'md');
        Lampa.Storage.set(cinemaScaleKey, '92');
        restartClock();
        setStoredTopnavActions(['main', 'movie', 'cartoon', 'tv']);
        logoCache = {};
        titledBackdropCache = {};
        posterCache = {};
        syncGlareClass();
        syncFontSize();
        syncCardSize();
        syncLogoSize();
        syncCardFlags();
        syncPerfMode();
        syncOverlayAlign();
        syncTopnavSize();
        resetCardSwitches();
        setTimeout(function () { schedulePatch(); }, 80);
        try {
          if (Lampa.Noty && Lampa.Noty.show) Lampa.Noty.show(t('set_reset_done'));
        } catch (e) { }
        setTimeout(function () {
          try {
            if (Lampa.Settings && Lampa.Settings.create) Lampa.Settings.create(SETTINGS_COMPONENT);
          } catch (e) { }
        }, 120);
      } catch (e) { }
    }

    function setTopnavActionState(action, enabled) {
      var current = getStoredTopnavActions().filter(function (item, index, arr) {
        return item && arr.indexOf(item) === index;
      });

      if (enabled) {
        if (current.indexOf(action) === -1) current.push(action);
      } else {
        current = current.filter(function (item) { return item !== action; });
      }

      // Preserve user-defined order, no auto-sorting
      setStoredTopnavActions(current);
    }

    function getSelectedTopnavItems() {
      var selected = getStoredTopnavActions();
      var map = {};
      getAvailableTopnavItems().forEach(function (item) {
        map[item.action] = item;
      });
      return selected.map(function (action) {
        return map[action];
      }).filter(Boolean);
    }


    function renameInstalledGlass() {
      try {
        if (!Lampa.Plugins || typeof Lampa.Plugins.get !== 'function' || typeof Lampa.Plugins.save !== 'function') return;
        var changed = false;
        Lampa.Plugins.get().forEach(function(entry){
          if (!entry || typeof entry !== 'object' || !glassPluginUrl(entry)) return;
          if (/^Lampa tv os glass$/i.test(entry.name || '')) {entry.name='Lampa tvOS Glass';changed=true;}
          if (entry.author) {entry.author='';changed=true;}
        });
        if(changed)Lampa.Plugins.save();
      }catch(e){}
    }

    function registerSettings() {
      try {
        if (!window.Lampa || !Lampa.SettingsApi || window.__APPLETV_AGNATIVE_TOPNAV_SETTINGS__) return;
        window.__APPLETV_AGNATIVE_TOPNAV_SETTINGS__ = true;
        renameInstalledGlass();

        // Preserve the saved manual preset, or migrate the old separate auto-row choice.
        try {
          if (Lampa.Storage.get(TOPNAV_SIZE_KEY,'') === 'auto') Lampa.Storage.set(TOPNAV_SIZE_KEY,'md');
          var savedCardSize = Lampa.Storage.get(CARD_SIZE_KEY, 'auto');
          if (!savedCardSize || savedCardSize === 'auto') Lampa.Storage.set(CARD_SIZE_KEY, 'auto' + getCardRows());
        } catch (e) {}

        if (Lampa.Template && Lampa.Template.add) {
          Lampa.Template.add('settings_' + SETTINGS_COMPONENT, '<div></div>');
          Lampa.Template.add('settings_' + TOPNAV_SETTINGS_COMPONENT, '<div></div>');

          Lampa.Template.add('settings_' + SETTINGS_HIDE_COMPONENT, '<div></div>');
          Lampa.Template.add('settings_' + EXPERIMENTAL_COMPONENT, '<div></div>');
          Lampa.Template.add('settings_' + ADVANCED_COMPONENT, '<div></div>');
          Lampa.Template.add('settings_' + SERVICE_COMPONENT, '<div></div>');
        }

        Lampa.SettingsApi.addComponent({
          component: SETTINGS_COMPONENT,
          after: 'interface',
          icon: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon icon-tabler icons-tabler-outline icon-tabler-device-ipad-horizontal"><path stroke="none" d="M0 0h24v24H0z" fill="none" /><path d="M3 6a2 2 0 0 1 2 -2h14a2 2 0 0 1 2 2v12a2 2 0 0 1 -2 2h-14a2 2 0 0 1 -2 -2v-12" /><path d="M9 17h6" /></svg>',
          name: 'Lampa tvOS Glass'
        });

        Lampa.SettingsApi.addParam({
          component: SETTINGS_COMPONENT,
          param: { name: 'agnative_about_info', type: 'static' },
          field: {
            name: 'Lampa tvOS Glass',
            description: t('set_about_version') + ' ' + PLUGIN_VERSION
          }
        });

        // ═══════════════════════════════════════════════════════════
        // 1. Основные
        // ═══════════════════════════════════════════════════════════
        Lampa.SettingsApi.addParam({
          component: SETTINGS_COMPONENT,
          param: { type: 'title' },
          field: { name: t('set_main_title') }
        });

        Lampa.SettingsApi.addParam({
          component: SETTINGS_COMPONENT,
          param: {
            name: ENABLE_KEY,
            type: 'select',
            values: { on: t('val_on'), off: t('val_off') },
            default: 'on'
          },
          field: {
            name: t('set_enable_name'),
            description: t('set_enable_desc')
          },
          onChange: function (value) {
            if (value === 'off') {
              removePluginUi();
              return;
            }
            queueStart();
          }
        });




        // Plugin-owned background setting, next to the performance profile.




        Lampa.SettingsApi.addParam({
          component: SETTINGS_COMPONENT,
          param: { name: 'agnative_open_performance', type: 'button' },
          field: { name: 'Производительность', description: 'Два готовых профиля и ручные настройки для тестов.' },
          onChange: function(){openSettingsSection(EXPERIMENTAL_COMPONENT,'agnative_open_performance');}
        });
        Lampa.SettingsApi.addParam({
          component: SETTINGS_COMPONENT,
          param: { name: 'agnative_open_advanced', type: 'button' },
          field: { name: 'Оформление', description: 'Карточки, логотипы, верхняя панель и часы.' },
          onChange: function(){openSettingsSection(ADVANCED_COMPONENT,'agnative_open_advanced');}
        });
        // ═══════════════════════════════════════════════════════════
        // 2. Верхняя панель
        // ═══════════════════════════════════════════════════════════

        contentScaleIds.forEach(function(id){
          Lampa.SettingsApi.addParam({component:ADVANCED_COMPONENT,
            param:{name:contentScalePrefix+id,type:'select',values:contentScaleOptions(),default:'100'},
            field:{name:t('set_scale_'+id+'_name')},
            onChange:function(){syncContentScales(pluginEnabled(),id);}
          });
        });
        Lampa.SettingsApi.addParam({component:ADVANCED_COMPONENT,param:{type:'title'},field:{name:'Верхняя панель'}});
        Lampa.SettingsApi.addParam({
          component: ADVANCED_COMPONENT,
          param: {
            name: TOPNAV_SIZE_KEY,
            type: 'select',
            values: {
              xs: t('val_size_xs'),
              sm: t('val_size_sm'),
              md: t('val_size_md'),
              lg: t('val_size_lg'),
              xl: t('val_size_xl')
            },
            default: 'md'
          },
          field: {
            name: t('set_topnav_size_name'),
            description: t('set_topnav_size_desc')
          },
          onChange: function () {
            syncTopnavSize();
          }
        });

        Lampa.SettingsApi.addParam({
          component: ADVANCED_COMPONENT,
          param: { name: 'agnative_open_topnav_settings', type: 'button' },
          field: {
            name: t('set_topnav_name'),
            description: t('set_topnav_desc')
          },
          onChange: function () {
            openTopnavSettingsSection();
          }
        });

        // ═══════════════════════════════════════════════════════════

        // ═══════════════════════════════════════════════════════════

        // ═══════════════════════════════════════════════════════════
        // 4. Карточки
        // ═══════════════════════════════════════════════════════════

        Lampa.SettingsApi.addParam({component:ADVANCED_COMPONENT,param:{type:'title'},field:{name:'Главная и подборки'}});
        var homeLabel='Кинематографический <b class="agnative-beta-badge">BETA</b>';
        function homeChoice(row){
          row.find('.settings-param__value').html(getHomeMode()==='cinema'?homeLabel:'Классический');
        }
        Lampa.SettingsApi.addParam({
          component:ADVANCED_COMPONENT,
          param:{name:homeModeKey,type:'button'},
          field:{name:'Режим каталога',description:'На главной, в подборках и каталогах фильмов и сериалов можно показывать ряд постеров с описанием выбранного фильма или сериала.'},
          onRender:function(row){
            row.find('.settings-param__name').after('<div class="settings-param__value glass-graphics-value"></div>');
            homeChoice(row);
          },
          onChange:function(){
            var previous=Lampa.Controller.enabled().name;
            var cinema=getHomeMode()==='cinema';
            function back(){Lampa.Controller.toggle(previous);}
            Lampa.Select.show({title:'Режим каталога',items:[
              {title:'Классический',value:'classic',selected:!cinema},
              {title:homeLabel,value:'cinema',selected:cinema}
            ],onBack:back,onSelect:function(option){
              Lampa.Storage.set(homeModeKey,option.value);
              homeChoice($('[data-name="'+homeModeKey+'"]'));
              syncHome(Lampa.Activity.active());
              back();
            }});
          }
        });

        Lampa.SettingsApi.addParam({component:ADVANCED_COMPONENT,param:{type:'title'},field:{name:'Карточки каталога'}});
        Lampa.SettingsApi.addParam({component:ADVANCED_COMPONENT,param:{name:'appletv_agnative_home_poster_progress',type:'trigger',default:'true'},
          field:{name:'Прогресс на постерах',description:'Показывать подтверждённый прогресс просмотра на карточках фильмов и сериалов.'},
          onChange:refreshHomePosterProgress});
        Lampa.SettingsApi.addParam({
          component: ADVANCED_COMPONENT,
          param: {
            name: BACKDROP_KEY,
            type: 'select',
            values: { on: t('val_on'), off: t('val_off') },
            default: 'off'
          },
          field: {
            name: t('set_backdrop_name'),
            description: t('set_backdrop_desc')
          },
          onChange: function (value) {
            applyOrientationDensity(value);
            syncCardFlags();
            resetCardSwitches();
            setTimeout(function () { schedulePatch(); }, 80);
          }
        });

        Lampa.SettingsApi.addParam({
          component: ADVANCED_COMPONENT,
          param: {
            name: CARD_IMAGE_MODE_KEY,
            type: 'select',
            values: {
              backdrop: t('val_card_image_backdrop'),
              poster: t('val_card_image_poster')
            },
            default: 'backdrop'
          },
          field: {
            name: t('set_card_image_mode_name'),
            description: t('set_card_image_mode_desc')
          },
          onChange: function () {
            posterCache = {};
            logoCache = {};
            titledBackdropCache = {};
            syncCardFlags();
            resetCardSwitches();
            setTimeout(function () { schedulePatch(); }, 80);
          }
        });

        Lampa.SettingsApi.addParam({
          component: ADVANCED_COMPONENT,
          param: {
            name: CARD_SIZE_KEY,
            type: 'select',
            values: {
              auto2: t('val_density_2'),
              auto3: t('val_density_3'),
              auto4: t('val_density_4'),
              xs: t('val_density_manual') + ' ' + t('val_size_xs'),
              sm: t('val_density_manual') + ' ' + t('val_size_sm'),
              md: t('val_density_manual') + ' ' + t('val_size_md'),
              lg: t('val_density_manual') + ' ' + t('val_size_lg'),
              xl: t('val_density_manual') + ' ' + t('val_size_xl')
            },
            default: backdropEnabled() ? 'auto3' : 'auto2'
          },
          field: {
            name: t('set_card_size_name'),
            description: t('set_card_size_desc')
          },
          onChange: function () {
            syncCardSize();
            syncTopnavSize();
          }
        });

        Lampa.SettingsApi.addParam({
          component: ADVANCED_COMPONENT,
          param: {
            name: OVERLAY_ALIGN_KEY,
            type: 'select',
            values: {
              start: t('val_overlay_align_start'),
              center: t('val_overlay_align_center'),
              end: t('val_overlay_align_end')
            },
            default: 'start'
          },
          field: {
            name: t('set_overlay_align_name'),
            description: t('set_overlay_align_desc')
          },
          onChange: function () {
            syncOverlayAlign();
          }
        });

        Lampa.SettingsApi.addParam({component:ADVANCED_COMPONENT,param:{type:'title'},field:{name:'Карточка фильма и сериала'}});
        Lampa.SettingsApi.addParam({
          component:ADVANCED_COMPONENT,
          param:{name:cinemaScaleKey,type:'select',values:cinemaScales,default:'92'},
          field:{name:'Масштаб блока фильма',description:'Размер логотипа, текста и кнопок в кинематографической карточке.'},
          onChange:function(){syncCinemaLayer(true);}
        });

        Lampa.SettingsApi.addParam({component:ADVANCED_COMPONENT,param:{type:'title'},field:{name:'Плашки и рейтинг'}});
        Lampa.SettingsApi.addParam({
          component: ADVANCED_COMPONENT,
          param: {
            name: BADGE_KEY,
            type: 'select',
            values: { on: t('val_on'), off: t('val_off') },
            default: 'on'
          },
          field: {
            name: t('set_badge_name'),
            description: t('set_badge_desc')
          },
          onChange: function () {
            syncCardFlags();
            if (badgeEnabled()) {
              resetCardSwitches();
              setTimeout(function () { schedulePatch(); }, 80);
            }
          }
        });

        Lampa.SettingsApi.addParam({
          component: ADVANCED_COMPONENT,
          param: {
            name: RATING_KEY,
            type: 'select',
            values: { on: t('val_on'), off: t('val_off') },
            default: 'on'
          },
          field: {
            name: langText('title_rating', t('set_rating_name')),
            description: t('set_rating_desc')
          },
          onChange: function () {
            syncCardFlags();
            if (ratingEnabled()) {
              resetCardSwitches();
              setTimeout(function () { schedulePatch(); }, 80);
            }
          }
        });

        Lampa.SettingsApi.addParam({
          component: ADVANCED_COMPONENT,
          param: {
            name: RATING_STYLE_KEY,
            type: 'select',
            values: { color: t('val_rating_color'), mono: t('val_rating_mono') },
            default: 'color'
          },
          field: {
            name: t('set_rating_style_name'),
            description: t('set_rating_style_desc')
          },
          onChange: function () {
            syncCardFlags();
          }
        });



        // ═══════════════════════════════════════════════════════════
        // 5. Логотипы и постеры
        // ═══════════════════════════════════════════════════════════

        Lampa.SettingsApi.addParam({component:ADVANCED_COMPONENT,param:{type:'title'},field:{name:'Подписи постеров'}});

        try {
          if (window.Lampa && Lampa.Storage) {
            var legacyLogoTitle = Lampa.Storage.get(LOGO_TITLE_KEY, 'false');
            if (legacyLogoTitle === 'below' || legacyLogoTitle === 'above' || legacyLogoTitle === 'on') {
              Lampa.Storage.set(LOGO_TITLE_KEY, 'true');
            } else if (legacyLogoTitle === 'off') {
              Lampa.Storage.set(LOGO_TITLE_KEY, 'false');
            }
          }
        } catch (e) { }

        Lampa.SettingsApi.addParam({
          component: ADVANCED_COMPONENT,
          param: {
            name: LOGO_TITLE_KEY,
            type: 'trigger',
            default: 'false'
          },
          field: {
            name: t('set_logo_title_name'),
            description: t('set_logo_title_desc')
          },
          onChange: function () {
            logoCache = {};
            resetCardSwitches();
            setTimeout(function () { schedulePatch(); }, 80);
          }
        });

        Lampa.SettingsApi.addParam({
          component: ADVANCED_COMPONENT,
          param: {
            name: LOGO_SIZE_KEY,
            type: 'select',
            values: {
              xs: t('val_size_xs'),
              sm: t('val_size_sm'),
              md: t('val_size_md'),
              lg: t('val_size_lg'),
              xl: t('val_size_xl')
            },
            default: 'md'
          },
          field: {
            name: t('set_logo_size_name'),
            description: t('set_logo_size_desc')
          },
          onChange: function () {
            syncLogoSize();
          }
        });

        Lampa.SettingsApi.addParam({component:ADVANCED_COMPONENT,param:{type:'title'},field:{name:'Качество изображений'}});
        Lampa.SettingsApi.addParam({
          component: ADVANCED_COMPONENT,
          param: {
            name: POSTER_QUALITY_KEY,
            type: 'select',
            values: {
              w185: t('val_size_xs'),
              w342: t('val_size_sm'),
              w500: t('val_size_md'),
              w780: t('val_size_lg'),
              original: t('val_size_xl')
            },
            default: 'w500'
          },
          field: {
            name: t('set_poster_quality_name'),
            description: t('set_poster_quality_desc')
          },
          onChange: function () {
            posterCache = {};
            resetCardSwitches();
            setTimeout(function () { schedulePatch(); }, 80);
          }
        });

        // ═══════════════════════════════════════════════════════════
        // 7. Часы и панель
        // ═══════════════════════════════════════════════════════════

        Lampa.SettingsApi.addParam({component:ADVANCED_COMPONENT,param:{type:'title'},field:{name:'Часы'}});
        Lampa.SettingsApi.addParam({
          component: ADVANCED_COMPONENT,
          param: {
            name: CLOCK_SECONDS_KEY,
            type: 'select',
            values: { on: t('val_on'), off: t('val_off') },
            default: 'off'
          },
          field: {
            name: t('set_clock_seconds_name'),
            description: t('set_clock_seconds_desc')
          },
          onChange: function () {
            restartClock();
          }
        });



        // ═══════════════════════════════════════════════════════════
        // 8. Данные
        // ═══════════════════════════════════════════════════════════




        Lampa.SettingsApi.addParam({
          component: TOPNAV_SETTINGS_COMPONENT,
          param: { type: 'title' },
          field: { name: t('set_topnav_title') }
        });

        var posMax = 15;
        var posValues = { off: t('val_hide') };
        for (var pi = 1; pi <= posMax; pi++) posValues['p' + pi] = t('set_topnav_position') + ' ' + pi;

        // Correct stale per-row values from older versions before registration.
        syncTopnavPositions();
        var stored = getStoredTopnavActions();
        getAvailableTopnavItems().forEach(function (item) {
          var currentIdx = stored.indexOf(item.action);
          var currentDefault = currentIdx === -1 ? 'off' : ('p' + (currentIdx + 1));

          Lampa.SettingsApi.addParam({
            component: TOPNAV_SETTINGS_COMPONENT,
            param: {
              name: 'agnative_topnav_item_' + item.action,
              type: 'select',
              values: posValues,
              default: currentDefault
            },
            field: {
              name: item.label,
              description: t('set_topnav_item_desc') + item.action
            },
            onChange: function (value) {
              if (value === 'off') {
                setTopnavActionState(item.action, false);
                return;
              }
              var targetPos = parseInt(value.replace('p', ''), 10) - 1;
              if (isNaN(targetPos) || targetPos < 0) return;
              var current = getStoredTopnavActions().filter(function (a, i, arr) { return a && arr.indexOf(a) === i; });
              var oldIdx = current.indexOf(item.action);
              if (oldIdx !== -1) current.splice(oldIdx, 1);
              if (targetPos > current.length) targetPos = current.length;
              current.splice(targetPos, 0, item.action);
              setStoredTopnavActions(current);
            }
          });
        });

        Lampa.SettingsApi.addParam({
          component: SETTINGS_HIDE_COMPONENT,
          param: { type: 'title' },
          field: { name: t('set_settings_hide_title') }
        });

        var hiddenList = getHiddenSettingsSections();
        getSettingsSectionDefs().forEach(function (sec) {
          var isHidden = hiddenList.indexOf(sec.id) !== -1;
          Lampa.SettingsApi.addParam({
            component: SETTINGS_HIDE_COMPONENT,
            param: {
              name: 'agnative_settings_hide_' + sec.id,
              type: 'trigger',
              default: isHidden ? 'true' : 'false'
            },
            field: {
              name: sec.label,
              description: t('set_settings_hide_item_desc')
            },
            onChange: function (value) {
              var hide = value === true || value === 'true' || value === 'on';
              toggleSettingsSectionHidden(sec.id, hide);
              applyHiddenSettingsSectionsCSS();
            }
          });
        });
        Lampa.SettingsApi.addParam({component: SETTINGS_COMPONENT,param:{name:'agnative_open_service',type:'button'},
          field:{name:'Дополнительно',description:'Управление, язык, кэш, скрытие разделов и сброс настроек.'},
          onChange:function(){openSettingsSection(SERVICE_COMPONENT,'agnative_open_service');}});


        Lampa.SettingsApi.addParam({component:SERVICE_COMPONENT,param:{type:'title'},field:{name:'Интерфейс'}});
        Lampa.SettingsApi.addParam({
          component: SERVICE_COMPONENT,
          param: {
            name: UI_LANG_KEY,
            type: 'select',
            values: {
              auto: t('val_auto'),
              ru: langText('filter_lang_ru', t('val_ru')),
              en: langText('filter_lang_en', t('val_en')),
              uk: langText('filter_lang_uk', t('val_uk')),
              be: langText('filter_lang_be', t('val_be'))
            },
            default: 'auto'
          },
          field: {
            name: langText('settings_interface_lang', t('set_ui_lang_name')),
            description: t('set_ui_lang_desc')
          },
          onChange: function () {
            setTimeout(function () { schedulePatch(); }, 80);
          }
        });
        Lampa.SettingsApi.addParam({
          component:SERVICE_COMPONENT,
          param:{name:LEFTDOCK_HIDE_SERVICE_KEY,type:'trigger',default:'true'},
          field:{name:'Скрыть информацию и консоль',description:'Скрывает пункты «Информация» и «Консоль» в левой панели. Отключите, чтобы вернуть их.'}
        });
        Lampa.SettingsApi.addParam({
          component: SERVICE_COMPONENT,
          param: { name: 'agnative_open_settings_hide', type: 'button' },
          field: {
            name: t('set_settings_hide_name'),
            description: t('set_settings_hide_desc')
          },
          onChange: function () {
            openSettingsHideSection();
          }
        });
        Lampa.SettingsApi.addParam({component:SERVICE_COMPONENT,param:{type:'title'},field:{name:'Управление'}});
        Lampa.SettingsApi.addParam({component:SERVICE_COMPONENT,param:{name:homeDragKey,type:'trigger',default:'false'},
          field:{name:'Перелистывание мышью',description:'Зажмите левую кнопку мыши и тяните ряд постеров в кинематографическом режиме.'},
          onChange:function(){homeScreens.forEach(function(m){m.__glassHome.syncMouseDrag();});}});
        Lampa.SettingsApi.addParam({component:SERVICE_COMPONENT,param:{name:seasonCollapseKey,type:'trigger',default:'false'},
          field:{name:'Сворачивать сезоны',description:'В списке файлов раздачи нажмите на заголовок сезона. При открытии раскрыт текущий сезон.'},
          onChange:function(){if(!optionalGlassFlag(seasonCollapseKey))restoreSeasonLists();else bindSeasonGroups();}});
        Lampa.SettingsApi.addParam({component:SERVICE_COMPONENT,param:{type:'title'},field:{name:'Кэш изображений'}});
        Lampa.SettingsApi.addParam({
          component: SERVICE_COMPONENT,
          param: {
            name: CACHE_SIZE_KEY,
            type: 'select',
            values: {
              '50': '50 MB',
              '100': '100 MB',
              '200': '200 MB',
              '500': '500 MB',
              'unlimited': t('val_unlimited')
            },
            default: '100'
          },
          field: {
            name: t('set_cache_size_name'),
            description: t('set_cache_size_desc')
          },
          onChange: function () {
            prune(getCacheMaxBytes());
          }
        });
        Lampa.SettingsApi.addParam({component:SERVICE_COMPONENT,param:{name:'agnative_clear_image_cache',type:'button'},
          field:{name:'Очистить кэш изображений',description:'Удалить кэш изображений темы и Lampa, затем перезапустить приложение. Настройки и история сохраняются.'},onChange:clearImagesAndReload});
        Lampa.SettingsApi.addParam({component:SERVICE_COMPONENT,param:{type:'title'},field:{name:'Обслуживание'}});
        Lampa.SettingsApi.addParam({
          component: SERVICE_COMPONENT,
          param: { name: 'agnative_reset_button', type: 'button' },
          field: {
            name: t('set_reset_name'),
            description: t('set_reset_desc')
          },
          onChange: function () {
            resetSettings();
          }
        });
        registerGraphicsSettings();
        if (typeof window.__lampautilsLinkGlassDiagnostics === 'function') window.__lampautilsLinkGlassDiagnostics();
      } catch (e) { reportGlassIssue('registerSettings', e); }
    }

    // The native settings main controller builds its navigation collection
    // after Settings.listener 'open'. CSS alone does not exclude hidden rows.
    var hiddenSettingsSelectors = [], hiddenSettingsListener = null;

    function restoreHiddenSettingsSelectors() {
      hiddenSettingsSelectors.forEach(function (row) { row.classList.add('selector'); });
      hiddenSettingsSelectors = [];
    }

    function onHiddenSettingsOpen(event) {
      restoreHiddenSettingsSelectors();
      if (!pluginEnabled() || !event || event.name !== 'main' || !event.body) return;
      var root = event.body.nodeType === 1 ? event.body : event.body[0];
      if (!root || !root.querySelectorAll) return;
      var hidden = getHiddenSettingsSections();
      qsa('.settings-folder.selector[data-component], .settings__item.selector[data-component]', root).forEach(function (row) {
        if (hidden.indexOf(row.getAttribute('data-component')) === -1) return;
        row.classList.remove('selector');
        row.classList.remove('focus');
        hiddenSettingsSelectors.push(row);
      });
    }

    function bindHiddenSettingsNavigation() {
      if (hiddenSettingsListener || !window.Lampa || !Lampa.Settings) return;
      var listener = Lampa.Settings.listener;
      if (!listener || typeof listener.follow !== 'function') return;
      listener.follow('open', onHiddenSettingsOpen);
      listener.follow('close', restoreHiddenSettingsSelectors);
      hiddenSettingsListener = listener;
    }

    function unbindHiddenSettingsNavigation() {
      restoreHiddenSettingsSelectors();
      if (hiddenSettingsListener && typeof hiddenSettingsListener.remove === 'function') {
        hiddenSettingsListener.remove('open', onHiddenSettingsOpen);
        hiddenSettingsListener.remove('close', restoreHiddenSettingsSelectors);
        hiddenSettingsListener = null;
      }
    }

    function applyHiddenSettingsSectionsCSS() {
      if (!pluginEnabled()) return;
      var styleId = 'appletv-agnative-settings-hide-style';
      var style = document.getElementById(styleId);
      if (!style) {
        style = document.createElement('style');
        style.id = styleId;
        (document.head || document.body || document.documentElement).appendChild(style);
      }
      var hidden = getHiddenSettingsSections();
      if (!hidden.length) { style.textContent = ''; return; }
      var rules = hidden.map(function (id) {
        var safe = String(id).replace(/[^a-zA-Z0-9_-]/g, '');
        return 'body.' + BODY_CLASS + ' .settings .settings-folder[data-component="' + safe + '"], ' +
               'body.' + BODY_CLASS + ' .settings .settings__item[data-component="' + safe + '"] { display:none !important; }';
      });
      style.textContent = rules.join('\n');
    }

    // Use the existing native source buttons, without moving them out of the
    // hidden source container (episodes and third-party plugins still use it).
    function clearDirectWatchButtons(item, grouped) {
      var state = item.__glassDirectWatch;
      if (!state) return;
      var last = item.last;
      Object.keys(state.buttons).forEach(function (key) {
        var entry = state.buttons[key];
        if (last === entry.button[0]) item.last = state.play && state.play[0];
        entry.button.remove();
      });
      state.buttons = {};
      if (state.playHidden && state.play) state.play.removeClass(grouped ? 'glass-direct-hidden' : 'glass-direct-hidden hide');
      if (state.priorityHidden) state.priorityHidden.removeClass('glass-direct-hidden hide');
      state.playHidden = false;
      state.priorityHidden = null;
    }

    function syncDirectWatchButtons(item) {
      if (!item || !item.html || !item.html.find || !window.$) return;
      var state = item.__glassDirectWatch;
      if (!state) return;
      var bar = item.html.find('.full-start-new__buttons').first();
      var play = bar.find('.button--play').first();
      if (!pluginEnabled() || !bar.length || !play.length ||
          play.hasClass('button--kinopoisk') || (window.lampa_settings && window.lampa_settings.read_only)) {
        clearDirectWatchButtons(item, true);
        return;
      }
      bar[0].__glassWatchItem = item;
      // Native groupButtons has just run. Remove our previous hiding marker
      // before computing the new layout, without overriding native visibility.
      play.removeClass('glass-direct-hidden');
      if (state.priorityHidden) state.priorityHidden.removeClass('glass-direct-hidden hide');
      state.priorityHidden = null;
      state.play = play;
      state.playHidden = false;
      var sources = item.html.find('.buttons--container > .full-start__button').not('.hide');
      var wanted = [
        {key:'torrent', selector:'.view--torrent', label:{ru:'Торрент',uk:'Торент',be:'Тарэнт',en:'Torrent'}},
        {key:'youtube', selector:'.view--trailer', label:{ru:'YouTube',uk:'YouTube',be:'YouTube',en:'YouTube'}}
      ];
      var ordered = [], directCount = 0, priorityMatches = false;
      var priorityKey = '';
      try { priorityKey = String(Lampa.Storage.get('full_btn_priority','') || ''); } catch (e) {}
      var last = item.last;
      var lostFocus = false;
      wanted.forEach(function (def) {
        var src = sources.filter(def.selector).first();
        var entry = state.buttons[def.key];
        if (!src.length || !src.hasClass('selector')) {
          if (entry) {
            if (last === entry.button[0]) lostFocus = true;
            entry.button.remove();
            delete state.buttons[def.key];
          }
          return;
        }
        directCount++;
        try {
          if (priorityKey && Lampa.Utils && Lampa.Utils.hash &&
              String(Lampa.Utils.hash(src.clone().removeClass('focus').prop('outerHTML'))) === priorityKey) priorityMatches = true;
        } catch (e) {}
        if (!entry || entry.source[0] !== src[0]) {
          if (entry) {
            if (last === entry.button[0]) lostFocus = true;
            entry.button.remove();
          }
          var button = src.clone().removeClass('focus hover hide view--torrent view--trailer')
            .addClass('selector glass-direct-source glass-direct-' + def.key);
          button.on('hover:enter', function () { item.last = button[0]; src.trigger('hover:enter'); });
          button.on('hover:focus hover:hover hover:touch', function () { item.last = button[0]; });
          entry = state.buttons[def.key] = {source:src,button:button};
        }
        entry.button.find('span').text(def.label[getUiLang()] || def.label.en);
        ordered.push(entry.button);
      });
      // Keep native Watch if an additional source is available.
      // Avoid duplicate priority button for the two sources, preserve others.
      if (priorityMatches) {
        var priority = bar.find('.button--priority').first();
        if (priority.length && !priority.hasClass('hide')) {
          if (last === priority[0]) lostFocus = true;
          priority.addClass('glass-direct-hidden hide');
          state.priorityHidden = priority;
        }
      }
      // Insert only if needed; repeated controller toggles preserve elements.
      for (var i = 0; i < ordered.length; i++) {
        var anchor = i ? ordered[i-1][0] : play[0];
        if (anchor.nextElementSibling !== ordered[i][0]) $(anchor).after(ordered[i]);
      }
      if (directCount && directCount === sources.length && !play.hasClass('hide')) {
        play.addClass('glass-direct-hidden hide');
        state.playHidden = true;
      }
      if (last && last.classList && last.classList.contains('button--priority') && !bar[0].contains(last)) lostFocus = true;
      if (lostFocus || (state.playHidden && last === play[0])) {
        item.last = ordered.length ? ordered[0][0] : play[0];
      }
    }

    function installDirectWatchButtons(e) {
      // Only the native completion event is used: it is gated by Lampa's
      // parental access and excludes Kinopoisk-only cards.
      var item = e && e.link && e.link.items && e.link.items[0];
      if (!item || typeof item.use !== 'function' || !item.html ||
          !item.html.find || item.__glassDirectWatch) return;
      item.__glassDirectWatch = {buttons:{},play:null,playHidden:false,priorityHidden:null};
      item.use({
        onGroupButtons: function () { syncDirectWatchButtons(this); },
        onDestroy: function () { clearDirectWatchButtons(this); }
      });
    }

    // Catalog source is a native setting, not a network or API override.
    var catalogSourceBooted = false, catalogSourceInitializing = false;
    var catalogStalePages = null, catalogSourceTimer = null;
    var CATALOG_SOURCE_INITIALIZED = 'appletv_agnative_catalog_source_initialized';

    function selectedCatalogSource() {
      var value = Lampa.Storage.field('source');
      return value === 'cub' || value === 'tmdb' ? value : null;
    }

    function catalogSourceTarget(page, desired) {
      if (!page || !desired || page.source === desired ||
          (page.source && page.source !== 'tmdb' && page.source !== 'cub')) return null;
      var component = page.component;
      if (component !== 'main' && component !== 'category' && component !== 'category_full') return null;
      // Anime is natively CUB; explicit third-party and detail pages are untouched.
      if (page.url === 'anime') return null;
      // Provider-specific list URLs cannot be reused with the other provider.
      var category = component === 'category' && (page.url === 'movie' || page.url === 'tv');
      var key = category ? (page.url === 'movie' ? (page.genres == 16 ? 'menu_multmovie' : 'menu_movies') : 'menu_tv') : 'title_main';
      var title = Lampa.Lang && typeof Lampa.Lang.translate === 'function' ? Lampa.Lang.translate(key) :
          (category ? page.url : 'Главная');
      var target = {component: category ? 'category' : 'main', url: category ? page.url : '',
          title: title + ' - ' + desired.toUpperCase(), source: desired, page: 1};
      if (category && page.genres) target.genres = page.genres;
      return target;
    }

    function repairSavedCatalog(desired) {
      var stored = Lampa.Storage.get('activity', false);
      var replacement = catalogSourceTarget(stored, desired);
      if (replacement) Lampa.Storage.set('activity', replacement);
      // A restored main-page URL may take precedence over Storage.activity.
      // Do not change deep links to films, lists or other explicit destinations.
      if (window.start_deep_link && window.start_deep_link.component === 'main') {
        replacement = catalogSourceTarget(window.start_deep_link, desired);
        if (replacement) window.start_deep_link = replacement;
      }
    }

    function markStaleCatalogPages(desired) {
      catalogStalePages = typeof WeakSet === 'function' ? new WeakSet() : [];
      var api = Lampa.Activity;
      if (!api || typeof api.active !== 'function') return;
      var pages = typeof api.all === 'function' ? api.all() : [api.active()];
      if (!Array.isArray(pages)) return;
      pages.forEach(function (page) {
        if (catalogSourceTarget(page, desired)) {
          if (Array.isArray(catalogStalePages)) catalogStalePages.push(page);
          else catalogStalePages.add(page);
        }
      });
    }

    function isStaleCatalogPage(page) {
      return !!(page && catalogStalePages && (Array.isArray(catalogStalePages) ?
        catalogStalePages.indexOf(page) >= 0 : catalogStalePages.has(page)));
    }

    function refreshSelectedCatalog() {
      if (!pluginEnabled()) return;
      var api = Lampa.Activity;
      if (!api || typeof api.active !== 'function' || typeof api.replace !== 'function') return;
      var current = api.active();
      if (!isStaleCatalogPage(current)) return;
      var replacement = catalogSourceTarget(current, selectedCatalogSource());
      if (Array.isArray(catalogStalePages)) catalogStalePages.splice(catalogStalePages.indexOf(current), 1);
      else catalogStalePages.delete(current);
      if (replacement && current.activity) api.replace(replacement, true);
    }

    function queueCatalogRefresh() {
      var api = Lampa.Activity;
      if (catalogSourceTimer !== null || !api || typeof api.active !== 'function' ||
          !isStaleCatalogPage(api.active())) return;
      // One deferred action only: avoid replacing an activity inside native
      // Settings.onSelect or Activity.start before their stacks have unwound.
      catalogSourceTimer = setTimeout(function () {
        catalogSourceTimer = null;
        try { refreshSelectedCatalog(); } catch (e) { reportGlassIssue('refreshSelectedCatalog', e); }
      }, 0);
    }

    function onCatalogSourceChanged() {
      if (!pluginEnabled() || !catalogSourceBooted || catalogSourceInitializing) return;
      try {
        var desired = selectedCatalogSource();
        if (!desired) { catalogStalePages = null; return; }
        repairSavedCatalog(desired);
        markStaleCatalogPages(desired);
        queueCatalogRefresh();
      } catch (e) {}
    }

    function initializeCatalogSource() {
      if (catalogSourceBooted || !pluginEnabled()) return;
      catalogSourceBooted = true;
      catalogSourceInitializing = true;
      try {
        if (!Lampa.Storage.get(CATALOG_SOURCE_INITIALIZED, false)) {
          if (selectedCatalogSource() !== 'cub') Lampa.Storage.set('source', 'cub');
          if (selectedCatalogSource() === 'cub') Lampa.Storage.set(CATALOG_SOURCE_INITIALIZED, true);
        }
        var desired = selectedCatalogSource();
        if (!desired) return;
        repairSavedCatalog(desired);
        markStaleCatalogPages(desired);
        queueCatalogRefresh();
      } catch (e) {} finally { catalogSourceInitializing = false; }
    }

    function bindRuntimeListeners() {
      if (!window.Lampa || !Lampa.Listener || !Lampa.Storage || !Lampa.Storage.listener) return;

      if (!activityListenerBound) {
        activityListenerBound = true;
        Lampa.Listener.follow('activity', function (e) {
          if (!pluginEnabled()) return;
          if(e.type==='start'&&e.object&&e.object.component==='main')requestMixedHome();
          if(e.type==='start' && document.body){
            var full=e.object && e.object.component==='full' && window.innerWidth>=791 && window.innerWidth>window.innerHeight &&
              Lampa.Storage.field('background') && !Lampa.Storage.field('light_version') && !qs('.activity--active .glass-cinema-host .glass-cinematic');
            document.body.classList.toggle('glass-full-loading',!!full);
            if(homeBackdrop) bridgeBackdrop(full ? e.object : null);
          }
          if (e.type === 'init' || e.type === 'start') syncHome(e.object);
          if (e.type === 'start' && isStaleCatalogPage(e.object)) queueCatalogRefresh();
          if (e.type === 'start' || e.type === 'activity') {
            syncCinemaLayer(false);
            if (perfModeDirty) {
              perfModeDirty = false;
              resetCardSwitches();
              setTimeout(function () { schedulePatch(); }, 80);
            }
            clearTimeout(activityTimer);
            cancelRowRender();
            beginActivityCards(e.object);
            if (isMobile()) scrollTimer = setTimeout(triggerExtraRowRender, 900);
            schedulePatch();
          }
        });
      }

      if (!fullListenerBound) {
        fullListenerBound = true;
        Lampa.Listener.follow('full', function (e) {
          if (!pluginEnabled()) return;
          // A request already in flight before activation can still return comments.
          if (e.type === 'start') {
            if (e.data && e.data.discuss) delete e.data.discuss;
            try { removeCinemaDetailsRow(e); } catch (err) { reportGlassIssue('removeCinemaDetailsRow', err, e.data && (e.data.movie || e.data)); }
            try { prepareSharedFullBackground(e); } catch (err) { reportGlassIssue('prepareSharedFullBackground', err, e.data && (e.data.movie || e.data)); }
          }
          if (e.type === 'complite') {
            try { installDirectWatchButtons(e); } catch (err) { reportGlassIssue('installDirectWatchButtons', err, e.data && (e.data.movie || e.data)); }
            try { showSharedFullBackground(e); } catch (err) { reportGlassIssue('showSharedFullBackground', err, e.data && (e.data.movie || e.data)); }
            try { showFullMovieQuality(e); } catch (err) { reportGlassIssue('showFullMovieQuality',err,e.data && e.data.movie); }
            try { decorateCinematicFull(e); } catch (err) { reportGlassIssue('decorateCinematicFull', err, e.data && (e.data.movie || e.data)); }
            if(isSharedFullActive(e.object) && !qs('.activity--active .glass-cinematic')){
              detachBridge();
              document.body.classList.remove('glass-full-loading');
            }
            try {
              var render = e.object && e.object.activity && e.object.activity.render && e.object.activity.render();
              if (render && render.length) {
                if (queueCardRoot && document.body.contains(render[0])) queueCardRoot(render[0]);
                else processCards(render[0]);
              }
            } catch (err) { reportGlassIssue('fullCards', err); }
          }
        });
      }

      if (!storageListenerBound) {
        storageListenerBound = true;
        Lampa.Storage.listener.follow('change', function (e) {
          if (e.name === 'plugins') {
            try{onGlassListChanged();}catch(err){reportGlassIssue('profileInstall',err);}
            return;
          }
          if (e.name === 'source') {
            onCatalogSourceChanged();
            return;
          }
          if (e.name === ENABLE_KEY) {
            syncDiscussionPolicy(pluginEnabled());
            syncCinemaMetadataPolicy(pluginEnabled());
            if (pluginEnabled()) {
              queueStart();
              resumeProfileOffer();
              setTimeout(function () { schedulePatch(); }, 120);
            } else {
              if(profileWait)profileWait.stop();
              removePluginUi();
            }
            return;
          }

          if (!pluginEnabled()) return;
          if (typeof e.name==='string' && e.name.indexOf(contentScalePrefix)===0) {syncContentScales(true,e.name.slice(contentScalePrefix.length));return;}
          if (e.name === 'appletv_agnative_home_poster_progress') {refreshHomePosterProgress();return;}
          if (e.name === homeDragKey) {
            homeScreens.forEach(function(m){m.__glassHome.syncMouseDrag();});
            return;
          }
          if (e.name === seasonCollapseKey) {
            if(optionalGlassFlag(seasonCollapseKey))bindSeasonGroups();
            else restoreSeasonLists();
            return;
          }
          if (e.name === 'navigation_type') {
            schedulePatch();
            return;
          }
          if (e.name === LEFTDOCK_HIDE_SERVICE_KEY) {
            if (pluginEnabled()) buildLeftdock();
            return;
          }

          if (e.name === GLARE_KEY || e.name === CARD_ANIM_KEY) {
            syncGlareClass();
            return;
          }

          if (e.name === CLOCK_SECONDS_KEY) {
            restartClock();
            return;
          }

          if (e.name === 'interface_size' || e.name === TOPNAV_SIZE_KEY) {
            syncTopnavSize();
            return;
          }

          if (e.name === CARD_SIZE_KEY || e.name === CARD_SIZE_KEY + '_rows') {
            syncCardSize();
            syncTopnavSize();
            return;
          }

          if (e.name === FONT_SIZE_KEY || e.name === CATEGORY_SIZE_KEY) {
            syncFontSize();
            syncTopnavSize();
            return;
          }

          if (e.name === UI_LANG_KEY || e.name === 'language') {
            var ru=russianKpLabel();qsa(kpLabelSelector,document).forEach(function(el){syncKpLabel(el,ru);});
            refreshHomePosterProgress();
            setTimeout(function () { schedulePatch(); }, 80);
            return;
          }

          if (e.name === BACKDROP_KEY || e.name === BADGE_KEY || e.name === RATING_KEY) {
            syncCardFlags();
            if (e.name === BACKDROP_KEY || (e.value && e.value !== 'off')) {
              resetCardSwitches();
              setTimeout(function () { schedulePatch(); }, 80);
            }
            return;
          }

          if (String(e.name||'').indexOf('appletv_agnative_graphics_')===0) {
            invalidateGraphicsSnapshot();
            if (e.name === graphicsKey('episodes')) syncPerfMode();
            return;
          }

          if (e.name === PERF_MODE_KEY) {
            if(typeof homeScreens!=='undefined')homeScreens.forEach(function(m){if(m.__glassHome&&m.__glassHome.syncRailBudget)m.__glassHome.syncRailBudget();});
            invalidateGraphicsSnapshot();
            syncPerfMode();

            perfModeDirty = true;
            return;
          }

          if (e.name === TOPNAV_ITEMS_KEY) {
            if (topnavSettingsOpen) return;
            queueStart();
            setTimeout(function () { schedulePatch(); }, 120);
            return;
          }

          if (e.name === 'lampac_theme' || e.name === 'lampac_interface_scene') {
            if (pluginEnabled()) {
              queueStart();
              resumeProfileOffer();
              setTimeout(function () { schedulePatch(); }, 120);
            } else {
              if(profileWait)profileWait.stop();
              removePluginUi();
            }
          }
        });
      }
    }

    function isMobile() {
      return window.innerWidth < 768 || (window.innerWidth < 1024 && 'ontouchstart' in window);
    }

    function cancelRowRender() {
      clearTimeout(scrollTimer);
      clearTimeout(scrollResetTimer);
      if (pendingScroll && pendingScroll.el.scrollTop === pendingScroll.offset) pendingScroll.el.scrollTop = 0;
      pendingScroll = null;
    }

    // Only undo our own movement on the original node, never a new activity.
    function triggerExtraRowRender() {
      if (!pluginEnabled() || !isMobile()) return;
      var scroll = document.querySelector('.activity--active .scroll.scroll--mask.scroll--over') ||
                   document.querySelector('.activity--active .scroll');
      if (!scroll || scroll.scrollTop !== 0 || (scroll.closest && scroll.closest('.glass-home'))) return;
      scroll.scrollTop = Math.round(window.innerHeight * 0.38) * 2;
      pendingScroll = {el:scroll,offset:scroll.scrollTop};
      scrollResetTimer = setTimeout(cancelRowRender, 120);
    }

    function escapeHtml(str) {
      var div = document.createElement('div');
      div.appendChild(document.createTextNode(str));
      return div.innerHTML;
    }

    function extractCardData(cardEl) {
      if (!cardEl) return null;
      try {
        if (cardEl.card_data) return cardEl.card_data;
      } catch (e) { }
      try {
        if (window.$) {
          var data = $(cardEl).data('card') || $(cardEl).data('json');
          if (data) return data;
        }
      } catch (e) { }
      return null;
    }

    function getGenreNames(item) {
      var names = [];
      if (!item) return names;
      var map = GENRE_MAP_LOCALIZED[getUiLang()] || GENRE_MAP_LOCALIZED.ru;
      if (item.genres && item.genres.length) {
        for (var i = 0; i < item.genres.length; i++) {
          if (item.genres[i] && item.genres[i].name) names.push(item.genres[i].name);
        }
      } else if (item.genre_ids && item.genre_ids.length) {
        for (var j = 0; j < item.genre_ids.length; j++) {
          if (map[item.genre_ids[j]]) names.push(map[item.genre_ids[j]]);
        }
      }
      return names;
    }


    // BEGIN PLAYER GLASS
    // Reuse native player nodes, controller, visibility and events.
    // Match the native-relative Glass sizes below. Only non-default controls get
    // an override: no root zoom, no extra style at 100%, no per-card listeners or background work.
    function contentScaleOptions(){
      var opts={};
      for(var n=80;n<=140;n+=10)opts[n]=n+'%';
      return opts;
    }
    function contentScaleValue(value){
      var n=Number(value);
      return String(n)===String(value) && n>=80 && n<=140 && n%10===0?n:100;
    }
    function contentScaleRules(id,value){
      var n=contentScaleValue(value);
      if(n===100 || contentScaleIds.indexOf(id)===-1)return '';
      // The base stylesheet may be inserted into body after this head stylesheet.
      var player=id==='player', root='html body.'+BODY_CLASS+' ';
      var nodes=player?'.player-panel,.player-info,.player-footer,.player-skip,.player-video__paused,.player-video__loader,.playback-info':(id==='episodes'?'.torrent-files':'.torrent-list');
      var sel=nodes.split(',').map(function(x){return root+(player?'.player ':'')+x;}).join(',');
      // Emit literal vh/vw/px values. A pre-clamp WebView uses the first declaration.
      function size(base,unit){return Math.round(base*n*100)/10000+unit;}
      function bounded(lo,h,w,hi){return 'clamp('+size(lo,'px')+',min('+size(h,'vh')+','+size(w,'vw')+'),'+size(hi,'px')+')';}
      function rule(fallback,modern){return sel+'{font-size:'+fallback+' !important;'+(modern?'font-size:'+modern+' !important;':'')+'}';}
      function media(query,css){return '@media ('+query+'){'+css+'}';}
      var base=player?bounded(12,1.7,1.1,38):bounded(14,1.55,1.35,22);
      return player?rule(size(1.7,'vh'),base)+media('max-height:705px',rule(size(12,'px')))+
        media('min-height:2236px',rule(size(38,'px'),base))+
        media('orientation:portrait',rule(size(14,'px'),'clamp('+size(14,'px')+','+size(1.7,'vw')+','+size(22,'px')+')')):
        rule(size(1.55,'vh'),base)+media('max-height:900px',rule(size(14,'px'),base))+
        media('min-height:1450px',rule(size(22,'px'),base));
    }
    // On a live list, preserve an already visible focused row without synthesising
    // input. Do not pull a touch-scrolled list back to an old, offscreen focus.
    function contentScaleAnchor(id){
      if(id!=='torrents' && id!=='episodes')return null;
      var ctl=Lampa.Controller && Lampa.Controller.enabled && Lampa.Controller.enabled();
      if(!ctl || ctl.name!==(id==='episodes'?'modal':'content'))return null;
      var row=document.querySelector(id==='episodes'?'.modal .torrent-files .selector.focus':'.activity--active .torrent-list .selector.focus');
      var pane=row && row.closest && row.closest('.scroll');
      if(!pane || !pane.Scroll || typeof pane.Scroll.update!=='function')return null;
      function visible(){
        var r=row.getBoundingClientRect(),v=pane.getBoundingClientRect();
        return r.height>0 && r.bottom>Math.max(0,v.top) && r.top<Math.min(window.innerHeight,v.bottom);
      }
      return visible()?function(){if(!visible())pane.Scroll.update(row,true);}:null;
    }
    function syncContentScales(enabled,changed){
      var css=enabled?contentScaleIds.map(function(id){return contentScaleRules(id,Lampa.Storage.get(contentScalePrefix+id,'100'));}).join(''):'';
      var node=document.getElementById(contentScaleStyleId);
      if(node?node.textContent===css:!css)return;
      var anchor=enabled && contentScaleAnchor(changed);
      if(!css){if(node && node.parentNode)node.parentNode.removeChild(node);}
      else{
        if(!node){node=document.createElement('style');node.id=contentScaleStyleId;document.head.appendChild(node);}
        node.textContent=css;
      }
      if(anchor)anchor();
    }

    function playerGlassCSS(){
      var root='body.'+BODY_CLASS;
      var p=root+' .player';
      var rules=[];
      function add(selectors,decl){
        rules.push(selectors.split(',').map(function(sel){return p+' '+sel.trim();}).join(',')+'{'+decl+'}');
      }
      var glass='background:linear-gradient(180deg,rgba(255,255,255,.18),rgba(255,255,255,.045)) rgba(18,20,26,.49) !important; border:1px solid rgba(255,255,255,.23); box-shadow:inset 0 1px 0 rgba(255,255,255,.22),inset 0 -1px 0 rgba(255,255,255,.055);';
      var pillGlass='background:linear-gradient(180deg,rgba(255,255,255,.12),rgba(255,255,255,.035)) rgba(14,16,22,.58) !important; border:1px solid rgba(255,255,255,.15); box-shadow:inset 0 1px 0 rgba(255,255,255,.12);';
      // Size player chrome independently of Lampa's catalogue font scale.
      // Set font sizes on native UI containers, not the player or video root:
      // subtitles and native video sizing must retain their own settings.
      var chrome='.player-panel,.player-info,.player-footer,.player-skip,.player-video__paused,.player-video__loader,.playback-info';
      add(chrome,'font-size:1.7vh !important; font-size:clamp(12px,min(1.7vh,1.1vw),38px) !important;');
      // Equivalent minimum/maximum for TV WebViews without CSS clamp/min.
      rules.push('@media (max-height: 705px){');
      add(chrome,'font-size:12px !important;');
      rules.push('}');
      rules.push('@media (min-height: 2236px){');
      add(chrome,'font-size:38px !important; font-size:clamp(12px,min(1.7vh,1.1vw),38px) !important;');
      rules.push('}');
      rules.push('@media (orientation: portrait){');
      add(chrome,'font-size:14px !important; font-size:clamp(14px,1.7vw,22px) !important;');
      rules.push('}');
      add('.player-video__overlay','background:transparent !important; background-image:none !important; backdrop-filter:none !important; -webkit-backdrop-filter:none !important;');
      add('.player-panel__body','padding:1.1em 3.2vw 1.4em !important; padding:1.1em min(3.2vw,4.2em) 1.4em !important;');
      add('.player-panel__apex','transform:translateY(-1.25em);');
      add('.player-panel__apex .player-next','display:none !important;');
      add('.player-panel.glass-player-torrent .player-panel__quality,.player-panel.glass-player-torrent .glass-player-quality-group,.player-panel__playlist-buttons.glass-player-next-empty','display:none !important;');
      add('.player-panel.glass-player-time-row .player-panel__line-one','align-items:center; margin-bottom:1em !important;');
      add('.player-panel.glass-player-time-row .player-panel__timeline','flex:1 1 0; min-width:0; margin:0 !important;');
      add('.player-panel.glass-player-time-row .player-panel__timenow','margin-right:.65em; flex:0 0 auto;');
      add('.player-panel.glass-player-time-row .player-panel__timeend','margin-left:.65em; flex:0 1 auto; min-width:0; text-align:right;');
      add('.player-panel.glass-player-time-row .player-panel__timenow,.player-panel.glass-player-time-row .player-panel__timeend','font-size:.87em; white-space:nowrap;');
      add('.player-panel__line-two','position:relative; z-index:3;');
      add('.player-panel__line-one','margin-bottom:.55em !important; font-weight:600; font-variant-numeric:tabular-nums; color:#fff;');
      add('.player-panel__timenow,.player-panel__timeend',pillGlass+' border-radius:999px; padding:.28em .65em; line-height:1.2;');
      add('.player-panel__timeline','height:.42em !important; border-radius:999px !important; background:rgba(255,255,255,.25) !important; box-shadow:inset 0 0 0 1px rgba(255,255,255,.15); margin-bottom:.8em !important;');
      add('.player-panel__peding','background:rgba(205,211,224,.53) !important;');
      add('.player-panel__position','background:#fff !important;');
      add('.player-panel__timeline.focus','outline:2px solid rgba(255,255,255,.88); outline-offset:3px; box-shadow:none !important;');
      add('.player-panel__position > div:after','width:.86em; height:.86em; font-size:1em;');
      add('.player-panel__time',pillGlass+' border-radius:999px !important; font-weight:600; font-variant-numeric:tabular-nums;');
      add('.player-panel__box-buttons',glass+' border-radius:999px !important; padding:.12em; position:relative;');
      add('.player-panel__box-buttons:hover,.player-panel__box-buttons:focus-within','z-index:5;');
      add('.player-panel__box-buttons + .player-panel__box-buttons','margin-left:.32em !important;');
      add('.player-panel .button','box-sizing:border-box; width:2.55em; height:2.55em; padding:.56em; border:1px solid transparent; border-radius:999px !important; color:#fff; transition:background .16s ease,color .16s ease,border-color .16s ease;');
      add('.player-panel .button svg','width:1.3em !important; height:1.3em !important;');
      var buttonFocus='background:linear-gradient(180deg,rgba(255,255,255,.38),rgba(255,255,255,.15)) !important; border-color:rgba(255,255,255,.66) !important; color:#fff !important; outline:none; box-shadow:inset 0 1px 0 rgba(255,255,255,.22) !important;';
      add('.player-panel .button.focus,.player-panel .button.hover',buttonFocus);
      add('.player-panel .button:focus-visible',buttonFocus);
      add('.player-panel__playpause.button',glass+' font-size:1.3em !important; width:3em; height:3em;');
      add('.player-panel__playpause.button.focus,.player-panel__playpause.button.hover',buttonFocus);
      add('.player-panel__quality.button','font-weight:600; min-width:3em; padding:0 .72em !important;');
      add('.player-panel .button .tooltip',pillGlass+' top:auto !important; bottom:calc(100% + .55em); border-radius:999px; padding:.35em .65em; color:#fff !important; font-size:.78em; z-index:2;');
      add('.player-panel__volume-drop',glass+' border-radius:999px !important; padding:.3em; z-index:3;');
      add('.player-panel__volume-range','accent-color:#fff;');
      // Native hover reveals the slider (8em plus padding); tooltip is above it.
      add('.player-panel__volume:hover > .tooltip','bottom:calc(100% + 12.5em) !important; opacity:1;');
      add('.player-panel__volume:hover','z-index:6;');
      add('.player-panel__filename','font-weight:600;');
      add('.player-info__title','font-size:2.15em !important; line-height:1.2 !important; font-weight:700; letter-spacing:-.025em; color:#fff; text-shadow:0 1px 5px rgba(0,0,0,.8),0 2px 12px rgba(0,0,0,.58);');
      add('.player-info__values','font-variant-numeric:tabular-nums; line-height:1.45; color:#fff; margin-top:.85em;');
      add('.player-info__values > div:not(.value--pieces)',pillGlass+' border-radius:999px; padding:.2em .55em; margin-bottom:.25em;');
      add('.player-info__values .value--size span','background:transparent !important; padding:0 !important;');
      add('.player-info__time','top:1.65em;');
      add('.player-info__time-end','top:4.45em;');
      add('.player-info__time span,.player-info__time-end span',pillGlass+' border-radius:999px; padding:.22em .55em; font-variant-numeric:tabular-nums;');
      add('.player-info__values .value--pieces:not([data-glass-cache])','display:none !important;');
      add('.player-info__values .value--pieces > span','display:none !important;');
      add('.player-info__values .value--pieces[data-glass-cache]',pillGlass+' border-radius:999px; padding:.2em .6em; margin-bottom:.25em; color:#fff; white-space:nowrap;');
      add('.player-info__values .value--pieces[data-glass-cache]::before','content:attr(data-glass-cache); font-size:1.3em; font-weight:600; font-variant-numeric:tabular-nums;');
      add('.player-skip',glass+' border-radius:999px !important;');
      add('.player-video__paused,.player-video__loader','background-color:rgba(22,24,30,.49) !important; border:1px solid rgba(255,255,255,.23); box-shadow:inset 0 1px 0 rgba(255,255,255,.22);');
      add('.player-skip.focus,.player-skip.hover',buttonFocus);
      add('.player-next__thumbnail,.player-footer-card__poster img','border-radius:1em !important;');
      add('.player-footer',glass+' border-radius:1.4em 1.4em 0 0 !important; background-color:rgba(18,20,26,.83) !important;');
      add('.playback-info','background:linear-gradient(180deg,rgba(32,34,41,.93),rgba(12,14,20,.97)) !important; backdrop-filter:none !important; -webkit-backdrop-filter:none !important;');
      // Real local glass follows the existing panel setting. Badges keep the
      // inexpensive glass gradient; never blur the entire moving video.
      var surfaces=['.player-panel__box-buttons','.player-panel__playpause.button','.player-panel__volume-drop','.player-skip','.player-footer'];
      function profileGlass(level,decl){
        rules.push(surfaces.map(function(sel){return root+'[data-glass-opt-panel-blur="'+level+'"] .player '+sel;}).join(',')+'{'+decl+'}');
      }
      profileGlass('high','backdrop-filter:blur(12px) saturate(135%); -webkit-backdrop-filter:blur(12px) saturate(135%);');
      profileGlass('low','background-color:rgba(22,24,30,.78) !important; backdrop-filter:none !important; -webkit-backdrop-filter:none !important;');
      profileGlass('ultra','background-color:rgb(24,26,32) !important; backdrop-filter:none !important; -webkit-backdrop-filter:none !important;');
      // Keep native controls and the two play/pause state wrappers. Icons are
      // local masks on their SVGs; unsupported engines retain native artwork.
      var icons={
        'playpause > div:first-child svg':'<path d="M7 4.5a1 1 0 0 1 1.5-.85l13 7.5a1 1 0 0 1 0 1.7l-13 7.5A1 1 0 0 1 7 19.5Z" fill="white" stroke="none"/>',
        'playpause > div:last-child svg':'<rect x="6" y="4" width="4.5" height="16" rx="1.4" fill="white" stroke="none"/><rect x="13.5" y="4" width="4.5" height="16" rx="1.4" fill="white" stroke="none"/>',
        'playlist > svg':'<path d="M4 5h16M4 12h10M4 19h8"/><path d="m16 15 5 3-5 3Z" fill="white" stroke="none"/>',
        'next > svg':'<path d="m5 5 11 7-11 7Z" fill="white" stroke="none"/><path d="M19 5v14"/>',
        'prev > svg':'<path d="m19 5-11 7 11 7Z" fill="white" stroke="none"/><path d="M5 5v14"/>',
        'rprev > svg':'<path d="m11 5-8 7 8 7m9-14-8 7 8 7"/>',
        'rnext > svg':'<path d="m4 5 8 7-8 7m9-14 8 7-8 7"/>',
        'flow > svg':'<path d="M4 7h15m-4-4 4 4-4 4M20 17H5m4-4-4 4 4 4"/>',
        'subs > svg':'<rect x="3" y="4" width="18" height="14" rx="3"/><path d="m8 18 2 3 3-3M7 11h4m2 0h4m-10 3h7"/>',
        'tracks > svg':'<path d="M3 12v-2m4 6V8m5 11V5m5 11V8m4 6v-4"/>',
        'playinfo > svg':'<circle cx="12" cy="12" r="9"/><path d="M12 11v6"/><circle cx="12" cy="7.5" r=".9" fill="white" stroke="none"/>',
        'settings > svg':'<path d="M4 6h16M4 12h16M4 18h16"/><circle cx="9" cy="6" r="2" fill="white"/><circle cx="15" cy="12" r="2" fill="white"/><circle cx="10" cy="18" r="2" fill="white"/>',
        'pip > svg':'<rect x="3" y="5" width="18" height="14" rx="2"/><rect x="12" y="12" width="6" height="4" rx=".7" fill="white" stroke="none"/>',
        'volume > svg':'<path d="M4 9h4l5-4v14l-5-4H4Z" fill="white" stroke="none"/><path d="M16 8c2 2 2 6 0 8m3-11c4 4 4 10 0 14"/>',
        'fullscreen > svg':'<path d="M9 4H4v5m11-5h5v5M4 15v5h5m11-5v5h-5"/>',
        'mobile-more > svg':'<circle cx="5" cy="12" r="1.7" fill="white" stroke="none"/><circle cx="12" cy="12" r="1.7" fill="white" stroke="none"/><circle cx="19" cy="12" r="1.7" fill="white" stroke="none"/>'
      };
      rules.push('@supports ((-webkit-mask-image: none) or (mask-image: none)){');
      Object.keys(icons).forEach(function(key){
        var selector='.player-panel__'+key;
        var svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+icons[key]+'</svg>';
        var mask='url("data:image/svg+xml,'+encodeURIComponent(svg)+'")';
        add(selector,'background-color:currentColor !important; -webkit-mask:'+mask+' center / contain no-repeat; mask:'+mask+' center / contain no-repeat;');
        add(selector+' > *','opacity:0 !important;');
      });
      rules.push('}');
      // Preserve the native mobile/TV visibility classes and flex ordering.
      rules.push('@media (min-width: 791px) and (orientation: landscape){');
      add('.player-panel__left,.player-panel__right','flex:1 1 0; width:auto; min-width:0;');
      add('.player-panel__center','flex:0 0 auto; width:auto; margin:0 .65em;');
      add('.player-panel__right.player-panel__tv-visible','flex-wrap:wrap;');
      rules.push('}');
      rules.push('@media (max-width: 790px), (orientation: portrait){');
      add('.player-panel__body','padding:.85em 3vw 1em !important;');
      add('.player-panel .button','width:2.35em; height:2.35em;');
      add('.player-panel__playpause.button','width:2.7em; height:2.7em;');
      add('.player-panel .button .tooltip','font-size:.72em;');
      add('.player-panel__volume:hover > .tooltip','bottom:calc(100% + 14em) !important;');
      add('.player-panel.glass-player-time-row .player-panel__timeend','max-width:38%; white-space:normal; line-height:1.15;');
      rules.push('}');
      // One transport capsule on the left; native play/pause lives inside it.
      add('.glass-player-transport','display:flex; align-items:center; flex:0 0 auto;');
      add('.glass-player-transport .button','flex-shrink:0;');
      add('.glass-player-transport .player-panel__playpause.button','font-size:1em !important; width:3.05em; height:3.05em; margin:0 .12em;');
      add('.glass-player-transport .glass-player-seek svg','width:1.55em !important; height:1.55em !important; overflow:visible;');
      add('.glass-player-transport .glass-player-disabled','opacity:.32; cursor:default;');
      add('.player-panel.glass-player-transport-ready .player-panel__center,.player-panel.glass-player-transport-ready .player-panel__left .player-panel__next','display:none !important;');
      add('.player-panel.glass-player-transport-ready .player-panel__left','width:auto; flex:0 0 auto; min-width:0;');
      add('.player-panel.glass-player-transport-ready .player-panel__right','width:auto; flex:1 1 auto; min-width:0; margin-left:.6em;');
      add('.player-panel.glass-player-transport-ready .player-panel__line-two','flex-wrap:wrap; justify-content:space-between;');
      add('.player-panel.panel--norewind .glass-player-seek,.player-panel.panel--norewind .glass-player-restart','display:none !important;');
      // Keep comfortable tap targets in the native mobile layout only.
      rules.push(root+'.true--mobile .player .player-panel .button:not(.player-panel__quality){min-width:44px;min-height:44px;}');
      rules.push(root+'.true--mobile .player .player-info__title{font-size:1.8em !important;}');
      rules.push(root+'[data-glass-opt-ui-motion="ultra"] .player .player-panel .button,'+root+'[data-glass-opt-ui-motion="ultra"] .player .player-panel,'+root+'[data-glass-opt-ui-motion="ultra"] .player .player-info,'+root+'[data-glass-opt-ui-motion="ultra"] .player .player-footer{transition:none !important;}');
      rules.push(root+'[data-glass-opt-shadows="off"] .player .player-info__title{text-shadow:none !important;}');
      rules.push(root+'[data-glass-opt-shadows="off"] .player .player-panel *, '+root+'[data-glass-opt-shadows="off"] .player .player-info *, '+root+'[data-glass-opt-shadows="off"] .player .player-skip{box-shadow:none !important;}');
      // Minimal HUD on compatible native HTML panels. Legacy/IPTV fallback remains.
      var hud='.player-panel.glass-player-hud';
      function h(sel,decl){add(sel.split(',').map(function(s){return hud+' '+s.trim();}).join(','),decl);}
      h('.player-panel__body','display:flex; flex-direction:column; padding:.75em 3.2vw 1em !important; padding:.75em 3.2vw calc(1em + env(safe-area-inset-bottom, 0px)) !important; background:linear-gradient(0deg,rgba(0,0,0,.40),rgba(0,0,0,.12) 65%,transparent);');
      h('.player-panel__apex','order:0; transform:none;');
      h('.glass-player-heading','order:1; max-width:88%; pointer-events:none; margin:0 0 .65em; color:#fff; text-shadow:0 1px 5px rgba(0,0,0,.8);');
      h('.glass-player-heading-meta','font-size:.98em; line-height:1.35; font-weight:600; margin-bottom:.2em; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;');
      h('.glass-player-heading-title','font-size:2.25em; font-weight:700; line-height:1.12; letter-spacing:-.025em; overflow:hidden; display:-webkit-box; -webkit-box-orient:vertical; -webkit-line-clamp:2;');
      h('.player-panel__line-two','order:2; justify-content:space-between; margin:0 0 .85em !important; min-width:0;');
      h('.player-panel__left,.player-panel__right','width:auto; min-width:0;');
      h('.player-panel__right','justify-content:flex-end; flex-wrap:wrap;');
      h('.player-panel__box-buttons','background:transparent !important; border:0 !important; box-shadow:none !important; padding:0 !important; backdrop-filter:none !important; -webkit-backdrop-filter:none !important;');
      h('.player-panel__box-buttons + .player-panel__box-buttons','margin-left:0 !important;');
      h('.player-panel__box-buttons .button','margin:0 .28em;');
      h('.player-panel__left .button:first-child','margin-left:0;');
      h('.player-panel__right .player-panel__box-buttons:last-child .button:last-child','margin-right:0;');
      var circle='background:rgba(255,255,255,.15) !important; border:1px solid rgba(255,255,255,.29) !important; box-shadow:none !important; backdrop-filter:none !important; -webkit-backdrop-filter:none !important; border-radius:50% !important; width:2.75em; height:2.75em; padding:.65em; font-size:1em !important; color:white !important;';
      h('.button,.player-panel__playpause.button,.glass-player-transport .player-panel__playpause.button',circle);
      h('.button.focus,.button.hover,.player-panel__playpause.button.focus','background:rgba(255,255,255,.96) !important; border-color:#fff !important; color:#17191d !important; outline:none;');
      h('.button:focus-visible','background:rgba(255,255,255,.96) !important; border-color:#fff !important; color:#17191d !important; outline:none;');
      h('.button svg','width:1.25em !important; height:1.25em !important;');
      h('.player-panel__quality.button','width:auto !important; border-radius:999px !important; padding:0 .7em !important;');
      h('.player-panel__line-one','order:3; flex-wrap:wrap; position:relative; align-items:center; margin:0 !important;');
      h('.player-panel__line-one .player-panel__timeline','order:-1; flex:0 0 100%; width:100%; min-width:0; height:.34em !important; margin:0 0 .55em !important; background:rgba(255,255,255,.24) !important; box-shadow:inset 0 0 0 1px rgba(255,255,255,.3) !important;');
      h('.player-panel__position > div:after','display:block; width:2px; height:.66em; border-radius:1px;');
      h('.player-panel__timeline.focus .player-panel__position > div:after','width:.65em; height:.65em; border-radius:50%;');
      h('.player-panel__timenow,.player-panel__timeend','background:transparent !important; border:0 !important; box-shadow:none !important; border-radius:0; padding:0; font-size:.86em; line-height:1.3; color:#fff; font-weight:600; text-shadow:0 1px 4px rgba(0,0,0,.9);');
      h('.player-panel__line-one .player-panel__timenow','flex:0 0 100%; text-align:center; margin:0;');
      h('.player-panel__line-one .player-panel__timeend','position:absolute; bottom:0; right:0; max-width:43%; margin:0; text-align:right; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;');
      h('.glass-player-details','order:4; display:flex; align-items:center;');
      h('.glass-player-details .glass-player-details-button:not(.hide)','width:auto !important; height:auto; min-height:1.8em; padding:.36em .9em !important; margin:.6em 0 0; border-radius:999px !important; font-size:.86em !important; background:rgba(255,255,255,.18) !important;');
      h('.glass-player-details .glass-player-details-button.focus,.glass-player-details .glass-player-details-button.hover','background:#fff !important; color:#17191d !important;');
      h('.glass-player-details-button > svg,.glass-player-details-button > .tooltip','display:none !important;');
      h('.glass-player-details-button::after','content:attr(data-glass-details-label); white-space:nowrap;');
      var info=p+'.glass-player-hud-root .player-info';
      function i(sel,decl){rules.push(info+' '+sel+'{'+decl+'}');}
      i('.player-info__body','display:flex; flex-direction:column; align-items:flex-end; padding:1.6em 3.2vw !important; color:#fff; text-shadow:0 1px 5px rgba(0,0,0,.9);');
      i('.player-info__title','display:none !important;');
      i('.player-info__line','order:2; display:block;');
      i('.player-info__time','position:absolute; top:1.35em; left:3.2vw; right:auto; margin:0; padding:0;');
      i('.player-info__time span','background:transparent !important; border:0 !important; box-shadow:none !important; border-radius:0; padding:0; font-size:1.9em; font-weight:700;');
      i('.player-info__time-end','position:static; text-align:right;');
      i('.player-info__time-end span','background:transparent !important; border:0 !important; box-shadow:none !important; padding:0; font-size:.72em;');
      i('.player-info__values','order:1; max-width:68%; justify-content:flex-end; margin:0; line-height:1.45; font-size:.78em;');
      i('.player-info__values > div','background:transparent !important; border:0 !important; box-shadow:none !important; padding:0 !important; margin:0 0 0 .65em;');
      i('.player-info__values > div > span','font-size:1em;');
      i('.player-info__values .value--name','max-width:100%; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;');
      i('.player-info__values .value--pieces[data-glass-cache]','background:transparent !important; border:0 !important; box-shadow:none !important; padding:0 !important; margin:0 0 0 .65em;');
      i('.player-info__values .value--pieces[data-glass-cache]::before','font-size:1em;');
      i('.player-info__error','order:3; max-width:68%; text-align:right;');
      rules.push(root+'.mouse--controll '+info.slice(root.length+1)+' .player-info__time,'+root+'.true--mobile '+info.slice(root.length+1)+' .player-info__time{left:4.7em;}');
      rules.push(root+'.true--mobile '+p.slice(root.length+1)+' '+hud+' .glass-player-details{display:none !important;}');
      rules.push('@media (max-width: 790px), (orientation: portrait){');
      h('.glass-player-heading','max-width:100%;');
      h('.glass-player-heading-title','font-size:1.65em;');
      h('.glass-player-heading-meta','font-size:.88em;');
      h('.button,.player-panel__playpause.button,.glass-player-transport .player-panel__playpause.button','width:2.35em; height:2.35em;');
      h('.player-panel__line-one .player-panel__timenow','flex:0 0 auto; text-align:left;');
      h('.player-panel__line-one .player-panel__timeend','position:static; margin-left:auto; max-width:70%;');
      i('.player-info__time span','font-size:1.5em;');
      i('.player-info__values','max-width:52%;');
      rules.push('}');
      rules.push(root+' .media-loading--standalone .glass-preload-skip{box-sizing:border-box; display:inline-flex; align-items:center; justify-content:center; min-height:44px; margin:1.15em auto 0; padding:.62em 1.65em; border:1px solid rgba(255,255,255,.32); border-radius:999px; background:rgba(255,255,255,.14); color:#fff; font-size:1.05em; font-weight:600; line-height:1.2; text-align:center; cursor:pointer; outline:none;}');
      rules.push(root+' .media-loading--standalone .glass-preload-skip.focus,'+root+' .media-loading--standalone .glass-preload-skip:hover,'+root+' .media-loading--standalone .glass-preload-skip:focus-visible{background:#fff; border-color:#fff; color:#17191d;}');
      rules.push('@media (max-height:480px){'+root+' .media-loading--standalone .glass-preload-skip{margin-top:.65em;padding:.45em 1.25em;}}');
      return rules.join('\n');
    }


    // Move only existing native nodes. The original controller references and
    // click/touch handlers remain intact; restore their positions on disable.
    var playerLayout=null, playerLayoutBound=false;

    // Exact 15-second seek, independent of the native accelerating rewind
    // preference. Setting currentTime preserves pause/play state and native
    // timeupdate drives the original timeline and subtitle synchronization.
    function playerTransportAction(action,video,playlist){
      if(action==='next'){
        if(playlist&&playlist.canNext&&playlist.next&&playlist.canNext())playlist.next();
        return;
      }
      if(!video||typeof video.currentTime!=='number'||!isFinite(video.currentTime)||
        typeof video.duration!=='number'||!isFinite(video.duration)||video.duration<=0)return;
      if(action==='previous'&&video.currentTime<=3&&playlist&&playlist.prev&&playlist.position){
        if(playlist.active)playlist.active();
        if(playlist.position()>0){playlist.prev();return;}
      }
      var target=action==='previous'?0:video.currentTime+(action==='back15'?-15:15);
      if(action!=='previous'&&action!=='back15'&&action!=='forward15')return;
      try{video.currentTime=Math.max(0,Math.min(video.duration,target));}catch(e){}
    }
    function syncPlayerTransport(){
      var l=playerLayout;
      if(!l||!l.transportNext)return;
      var available=false;
      try{available=!!Lampa.PlayerPlaylist.canNext();}catch(e){}
      l.transportNext.classList.toggle('glass-player-disabled',!available);
      l.transportNext.classList.toggle('selector',available);
      l.transportNext.setAttribute('aria-disabled',available?'false':'true');
    }
    function installPlayerTransport(l,data){
      if(l.transport||data.iptv||data.iptv_player||!l.playlist||!Lampa.PlayerVideo||
        typeof Lampa.PlayerVideo.video!=='function'||!Lampa.PlayerPlaylist||
        typeof Lampa.PlayerPlaylist.canNext!=='function'||typeof Lampa.PlayerPlaylist.next!=='function'||
        typeof Lampa.PlayerPlaylist.prev!=='function'||typeof Lampa.PlayerPlaylist.position!=='function'||
        typeof $!=='function')return;
      var panel=l.panel,left=panel.querySelector('.player-panel__left');
      var play=panel.querySelector('.player-panel__playpause');
      if(!left||!play||!play.parentNode||!panel.ownerDocument)return;
      var doc=panel.ownerDocument,group=doc.createElement('div');
      group.className='player-panel__box-buttons glass-player-transport';
      var iconPrev='<path d="M5 5v14" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><path d="m19 5-11 7 11 7Z" fill="currentColor"/>';
      var iconNext='<path d="M19 5v14" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><path d="m5 5 11 7-11 7Z" fill="currentColor"/>';
      function seekIcon(back){
        return '<path d="'+(back?'M5 8a9 9 0 1 1-1 9M5 3v5h5':'M19 8a9 9 0 1 0 1 9M19 3v5h-5')+'" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/><text x="12" y="16" text-anchor="middle" font-family="Arial,sans-serif" font-size="8.5" font-weight="700" fill="currentColor">15</text>';
      }
      function make(action,label,svg,extra){
        var b=doc.createElement('div'),tip=doc.createElement('div');
        b.className='button selector glass-player-'+action+' '+extra;
        b.setAttribute('aria-label',label);
        b.innerHTML='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" aria-hidden="true">'+svg+'</svg>';
        tip.className='tooltip';tip.textContent=label;b.appendChild(tip);
        $(b).on('hover:enter.glassPlayerTransport',function(){
          if(!pluginEnabled()||playerLayout!==l||b.classList.contains('glass-player-disabled'))return;
          if((action==='previous'||action==='back15'||action==='forward15')&&panel.classList.contains('panel--norewind'))return;
          try{playerTransportAction(action,Lampa.PlayerVideo.video(),Lampa.PlayerPlaylist);}catch(e){reportGlassIssue('playerTransportAction',e);}
        });
        group.appendChild(b);
        return b;
      }
      l.transport=group;l.playpause=play;l.playpauseParent=play.parentNode;l.playpauseNext=play.nextSibling;
      make('previous','В начало / предыдущая серия',iconPrev,'glass-player-restart');
      make('back15','Назад 15 сек',seekIcon(true),'glass-player-seek');
      group.appendChild(play);
      make('forward15','Вперёд 15 сек',seekIcon(false),'glass-player-seek');
      l.transportNext=make('next','Следующая серия',iconNext,'');
      left.insertBefore(group,left.firstChild);
      panel.classList.add('glass-player-transport-ready');
      syncPlayerTransport();
    }

    // Use existing playdata, not a second API request or a fabricated episode.
    function playerHudText(data,fallback){
      data=data||{};
      var card=data.card||{},series=String(card.name||data.first_title||'').trim();
      var title=String(card.title||card.name||data.first_title||fallback||data.title||'').trim();
      var ep=Number(data.episode),season=Number(data.season),episodeTitle=String(data.fname||data.title||'').trim();
      if(ep>0&&ep%1===0&&series){
        var prefix=String(ep);
        if(episodeTitle.indexOf(prefix+' / ')===0)episodeTitle=episodeTitle.slice(prefix.length+3);
        var code=(data.season!==null&&data.season!==undefined&&data.season!==''&&season>=0&&season%1===0?'S'+(season<10?'0':'')+season+' ':'')+'E'+(ep<10?'0':'')+ep;
        return {meta:series+'  |  '+code,title:episodeTitle&&episodeTitle!==series?episodeTitle:series};
      }
      return {meta:'',title:title||episodeTitle};
    }
    var playerDetailsControllerBound=false;
    function playerDetailsAvailable(){
      return !!(Lampa.PlayerFooter&&typeof Lampa.PlayerFooter.available==='function'&&Lampa.PlayerFooter.available()>0);
    }
    // Visual navigation follows the HUD: controls -> timeline -> details.
    // Keep the native rewind controller (left/right) and native player actions.
    function playerNavVisible(node){
      return !!(node&&node.classList&&!node.classList.contains('hide')&&
        node.classList.contains('selector')&&node.offsetParent!==null);
    }
    function playerNavTimeline(l){
      var node=l.panel.querySelector('.player-panel__timeline');
      return !l.panel.classList.contains('panel--norewind')&&playerNavVisible(node)?node:null;
    }
    function playerNavDetails(l){
      return playerDetailsAvailable()&&playerNavVisible(l.hudDetailsButton)?l.hudDetailsButton:null;
    }
    function playerNavCurrent(l){
      var focused=typeof Navigator!=='undefined'&&typeof Navigator.getFocusedElement==='function'?
        Navigator.getFocusedElement():null;
      return focused||l.panel.querySelector('.focus')||l.navFocused||null;
    }
    function playerNavFocus(l,row){
      var ctrl=Lampa.Controller,container,target;
      if(row==='timeline'){
        target=playerNavTimeline(l);container=l.panel.querySelector('.player-panel__line-one');
      }else if(row==='details'){
        target=playerNavDetails(l);container=l.hudDetails;
      }else{
        container=l.panel.querySelector('.player-panel__line-two');
        target=l.navLastButton;
        if(!playerNavVisible(target)||!container||!container.contains(target))
          target=l.panel.querySelector('.player-panel__playpause');
        if(!playerNavVisible(target)&&container&&container.querySelectorAll)
          target=Array.prototype.find.call(container.querySelectorAll('.selector'),playerNavVisible);
      }
      if(!target||!container)return false;
      ctrl.collectionSet(container,false,true);
      ctrl.collectionFocus(target,container,true);
      l.navRow=row;l.navFocused=target;
      return true;
    }
    function restorePlayerDetailsDown(l){
      if(!l)return;
      (l.navPatches||[]).forEach(function(p){
        if(p.controller[p.key]!==p.installed)return;
        if(p.own)p.controller[p.key]=p.previous;
        else delete p.controller[p.key];
      });
      l.navPatches=[];l.navControllers={};l.navRow=null;l.navFocused=null;
      l.navLastButton=null;l.navPending=null;
    }
    function playerNavRememberButton(l){
      var container=l.panel.querySelector('.player-panel__line-two'),node=playerNavCurrent(l);
      if(container&&node&&container.contains(node)&&playerNavVisible(node))l.navLastButton=node;
    }
    function playerNavSwitch(l,row){
      l.navPending=row;
      Lampa.Controller.toggle(row==='timeline'?'player_rewind':'player_panel');
      // toggle events are synchronous. Never carry a stale intent into a modal.
      l.navPending=null;
    }
    function playerNavHide(l){
      var skip=l.hudRoot.querySelector('.player-skip');
      // Preserve the native intro/outro action above the transport if active.
      if(playerNavVisible(skip)&&!skip.classList.contains('player-skip--preview')){
        Lampa.Controller.toggle('player_skip');return;
      }
      l.navLastButton=null;l.navRow=null;l.navFocused=null;
      if(Lampa.PlayerPanel&&typeof Lampa.PlayerPanel.toPlayer==='function')Lampa.PlayerPanel.toPlayer();
      else Lampa.Controller.toggle('player');
    }
    function syncPlayerDetailsDown(l,entered){
      var ctrl=Lampa.Controller;
      if(!l||!l.hudRoot||!ctrl||typeof ctrl.enabled!=='function'||
        typeof ctrl.collectionSet!=='function'||typeof ctrl.collectionFocus!=='function'||
        typeof ctrl.toggle!=='function')return;
      var active=ctrl.enabled(),name=active.name,c=active.controller;
      if((name!=='player_panel'&&name!=='player_rewind')||!c)return;
      if(!l.navControllers)l.navControllers={};
      if(!l.navPatches)l.navPatches=[];
      var fresh=l.navControllers[name]!==c;
      if(fresh){
        // Native show() re-registers controllers on each play item.
        l.navPatches=l.navPatches.filter(function(p){
          if(p.name!==name)return true;
          if(p.controller[p.key]===p.installed){
            if(p.own)p.controller[p.key]=p.previous;
            else delete p.controller[p.key];
          }
          return false;
        });
        l.navControllers[name]=c;
        function patch(key,action){
          var previous=c[key],installed=function(){
            if(!pluginEnabled()||playerLayout!==l||!l.hudRoot){
              if(typeof previous==='function')return previous.apply(this,arguments);
              return;
            }
            return action.apply(this,arguments);
          };
          l.navPatches.push({name:name,controller:c,key:key,previous:previous,own:Object.prototype.hasOwnProperty.call(c,key),installed:installed});
          c[key]=installed;
        }
        if(name==='player_panel'){
          patch('up',function(){
            if(l.navRow==='details'){
              if(playerNavTimeline(l))playerNavSwitch(l,'timeline');
              else playerNavFocus(l,'buttons');
            }else playerNavHide(l);
          });
          patch('down',function(){
            if(l.navRow==='details')return;
            playerNavRememberButton(l);
            if(playerNavTimeline(l))playerNavSwitch(l,'timeline');
            else if(playerNavDetails(l))playerNavFocus(l,'details');
          });
          ['left','right'].forEach(function(key){
            var original=c[key];
            patch(key,function(){
              if(l.navRow==='details')return;
              playerNavRememberButton(l);
              // Refresh only on a key press: tracks/next can become available.
              playerNavFocus(l,'buttons');
              if(typeof original==='function')original.apply(this,arguments);
              playerNavRememberButton(l);
            });
          });
        }else{
          patch('up',function(){playerNavSwitch(l,'buttons');});
          patch('down',function(){if(playerNavDetails(l))playerNavSwitch(l,'details');});
        }
      }
      if(entered||fresh){
        var row=name==='player_rewind'?'timeline':(l.navPending==='details'?'details':'buttons');
        if(name==='player_panel'&&!l.navPending)l.navLastButton=null;
        if(!playerNavFocus(l,row)&&name==='player_panel')playerNavFocus(l,'buttons');
      }
    }
    function bindPlayerDetailsController(){
      if(playerDetailsControllerBound||!Lampa.Controller||!Lampa.Controller.listener||
        typeof Lampa.Controller.listener.follow!=='function')return;
      playerDetailsControllerBound=true;
      Lampa.Controller.listener.follow('toggle',function(e){
        if(!e||!pluginEnabled()||!playerLayout)return;
        if(e.name==='player_panel'||e.name==='player_rewind'){
          try{syncPlayerDetailsDown(playerLayout,true);}catch(err){}
        }else if(e.name==='player'){
          playerLayout.navLastButton=null;playerLayout.navRow=null;playerLayout.navFocused=null;
        }
      });
    }
    function installPlayerDetails(l,body,doc){
      if(l.hudDetailsButton||!Lampa.PlayerFooter||typeof Lampa.PlayerFooter.available!=='function'||
        !Lampa.Controller||typeof Lampa.Controller.toggle!=='function'||typeof $!=='function')return;
      if(!playerDetailsAvailable())return;
      var slot=doc.createElement('div'),detail=doc.createElement('div');
      var lang=getUiLang(),label=lang==='ru'?'Сведения':lang==='uk'?'Відомості':lang==='be'?'Звесткі':'Details';
      slot.className='glass-player-details';
      detail.className='button selector glass-player-details-button';
      detail.setAttribute('data-glass-details-label',label);
      detail.setAttribute('aria-label',label);
      detail.setAttribute('role','button');
      $(detail).on('hover:enter.glassPlayerDetails',function(){
        if(pluginEnabled()&&playerLayout===l&&playerDetailsAvailable())Lampa.Controller.toggle('player_footer');
      });
      slot.appendChild(detail);body.appendChild(slot);
      l.hudDetails=slot;l.hudDetailsButton=detail;
    }

    function restorePlayerHud(l){
      if(!l||!l.hudRoot)return;
      function put(node,parent,anchor){if(node&&parent)parent.insertBefore(node,anchor&&anchor.parentNode===parent?anchor:null);}
      restorePlayerDetailsDown(l);
      if(l.hudDetailsButton&&typeof $==='function')$(l.hudDetailsButton).off('.glassPlayerDetails');
      var resolution=l.hudRoot.querySelector('.value--size');
      if(resolution)resolution.removeAttribute('data-glass-resolution-label');
      put(l.hudSubs,l.hudSubsParent,l.hudSubsNext);
      put(l.hudPlaylist,l.hudPlaylistParent,l.hudPlaylistNext);
      [l.hudHeading,l.hudDetails].forEach(function(node){if(node&&node.parentNode)node.parentNode.removeChild(node);});
      l.panel.classList.remove('glass-player-hud');
      l.hudRoot.classList.remove('glass-player-hud-root');
      l.hudRoot=l.hudHeading=l.hudMeta=l.hudTitle=l.hudDetails=l.hudDetailsButton=l.hudSubs=l.hudPlaylist=null;
    }
    function syncPlayerHud(l,root,data){
      if(!l||!root||!data||data.iptv||data.iptv_player||data.tv||!l.panel.classList.contains('glass-player-time-row')){
        restorePlayerHud(l);return;
      }
      var panel=l.panel,doc=panel.ownerDocument,body=panel.querySelector('.player-panel__body');
      var title=root.querySelector('.player-info__title'),controls=panel.querySelector('.player-panel__line-two');
      if(!doc||!body||!title||!controls||!root.querySelector('.player-info__time'))return;
      var text=playerHudText(data,title.textContent);
      if(!text.title){restorePlayerHud(l);return;}
      if(!l.hudRoot){
        l.hudRoot=root;
        var heading=doc.createElement('div'),meta=doc.createElement('div'),name=doc.createElement('div');
        heading.className='glass-player-heading';meta.className='glass-player-heading-meta';name.className='glass-player-heading-title';
        heading.appendChild(meta);heading.appendChild(name);
        body.insertBefore(heading,body.firstChild);
        l.hudHeading=heading;l.hudMeta=meta;l.hudTitle=name;
        var tracks=panel.querySelector('.player-panel__tracks'),subs=panel.querySelector('.player-panel__subs');
        if(l.playlist&&tracks&&l.playlist.parentNode===tracks.parentNode){
          l.hudPlaylist=l.playlist;l.hudPlaylistParent=l.playlist.parentNode;l.hudPlaylistNext=l.playlist.nextSibling;
          tracks.parentNode.insertBefore(l.playlist,tracks);
        }
        if(subs&&tracks&&subs.parentNode===tracks.parentNode){
          l.hudSubs=subs;l.hudSubsParent=subs.parentNode;l.hudSubsNext=subs.nextSibling;
          tracks.parentNode.insertBefore(subs,tracks.nextSibling);
        }
        root.classList.add('glass-player-hud-root');panel.classList.add('glass-player-hud');
      }
      installPlayerDetails(l,body,doc);
      syncPlayerDetailsDown(l,false);
      var resolution=root.querySelector('.value--size');
      if(resolution)resolution.setAttribute('data-glass-resolution-label',getUiLang()==='ru'?'Разр. ':'Res. ');
      if(l.hudMeta.textContent!==text.meta)l.hudMeta.textContent=text.meta;
      l.hudMeta.classList.toggle('hide',!text.meta);
      if(l.hudTitle.textContent!==text.title)l.hudTitle.textContent=text.title;
    }

    // Desktop physical input only. Give Lampa first chance to reveal its HUD;
    // use its own state machine (including the hide timer), never toggle DOM classes.
    function attachDesktopPlayerInput(root,L,w,d,live){
      if(!root || !root.addEventListener || !w || !w.addEventListener || !d || !L.PlayerPanel ||
        !L.PlayerVideo || typeof L.PlayerVideo.playpause!=='function')return;
      var desktop=!!w.electronAPI || /(?:Windows NT|Macintosh|X11|Linux x86_64)/i.test(w.navigator && w.navigator.userAgent || '');
      if(!desktop || L.Platform && L.Platform.tv && L.Platform.tv() ||
          !w.electronAPI && /Macintosh/i.test(w.navigator.userAgent) && w.navigator.maxTouchPoints>1)return;
      var pane=root.querySelector('.player-panel'),frame=null,disposed=false,held=false;
      if(!pane)return;
      function active(){
        if(disposed || !live() || !d.body.contains(root) || !L.Controller || !L.Controller.enabled)return '';
        if(d.body.classList.contains('selectbox--open') || d.body.classList.contains('keyboard-input--visible'))return '';
        var c=L.Controller.enabled(),n=c && c.name;
        return n==='player' || n==='player_panel' || n==='player_rewind' ? n : '';
      }
      function editable(node){
        return !!(node && (node.isContentEditable || node.closest &&
          node.closest('input,textarea,select,button,a[href],[contenteditable]:not([contenteditable="false"]),[role="textbox"],[role="dialog"]')));
      }
      function visible(){return pane.classList.contains('panel--visible') && root.classList.contains('player--panel-visible');}
      function show(){if(L.PlayerPanel.mousemove)L.PlayerPanel.mousemove();}
      function motion(e){
        // Lampa disables pointer events after a key press. The first mousemove
        // then targets HTML, not .player, even after its hit testing is restored.
        if(visible() || e.pointerType && e.pointerType!=='mouse' ||
           e.sourceCapabilities && e.sourceCapabilities.firesTouchEvents || active()!=='player')return;
        if(!root.contains(e.target)){
          if(e.target!==d.documentElement && e.target!==d.body)return;
          var b=root.getBoundingClientRect();
          if(!(e.clientX>=b.left && e.clientX<b.right && e.clientY>=b.top && e.clientY<b.bottom))return;
        }
        show();
      }
      function key(e){
        var name=e.key,space=e.code==='Space'||name===' '||name==='Spacebar'||(!name && e.keyCode===32);
        if(!space && name!=='ArrowUp' && name!=='ArrowDown')return;
        if(e.defaultPrevented || e.isComposing || e.ctrlKey || e.altKey || e.metaKey || e.shiftKey ||
          editable(e.target) || editable(d.activeElement))return;
        var controller=active();
        if(!controller)return;
        if(space){
          // Capture before the native document keydown, which also handles 32.
          e.preventDefault();e.stopImmediatePropagation();
          if(!held && !e.repeat){held=true;L.PlayerVideo.playpause();}
        }else if(controller==='player' && !visible() && frame===null && w.requestAnimationFrame){
          // Let native arrows select the correct row first. If they did
          // nothing, recover visibility only for this still-active player.
          frame=w.requestAnimationFrame(function(){
            frame=null;
            if(active()==='player' && !visible()){
              if(typeof L.PlayerPanel.toggle==='function')L.PlayerPanel.toggle();
              if(!visible())show();
            }
          });
        }
      }
      function up(e){if(e.code==='Space'||e.key===' '||e.key==='Spacebar'||e.keyCode===32)held=false;}
      function blur(){held=false;}
      w.addEventListener('mousemove',motion);
      w.addEventListener('keydown',key,true);w.addEventListener('keyup',up,true);w.addEventListener('blur',blur);
      return function(){
        disposed=true;if(frame!==null && w.cancelAnimationFrame)w.cancelAnimationFrame(frame);
        w.removeEventListener('mousemove',motion);
        w.removeEventListener('keydown',key,true);w.removeEventListener('keyup',up,true);w.removeEventListener('blur',blur);
      };
    }

    function restorePlayerLayout(){
      var l=playerLayout;
      if(!l)return;
      playerLayout=null;
      if(l.detachPhysicalInput)l.detachPhysicalInput();
      restorePlayerHud(l);
      function put(node,parent,anchor){
        if(node&&parent)parent.insertBefore(node,anchor&&anchor.parentNode===parent?anchor:null);
      }
      if(l.transport){
        if(l.playpause)put(l.playpause,l.playpauseParent,l.playpauseNext);
        if(l.transport.parentNode)$(l.transport).remove();
        l.panel.classList.remove('glass-player-transport-ready');
      }
      if(l.playlist){
        put(l.playlist,l.playlistParent,l.playlistNext);
        l.playlist.classList.toggle('hide',l.playlistHidden);
        l.playlistParent.classList.remove('glass-player-next-empty');
      }
      if(l.timeline)put(l.timeline,l.timelineParent,l.timelineNext);
      if(l.qualityGroup)l.qualityGroup.classList.remove('glass-player-quality-group');
      l.panel.classList.remove('glass-player-torrent');
      l.panel.classList.remove('glass-player-time-row');
    }
    function syncPlayerPlaylistVisibility(){
      var l=playerLayout;
      if(!l||!l.playlist)return;
      var parent=l.playlistParent;
      l.playlist.classList.toggle('hide',l.playlistHidden||parent.classList.contains('hide'));
      var any=Array.prototype.some.call(parent.children,function(child){return !child.classList.contains('hide');});
      parent.classList.toggle('glass-player-next-empty',!any||!!l.transport);
      syncPlayerTransport();
    }
    function syncPlayerLayout(data){
      if(!pluginEnabled()||!data){restorePlayerLayout();return;}
      var render=Lampa.Player.render(), root=render&&render[0];
      var panel=root&&root.querySelector('.player-panel');
      if(!panel)return;
      if(playerLayout&&playerLayout.panel!==panel)restorePlayerLayout();
      if(!playerLayout){
        var l={panel:panel};
        playerLayout=l;
        var line=panel.querySelector('.player-panel__line-one');
        var timeline=panel.querySelector('.player-panel__timeline');
        var end=line&&line.querySelector('.player-panel__timeend');
        if(line&&timeline&&end&&timeline.parentNode!==line){
          l.timeline=timeline;l.timelineParent=timeline.parentNode;l.timelineNext=timeline.nextSibling;
          line.insertBefore(timeline,end);
          panel.classList.add('glass-player-time-row');
        }
        var quality=panel.querySelector('.player-panel__quality');
        if(quality&&quality.parentNode&&quality.parentNode.children.length===1&&quality.parentNode.classList.contains('player-panel__box-buttons')){
          l.qualityGroup=quality.parentNode;
          l.qualityGroup.classList.add('glass-player-quality-group');
        }
        var playlist=panel.querySelector('.player-panel__playlist');
        var tracks=panel.querySelector('.player-panel__tracks');
        // If a legacy build does not expose playlist events, keep its original
        // placement rather than desynchronising its native availability.
        if(playlist&&tracks&&playlist.parentNode&&tracks.parentNode&&
           playlist.parentNode!==tracks.parentNode&&Lampa.PlayerPlaylist&&
           Lampa.PlayerPlaylist.listener&&Lampa.PlayerPlaylist.listener.follow){
          l.playlist=playlist;l.playlistParent=playlist.parentNode;l.playlistNext=playlist.nextSibling;
          l.playlistHidden=playlist.classList.contains('hide');
          tracks.parentNode.insertBefore(playlist,tracks.nextSibling);
        }
      }
      panel.classList.toggle('glass-player-torrent',!!data.torrent_hash);
      installPlayerTransport(playerLayout,data);
      syncPlayerPlaylistVisibility();
      syncPlayerHud(playerLayout,root,data);
      if(!data.iptv && !data.iptv_player && !data.tv && !playerLayout.detachPhysicalInput && typeof window!=='undefined' && typeof document!=='undefined'){
        var owner=playerLayout;
        owner.detachPhysicalInput=attachDesktopPlayerInput(root,Lampa,window,document,function(){return pluginEnabled() && playerLayout===owner;});
      }else if((data.iptv || data.iptv_player || data.tv) && playerLayout.detachPhysicalInput){
        playerLayout.detachPhysicalInput();playerLayout.detachPhysicalInput=null;
      }
    }
    function recoverPlayerLayout(error) {
      reportGlassIssue('syncPlayerLayout',error);
      try { restorePlayerLayout(); } catch(err) { reportGlassIssue('restorePlayerLayout',err); }
    }

    function bindPlayerLayout(){
      if(!Lampa.Player||!Lampa.Player.listener||!Lampa.Player.render||!Lampa.Player.playdata)return;
      bindPlayerDetailsController();
      if(!playerLayoutBound){
        playerLayoutBound=true;
        var sync=function(data){
          try { syncPlayerLayout(data); }
          catch(e) { recoverPlayerLayout(e); }
        };
        Lampa.Player.listener.follow('start',sync);
        Lampa.Player.listener.follow('ready',sync);
        Lampa.Player.listener.follow('destroy',function(){try{restorePlayerLayout();}catch(e){reportGlassIssue('restorePlayerLayout',e);}});
        if(Lampa.PlayerPlaylist&&Lampa.PlayerPlaylist.listener&&Lampa.PlayerPlaylist.listener.follow){
          Lampa.PlayerPlaylist.listener.follow('set',function(){if(pluginEnabled())try{syncPlayerPlaylistVisibility();}catch(e){reportGlassIssue('syncPlayerPlaylistVisibility',e);}});
        }
      }
      try{syncPlayerLayout(Lampa.Player.playdata());}catch(e){recoverPlayerLayout(e);}
    }

    // Remember explicit audio choices only inside the same torrent and backend.
    // Native track setters are used; no polling, probing or transport requests.
    var PLAYER_AUDIO_REMEMBER_KEY = 'appletv_agnative_player_audio_remember';
    var PLAYER_AUDIO_PREFS_KEY = 'appletv_agnative_player_audio_prefs_v1';
    var playerAudioBound = false, playerAudioState = null;

    function playerAudioEnabled(){
      var value=Lampa.Storage.get(PLAYER_AUDIO_REMEMBER_KEY,true);
      return value!==false&&value!=='false'&&value!=='off'&&value!==0&&value!=='0';
    }
    function playerAudioScope(data){
      if(!data||data.iptv||data.iptv_player||data.tv||data.voiceovers&&data.voiceovers.length)return null;
      var hash=String(data.torrent_hash||'').trim().toLowerCase();
      if(!/^[a-f0-9]{40}$|^[a-f0-9]{64}$/.test(hash))return null;
      return {hash:hash,mode:String(data.url||'').indexOf('/gst/')>=0?'gst':'direct'};
    }
    function playerAudioText(value){
      if(typeof value!=='string'&&typeof value!=='number')return '';
      return String(value).trim().toLowerCase().replace(/\s+/g,' ').slice(0,180);
    }
    function playerAudioIdentity(track){
      if(!track||track.onSelect||track.src||track.playing!==undefined)return null;
      var name=playerAudioText(track.name),label=playerAudioText(track.label);
      if(name==='[ext]'||label.indexOf('[ext]')===0)return null;
      var lang=playerAudioText(track.language||track.lang).replace(/_/g,'-');
      var aliases={rus:'ru',eng:'en',ukr:'uk',bel:'be',deu:'de',ger:'de',fra:'fr',fre:'fr',spa:'es',jpn:'ja'};
      lang=aliases[lang]||lang;
      if(/^(und|unknown|неизвестно|undefined|0)$/.test(lang))lang='';
      // Generic names and numerical IDs are not evidence of the same dub.
      if(/^(?:(?:audio|track|аудио|дорожка)\s*#?\d*|\d+|unknown|неизвестно|original|оригинал)$/.test(name))name='';
      if(/^(?:(?:audio|track|аудио|дорожка)\s*#?\d*|\d+|unknown|неизвестно)$/.test(label))label='';
      if(!lang&&!label&&!name)return null;
      var extra=track.extra||{};
      return {lang:lang,label:label,name:name,codec:playerAudioText(extra.fourCC),channels:playerAudioText(extra.channels)};
    }
    function playerAudioMatch(tracks,identity){
      if(!identity||!Array.isArray(tracks))return null;
      var matches=[],languageCount=0;
      tracks.forEach(function(track){
        var id=playerAudioIdentity(track);
        if(!id)return;
        if(identity.lang&&id.lang===identity.lang)languageCount++;
        if(id.lang===identity.lang&&id.label===identity.label&&id.name===identity.name&&
           id.codec===identity.codec&&id.channels===identity.channels)matches.push(track);
      });
      // An unlabeled language alone is useful only if unambiguous in the
      // complete list. Never use the numeric index, even within one torrent.
      if(!identity.label&&!identity.name&&languageCount!==1)return null;
      return matches.length===1?matches[0]:null;
    }
    function playerAudioPrefs(){
      var items=Lampa.Storage.get(PLAYER_AUDIO_PREFS_KEY,[]);
      return Array.isArray(items)?items.filter(function(item){
        return item&&typeof item.hash==='string'&&item.identity&&(item.mode==='direct'||item.mode==='gst');
      }).slice(-100):[];
    }
    function playerAudioRead(scope){
      var items=playerAudioPrefs();
      for(var i=items.length-1;i>=0;i--)
        if(items[i].hash===scope.hash&&items[i].mode===scope.mode)return items[i].identity;
      return null;
    }
    function playerAudioSave(scope,identity){
      var items=playerAudioPrefs(),next=items.filter(function(item){return item.hash!==scope.hash||item.mode!==scope.mode;});
      if(identity)next.push({hash:scope.hash,mode:scope.mode,identity:identity});
      next=next.slice(-100);
      if(JSON.stringify(items)!==JSON.stringify(next))Lampa.Storage.set(PLAYER_AUDIO_PREFS_KEY,next);
    }
    function currentPlayerAudioState(data){
      if(!playerAudioState||playerAudioState.data!==data)playerAudioState={data:data,tracks:null,done:false};
      return playerAudioState;
    }
    function restorePlayerAudio(tracks){
      if(!pluginEnabled()||!Array.isArray(tracks)||!tracks.length)return;
      var data=Lampa.Player.playdata(),scope=playerAudioScope(data);
      if(!scope)return;
      var state=currentPlayerAudioState(data);
      state.tracks=tracks;
      if(!playerAudioEnabled()||state.done)return;
      var identity=playerAudioRead(scope),target=playerAudioMatch(tracks,identity);
      if(!target)return;
      // Guard against reentrant setTracks during a native GST switch.
      state.done=true;
      if(target.enabled===true||(target.enabled===undefined&&target.selected===true))return;
      try{
        target.enabled=true;
        tracks.forEach(function(track){
          if(track!==target){track.enabled=false;track.selected=false;}
        });
        target.selected=true;
      }catch(e){}
    }
    // Separate records keep old audio choices intact. Never persist URLs,
    // menu positions, track numbers, subtitle text or session references.
    var subtitlePrefsKey='appletv_agnative_player_subtitle_prefs_v1',subtitleSession=null;
    function subtitleScope(data){
      if(!data || data.iptv || data.iptv_player || data.tv)return '';
      var hash=String(data.torrent_hash||'').trim().toLowerCase();
      return /^(?:[a-f0-9]{40}|[a-f0-9]{64})$/.test(hash)?hash:'';
    }
    function subtitleIdentity(t){
      if(!t || t.index===-1 || t.onSelect)return null;
      var lang=playerAudioText(t.language||t.lang).replace(/_/g,'-');
      var aliases={rus:'ru',eng:'en',ukr:'uk',bel:'be',deu:'de',ger:'de',fra:'fr',fre:'fr',spa:'es',jpn:'ja'};
      if(Object.prototype.hasOwnProperty.call(aliases,lang))lang=aliases[lang];
      if(!/^[a-z]{2,3}(-[a-z0-9]+)*$/.test(lang)||lang==='und')lang='';
      var label=playerAudioText(t.label);
      if(/[:][/][/]|[?]|^((mkv|track|subtitles?|дорожка|субтитры) *#? *)?\d+$/.test(label))label='';
      if(!lang&&!label)return null;
      var codec=playerAudioText(t._glassCodec || (t.ass?'ass':'')).replace(/^s_text\//,'');
      return {lang:lang,label:label,codec:codec};
    }
    function subtitleMatch(list,id){
      if(!id || id.off)return null;
      var matches=list.filter(function(t){
        var a=subtitleIdentity(t);
        return a && a.lang===id.lang && a.label===id.label && (!id.codec || !a.codec || a.codec===id.codec);
      });
      return matches.length===1?matches[0]:null;
    }
    function subtitlePrefs(){
      var a=Lampa.Storage.get(subtitlePrefsKey,[]);
      return Array.isArray(a)?a.filter(function(x){return x && x.choice && typeof x.hash==='string';}).slice(-100):[];
    }
    function rememberSubtitle(menu,data){
      var state=subtitleSession,select=menu.onSelect;
      if(!state || state.data!==data || !playerAudioEnabled() || menu.__glassRememberSub ||
         typeof select!=='function' || !menu.items.some(function(t){return t && t.index!==-1 && state.items.indexOf(t)>=0;}))return;
      menu.__glassRememberSub=true;
      menu.onSelect=function(t){
        var result=select.apply(this,arguments);
        if(!t || !pluginEnabled() || state!==subtitleSession || Lampa.Player.playdata()!==data ||
           !playerAudioEnabled() || menu.items.indexOf(t)<0)return result;
        try{
          var choice=t.index===-1?{off:true}:subtitleIdentity(t);
          if(t.index!==-1 && subtitleMatch(state.items,choice)!==t)choice=null;
          var old=subtitlePrefs(),next=old.filter(function(x){return x.hash!==state.hash;});
          if(choice)next.push({hash:state.hash,choice:choice});
          next=next.slice(-100);
          if(JSON.stringify(old)!==JSON.stringify(next))Lampa.Storage.set(subtitlePrefsKey,next);
        }catch(e){}
        return result;
      };
    }
    function restoreSubtitle(items){
      if(!pluginEnabled() || !Array.isArray(items))return;
      var data=Lampa.Player.playdata(),hash=subtitleScope(data);
      if(!hash || !items.length){subtitleSession=null;return;}
      if(subtitleSession && subtitleSession.data===data && subtitleSession.items===items)return;
      subtitleSession={data:data,hash:hash,items:items};
      if(!playerAudioEnabled())return;
      var prefs=subtitlePrefs(),choice;
      for(var i=prefs.length-1;i>=0;i--)if(prefs[i].hash===hash){choice=prefs[i].choice;break;}
      if(!choice)return;
      var target=subtitleMatch(items,choice);
      if(!choice.off && !target)return;
      items.forEach(function(t){
        if(t && t!==target && !t.onSelect){t.mode='disabled';t.selected=t.index===-1 && !!choice.off;}
      });
      if(target){target.selected=true;target.mode='showing';}
      if(Lampa.PlayerPanel.listener && Lampa.PlayerPanel.listener.send)
        Lampa.PlayerPanel.listener.send('subsview',{status:!!target});
      if(target && target._glassMkv && typeof integratedMkvSubtitles!=='undefined' && integratedMkvSubtitles)
        integratedMkvSubtitles.restore(target);
    }
    function playerAudioLabels(){
      var lang=getUiLang();
      return lang==='ru'?['Запоминать озвучку и субтитры','Только для этой раздачи']:
        lang==='uk'?['Запам’ятовувати озвучення й субтитри','Лише для цієї роздачі']:
        lang==='be'?['Запамінаць агучванне і субцітры','Толькі для гэтай раздачы']:
        ['Remember audio and subtitles','For the same torrent only'];
    }
    function playerAudioSelectMenu(menu){
      if(!pluginEnabled()||!menu||!Array.isArray(menu.items)||!Lampa.Lang||typeof Lampa.Lang.translate!=='function')return;
      var data=Lampa.Player.playdata();
      if(!data||data.iptv||data.iptv_player||data.tv)return;
      var lang=Lampa.Lang;
      if(menu.title===lang.translate('player_subs'))return rememberSubtitle(menu,data);
      if(menu.title===lang.translate('title_settings')&&['size','speed','share','subs'].every(function(method){
        return menu.items.some(function(item){return item&&item.method===method;});
      })){
        if(menu.items.some(function(item){return item&&item.method==='glass_remember_audio';}))return;
        var labels=playerAudioLabels();
        menu.items.push({method:'glass_remember_audio',title:labels[0],subtitle:labels[1],
          checkbox:true,checked:playerAudioEnabled(),onCheck:function(item){
            if(!pluginEnabled()||Lampa.Player.playdata()!==data)return;
            Lampa.Storage.set(PLAYER_AUDIO_REMEMBER_KEY,!!item.checked);
            // Do not change audio while the user is in the settings menu.
            currentPlayerAudioState(data).done=true;
          }});
        return;
      }
      var scope=playerAudioScope(data),state=playerAudioState;
      if(!scope||!playerAudioEnabled()||!state||state.data!==data||state.tracks!==menu.items||
         menu.title!==lang.translate('player_tracks')||typeof menu.onSelect!=='function'||menu.__glassRememberAudio)return;
      menu.__glassRememberAudio=true;
      var nativeSelect=menu.onSelect;
      menu.onSelect=function(track){
        var result=nativeSelect.apply(this,arguments);
        if(!pluginEnabled()||!playerAudioEnabled()||Lampa.Player.playdata()!==data||playerAudioState!==state)return result;
        try{
          if(menu.items.indexOf(track)<0)return result;
          state.done=true;
          var id=playerAudioIdentity(track);
          // A manual ambiguous/external choice invalidates the old preference
          // instead of silently restoring a different dub next time.
          playerAudioSave(scope,playerAudioMatch(menu.items,id)===track?id:null);
        }catch(e){}
        return result;
      };
    }
    function bindPlayerAudioMemory(){
      if(playerAudioBound||!Lampa.Player||typeof Lampa.Player.playdata!=='function'||!Lampa.Player.listener||
         !Lampa.PlayerPanel||typeof Lampa.PlayerPanel.setTracks!=='function'||
         !Lampa.Select||!Lampa.Select.listener||typeof Lampa.Select.listener.follow!=='function')return;
      var panel=Lampa.PlayerPanel,nativeSet=panel.setTracks;
      panel.setTracks=function(tracks){
        var result=nativeSet.apply(this,arguments);
        try{restorePlayerAudio(tracks);}catch(e){reportGlassIssue('restorePlayerAudio',e);}
        return result;
      };
      playerAudioBound=true;
      if(Lampa.PlayerVideo && Lampa.PlayerVideo.listener && Lampa.PlayerVideo.listener.follow)
        Lampa.PlayerVideo.listener.follow('subs',function(e){
          try{
            if(typeof integratedMkvSubtitles!=='undefined' && integratedMkvSubtitles && integratedMkvSubtitles.ownsMenu() && e && e.subs &&
               !e.subs.some(function(t){return t && t._glassMkv;}))return;
            restoreSubtitle(e && e.subs);
          }catch(err){}
        });
      Lampa.Player.listener.follow('start',function(){playerAudioState=null;subtitleSession=null;});
      Lampa.Player.listener.follow('destroy',function(){playerAudioState=null;subtitleSession=null;});
      Lampa.Select.listener.follow('preshow',function(e){try{playerAudioSelectMenu(e&&e.active);}catch(err){}});
    }

    // Reuse the native /cache and /gst/.../heartbeat responses. No polling,
    // extra requests, changes to TorrServer or interception of native callbacks.
    function formatPlayerCache(data){
      if(!data||typeof data.Filled!=='number'||typeof data.Capacity!=='number'||
        !isFinite(data.Filled)||!isFinite(data.Capacity)||data.Filled<0||data.Capacity<=0)return '';
      var mib=1024*1024;
      return Math.round(data.Filled/mib)+'/'+Math.round(data.Capacity/mib)+' МБ ('+Math.round(data.Filled/data.Capacity*100)+'%)';
    }
    function playerTorrentStat(data,ru){
      var t=data&&(data.Torrent||data);
      if(!t||typeof t!=='object')return null;
      function count(v){return typeof v==='number'&&isFinite(v)&&v>=0?String(Math.floor(v)):'—';}
      function number(v){return String(Math.round(v*100)/100);}
      var speed=t.download_speed,rate=typeof speed==='number'&&isFinite(speed)&&speed>=0?
        number(speed*8/1000000)+(ru?' Мбит/с (':' Mbps (')+number(speed/1000000)+(ru?' МБ/с)':' MB/s)'):'';
      var hasPeers=['active_peers','total_peers','connected_seeders'].some(function(k){return typeof t[k]==='number'&&isFinite(t[k])&&t[k]>=0;});
      var status=typeof t.stat_string==='string'&&t.stat_string.trim()?t.stat_string.trim().slice(0,60):'';
      return {label:(status|| (ru?'Статус торрента':'Torrent status'))+' | '+(ru?'Пиры·Сиды ':'Peers·Seeds '),
        peers:hasPeers?count(t.active_peers)+' / '+count(t.total_peers)+' · '+count(t.connected_seeders):'',speed:rate};
    }
    function compactPlayerCache(value,ru){
      if(!value)return '';
      var m=value.match(/^(\d+)\/\d+ МБ \((\d+)%\)$/);
      return m?(ru?'| Кэш ':'| Cache ')+m[1]+(ru?' МБ (':' MB (')+m[2]+'%)':'';
    }
    function bindPlayerCache(){
      if(playerCacheBound||!Lampa.Player||!Lampa.Player.listener||!Lampa.Player.render||
        !Lampa.Player.playdata||!Lampa.Torserver||!Lampa.Torserver.url||!Lampa.Listener||typeof WeakMap==='undefined')return;
      playerCacheBound=true;
      var pending=new WeakMap(), generation=0, seq=0, latest=0,latestStat=0;
      function russian(){return typeof getUiLang!=='function'||getUiLang()==='ru';}
      function attr(selector,key,value){
        try{var render=Lampa.Player.render(),node=render&&render.find&&render.find(selector)[0];if(!node)return;
          if(value){if(node.getAttribute(key)!==value)node.setAttribute(key,value);}else node.removeAttribute(key);
        }catch(e){}
      }
      function writeStat(data){
        var stat=playerTorrentStat(data,russian());
        attr('.player-info__values .value--stat','data-glass-peers',stat&&stat.peers);
        attr('.player-info__values .value--stat','data-glass-peers-label',stat&&stat.peers&&stat.label);
        attr('.player-info__values .value--speed','data-glass-speed',stat&&stat.speed&&('| '+stat.speed));
      }
      function write(value){
        try{
          var render=Lampa.Player.render();
          var node=render&&render.find&&render.find('.player-info__values .value--pieces')[0];
          if(!node)return;
          if(value){if(node.getAttribute('data-glass-cache')!==value)node.setAttribute('data-glass-cache',value);}
          else node.removeAttribute('data-glass-cache');
          attr('.player-info__values .value--pieces','data-glass-cache-compact',compactPlayerCache(value,russian()));
        }catch(e){}
      }
      function reset(){generation++;latest=0;latestStat=0;write('');writeStat(null);}
      Lampa.Player.listener.follow('start',reset);
      Lampa.Player.listener.follow('destroy',reset);
      Lampa.Listener.follow('request_before',function(e){
        if(!pluginEnabled()||!e||!e.params)return;
        try{
          var work=Lampa.Player.playdata(), params=e.params, hash=work&&work.torrent_hash;
          if(!hash||typeof params.url!=='string')return;
          hash=String(hash).toLowerCase();
          var base=String(Lampa.Torserver.url()).replace(/\/+$/,'');
          if(!base)return;
          var match=false,kind='cache';
          if(params.url===base+'/cache'){
            var post=typeof params.post_data==='string'?JSON.parse(params.post_data):params.post_data;
            match=post&&post.action==='get'&&String(post.hash||'').toLowerCase()===hash;
          }else if(params.url.indexOf(base+'/gst/')===0){
            match=params.url.slice(base.length+5).toLowerCase()===hash+'/heartbeat';kind='both';
          }else if(typeof work.url==='string'&&work.url.indexOf(base+'/stream/')===0){
            var statUrl=work.url.replace(/&(preload|play)(?=&|$)/,'&stat');
            match=statUrl!==work.url&&params.url===statUrl;kind='stat';
          }
          if(match)pending.set(params,{work:work,hash:hash,generation:generation,seq:++seq,kind:kind});
        }catch(err){}
      });
      function finish(e,failed){
        if(!e||!e.params)return;
        var request=pending.get(e.params);
        if(!request)return;
        pending.delete(e.params);
        if(!pluginEnabled()||request.generation!==generation||Lampa.Player.playdata()!==request.work)return;
        var data=e.data,t=data&&(data.Torrent||data);
        if((data&&data.Hash&&String(data.Hash).toLowerCase()!==request.hash)||(t&&t.Hash&&String(t.Hash).toLowerCase()!==request.hash))return;
        if(request.kind!=='stat'&&request.seq>=latest){latest=request.seq;write(failed?'':formatPlayerCache(data));}
        if(request.kind!=='cache'&&request.seq>=latestStat){latestStat=request.seq;writeStat(failed?null:data);}
      }
      Lampa.Listener.follow('request_secuses',function(e){try{finish(e,false);}catch(err){}});
      Lampa.Listener.follow('request_error',function(e){try{finish(e,true);}catch(err){}});
    }
    var playerCacheBound=false;
    // BEGIN PRELOAD SKIP
    // Native Torrent.preload keeps its continuation private. The verified
    // native completion handler already proceeds when preload size is absent.
    // Invoke that local continuation only on an explicit skip; do not modify
    // responses, fake progress, issue another request or recreate Player.play.
    var torrentPreloadSkipBound=false,torrentPreloadSkip=null;

    function torrentPreloadUrl(options){
      var data=options&&options.media;
      if(!data||!data.torrent_hash||typeof data.url!=='string'||!Lampa.Torserver||typeof Lampa.Torserver.url!=='function')return '';
      var base=String(Lampa.Torserver.url()||'').replace(/\/+$/,'');
      var url=data.url,query=url.indexOf('?');
      if(!base||url.indexOf(base+'/stream/')!==0||query<0)return '';
      var fields=url.slice(query+1).split('&'),link='',index='';
      fields.forEach(function(field){
        if(field.indexOf('link=')===0)link=field.slice(5);
        if(field.indexOf('index=')===0)index=field.slice(6);
      });
      if(fields.indexOf('preload')<0||fields.indexOf('play')>=0||fields.indexOf('stat')>=0||!/^\d+$/.test(index))return '';
      try{if(decodeURIComponent(link).toLowerCase()!==String(data.torrent_hash).toLowerCase())return '';}catch(e){return '';}
      return url;
    }

    function stopPreloadSkipCapture(state){
      if(state&&state.capture){
        try{Lampa.Listener.remove('request_before',state.capture);}catch(e){}
        state.capture=null;
      }
    }

    function clearTorrentPreloadSkip(resetFocus){
      var state=torrentPreloadSkip;
      if(!state)return;
      torrentPreloadSkip=null;
      stopPreloadSkipCapture(state);
      if(state.controller&&state.patches){
        state.patches.forEach(function(p){
          if(state.controller[p.key]!==p.installed)return;
          if(p.own)state.controller[p.key]=p.previous;
          else delete state.controller[p.key];
        });
      }
      if(state.button&&state.button.parentNode)state.button.parentNode.removeChild(state.button);
      if(state.buttonRow&&state.buttonRow.parentNode)state.buttonRow.parentNode.removeChild(state.buttonRow);
      state.finish=null;state.request=null;
      if(resetFocus&&state.controller){
        try{
          var active=Lampa.Controller.enabled();
          if(active.name==='loading'&&active.controller===state.controller)Lampa.Controller.clear();
        }catch(e){}
      }
    }

    function skipTorrentPreload(state){
      if(torrentPreloadSkip!==state||state.claimed||!state.finish||!pluginEnabled())return;
      var active=Lampa.Controller.enabled();
      if(active.name!=='loading'||active.controller!==state.controller||!state.button||
        !state.button.parentNode||!state.layer.parentNode)return;
      state.claimed=true;
      var finish=state.finish,request=state.request;
      try{
        // No preload_size is the native "no wait" branch. Only this private
        // request callback receives the control signal; server metrics stay real.
        finish.call(request,{});
      }catch(e){}
      if(torrentPreloadSkip===state){
        // Unsupported/new native implementation: leave its original loading
        // controller and cancel path intact rather than launching a second player.
        clearTorrentPreloadSkip(true);
        try{if(Lampa.Noty&&Lampa.Noty.show)Lampa.Noty.show(getUiLang()==='ru'?'Не удалось пропустить предзагрузку':'Unable to skip preloading');}catch(e){}
      }
    }

    function mountTorrentPreloadSkip(state){
      if(torrentPreloadSkip!==state||!pluginEnabled()||!state.finish||!state.layer.parentNode)return false;
      var ctrl=Lampa.Controller,active=ctrl.enabled();
      if(active.name!=='loading'||!active.controller||typeof active.controller.back!=='function')return false;
      var content=state.layer.querySelector('.media-loading__content');
      if(!content)return false;
      var button=document.createElement('div'),lang=getUiLang();
      var label=lang==='ru'?'Пропустить':lang==='uk'?'Пропустити':lang==='be'?'Прапусціць':'Skip';
      button.className='selector glass-preload-skip';
      button.setAttribute('role','button');button.setAttribute('aria-label',label);
      button.textContent=label;
      state.button=button;state.controller=active.controller;state.patches=[];
      function patch(key,fn){
        var c=state.controller;
        state.patches.push({key:key,own:Object.prototype.hasOwnProperty.call(c,key),previous:c[key],installed:fn});
        c[key]=fn;
      }
      function focus(){
        if(torrentPreloadSkip!==state)return;
        ctrl.collectionSet(state.layer);
        ctrl.collectionFocus(button,state.layer);
      }
      var skip=function(){skipTorrentPreload(state);};
      // Native Loading cancels on directional keys. With one actionable
      // button, directions keep focus, OK starts playback, Back still cancels.
      patch('toggle',focus);
      patch('enter',skip);
      ['up','down','left','right'].forEach(function(key){patch(key,focus);});
      $(button).on('hover:enter.glassPreloadSkip',skip);
      $(button).on('click.glassPreloadSkip',function(e){
        // The entire native loading layer is a cancel target on click.
        e.stopPropagation();
        skip();
      });
      var status=state.layer.querySelector('.media-loading__status');
      if(status){
        // Dedicated last row, not an incidental wrap of the status values.
        var row=document.createElement('div');
        row.className='glass-preload-skip-row';
        state.buttonRow=row;
        row.appendChild(button);
        status.appendChild(row);
      }else content.appendChild(button);
      focus();
      return true;
    }

    function bindTorrentPreloadSkip(){
      if(torrentPreloadSkipBound||!Lampa.Loading||typeof Lampa.Loading.start!=='function'||
        typeof Lampa.Loading.stop!=='function'||!Lampa.Listener||typeof Lampa.Listener.follow!=='function'||
        typeof Lampa.Listener.remove!=='function'||!Lampa.Controller||typeof Lampa.Controller.enabled!=='function'||
        typeof Lampa.Controller.collectionSet!=='function'||typeof Lampa.Controller.collectionFocus!=='function'||
        typeof Lampa.Controller.clear!=='function'||typeof $!=='function')return;
      var loading=Lampa.Loading,nativeStart=loading.start,nativeStop=loading.stop;
      loading.start=function(cancel,text,options){
        clearTorrentPreloadSkip(true);
        var result=nativeStart.apply(this,arguments);
        if(!pluginEnabled())return result;
        try{
          var url=torrentPreloadUrl(options),active=Lampa.Controller.enabled();
          if(!url||active.name!=='loading'||!document.body)return result;
          var layer=document.body.querySelector('.media-loading--standalone');
          if(!layer||!layer.querySelector('.media-loading__content'))return result;
          var state={url:url,layer:layer,claimed:false};
          torrentPreloadSkip=state;
          state.capture=function(e){
            if(torrentPreloadSkip!==state)return;
            var params=e&&e.params;
            if(!params||params.url!==state.url||params.post_data||typeof params.complite!=='function')return;
            stopPreloadSkipCapture(state);
            state.finish=params.complite;state.request=params;
            try{if(!mountTorrentPreloadSkip(state))clearTorrentPreloadSkip(true);}
            catch(err){clearTorrentPreloadSkip(true);}
          };
          // Only during this loading session, until its first matching native
          // /stream?...&preload request. No permanent network listener.
          Lampa.Listener.follow('request_before',state.capture);
        }catch(e){clearTorrentPreloadSkip(true);}
        return result;
      };
      loading.stop=function(){
        clearTorrentPreloadSkip(false);
        return nativeStop.apply(this,arguments);
      };
      torrentPreloadSkipBound=true;
    }
    // END PRELOAD SKIP

    // BEGIN MKV SUBTITLE FALLBACK
    // Opt-in MKV source for the native Lampa subtitle button.
    function createMkvSubtitleFallback(L, win, doc, enabled) {
      if(!L || win.lampaMkvSubtitles || !win.TextDecoder || !win.fetch || !win.AbortController || !win.URL ||
         !L.PlayerVideo || typeof L.PlayerVideo.video!=='function' || !L.PlayerVideo.listener ||
         !L.Player || !L.Player.listener || !L.Select || !L.Select.listener || !L.Lang || !L.Storage) return null;
      var key='glass_mkv_subtitles',player=L.Player.listener;
      if(typeof player.send!=='function' || typeof L.Player.playdata!=='function' ||
         typeof L.Storage.set!=='function' || typeof L.Storage.get!=='function')return null;
      var messages={
        ru:['Искать субтитры в MKV через Glass','Для всех раздач MKV вместо штатного поиска. Язык выбирается кнопкой «Субтитры».','В файле не найдены текстовые субтитры','Не удалось прочитать субтитры MKV. Повторите поиск переключателем в меню плеера.','Штатный поиск запустится при следующем открытии видео','Выберите доступные штатные субтитры кнопкой «Субтитры»'],
        uk:['Шукати субтитри в MKV через Glass','Для всіх MKV замість штатного пошуку. Мову можна вибрати кнопкою «Субтитри».','У файлі не знайдено текстових субтитрів','Не вдалося прочитати субтитри MKV. Повторіть пошук перемикачем у меню плеєра.','Штатний пошук запуститься під час наступного відкриття відео','Виберіть доступні штатні субтитри кнопкою «Субтитри»'],
        be:['Шукаць субцітры ў MKV праз Glass','Для ўсіх MKV замест штатнага пошуку. Мову выбірайце кнопкай «Субцітры».','Тэкставыя субцітры не знойдзены','Не ўдалося прачытаць субцітры MKV. Паўтарыце пошук пераключальнікам у меню плэера.','Штатны пошук запусціцца пры наступным адкрыцці відэа','Выберыце даступныя штатныя субцітры кнопкай «Субтытры»'],
        en:['Find MKV subtitles with Glass','Replace the default search for all MKV torrents. Choose a language with the Subtitles button.','No indexed text subtitles found','Could not read MKV subtitles. Retry using the switch in the player menu.','Default search resumes next time you open a video','Choose an available native track using the Subtitles button']
      };
      function label(i){
        var lang=typeof getUiLang==='function'?getUiLang():L.Storage.get('language','ru');
        if(i===6)return ({ru:'Часть неиндексированных субтитров недоступна. Можно повторно выбрать дорожку.',uk:'Деякі неіндексовані субтитри недоступні.',be:'Некаторыя неіндэксаваныя субцітры недаступныя.'})[lang]||'Some unindexed subtitles could not be read. You can reselect the track.';
        if(i===7)return ({ru:'Субтитры MKV без индекса временно недоступны в Lampa Desktop. Штатные и индексированные дорожки сохранены.',uk:'Субтитри MKV без індексу тимчасово недоступні в Lampa Desktop. Штатні та індексовані доріжки збережено.',be:'Субцітры MKV без індэкса часова недаступныя ў Lampa Desktop. Штатныя і індэксаваныя дарожкі захаваны.'})[lang]||'Unindexed MKV subtitles are temporarily unavailable in Lampa Desktop. Native and indexed tracks remain available.';
        return (messages[lang]||messages.en)[i];
      }
      function notify(i){if(L.Noty && L.Noty.show)L.Noty.show(label(i));}
      function preferred(){
        var v=L.Storage.get(key,false);
        return v===true || v==='true' || v===1 || v==='1';
      }
      var decoder=new win.TextDecoder('utf-8'), active=null, publishing=false, serial=0, recovery=null, lastAuto=null;
      var events=L.PlayerVideo.listener;
      if(!events.follow || !events.send || !L.Player.listener.follow || !L.Select.listener.follow)return null;

      function vint(b,p,id){
        if(p<0 || p>=b.length || !b[p])return null;
        var n=1,bit=128;
        while(!(b[p]&bit)){bit>>=1;n++;}
        if(n>(id?4:8) || p+n>b.length)return null;
        var v=id?b[p]:b[p]&(bit-1), unknown=!id && v===bit-1;
        for(var i=1;i<n;i++){v=v*256+b[p+i];unknown=unknown && b[p+i]===255;}
        if(!unknown && (!isFinite(v) || v>9007199254740991))return null;
        return {value:unknown?Infinity:v,width:n};
      }
      function elements(b,parent,tag){
        var out=[],p=parent?parent[0]:0,end=Math.min(parent?parent[1]:b.length,b.length);
        while(p<end){
          var id=vint(b,p,true),size=id && vint(b,p+id.width,false);
          if(!id || !size)break;
          var start=p+id.width+size.width,finish=start+size.value;
          if(finish>9007199254740991 && finish!==Infinity || parent && finish>parent[1])break;
          if(id.value===tag)out.push([start,finish]);
          if(finish>end || finish<=p)break;
          p=finish;
        }
        return out;
      }
      function field(b,parent,tag){
        var a=parent && elements(b,parent,tag)[0];
        if(!a || a[1]>b.length || a[1]-a[0]>8)return -1;
        var v=0;
        for(var p=a[0];p<a[1];p++)v=v*256+b[p];
        return v<=9007199254740991?v:-1;
      }
      function trackText(b,parent,tag){
        var a=parent && elements(b,parent,tag)[0];
        return a && a[1]<=b.length && a[1]-a[0]<=4096?decoder.decode(b.subarray(a[0],a[1])).replace(/[<>\x00-\x1f]/g,'').trim().slice(0,100):'';
      }
      function header(b){
        // Require an actual Matroska EBML container before any tail request.
        if(!elements(b,null,0x1a45dfa3).length)return null;
        var seg=elements(b,null,0x18538067)[0];
        if(!seg)return null;
        var seek=elements(b,seg,0x114d9b74)[0],tracks=elements(b,seg,0x1654ae6b)[0],pos=-1;
        if(!seek || !tracks || tracks[1]>b.length)return null;
        var list=[],byId=Object.create(null),videoIds=Object.create(null),slot=0;
        elements(b,tracks,0xae).forEach(function(entry){
          var type=field(b,entry,0x83),id=field(b,entry,0xd7);
          if(type===1 && id>0){videoIds[id]=true;return;}
          if(type!==17)return;
          var codec=trackText(b,entry,0x86),index=slot++;
          if(id<=0 || byId[id] || list.length>=256 ||
             !/^(S_TEXT\/(UTF8|ASCII|ASS|SSA|WEBVTT)|D_WEBVTT\/(SUBTITLES|CAPTIONS))$/.test(codec))return;
          // ContentEncodings may contain encryption or data compressed with
          // a codec-specific dictionary. Do not treat those bytes as text.
          if(elements(b,entry,0x6d80).length)return;
          list.push(byId[id]={index:index,id:id,codec:codec,language:trackText(b,entry,0x22b59d)||trackText(b,entry,0x22b59c),
            label:trackText(b,entry,0x536e)||'MKV '+(index+1),rows:[],_glassMkv:true,
            default:field(b,entry,0x88)!==0,forced:field(b,entry,0x55aa)===1,
            durationMs:Math.max(0,field(b,entry,0x23e383))/1000000});
        });
        if(!list.length)return null;
        elements(b,seek,0x4dbb).forEach(function(a){if(field(b,a,0x53ab)===0x1c53bb6b)pos=field(b,a,0x53ac);});
        if(pos<0 || seg[0]+pos>=seg[1])return null;
        var scale=field(b,elements(b,seg,0x1549a966)[0],0x2ad7b1);
        return {base:seg[0],end:seg[1],offset:seg[0]+pos,scale:scale>0?scale/1000000:1,list:list,byId:byId,videoIds:videoIds};
      }
      // Lampa Desktop's Electron HTTP interceptor forwards renderer
      // requests through global fetch in the main process. A paused Undici
      // response can assert on socket EOF outside the renderer's try/catch
      // (nodejs/undici#5360). Until the client's transport is confirmed safe,
      // do not run the new high-volume cluster scan on this client.
      function desktopClusterUnsafe(){
        try{
          if(win.electronAPI || /electron/i.test(win.navigator && win.navigator.userAgent || ''))return true;
          return !!(L.Platform && typeof L.Platform.is==='function' && L.Platform.is('electron'));
        }catch(e){return true;}
      }
      function parseCues(b,h,fileEnd,allowClusterScan){
        var cues=elements(b,null,0x1c53bb6b)[0],count=0,clusters=[],seen=Object.create(null);
        if(!cues || cues[1]>b.length)return [];
        var limit=Math.min(h.end,fileEnd || Infinity),cueLimit=h.offset;
        elements(b,cues,0xbb).forEach(function(a){
          var time=field(b,a,0xb3);
          if(time<0)return;
          elements(b,a,0xb7).forEach(function(r){
            var id=field(b,r,0xf7),track=h.byId[id],cluster=field(b,r,0xf1);
            if(cluster<0 || h.base+cluster>=limit || h.base+cluster>9007199254740980)return;
            var at=h.base+cluster;
            if(h.videoIds[id] && clusters.length<40000 && !seen[at]){
              seen[at]=true;clusters.push({time:time*h.scale,offset:at});
            }
            if(!track || count>=40000)return;
            var rel=field(b,r,0xf0),duration=field(b,r,0xb2),offset=at+rel;
            if(rel<0 || offset>=limit || offset>9007199254740980){track.incomplete=true;return;}
            count++;
            var ms=duration>0?duration*h.scale:0;
            track.lookback=Math.max(track.lookback||60000,ms);
            track.rows.push({time:time*h.scale,offset:offset,duration:ms});
          });
        });
        if(count>=40000 || clusters.length>=40000)return [];
        // Legacy muxers can index only video, or omit CueRelativePosition.
        // Deduplicate by the actual byte offset and retain bounded, ordered
        // windows between keyframe clusters. Never scan an entire file.
        clusters.sort(function(a,b){return a.offset-b.offset;});
        for(var i=0;i<clusters.length;i++){
          var c=clusters[i],next=clusters[i+1];
          c.end=Math.min(next?next.offset:limit,cueLimit>c.offset?cueLimit:limit);
          if(!isFinite(c.end) || c.end<=c.offset || i && c.time<clusters[i-1].time){clusters=[];break;}
        }
        h.clusters=clusters;
        return h.list.filter(function(t){
          t.rows.sort(function(a,b){return a.time-b.time;});
          if((!t.rows.length || t.incomplete) && clusters.length){
            if(allowClusterScan){t.clusterScan=true;t.rows=[];return true;}
            h.desktopUnindexed=true;
          }
          // Retain every usable indexed cue on desktop, as in 0.8.63.
          return t.rows.length>0;
        });
      }
      function subtitleText(raw,codec){
        if(/^D_WEBVTT\//.test(codec)){
          // The WebM mapping used by FFmpeg even in .mkv files prefixes
          // optional identifier and settings lines (unlike Matroska WebVTT).
          var first=raw.indexOf('\n'),second=first<0?-1:raw.indexOf('\n',first+1);
          if(second<0)return null;
          raw=raw.slice(second+1);
        }
        if(codec==='S_TEXT/ASS' || codec==='S_TEXT/SSA'){
          var i=0,from=0;
          while(i<8 && from>=0){from=raw.indexOf(',',from);if(from<0)break;from++;i++;}
          if(i!==8)return null;
          raw=raw.slice(from).replace(/\\[Nn]/g,'\n').replace(/\\h/g,' ');
        }
        raw=raw.replace(/<[^>]*>|\{\\[^}]*\}/g,'').replace(/\x00/g,'').trim();
        if(codec==='S_TEXT/WEBVTT' || /^D_WEBVTT\//.test(codec))raw=raw.replace(/&(amp|lt|gt|nbsp|lrm|rlm);/g,function(_,name){
          return {amp:'&',lt:'<',gt:'>',nbsp:'\u00a0',lrm:'\u200e',rlm:'\u200f'}[name];
        });
        return raw;
      }
      function parseBlock(b,row,track,scale){
        // CueRelativePosition is relative to the cluster payload, so the
        // range begins just before the BlockGroup (cluster ID + size = 5..12).
        for(var p=5;p<=12 && p<b.length;p++){
          if(b[p]!==0xa0 && b[p]!==0xa3)continue;
          var size=vint(b,p+1,false);
          if(!size)continue;
          var start=p+1+size.width,end=start+size.value;
          if(end>b.length)continue;
          var group=[start,end],block=b[p]===0xa3?group:elements(b,group,0xa1)[0];
          var ticks=b[p]===0xa0?field(b,group,0x9b):-1,duration=ticks>0?ticks*scale:row.duration;
          if(!block || block[1]>end || !(duration>0))continue;
          var id=vint(b,block[0],false),payload=id && block[0]+id.width+3;
          if(!id || id.value!==track.id || payload>block[1] || b[payload-1]&6)continue;
          var text=subtitleText(decoder.decode(b.subarray(payload,block[1])),track.codec);
          if(text===null)continue;
          return {text:text,end:row.time+duration};
        }
        return null;
      }
      function nativeList(video){
        var real=[];
        [video.customSubs,video.webos_subs,video.textTracks].forEach(function(list,i){
          if(real.length || !list)return;
          Array.prototype.forEach.call(list,function(t){
            if(t && !t._glassMkv && t.index!==-1 && (i!==2 || !t.kind || t.kind==='subtitles' || t.kind==='captions'))real.push(t);
          });
        });
        return real;
      }
      function streamUrl(video,data){
        if(!data || !data.torrent_hash || data.iptv || data.iptv_player || data.tv)return '';
        try{
          var actual=new win.URL(video.currentSrc || video.src), original=new win.URL(data.url);
          if(!/^https?:$/.test(actual.protocol) || actual.origin!==original.origin || actual.pathname!==original.pathname ||
             !/\/stream\/[^/]+\.mkv$/i.test(actual.pathname) || actual.searchParams.get('link')!==original.searchParams.get('link') ||
             String(actual.searchParams.get('link')||'').toLowerCase()!==String(data.torrent_hash).toLowerCase() ||
             !/^\d+$/.test(actual.searchParams.get('index')||'') || actual.searchParams.get('index')!==original.searchParams.get('index'))return '';
          actual.hash='';
          return actual.href+'&glass_subs=1';
        }catch(e){return '';}
      }
      function valid(s){
        return !!(s && active===s && enabled() && L.PlayerVideo.video()===s.video && doc.body.contains(s.video) && streamUrl(s.video,s.data)===s.url);
      }
      function stopRead(s){
        if(s.request){
          if(s.request.row){s.request.row.attempts=Math.max(0,s.request.row.attempts-1);s.request.row.retry=0;}
          clearTimeout(s.request.timer);s.request.abort.abort();s.request=null;
        }
      }
      function read(s,offset,length){
        if(!valid(s) || s.request)return Promise.reject(Error('Inactive MKV'));
        var abort=new win.AbortController(),request={abort:abort};
        s.request=request;
        request.timer=setTimeout(function(){abort.abort();},s.published?6000:15000);
        function done(){
          clearTimeout(request.timer);
          if(s.request===request)s.request=null;
        }
        return Promise.resolve().then(function(){
          if(!valid(s) || s.request!==request)throw Error('Inactive MKV');
          return win.fetch(s.url,{cache:'no-store',redirect:'error',headers:{Range:'bytes='+offset+'-'+(offset+length-1)},signal:abort.signal});
        }).then(function(r){
          var len=Number(r.headers.get('content-length')),range=r.headers.get('content-range');
          var m=range && /^bytes (\d+)-(\d+)\/(\d+|\*)$/i.exec(range);
          if(r.status!==206 || len>length || !m && !(len>0) || range && (!m || +m[1]!==offset || +m[2]<offset || +m[2]-offset+1>length)){
            abort.abort();throw Error('Range unavailable');
          }
          if(m && m[3]!=='*'){
            var total=Number(m[3]);
            if(!isFinite(total) || total>9007199254740991 || +m[2]>=total || s.fileEnd && s.fileEnd!==total)throw Error('Range length');
            s.fileEnd=total;
          }
          return r.arrayBuffer().then(function(bytes){if(m && bytes.byteLength!==+m[2]-offset+1)throw Error('Range length');return bytes;});
        }).then(function(bytes){
          if(!valid(s) || s.request!==request || bytes.byteLength>length)throw Error('Inactive MKV');
          done();return new Uint8Array(bytes);
        },function(err){done();throw err;}).catch(function(err){done();throw err;});
      }
      function clearChoice(s){
        stopRead(s);
        if(s.scan){clearTimeout(s.scan.timer);s.scan=null;}
        if(s.selected){
          s.video.removeEventListener('timeupdate',s.tick);
          s.video.removeEventListener('seeking',s.seek);
          s.video.removeEventListener('seeked',s.tick);
        }
        s.selected=null;
        if(s.node){s.node.remove();s.node=null;}
      }
      function publish(list){
        publishing=true;
        try{events.send('subs',{subs:list.slice()});}finally{publishing=false;}
      }
      function stop(restore){
        if(recovery){var net=recovery;recovery=null;try{net.clear();}catch(e){}}
        var s=active;
        if(!s)return;
        active=null;
        clearChoice(s);
        if(restore && s.published && L.PlayerVideo.video()===s.video && doc.body.contains(s.video)){
          publish(s.previous || nativeList(s.video));
        }
      }
      function stale(s){
        if(valid(s))return false;
        if(active===s)stop(false);
        return true;
      }
      function manualRowRetry(row,track){return row.readFailed && row.epoch!==(track.epoch||0);}
      function loadRow(s,row,track){
        if(manualRowRetry(row,track))row.attempts=0;
        row.epoch=track.epoch||0;row.readFailed=false;
        row.attempts=(row.attempts||0)+1;
        row.retry=Date.now()+1800;
        var request=read(s,row.offset,8192);
        if(s.request)s.request.row=row;
        request.then(function(b){
          if(!valid(s) || s.selected!==track)return;
          var item=parseBlock(b,row,track,s.scale);
          if(item){row.text=item.text;row.end=item.end;row.loaded=true;track.lookback=Math.max(track.lookback||60000,item.end-row.time);}
          tick(s);
        },function(err){
          if(valid(s) && s.selected===track && !/^(?:Range unavailable|Range length|Inactive MKV)$/.test(err && err.message))
            row.readFailed=true;
        });
      }
      // Old Matroska files often have video-only Cues. The fallback runs
      // ONLY while a non-indexed text track is selected. Skip media blocks
      // by EBML sizes; fetch small, sequential windows near the playhead.
      // No new idle polling, no entire-file indexing, no bitmap decoding.
      var MKV_WINDOW=524288, MKV_BUCKET=25165824, MKV_BURST=8388608, MKV_RATE=4194,
          MKV_BEHIND=20000, MKV_AHEAD=9000, MKV_TEXT=8192;
      function scanState(s){return {buckets:Object.create(null),timer:null,rate:s.scanRate||(s.scanRate={budget:MKV_BURST,stamp:Date.now()})};}
      function resetScan(s){
        if(!s.scan)return;
        var old=s.scan;
        clearTimeout(old.timer);s.scan=scanState(s);
        // Keep only completed windows (which are immutable). Re-evaluate the
        // set against the new playhead before starting any more I/O.
        Object.keys(old.buckets).forEach(function(k){if(old.buckets[k].done && !old.buckets[k].failed)s.scan.buckets[k]=old.buckets[k];});
      }
      function scanRow(job,item,duration){
        if(!item || !(duration>0) || duration>600000 || job.rows.length>=256 ||
           job.chars+item.text.length>65536)return;
        job.chars+=item.text.length;
        item.end=item.time+duration;
        if(item.text)job.rows.push(item);
      }
      function scanUint(b,start,end){
        if(start<0 || end> b.length || end-start>8)return -1;
        var v=0;
        for(var p=start;p<end;p++)v=v*256+b[p];
        return v<=9007199254740991?v:-1;
      }
      function finishGroup(job,track){
        scanRow(job,job.group.item,job.group.duration>0?job.group.duration:track.durationMs);
        job.group=null;
      }
      function scanBuffer(job,track,scale,b,base){
        var steps=0;
        while(steps++<16384){
          if(job.group && job.p===job.group.end){finishGroup(job,track);continue;}
          if(job.p===job.end){job.done=true;return;}
          if(job.p>job.end || job.end-job.p<2){job.failed=job.done=true;return;}
          if(!job.group && job.inCluster && job.p===job.clusterEnd){
            job.inCluster=false;job.unknown=false;continue;
          }
          var p=job.p-base;
          if(p<0 || p>=b.length)return;
          var id=vint(b,p,true),size=id && vint(b,p+id.width,false);
          if(!id || !size)return;
          var start=p+id.width+size.width,abs=base+start,end=abs+size.value,tag=id.value;
          if(end>9007199254740991 && end!==Infinity || abs>job.end){job.failed=job.done=true;return;}
          // Unknown-sized clusters end at the next cluster or known cue
          // boundary. A recognized cluster header also closes the preceding
          // cluster; never inspect a media payload for a magic byte pattern.
          if(!job.group && tag===0x1f43b675 && (!job.inCluster || job.unknown)){
            job.inCluster=true;job.unknown=end===Infinity;job.clusterEnd=Math.min(job.end,end);
            if(end!==Infinity && end>job.end){job.failed=job.done=true;return;}
            job.clusterTime=null;job.p=abs;continue;
          }
          var bound=job.group?job.group.end:job.inCluster?job.clusterEnd:job.end;
          if(end>bound || end===Infinity || end<=job.p){job.failed=job.done=true;return;}
          if(job.inCluster && !job.group && tag===0xe7){
            if(end-base>b.length)return;
            var time=scanUint(b,start,end-base);
            if(time<0){job.failed=job.done=true;return;}
            job.clusterTime=time;
          }else if(job.inCluster && !job.group && tag===0xa0){
            job.group={end:end,duration:0,item:null};job.p=abs;continue;
          }else if(job.group && tag===0x9b){
            if(end-base>b.length)return;
            var ticks=scanUint(b,start,end-base);
            if(ticks>0)job.group.duration=ticks*scale;
          }else if(job.inCluster && (job.group?tag===0xa1:tag===0xa3)){
            if(start>=b.length)return;
            var tr=vint(b,start,false);
            if(!tr)return;
            var payload=start+tr.width+3;
            if(base+payload>end){job.failed=job.done=true;return;}
            if(tr.value===track.id && end-(base+payload)<=MKV_TEXT && job.clusterTime!==null){
              if(end-base>b.length)return;
              // Signed 16-bit block offset, lacing is not a single text cue.
              var dt=(b[payload-3]<<8)+b[payload-2];
              if(dt>=32768)dt-=65536;
              if(!(b[payload-1]&6)){
                var text=subtitleText(decoder.decode(b.subarray(payload,end-base)),track.codec);
                if(text!==null){
                  var item={time:Math.max(0,(job.clusterTime+dt)*scale),text:text};
                  if(job.group)job.group.item=item;
                  else scanRow(job,item,track.durationMs);
                }
              }
            }
          }
          // For non-selected audio/video/bitmap blocks jump directly to
          // the next element. Their data are never interpreted nor retained.
          job.p=end;
        }
        // Keep per-callback CPU bounded on malformed files with huge counts
        // of tiny elements; mark this window unsupported instead of spinning.
        job.failed=job.done=true;
      }
      function scanIndex(clusters,now){
        var lo=0,hi=clusters.length;
        while(lo<hi){var mid=(lo+hi)>>1;if(clusters[mid].time<=now)lo=mid+1;else hi=mid;}
        return Math.max(0,lo-1);
      }
      function scanTick(s,track,now,text){
        var state=s.scan,clusters=s.clusters;
        if(!state || !clusters || !clusters.length || desktopClusterUnsafe())return;
        var at=scanIndex(clusters,now),from=Math.max(0,at-4),to=Math.min(clusters.length-1,at+2);
        // Keep nearby windows plus a bounded overlap lookback after a seek.
        Object.keys(state.buckets).forEach(function(k){if(+k<from || +k>to)delete state.buckets[k];});
        var order=[at],i;
        for(i=at-1;i>=from && now-clusters[i+1].time<=MKV_BEHIND;i--)order.push(i);
        for(i=at+1;i<=to && clusters[i].time<=now+MKV_AHEAD;i++)order.push(i);
        var next=null,rows=[];
        order.forEach(function(k){
          var c=clusters[k],job=state.buckets[k];
          if(!job){
            var gap=c.end-c.offset;
            job=state.buckets[k]={p:c.offset,end:c.end,rows:[],chars:0,inCluster:false};
            if(gap>MKV_BUCKET){job.failed=job.done=true;}
          }
          job.rows.forEach(function(row){if(row.time<=now && now<row.end)rows.push(row);});
          if(job.failed && !state.warned){state.warned=true;notify(6);}
          if(!next && !job.done)next=job;
        });
        rows.sort(function(a,b){return a.time-b.time;});
        rows.forEach(function(row){if(text.indexOf(row.text)<0)text.push(row.text);});
        if(!next || s.request)return;
        // A per-selection token bucket bounds additional network load.
        // A single short timer only if actively rendering and throttled;
        // stop on seek, switch, close, and theme disable.
        var wall=Date.now(),rate=state.rate;
        rate.budget=Math.min(MKV_BURST,rate.budget+Math.max(0,wall-rate.stamp)*MKV_RATE);rate.stamp=wall;
        var len=Math.min(MKV_WINDOW,next.end-next.p);
        if(len<=0){next.done=true;return;}
        if(rate.budget<len){
          if(state.timer===null)state.timer=setTimeout(function(){state.timer=null;if(s.scan===state)tick(s);},Math.max(50,Math.ceil((len-rate.budget)/MKV_RATE)));
          return;
        }
        if(state.timer!==null){clearTimeout(state.timer);state.timer=null;}
        var offset=next.p;
        rate.budget-=len;
        read(s,offset,len).then(function(b){
          if(!valid(s) || s.scan!==state || s.selected!==track)return;
          if(!b.length){next.failed=next.done=true;}
          else{
            scanBuffer(next,track,s.scale,b,offset);
            if(next.p===offset && !next.done)next.failed=next.done=true;
          }
          if(next.failed && !state.warned){state.warned=true;notify(6);}
          tick(s);
        },function(){
          if(valid(s) && s.scan===state && s.selected===track){
            next.failed=next.done=true;
            if(!state.warned){state.warned=true;notify(6);}
          }
        });
      }
      function tick(s){
        if(!s.selected || stale(s))return;
        if(s.video.seeking)return;
        var track=s.selected,rows=track.rows,now=(s.video.currentTime-(Number(L.Storage.get('player_subs_shift_time','0'))||0))*1000;
        if(!isFinite(now))return;
        var text=[],next=null,lo=0,hi=rows.length;
        // Look back for overlapping lines, then prefetch only the next few
        // seconds. One small range at a time, no interval or full-file scan.
        while(lo<hi){var mid=(lo+hi)>>1;if(rows[mid].time<now-(track.lookback||60000))lo=mid+1;else hi=mid;}
        for(var i=lo;i<rows.length && rows[i].time<=now+9000;i++){
          var row=rows[i],potentialEnd=row.loaded?row.end:row.duration?row.time+row.duration:row.time+60000;
          if(row.time<=now && now<row.end && row.text)text.push(row.text);
          if(!row.loaded && potentialEnd>now && (!row.attempts || row.attempts<2 && Date.now()>row.retry || manualRowRetry(row,track)) &&
             (row.time>=now-8000 || row.duration && now<potentialEnd) && (!next || row.time<=now))next=row;
        }
        if(track.clusterScan)scanTick(s,track,now,text);
        else if(next && !s.request)loadRow(s,next,track);
        var value=text.join('\n');
        if(!s.node && value){
          var box=s.root.querySelector('.player-video__subtitles');
          if(!box)return;
          s.node=doc.createElement('span');
          s.node.className='player-video__subtitles-text lg-mkv-sub';
          s.node.style.whiteSpace='pre-line';
          s.node.style.pointerEvents='none';
          box.appendChild(s.node);
        }
        if(s.node){
          s.node.textContent=value;
          s.node.style.display=value?'':'none';
          if(value)s.node.parentNode.classList.remove('hide');
        }
      }
      function choose(s,item,manualRetry){
        if(stale(s))return;
        clearChoice(s);
        var track=s.list.find(function(t){return item && item._glassMkv && item._glassSession===s.id && t.index===item.index;});
        if(!track)return;
        if(manualRetry)track.epoch=(track.epoch||0)+1;
        nativeList(s.video).forEach(function(t){if(t.mode==='showing' || t.selected){t.mode='disabled';t.selected=false;}});
        s.selected=track;
        if(track.clusterScan)s.scan=scanState(s);
        s.tick=function(){tick(s);};
        s.seek=function(){stopRead(s);resetScan(s);if(s.node){s.node.textContent='';s.node.style.display='none';}};
        s.video.addEventListener('timeupdate',s.tick);
        s.video.addEventListener('seeking',s.seek);
        s.video.addEventListener('seeked',s.tick);
        tick(s);
      }
      // Lampa does not expose a subtitle-only ready event. Recover once through
      // TorrServer's native list and Player.subtitles without replaying ready,
      // changing the saved source, accepting arbitrary track URLs, or restarting video.
      function recoverNative(s,reason){
        if(s.manual || !L.Reguest || !L.Torserver || !L.Torserver.url ||
           !L.Player.subtitles || L.Storage.get('subtitles_source','torserver')==='legacy' ||
           nativeList(s.video).length || s.previous && s.previous.length)return false;
        var net,endpoint;
        try{
          var stream=new win.URL(s.url),base=new win.URL(L.Torserver.url()),prefix=base.pathname.replace(/\/+$/,'');
          if(base.origin!==stream.origin || stream.pathname.indexOf(prefix+'/stream/')!==0 ||
             !/^[a-f\d]{40}(?:[a-f\d]{24})?$/i.test(s.data.torrent_hash))return false;
          endpoint=base.origin+prefix+'/subs/'+s.data.torrent_hash+'/'+stream.searchParams.get('index');
          net=new L.Reguest();
          if(!net.timeout || !net.silent || !net.clear)return false;
          recovery=net;
          function finish(rows){
            if(recovery!==net)return;
            recovery=null;
            if(!enabled() || L.Player.playdata()!==s.data || L.PlayerVideo.video()!==s.video ||
               !doc.body.contains(s.video) || streamUrl(s.video,s.data)!==s.url || nativeList(s.video).length)return;
            var tracks=[];
            if(Array.isArray(rows))rows.slice(0,256).forEach(function(r){
              if(!r || !/^\d{1,8}$/.test(String(r.index)))return;
              var format=String(r.format||'').toLowerCase().replace(/[^a-z0-9]/g,'').slice(0,12),ass=format==='ass'||format==='ssa';
              var lang=String(r.lang||'').replace(/[^a-zA-Z0-9-]/g,'').slice(0,16);
              var name=String(r.title||r.name||lang||('Track '+r.index)).replace(/[<>&\x00-\x1f]/g,'').slice(0,100);
              var src=endpoint+'?track='+r.index+'&format=';
              tracks.push({label:name,lang:lang,format:format,ass:ass,hash:s.data.torrent_hash,track:Number(r.index),
                url:src+(ass?'original':'vtt'),vtt:src+'vtt'});
            });
            if(!tracks.length)return notify(reason);
            try{L.Player.subtitles(tracks);notify(5);}catch(e){notify(reason);}
          }
          net.timeout(10000);net.silent(endpoint,finish,function(){finish(null);},false,{dataType:'json'});
          return true;
        }catch(e){if(recovery===net)recovery=null;return false;}
      }
      function fail(s,reason){
        if(active!==s)return;
        var current=valid(s);
        stop(true);
        if(current && !recoverNative(s,reason))notify(reason);
      }
      function discover(s){
        read(s,0,65536).then(function(b){
          if(stale(s))return;
          var h=header(b);
          if(!h)return fail(s,2);
          return read(s,h.offset,1048576).then(function(c){
            if(stale(s))return;
            s.scale=h.scale;
            s.list=parseCues(c,h,s.fileEnd,!desktopClusterUnsafe());
            s.clusters=h.clusters||[];
            if(!s.list.length)return fail(s,h.desktopUnindexed?7:2);
            s.items=s.list.map(function(t){return {index:t.index,language:t.language,label:t.label,
              default:t.default,forced:t.forced,_glassCodec:t.codec,_glassMkv:true,_glassSession:s.id};});
            s.published=true;
            publish(s.items);
            if(valid(s) && s.button.classList.contains('hide'))fail(s,3);
          });
        }).catch(function(){fail(s,3);});
      }
      function candidate(data){
        if(!enabled() || !data || L.Player.playdata()!==data)return null;
        var video=L.PlayerVideo.video();
        if(!video || video.tagName!=='VIDEO' || !video.closest || !doc.body.contains(video))return null;
        var root=video.closest('.player:not(.iptv)'),button=root && root.querySelector('.player-panel__subs');
        var url=streamUrl(video,data);
        if(!url || !button)return null;
        return {data:data,video:video,root:root,url:url,button:button,list:[],scale:1};
      }
      function begin(s,manual){
        if(!s || !preferred() || active && valid(active) && active.data===s.data)return;
        if(!manual){
          if(lastAuto && lastAuto.data===s.data && lastAuto.video===s.video && lastAuto.url===s.url)return;
          lastAuto={data:s.data,video:s.video,url:s.url};
        }
        stop(false);
        s.id=++serial;
        s.manual=manual;
        active=s;
        discover(s);
      }
      // Lampa 3.5.3 reads subtitles_source synchronously inside its ready
      // callback. Scope the legacy answer to that dispatch only. Never write
      // the user's native setting or block audio, metadata or other requests.
      var send=player.send;
      player.send=function(type,data){
        var s=null;
        if(type==='ready'){
          try{if(enabled() && preferred())s=candidate(data);}catch(e){}
        }
        if(!s)return send.apply(this,arguments);
        var get=L.Storage.get;
        function scopedGet(name){
          if(name==='subtitles_source' && L.Player.playdata()===data)return 'legacy';
          return get.apply(this,arguments);
        }
        try{L.Storage.get=scopedGet;}catch(e){return send.apply(this,arguments);}
        try{
          return send.apply(this,arguments);
        }finally{
          if(L.Storage.get===scopedGet)L.Storage.get=get;
          try{if(L.Player.playdata()===data && L.PlayerVideo.video()===s.video && enabled())begin(s,false);}catch(e){stop(false);}
        }
      };
      function addAction(menu){
        if(!enabled() || !menu || !Array.isArray(menu.items) || menu.title!==L.Lang.translate('title_settings') ||
           typeof L.Player.playdata!=='function' || menu.items.some(function(i){return i && i.method==='glass_mkv_search';}))return;
        var pos=-1;
        menu.items.forEach(function(i,n){if(i && i.method==='subs')pos=n;});
        if(pos<0 || !menu.items.some(function(i){return i && i.method==='speed';}))return;
        var data=L.Player.playdata();
        if(!data || !data.torrent_hash || data.iptv || data.iptv_player || data.tv)return;
        menu.items.splice(pos+1,0,{method:'glass_mkv_search',title:label(0),subtitle:label(1),
          checkbox:true,checked:preferred(),onCheck:function(item){
            if(!enabled() || L.Player.playdata()!==data)return;
            L.Storage.set(key,!!item.checked);
            if(item.checked)begin(candidate(data),true);
            else{
              var hadSession=!!active;
              stop(true);
              if(hadSession)notify(4);
            }
          }});
      }
      function resetPlayback(){lastAuto=null;stop(false);}
      player.follow('start',resetPlayback);
      player.follow('destroy',resetPlayback);
      events.follow('destroy',resetPlayback);
      events.follow('subs',function(e){
        if(publishing || !active || !e || !e.subs || stale(active))return;
        if(Array.prototype.some.call(e.subs,function(t){return t && t._glassMkv;}))return;
        // A request already in flight when the switch was enabled may
        // finish later. Keep its tracks for switching back.
        active.previous=Array.prototype.slice.call(e.subs);
        if(active.published)publish(active.items);
      });
      L.Select.listener.follow('preshow',function(e){
        addAction(e && e.active);
        var menu=e && e.active,s=active;
        if(!s || !s.published || !menu || menu.title!==L.Lang.translate('player_subs') || !menu.items ||
           !menu.items.some(function(t){return t._glassMkv && t._glassSession===s.id;}) || typeof menu.onSelect!=='function' || menu.__glassMkvSelection===s.id)return;
        var original=menu.onSelect;menu.__glassMkvSelection=s.id;
        menu.onSelect=function(item){
          if(active!==s || stale(s))return;
          var result=original.apply(this,arguments);
          if(active===s)choose(s,item,true);
          return result;
        };
      });
      if(L.PlayerPanel && L.PlayerPanel.listener)L.PlayerPanel.listener.follow('subsview',function(e){if(active && e && !e.status && active.selected)clearChoice(active);});
      win.lampaMkvSubtitles=true;
      return {stop:function(){lastAuto=null;stop(true);},ownsMenu:function(){return !!(active && active.published);},
        restore:function(item){
          if(active && active.published && item._glassSession===active.id && (!active.selected || active.selected.index!==item.index))
            choose(active,item);
        }};
    }
    // END MKV SUBTITLE FALLBACK

    var integratedMkvSubtitles=null;
    function bindPlayerMkvFallback(){
      if(integratedMkvSubtitles || !pluginEnabled())return;
      try{integratedMkvSubtitles=createMkvSubtitleFallback(Lampa,window,document,pluginEnabled);}
      catch(e){reportGlassIssue('bindPlayerMkvFallback',e);}
    }


    // Native TorrServer file modal. Preserve file nodes, their handlers and playlist.
    var seasonGroupsBound=false, seasonRows=typeof WeakMap==='function'?new WeakMap():null;
    function optionalGlassFlag(key){
      try{
        var value=Lampa.Storage && Lampa.Storage.get(key,false);
        return value===true || value==='true' || value==='on';
      }catch(e){return false;}
    }
    function seasonNumber(label){
      var match=String(label||'').trim().match(/(?:^|[\s._/-])(?:s(?:eason)?|сезон)[\s._-]*(\d{1,3})(?=$|[\s._/-])/i);
      return match ? Number(match[1]) : null;
    }
    function seasonListGroups(list){
      var groups=[], current=null;
      Array.prototype.slice.call(list.children).forEach(function(node){
        if(node.classList.contains('torrnet-folder-name') || node.classList.contains('torrent-folder-name')){
          current={header:node,rows:[],season:seasonNumber(node.textContent)};
          groups.push(current);
        }else if(node.classList.contains('torrent-serial') || node.classList.contains('torrent-file')){
          if(!current){current={header:null,rows:[],season:null};groups.push(current);}
          current.rows.push(node);
        }else current=null;
      });
      var result=[];
      groups.forEach(function(group){
        if(!group.rows.length)return;
        // A named folder can be a season or merely a directory. Only use
        // recognized season labels or a consistent native parsed season.
        var parsed=group.rows.map(function(row){return seasonRows && seasonRows.get(row);});
        if(group.header){
          if(group.season===null && parsed.every(function(v){return v && v.season===parsed[0].season;})) group.season=parsed[0].season;
          if(group.season!==null){
            if(parsed.every(function(v){return !v || v.season===group.season;})) result.push(group);
            return;
          }
        }
        // Unlabelled or generic folders: generate season headings only when
        // the native file parser identified every episode in the group.
        if(parsed.every(function(v){return !!v;})){
          var part=null;
          group.rows.forEach(function(row,i){
            if(!part || part.season!==parsed[i].season){part={header:null,rows:[],season:parsed[i].season};result.push(part);}
            part.rows.push(row);
          });
        }
      });
      var distinct={};
      result.forEach(function(g){distinct[g.season]=true;});
      return Object.keys(distinct).length>1 ? result : [];
    }
    function refreshSeasonNavigation(list,target){
      var m=Lampa.Modal, c=Lampa.Controller;
      if(!m || !m.render || !m.scroll || !c || !c.enabled || c.enabled().name!=='modal')return;
      var modal=m.render(), root=modal && (modal.nodeType===1?modal:modal[0]);
      if(!root || !root.contains(list))return;
      var scroll=m.scroll(), area=scroll && scroll.render(true);
      if(!area)return;
      c.collectionSet(area);
      c.collectionFocus(target||false,area);
      if(Lampa.Layer && Lampa.Layer.visible)Lampa.Layer.visible(area);
    }
    function prepareSeasonList(list){
      if(!list || !list.classList || !list.classList.contains('torrent-files') || list.__glassSeasonCleanup)return null;
      var groups=seasonListGroups(list);
      if(!groups.length)return null;
      var current=groups[0], lastViewed=null;
      groups.forEach(function(group){
        group.rows.forEach(function(row){
          var v=seasonRows && seasonRows.get(row);
          if(v && v.viewed){current=group;lastViewed=row;}
        });
      });
      function apply(group,collapsed){
        group.collapsed=collapsed;
        group.header.setAttribute('aria-expanded',String(!collapsed));
        group.rows.forEach(function(row,i){
          row.classList.toggle('glass-season-hidden',collapsed);
          if(group.selectors[i])row.classList.toggle('selector',!collapsed);
          if(collapsed)row.classList.remove('focus','hover');
        });
      }
      groups.forEach(function(group){
        if(!group.header){
          group.header=document.createElement('div');
          group.header.className='torrnet-folder-name';
          group.header.textContent='S'+(group.season<10?'0':'')+group.season;
          list.insertBefore(group.header,group.rows[0]);
          group.created=true;
        }
        var header=group.header;
        group.originalSelector=header.classList.contains('selector');
        group.originalExpanded=header.getAttribute('aria-expanded');
        group.originalRole=header.getAttribute('role');
        group.selectors=group.rows.map(function(row){return row.classList.contains('selector');});
        header.classList.add('selector','glass-season-toggle');
        header.setAttribute('aria-expanded','true');
        header.setAttribute('role','button');
        group.toggle=function(){
          if(!pluginEnabled() || !optionalGlassFlag(seasonCollapseKey))return;
          apply(group,!group.collapsed);
          refreshSeasonNavigation(list,header);
        };
        // Lampa dispatches hover:enter for mouse, touch and remote.
        $(header).on('hover:enter.glassSeason',group.toggle);
      });
      list.__glassSeasonCleanup=function(){
        groups.forEach(function(g){
          apply(g,false);
          $(g.header).off('hover:enter.glassSeason',g.toggle);
          if(g.created)g.header.remove();
          else{
            g.header.classList.remove('glass-season-toggle');
            g.header.classList.toggle('selector',g.originalSelector);
            if(g.originalRole===null)g.header.removeAttribute('role');
            else g.header.setAttribute('role',g.originalRole);
            if(g.originalExpanded===null)g.header.removeAttribute('aria-expanded');
            else g.header.setAttribute('aria-expanded',g.originalExpanded);
          }
        });
        delete list.__glassSeasonCleanup;
      };
      return function(){
        if(!list.__glassSeasonCleanup || !document.body.contains(list) || !pluginEnabled() || !optionalGlassFlag(seasonCollapseKey))return;
        // The native observer must first bind click handlers for every file,
        // and native list() must be able to restore its last-viewed target.
        var focus=list.querySelector('.selector.focus');
        if(focus && !focus.classList.contains('glass-season-toggle')){
          groups.forEach(function(g){if(g.rows.indexOf(focus)>=0)current=g;});
        }else if(lastViewed)focus=lastViewed;
        groups.forEach(function(g){apply(g,g.season!==current.season);});
        refreshSeasonNavigation(list,focus && !focus.classList.contains('glass-season-hidden')?focus:lastViewed||current.header);
      };
    }
    function restoreSeasonLists(){
      qsa('.torrent-files').forEach(function(list){
        if(!list.__glassSeasonCleanup)return;
        var focus=list.querySelector('.selector.focus');
        list.__glassSeasonCleanup();
        refreshSeasonNavigation(list,focus && list.contains(focus) && focus.classList.contains('selector')?focus:null);
      });
    }
    function bindSeasonGroups(){
      if(seasonGroupsBound || !Lampa.Modal || typeof Lampa.Modal.update!=='function' || !Lampa.Listener || typeof Lampa.Listener.follow!=='function' || typeof $!=='function' || !Lampa.Controller || !Lampa.Controller.collectionSet || !Lampa.Controller.collectionFocus)return;
      seasonGroupsBound=true;
      Lampa.Listener.follow('torrent_file',function(e){
        if(!pluginEnabled() || !optionalGlassFlag(seasonCollapseKey) || e.type!=='render')return;
        var item=e.item && (e.item.nodeType===1?e.item:e.item[0]), file=e.element, movie=e.params && e.params.movie;
        if(!item || !file || !movie || !(movie.name || movie.media_type==='tv') || file.season===null || file.season===undefined || file.season==='' || !Number(file.episode))return;
        var season=Number(file.season);
        if(seasonRows && season>=0 && season%1===0)seasonRows.set(item,{season:season,viewed:!!(file.timeline && file.timeline.percent>0)});
      });
      var native=Lampa.Modal.update;
      Lampa.Modal.update=function(html){
        var finish, list=html && (html.nodeType===1?html:html[0]);
        if(pluginEnabled() && optionalGlassFlag(seasonCollapseKey)){
          try{finish=prepareSeasonList(list);}catch(err){reportGlassIssue('prepareSeasonList',err);}
        }
        var result=native.apply(this,arguments);
        if(finish)Promise.resolve().then(function(){try{finish();}catch(err){reportGlassIssue('seasonNavigation',err);}});
        return result;
      };
    }

    // BEGIN UNIFIED CONTROLS
    function unifiedControlsCSS(){
      var root='body.'+BODY_CLASS,rules=[];
      function add(s,d){rules.push(s.split(',').map(function(x){return root+' '+x.trim();}).join(',')+'{'+d+'}');}
      var surface='background:rgba(22,24,30,.28) !important; border:1px solid rgba(255,255,255,.10) !important; box-shadow:inset 0 1px 0 rgba(255,255,255,.10) !important; border-radius:999px !important; backdrop-filter:none !important; -webkit-backdrop-filter:none !important;';
      var button='background:transparent !important; border:1px solid transparent !important; box-shadow:none !important; color:rgba(255,255,255,.92) !important; border-radius:999px !important; transform:none !important; backdrop-filter:none !important; -webkit-backdrop-filter:none !important;';
      var focus='background:rgba(255,255,255,.14) !important; border-color:transparent !important; box-shadow:inset 0 1px 0 rgba(255,255,255,.10) !important; color:#fff !important; outline:none !important; transform:none !important;';
      function controls(sel){add(sel,button);add(sel.split(',').map(function(x){return x+'.focus,'+x+'.hover';}).join(','),focus);add(sel.split(',').map(function(x){return x+':focus-visible';}).join(','),focus);}
      // Height-based sizing, independent of catalogue typography.
      add('.torrent-files .glass-season-hidden','display:none !important;');
      add('.torrent-files .glass-season-toggle','cursor:pointer; padding:.65em .8em; border-radius:.6em;');
      add('.torrent-files .glass-season-toggle.focus,.torrent-files .glass-season-toggle.hover','background:rgba(255,255,255,.14);');
      rules.push(root+' .glass-season-toggle:before{content:"▾";display:inline-block;width:1.4em;}');
      rules.push(root+' .glass-season-toggle[aria-expanded="false"]:before{content:"▸";}');
      var lists='.explorer__files,.torrent-files,.torrent-list';
      add(lists,'font-size:1.55vh !important; font-size:clamp(14px,min(1.55vh,1.35vw),22px) !important;');
      rules.push('@media (max-height:900px){');add(lists,'font-size:14px !important; font-size:clamp(14px,min(1.55vh,1.35vw),22px) !important;');rules.push('}');
      rules.push('@media (min-height:1450px){');add(lists,'font-size:22px !important; font-size:clamp(14px,min(1.55vh,1.35vw),22px) !important;');rules.push('}');
      add('.explorer__files','max-width:86vw !important; padding:0 1.2em !important; box-sizing:border-box;');
      add('.explorer__files-head','padding:2.5em 0 .65em !important; padding:clamp(1.8em,5vh,3em) 0 .65em !important;');
      add('.explorer__files-head .torrent-filter','width:max-content; max-width:100%; margin:0 auto !important; padding:.22em .32em !important; gap:.14em !important; '+surface);
      controls('.explorer__files .torrent-filter .simple-button,.explorer__files .torrent-filter .simple-button.agnative-explorer-back');
      add('.explorer__files .torrent-filter .simple-button','font-size:.92em !important; padding:.52em .85em !important; min-height:2.4em;');
      add('.explorer__files .torrent-filter .simple-button.agnative-explorer-back','padding:.45em !important;');
      add('.torrent-item__ffprobe > div','font-size:.92em !important; padding:.3em .42em; margin:.24em .32em 0 0; border-radius:.45em; background:rgba(255,255,255,.09);');
      add('.torrent-item__ffprobe > div.m-general','font-size:1.06em !important; padding:0;');
      add('.torrent-item__ffprobe > div.m-general > div:nth-child(1),.torrent-item__ffprobe > div.m-general > div:nth-child(2)','padding:.48em .65em;');
      add('.torrent-item.selector,.torrent-serial.selector,.torrent-file.selector','background:rgba(22,24,30,.28) !important; border:1px solid rgba(255,255,255,.10) !important; border-radius:.85em !important; box-shadow:none !important; transform:none !important;');
      var rows='.torrent-item.selector.focus,.torrent-item.selector.hover,.torrent-serial.selector.focus,.torrent-serial.selector.hover,.torrent-file.selector.focus,.torrent-file.selector.hover';
      var rowFocus='background:rgba(255,255,255,.14) !important; box-shadow:inset 0 1px 0 rgba(255,255,255,.10) !important; transform:none !important; border-radius:.85em !important; border-color:rgba(255,255,255,.10) !important;';
      add(rows,rowFocus);
      add('.torrent-files .torrent-serial__img','width:10em; height:5.7em; object-fit:cover; border-radius:.7em;');
      add('.torrent-files .torrent-serial__content','padding:.55em .85em;');
      add('.torrent-files .torrent-serial__title','font-size:1.35em !important; font-weight:600;');
      add('.torrent-files .torrent-serial__line','font-size:.92em !important; margin-top:.3em;');
      add('.torrent-files .torrent-serial__size,.torrent-files .torrent-serial__exe','font-size:1.04em !important;');
      add('.torrent-files .torrent-serial__episode','font-size:1.05em !important;');
      add('.torrent-files .torrent-file + .torrent-serial,.torrent-files .torrent-serial + .torrent-file,.torrent-files .torrent-serial + .torrent-serial,.torrent-files .torrent-file + .torrent-file','margin-top:.4em !important;');
      ['low','ultra'].forEach(function(level){
        var prefix=root+'[data-agnative-perf="'+level+'"] ';
        rules.push(rows.split(',').map(function(s){return prefix+s;}).join(',')+'{'+rowFocus+'}');
        rules.push(prefix+'.explorer__files .torrent-filter .simple-button.focus,'+prefix+'.explorer__files .torrent-filter .simple-button.hover{'+focus+'}');
      });
      var full='.full-start-new.glass-cinematic .full-start-new__buttons';
      add(full,'display:inline-flex !important; width:max-content; max-width:100%; align-self:flex-start; flex-wrap:wrap !important; padding:.22em .32em !important; gap:.12em; '+surface);
      var fullBtn=full+' > .full-start__button';
      controls(fullBtn);
      add(fullBtn,'margin:0 !important; min-height:2.6em !important; min-width:2.6em !important; padding:.55em .7em !important;');
      controls('.full-start-new.glass-cinematic .glass-cinema-more');
      var p='.player .player-panel.glass-player-hud ';
      add(p+'.player-panel__left,'+p+'.player-panel__right',surface+' padding:.22em .32em; flex:0 1 auto; width:auto; min-width:0; gap:.10em;');
      add(p+'.player-panel__left','flex-shrink:0;');
      add(p+'.player-panel__right','margin-left:auto;');
      add(p+'.player-panel__box-buttons','background:transparent !important; border:0 !important; box-shadow:none !important; padding:0 !important;');
      controls(p+'.button,'+p+'.player-panel__playpause.button,'+p+'.glass-player-transport .player-panel__playpause.button');
      add(p+'.player-panel__box-buttons .button','margin:0 .06em;');
      add(p+'.button,'+p+'.glass-player-transport .player-panel__playpause.button','width:2.55em; height:2.55em; padding:.56em;');
      add(p+'.player-panel__quality.button','width:auto !important;');
      add(p+'.glass-player-details','display:flex; width:max-content; max-width:100%; margin-top:.55em; padding:.14em .22em; '+surface);
      add(p+'.glass-player-details .glass-player-details-button:not(.hide)','margin:0; min-height:2em; height:auto; width:auto !important; padding:.42em .88em !important; background:transparent !important;');
      add(p+'.glass-player-details .glass-player-details-button.focus,'+p+'.glass-player-details .glass-player-details-button.hover',focus);
      add(p+'.glass-player-details .glass-player-details-button:focus-visible',focus);
      add('.player.glass-player-hud-root .player-footer',surface+' border-radius:1.35em 1.35em 0 0 !important; background:rgba(22,24,30,.90) !important;');
      add('.player.glass-player-hud-root .player-footer-card__text','width:100%; max-width:100%; -webkit-line-clamp:5; line-clamp:5;');
      var loadingStatus='.media-loading--standalone .media-loading__status';
      add(loadingStatus,surface+' left:0; right:0; margin:0 auto; width:-webkit-max-content; width:max-content; transform:none; flex-wrap:wrap; gap:.2em; overflow:visible;');
      // Keep the separator between the two native groups. Overflow still
      // lets Lampa switch to its stacked layout when the groups do not fit.
      add(loadingStatus+':not(.media-loading__status--tworow)','display:grid; grid-template-columns:max-content auto max-content;');
      controls('.media-loading--standalone .glass-preload-skip');
      add('.media-loading--standalone .media-loading__status > .glass-preload-skip-row','display:flex; flex:0 0 100%; width:100%; min-width:0; justify-content:center; align-items:center; box-sizing:border-box; margin-top:.22em; grid-column:1 / -1;');
      add('.media-loading--standalone .media-loading__status--tworow > .glass-preload-skip-row','flex:0 0 auto;');
      add('.media-loading--standalone .glass-preload-skip','min-height:2.2em; margin:0; padding:.44em 1.15em; font-size:.94em; flex:0 0 auto;');
      add('.media-loading--standalone .media-loading__content > .glass-preload-skip','margin:1em auto 0;');
      var info='.player.glass-player-hud-root .player-info ';
      add(info+'.player-info__values','max-width:75%; justify-content:flex-end; align-items:center; flex-wrap:wrap; font-size:.88em; column-gap:.45em; row-gap:.2em;');
      add(info+'.player-info__values > div','margin:0 !important;');
      add(info+'.value--name','display:none !important;');
      add(info+'.value--stat','order:1; white-space:normal; overflow-wrap:break-word; max-width:100%;');
      add(info+'.value--stat[data-glass-peers] > span,'+info+'.value--speed[data-glass-speed] > span','display:none !important;');
      add(info+'.value--stat[data-glass-peers]::before','content:attr(data-glass-peers-label); font-weight:700;');
      add(info+'.value--stat[data-glass-peers]::after','content:attr(data-glass-peers);');
      add(info+'.value--speed','order:2; white-space:nowrap;');
      add(info+'.value--speed[data-glass-speed]::after','content:attr(data-glass-speed);');
      add(info+'.value--pieces[data-glass-cache]','order:3; white-space:nowrap;');
      add(info+'.player-info__values .value--pieces[data-glass-cache-compact]::before','content:attr(data-glass-cache-compact); font-weight:600;');
      add(info+'.value--size','order:4; flex:0 0 100%; text-align:right;');
      add(info+'.value--size::before','content:attr(data-glass-resolution-label);');
      add(info+'.player-info__time-end span','font-size:.88em;');
      rules.push('@media (max-width:790px), (orientation:portrait){');
      add('.explorer__files','max-width:100% !important;');
      add('.torrent-files .torrent-serial__img','width:7.8em; height:4.5em;');
      add(p+'.player-panel__right','flex:0 1 auto;');
      add(info+'.player-info__values','max-width:66%; font-size:.78em;');
      rules.push('}');
      rules.push(root+'.true--mobile '+p+'.glass-player-details{display:flex !important;}');
      rules.push(root+'.true--mobile '+p+'.glass-player-details-button{min-height:44px !important;}');
      return rules.join('\n');
    }
    // END UNIFIED CONTROLS

    // END PLAYER GLASS

    // One native Main per activity. Keep Lampa's horizontal controllers and card actions.
    var homeModeKey = 'appletv_agnative_home_mode';
    var defaultHomeMode = 'cinema';
    var homeScreens = [],gridScreens=[];

    function getHomeMode(){
      return Lampa.Storage.get(homeModeKey,defaultHomeMode);
    }

    function glassConnected(node){
      if(!node)return false;
      if(typeof node.isConnected==='boolean')return node.isConnected;
      var doc=node.ownerDocument,root=doc&&doc.documentElement;
      return !!(root&&root.contains(node));
    }
    var glassLayoutSupport,glassLayoutSequence=0;
    function glassModernLayout(){
      if(typeof glassLayoutSupport==='boolean')return glassLayoutSupport;
      if(typeof document==='undefined'||!document.body||!document.createElement)return false;
      var box=document.createElement('div'),child=document.createElement('i');
      try{
        box.style.cssText='position:absolute;left:-10000px;top:0;visibility:hidden;display:flex;width:80px;height:1px;overflow:hidden;--glass-probe-unit:7px';
        child.style.cssText='display:block;width:1px;min-width:0;height:1px;flex:0 0 calc((var(--glass-probe-unit) + 3px) * 2)';
        box.appendChild(child);document.body.appendChild(box);
        glassLayoutSupport=child.offsetWidth===20;
      }catch(e){glassLayoutSupport=false;}
      finally{if(box.parentNode)box.parentNode.removeChild(box);}
      return glassLayoutSupport;
    }
    // Only the active cinematic root owns this stylesheet. There are no
    // per-poster observers, query work or duplicated placeholder elements.
    function legacyHomeGeometry(root){
      var sheet=null,key='',id='';
      function release(){
        if(sheet&&sheet.parentNode)sheet.parentNode.removeChild(sheet);
        if(id&&root.getAttribute('data-glass-layout')===id)root.removeAttribute('data-glass-layout');
        sheet=null;key='';
      }
      function size(m,h,foot){
        if(glassModernLayout())return;
        if(!root.ownerDocument||!root.getBoundingClientRect||!m||!(m.width>0&&h>0))return;
        var doc=root.ownerDocument,top=Math.max(0,root.getBoundingClientRect().top||0);
        var available=Math.max(0,h-top-foot),poster=m.width*1.5;
        var next=[available,m.width,m.gap,h].join('|');
        if(sheet&&next===key)return;
        if(!sheet){
          if(!id)id='legacy-'+(++glassLayoutSequence);
          sheet=doc.createElement('style');(doc.head||doc.documentElement).appendChild(sheet);
          root.setAttribute('data-glass-layout',id);
        }
        var sel='body .glass-home[data-glass-layout="'+id+'"]',line=sel+' .items-line .items-line__body ';
        var track=line+'.scroll__body ',card=track+'.card.card';
        function px(n){return n.toFixed(3)+'px';}
        sheet.textContent=[
          sel+'{height:'+px(available)+'!important}',
          sel+'>.scroll{height:'+px(poster+h*.085)+'!important}',
          sel+' .glass-home-info{bottom:'+px(poster+h*.10)+';max-height:'+px(Math.max(0,available-poster-h*.11))+'}',
          card+','+track+'.card-more{width:'+px(m.width)+'!important;flex:0 0 '+px(m.width)+'!important;margin:0 '+px(m.gap)+' 0 0!important}',
          line+'.card.card .card__view{height:'+px(poster)+'!important}',
          line+'.card.card.focus .card__view,'+line+'.card.card.hover .card__view{outline:2px solid white!important;outline-offset:-2px}',
          sel+' .glass-rail-window::before{display:none!important}'
        ].join('\n');key=next;
      }
      return {size:size,release:release};
    }

    function homeCSS(){
      return [
        '.glass-home{position:relative;isolation:isolate;height:calc(100vh - var(--glass-header-reserve,3.8em) - var(--home-foot,0px));--poster-h:calc(var(--poster-w) * 1.5)}',
        '.glass-home-preview{position:fixed;top:0;left:0;right:0;bottom:0;z-index:1;background:#0b0c10;pointer-events:none;overflow:hidden}',
        '.glass-home-art,.glass-home-preview:after{position:absolute;left:0;top:0;width:100%;height:100%;object-fit:cover;object-position:50% 25%;transition:opacity .16s ease}',
        'body .background.glass-home-open > canvas{visibility:hidden!important}',
        'body .background > .glass-backdrop-bridge{display:block!important;position:absolute;top:0;left:0;width:100%;height:100%;object-fit:cover;object-position:50% 25%;z-index:1;pointer-events:none}',
        'body .glass-home-art.glass-reused{animation:none!important}',
        '.glass-home-preview:after{content:"";background:linear-gradient(90deg,rgba(0,0,0,.94),rgba(0,0,0,.62) 34%,transparent 73%),linear-gradient(0deg,#08090c 3%,rgba(8,9,12,.84) 37%,transparent 65%)}',
        '.glass-home-info{position:absolute;left:3vw;bottom:calc(var(--poster-h) + 10vh);width:45%;max-height:calc(100% - var(--poster-h) - 11vh);overflow:hidden;color:white;font-size:2.08vh;line-height:1.3;text-shadow:0 1px 5px #000;pointer-events:none}',
        // Keep the outgoing preview in the native fade even while the canvas is masked.
        // Its opacity follows activity state only, never the artwork load callback.
        '.glass-full-loading .activity:not(.activity--active) .glass-home-info{visibility:visible!important}',
        '.activity:not(.activity--active) .glass-home-info{opacity:0;animation:none!important}',
        'body:not(.no--animation) .activity:not(.activity--active) .glass-home-info{transition:opacity .1s ease-out}',
        '.glass-home .items-line .scroll{overflow-anchor:none}',
        '.glass-home .glass-rail-window.glass-rail-panning{-webkit-transition:none!important;transition:none!important}',
        '.glass-grid-cinema>.scroll{display:none!important}',
        'body.appletv-agnative-topnav .head__navigator.glass-grid-page.focus{outline:2px solid currentColor;outline-offset:2px}',
        'body.appletv-agnative-topnav .glass-grid-explorer .explorer.layer--width{display:flex!important}',
        'body.appletv-agnative-topnav .glass-grid-explorer .explorer__left,body.appletv-agnative-topnav .glass-grid-explorer .explorer__card{display:block!important}',
        'body.appletv-agnative-topnav .glass-grid-explorer .explorer__left{width:27%!important;flex-shrink:0}',
        'body.appletv-agnative-topnav .glass-grid-explorer .explorer__files{width:73%!important;max-width:none!important;margin:0!important;padding:0!important;flex-shrink:0}',
        '.glass-grid-explorer .explorer__files-body>.scroll{display:none!important}',
        '.glass-grid-explorer .glass-home-info{left:2%;width:70%}',
        'body .glass-grid-explorer .glass-home .items-line.glass-current .items-line__head,body .glass-grid-explorer .glass-home .items-line .items-line__body .scroll__content{padding-inline:2%!important}',
        '.glass-home .items-line .glass-rail-window::before{content:"";flex:0 0 calc(var(--glass-rail-base,0) * (var(--poster-w) + var(--poster-space)));pointer-events:none}',
        '.glass-home .glass-rail-status{margin-inline-start:.85em;font-size:.73em;color:#e3e3e3;align-self:center;white-space:nowrap;pointer-events:none}',
        '.glass-home-info--main{left:2vw;inset-inline-start:2vw}',
        '.glass-home-title{font-size:4.7vh;font-weight:700;line-height:1.08;max-height:2.16em;overflow:hidden}',
        '.glass-home-logo{display:block;max-height:15vh;max-width:85%;object-fit:contain;object-position:left bottom}',
        '.glass-home-info>div:not(:first-child){margin-top:.62em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
        '.glass-home-info>div:empty{display:none}',
        '.glass-home-info .glass-home-description{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:3;white-space:normal!important;max-height:3.9em}',
        '.glass-home-info .glass-home-facts{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;white-space:normal!important;max-height:2.6em}',
        '.glass-home-ratings{display:flex;flex-wrap:wrap;gap:.3em .55em}',
        '.glass-home-ratings .full-start__rate,.glass-home-ratings .full-start__pg,.glass-home-ratings .full-start__status{margin:0}',
        '.glass-home>.scroll{position:absolute!important;bottom:0;left:0;width:100%;height:calc(var(--poster-h) + 8.5vh)!important;overflow:hidden!important;touch-action:pan-x}',
        '.glass-home .scroll,.glass-home .scroll__content,.glass-home .scroll__body{mask-image:none!important;-webkit-mask-image:none!important}',
        '.glass-home>.scroll>.scroll__content,.glass-home>.scroll>.scroll__content>.scroll__body{padding:0!important;height:100%!important;transform:none!important;position:relative;overflow:hidden!important}',
        '.glass-home.glass-mouse-drag .glass-current .card,.glass-home.glass-mouse-drag .glass-current .card-more{cursor:grab;user-select:none;-webkit-user-select:none}',
        '.glass-home.glass-dragging .glass-current .card,.glass-home.glass-dragging .glass-current .card-more{cursor:grabbing}',
        '.glass-home .items-line{position:absolute!important;width:100%!important;top:400vh;left:0;padding:0!important;margin:0!important;visibility:hidden!important;pointer-events:none}',
        '.glass-home .items-line.glass-near{top:0}',
        '.glass-home .items-line:not(.glass-current) *{visibility:hidden!important;pointer-events:none!important}',
        '.glass-home .items-line.glass-current{top:0;visibility:visible!important;pointer-events:auto}',
        'body .glass-home .items-line.glass-current .items-line__head{height:5.7vh!important;padding:0 2vw!important;margin:0!important;font-size:2vh!important}',
        'body .glass-home .items-line.glass-current .items-line__title{font-size:2.85vh!important;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
        'body .glass-home .items-line .items-line__head .items-line__more{display:none!important}',
        'body .glass-home .items-line .items-line__body .scroll__content{padding:0 2vw!important;overflow:visible!important}',
        'body .glass-home .items-line .items-line__body .scroll__body{display:flex!important;flex-wrap:nowrap!important;padding:0!important;gap:0!important}',
        'body .glass-home .items-line .items-line__body .scroll__body .card.card,body .glass-home .items-line .items-line__body .scroll__body .card-more{box-sizing:border-box!important;transform:none!important;width:var(--poster-w)!important;flex:0 0 var(--poster-w)!important;margin:0 var(--poster-space) 0 0!important;padding:0!important}',
        'body .glass-home .items-line .items-line__body .card.card .card__view{height:var(--poster-h)!important;padding:0!important;opacity:1!important;transform:none!important;clip-path:none!important;-webkit-clip-path:none!important;border-radius:1.2vh!important;overflow:hidden!important}',
        'body .glass-home .items-line .card .card__view img{border-radius:0!important}',
        'body .glass-home .items-line .card .card__view:before,body .glass-home .items-line .card .card__view:after,.glass-home .card__age,.glass-home .card__title,.glass-home .card__quality,.glass-home .card__vote,.glass-home .card__type{display:none!important}',
        'body .glass-home .items-line .items-line__body .card.card.focus .card__view,body .glass-home .items-line .items-line__body .card.card.hover .card__view{box-shadow:0 0 0 .32vh white,0 0 1.3vh #ffffff55!important}',
        'body[data-glass-opt-card-motion="ultra"] .glass-home .glass-current.glass-step{animation:none!important}',
        'body[data-glass-opt-ui-motion="ultra"] .glass-home-info,body[data-glass-opt-ui-motion="ultra"] .glass-home-art{animation:none!important;transition:none!important}',
        'body[data-glass-opt-shadows="off"] .glass-home-info{text-shadow:none!important}',
        'body[data-glass-opt-shadows="off"] .glass-home .items-line .items-line__body .card.card .card__view{box-shadow:none!important}',
        'body.appletv-agnative-topnav .glass-poster-progress{position:absolute;left:5%;right:5%;bottom:3%;height:4px;border-radius:4px;background:rgba(0,0,0,.72);z-index:8;pointer-events:none}',
        'body.appletv-agnative-topnav .glass-poster-progress-fill{height:100%;border-radius:4px;background:white}',
        // Reuse the stock Watched overlay. Keep its positioning, text dimensions,
        // transition and episode list; only remove its backing and duplicate scale.
        'body.appletv-agnative-topnav .card.glass-poster-progress-active .card-watched{background:transparent!important;border-color:transparent!important;box-shadow:none!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important}',
        'body.appletv-agnative-topnav .card.glass-poster-progress-active .card-watched .time-line{display:none!important}',
        'body.appletv-agnative-topnav .card.glass-poster-progress-active .card-watched .card-watched__item>span.glass-poster-native-caption{color:white!important;text-shadow:-1px 0 #000,1px 0 #000,0 -1px #000,0 1px #000!important}',
        'body.appletv-agnative-topnav .card.glass-poster-progress-active .card-watched .glass-poster-native-caption-missing{visibility:hidden!important}',
        'body.appletv-agnative-topnav .card.glass-poster-progress-active .card-watched:not(.glass-poster-native-fallback)~.glass-poster-native-fallback{display:none!important}',
        '@media(hover:hover){body.appletv-agnative-topnav .card.glass-poster-progress-active:hover .card-watched{opacity:1!important;transform:translateY(0) scale(1)!important;transition:opacity .32s ease 1s,transform .14s ease-out!important}}',
        '@keyframes glassRowIn{from{opacity:0;transform:translateY(var(--row-enter))}to{opacity:1;transform:translateY(0)}}',
        '@keyframes glassHomeFade{from{opacity:0}to{opacity:1}}',
        'body:not(.no--animation) .glass-home .glass-current.glass-step{animation:glassRowIn .21s ease-out both}',
        'body:not(.no--animation) .glass-home-art,body:not(.no--animation) .glass-home-info{animation:glassHomeFade .2s ease-out}',
        '@media(max-aspect-ratio:3/2){.glass-home-info{width:63%;font-size:1.9vh}.glass-home-logo{max-height:12vh}}',
        '@media(prefers-reduced-motion:reduce){.glass-home *{animation:none!important}.glass-home-info{transition:none!important}}'
      ].join('\n');
    }

    // Resolve only rows whose stock More button opens a paginated category_full.
    // The native API owns routing, language, account/profile, filtering and cache.
    function homeRowFeed(line,page){
      var data=line&&line.data,api=Lampa.Api;
      if(!data||!page||page.component!=='main'&&page.component!=='category'||
         !api||typeof api.list!=='function'||!Array.isArray(data.results)||!data.results.length||
         data.glass_continue_mixed||data.nomore||data.row_name&&/^(continue_watch|shots(?:_|$))/.test(data.row_name))return null;
      var source=data.source,url=data.url;
      if(source!=='cub'&&source!=='tmdb'||typeof url!=='string'||url.length>600||
         /(?:^|[?&])(?:page|api_key|email|token|key)=/i.test(url))return null;
      // Only methods produced by CUB/TMDB main/category/keyword builders;
      // external links, person credits, local rows and search are not guessed.
      var cub=/^(?:top\/(?:fire|hundred)\/(?:movie|tv)|collections\/\d+|\?(?:(?:cat=(?:movie|tv|anime)?|sort=(?:now_playing|latest|top|airing|now)|genre=[\d,]+|airdate=[\d-]+|vote=[\d-]+|uhd=true)&?)+)$/;
      var tmdb=/^(?:(?:movie|tv)\/(?:popular|top_rated|upcoming|now_playing|airing_today|on_the_air)|trending\/(?:movie|tv)\/(?:day|week)|discover\/(?:movie|tv))(?:\?(?:(?:with_genres|with_keywords|with_original_language|with_release_type|release_date\.(?:lte|gte)|primary_release_date\.(?:lte|gte)|first_air_date\.(?:lte|gte)|primary_release_year|first_air_date_year|sort_by|vote_average\.(?:lte|gte))=[\w.,|%+-]+&?)+)?$/;
      if(!(source==='cub'?cub:tmdb).test(url))return null;
      function int(v){return (typeof v==='number'||typeof v==='string'&&/^\d+$/.test(v))&&isFinite(+v)&&+v>=1&&Math.floor(+v)===+v?+v:0;}
      var provider=api.sources&&api.sources[source],get=provider&&typeof provider.get==='function'?provider.get:null;
      // Some builds expose only list(), which omits the private title filter.
      // In an active parental profile, end the carousel at the original batch instead of
      // introducing differently filtered cards into the home screen.
      function restricted(){
        try{
          if(Lampa.ParentalControl&&typeof Lampa.ParentalControl.enabled==='function'&&Lampa.ParentalControl.enabled())return true;
          var permit=Lampa.Account&&Lampa.Account.Permit;
          if(permit&&(permit.child||permit.child_small))return true;
          return !!(Lampa.Storage&&Lampa.Storage.field&&Lampa.Storage.field('parental_control'));
        }catch(e){return true;}
      }
      if(!get&&restricted())return null;
      var current=int(data.page)||1,total=int(data.total_pages);
      if(source==='tmdb')total=Math.min(total,500);
      if(!total||current>=total)return null;
      // The first complete batch is already in data.results (native line.view
      // materializes only a window). Preserve the stock route's filters exactly.
      var base={source:source,url:url,component:'category_full',genres:(page.component==='category'?page.genres:data.genres)||'',
        keywords:data.keywords||'',companies:data.companies||'',query:data.query||'',filter:data.filter||'',title:data.title||''};
      // Direct category/main requests inherit filters from the active page.
      // The separate keyword/collection builders explicitly construct their
      // own query and do not receive the parent page's extra filters.
      var direct=page.source===source&&!/^collections\//.test(url)&&!/(?:[?&])with_keywords=/.test(url);
      if(direct){
        ['genres','keywords','companies','query','filter','watch_region','watch_providers','networks','sort_by','orig_lang','langs'].forEach(function(key){
          if(!base[key]&&page[key])base[key]=page[key];
        });
      }
      if(base.filter&&typeof base.filter==='object')base.filter=Object.assign({},base.filter);
      var wide=data.results.every(function(card){return card&&card.params&&card.params.style&&card.params.style.name==='wide';});
      var startPage=current+1;
      function load(number,onSuccess,onError){
        var settled=false,cancel=function(){settled=true;};
        function fail(reason){if(!settled){settled=true;onError(reason);}}
        function transport(error){
          var status=error&&error.status;
          var reason=typeof status==='number'&&status>=400&&status<=599&&Math.floor(status)===status?'http'+status:
            error&&error.statusText==='timeout'?'timeout':'unknown';
          fail(reason); // no URLs, raw messages, account identifiers or request objects
        }
        if(!int(number)||number<startPage||number>total||!get&&restricted()){fail();return cancel;}
        var params=Object.assign({},base,{page:+number});
        if(base.filter&&typeof base.filter==='object')params.filter=Object.assign({},base.filter);
        try{
          var complete=function(result){
            if(settled)return;
            if(!get&&restricted())return fail();
            if(!result||!Array.isArray(result.results))return fail('invalid');
            // TMDB list may advance params.page after a wholly filtered page.
            var actual=int(result.page)||int(params.page),max=int(result.total_pages);
            if(!result.results.length&&(result.total_pages===0||result.total_pages==='0')){
              settled=true;onSuccess({cards:[],more:false,page:number,nextPage:number+1});return;
            }
            if(source==='tmdb')max=Math.min(max,500);
            if(!actual||actual<number||!max||actual>total&&actual>max)return fail('invalid');
            total=max;
            settled=true;
            var cards=wide?result.results.map(function(card){
              if(!card||card.params&&card.params.style)return card;
              return Object.assign({},card,{params:Object.assign({},card.params||{},{style:{name:'wide'}})});
            }):result.results;
            onSuccess({cards:cards,more:actual<max,page:actual,nextPage:actual+1});
          };
          // TMDB.get is publicly exported and applies exactly the same title
          // and released-content filters as the original catalog row.
          if(get)get.call(provider,url,params,complete,transport,{life:60*24*2});
          else api.list(params,complete,transport);
        }catch(e){if(!settled)fail();}
        // Stock list uses a shared Request. Never clear or abort other
        // screens; invalidate just this consumer's delivery.
        return cancel;
      }
      return {startPage:startPage,load:load};
    }

    function homeMetrics(width,height){
      var count = Math.max(4,Math.min(24,Math.round(7 * width / height * 9 / 16)));
      var gap = height * .013;
      return {count:count, gap:gap, width:(width * .96 - gap * (count - 1)) / count};
    }

    var homeMovieQuality = null;
    var movieResolutions = [
      ['8K',/(?:\b8[kк](?![a-zа-я])|\b4320p?\b)/i],
      ['4K',/(?:\b4[kк](?![a-zа-я])|\b2160p?\b|\bUHD\b)/i],
      ['1440p',/\b(?:1440p?|QHD)\b/i],
      ['2K',/\b2[kк](?![a-zа-я])/i],
      ['Full HD',/\b(?:full[ ._-]?hd|fhd|1080[pi]?)\b/i],
      ['HD',/\b(?:hd|720[pi]?)\b/i],
      ['SD',/\b(?:sd|480[pi]?|576[pi]?)\b/i]
    ];

    function formatMovieQuality(data,more,remembered){
      more=more || {};
      var values=[more.release_quality,data.release_quality,more.quality,data.quality,remembered].filter(function(value){
        return typeof value==='string' && value.trim();
      });
      if(!values.length)return '';
      for(var i=0;i<movieResolutions.length;i++){
        var format=movieResolutions[i];
        if(values.some(function(value){return format[1].test(value);}))return format[0];
      }
      var release=values[0].trim();
      if(/^web[ ._-]?(?:dl(?:rip)?|rip)?$/i.test(release))return getUiLang()==='ru'?'Веб-релиз':'Web release';
      if(/^(?:blu[ ._-]?ray|bdrip|bdremux|brrip)$/i.test(release))return 'Blu-ray';
      if(/^(?:hdcam|cam(?:rip)?|ts|telesync)$/i.test(release))return getUiLang()==='ru'?'Запись из зала':'Cinema recording';
      return release;
    }

    function showFullMovieQuality(e){
      var movie=e.data && e.data.movie;
      if(!movie || movie.adult || logoTypeOf(movie)!=='movie')return;
      var host=e.body && (e.body.nodeType===1 ? e.body : e.body[0]);
      var details=host && host.querySelector('.full-start-new__details');
      if(!details || details.querySelector('.glass-full-quality'))return;
      var id=logoIdOf(movie);
      var selected=id && homeMovieQuality && homeMovieQuality.id===id ? homeMovieQuality : null;
      var quality=formatMovieQuality(movie,null,selected && selected.quality);
      if(!quality)return;
      if(selected)selected.quality=quality;
      var prefix=langText('player_quality','Quality')+':';
      var label=prefix+' '+quality;
      var native=null;
      for(var i=0;i<details.children.length;i++){
        var child=details.children[i];
        if(child.textContent.trim().indexOf(prefix)===0){native=child;break;}
      }
      if(native && native.textContent===label)return;
      var badge=document.createElement('span');
      badge.style.display='none';
      badge.className='glass-full-quality';
      badge.textContent=label;
      if(native){
        native.classList.add('glass-native-quality');
        details.insertBefore(badge,native);
      }else{
        if(details.children.length){
          var separator=document.createElement('span');
          separator.style.display='none';
          separator.className='full-start-new__split glass-quality-separator';
          separator.textContent='●';
          details.appendChild(separator);
        }
        details.appendChild(badge);
      }
    }

    function homeFields(data,more,type,rememberedQuality){
      more = more || {};
      var tmdb=Lampa.TMDB || {}, utils=Lampa.Utils || {};
      var countries = more.production_countries || data.production_countries;
      if(!Array.isArray(countries) || !countries.length){
        var origins=more.origin_country || data.origin_country;
        countries=Array.isArray(origins) ? origins.map(function(code){return {iso_3166_1:code,name:code};}) : [];
      }
      var source=Lampa.Api && Lampa.Api.sources && Lampa.Api.sources.tmdb;
      var countryApi=source && typeof source.parseCountries==='function' ? source : tmdb;
      var country = typeof countryApi.parseCountries==='function' ?
        countryApi.parseCountries({production_countries:countries}) : countries.map(function(c){
          var code=String(c.iso_3166_1 || '').toLowerCase();
          return /^[a-z]{2}$/.test(code) ? langText('country_'+code,c.name) : c.name;
        });
      var year = String(more.release_date || more.first_air_date || data.release_date || data.first_air_date || '').slice(0,4);
      var genres = getGenreNames(more);
      var duration = more.runtime || data.runtime;
      var series=type==='tv' || (!type && (more.first_air_date || data.first_air_date || more.number_of_seasons || data.number_of_seasons));
      var seasonData=Array.isArray(more.seasons)?more:data;
      var seasons = utils.countSeasons && Array.isArray(seasonData.seasons) ?
        utils.countSeasons(seasonData) : more.number_of_seasons || data.number_of_seasons;
      var episodes = more.number_of_episodes || data.number_of_episodes;
      var quality = !series && formatMovieQuality(data,more,rememberedQuality);
      var badges=[];
      function rating(value,label) {
        var number=parseFloat(value);
        if(number>0)badges.push([number>=10 ? '10' : label==='TMDB' ? number.toFixed(1) : String(value),label]);
      }
      rating(more.vote_average==null ? data.vote_average : more.vote_average,'TMDB');
      rating(more.imdb_rating || data.imdb_rating,'IMDB');
      rating(more.kp_rating || data.kp_rating,'KP');
      var age=tmdb.parsePG && tmdb.parsePG({
        restrict:more.restrict || data.restrict,
        release_dates:more.release_dates || data.release_dates,
        content_ratings:more.content_ratings || data.content_ratings
      });
      var status=series && (more.status || data.status);
      genres=(genres.length ? genres : getGenreNames(data)).slice(0,5).map(function(name){
        return name.charAt(0).toUpperCase()+name.slice(1);
      });
      return {
        caption:[year,country.slice(0,5).join(' | ')].filter(Boolean).join(', '),
        badges:badges,
        age:age || more.pg || data.pg || data.age_rating || data.certification,
        quality:quality,
        status:status && langText('tv_status_'+status.toLowerCase().replace(/ /g,'_'),status),
        description:more.overview || data.overview || '',
        facts:[duration>0 && utils.secondsToTime && utils.secondsToTime(duration*60,true),
          seasons && langText('title_seasons','Seasons')+': '+seasons,
          episodes && langText('title_episodes','Episodes')+': '+episodes,
          genres.join(' | '),quality && langText('player_quality','Quality')+': '+quality].filter(Boolean).join('  •  ')
      };
    }

    // CUB.list has only a shared clear(): keep one old + one current request and at most one waiting URL.
    var cubPreviewRunning=[],cubPreviewNext=null;
    function cubPreviewDetails(cub,path,done,fail){
      var all=cubPreviewRunning.concat(cubPreviewNext||[]),job,waiter={done:done,fail:fail};
      for(var i=0;i<all.length;i++)if(all[i].cub===cub&&all[i].path===path){job=all[i];break;}
      if(!job){
        job={cub:cub,path:path,wait:[],start:start};
        if(cubPreviewNext)cubPreviewNext.wait.length=0;
        cubPreviewNext=job;
      }
      job.wait.push(waiter);
      if(cubPreviewNext===job&&cubPreviewRunning.length<2)job.start();
      function start(){
        cubPreviewNext=null;cubPreviewRunning.push(job);
        var ended=false;
        // A shared native clear can suppress both callbacks. Native requests normally time out by 30s.
        var timer=setTimeout(function(){finish(null,true);},31000);
        function finish(value,error){
          if(ended)return;ended=true;clearTimeout(timer);
          cubPreviewRunning.splice(cubPreviewRunning.indexOf(job),1);
          var wait=job.wait.splice(0);
          try{wait.forEach(function(w){var cb=error?w.fail:w.done;if(cb)cb(value);});}
          finally{if(cubPreviewNext&&cubPreviewRunning.length<2)cubPreviewNext.start();}
        }
        try{cub.list({url:path},function(v){finish(v,false);},function(e){finish(e,true);});}
        catch(e){finish(e,true);}
      }
      return {clear:function(){
        var n=job.wait.indexOf(waiter);if(n>=0)job.wait.splice(n,1);
        if(cubPreviewNext===job&&!job.wait.length)cubPreviewNext=null;
      }};
    }
    function requestHomeDetails(source,type,id,lang,done,fail) {
      var path=type+'/'+id+'?language='+encodeURIComponent(lang)+'&append_to_response='+(type==='movie'?'release_dates':'content_ratings');
      var cub=Lampa.Api && Lampa.Api.sources && Lampa.Api.sources.cub;
      if(source==='cub'&&cub&&typeof cub.list==='function'){
        return cubPreviewDetails(cub,artworkApiQuery('3/'+path),done,fail);
      }
      if(!Lampa.Reguest)return null;
      var request=new Lampa.Reguest();
      request.native(artworkApiUrl(path),done,fail,false,{timeout:5000,dataType:'json'});
      return request;
    }

    function homePreview(root,isMain){
      var panel = document.createElement('div'), info = document.createElement('div');
      panel.className='glass-home-preview';
      info.className=isMain?'glass-home-info glass-home-info--main':'glass-home-info';
      var layer=document.querySelector && document.querySelector('.background');
      if(layer) layer.appendChild(panel);
      else root.insertBefore(panel,root.firstChild);
      root.insertBefore(info,root.firstChild);
      function visible(on){
        if(!layer) return;
        panel.style.display=on?'block':'none';
        layer.classList.toggle('glass-home-open',on);
      }
      var selected, revision=0, timer, titleTimer, request, cancel, cancelLookup, cache={}, keys=[], reloadArt;
      function refreshBackdrop(){
        panel.textContent='';
        if(reloadArt)reloadArt();
      }
      function stop(){
        revision++;
        clearTimeout(titleTimer);
        clearTimeout(timer);
        selected=reloadArt=null;
        if(typeof cancelLookup==='function')cancelLookup();
        cancelLookup=null;
        if(cancel) cancel();
        if(request && request.clear) try{request.clear();}catch(err){reportGlassIssue('homeCancel',err);}
        cancel=request=null;
      }
      function show(data){
        if(!data || selected===data) return;
        stop();
        selected=data;
        visible(true);
        var stamp=revision;
        function current(){return revision===stamp && pluginEnabled() && document.body.contains(root);}
        var type=logoTypeOf(data), id=logoIdOf(data), lang=Lampa.Storage.field('tmdb_lang') || getUiLang();
        var source=data.source || Lampa.Storage.field('source');
        var key=[source,type,id,lang].join('/');
        var title=data.title || data.name || data.original_title || '';
        info.innerHTML='<div class="glass-home-title"></div><div></div><div class="glass-home-ratings"></div><div class="glass-home-description"></div><div class="glass-home-facts"></div>';
        var nodes=info.children;
        var titleDone=false;
        function fallbackTitle(){
          if(titleDone || !current()) return;
          titleDone=true;
          clearTimeout(titleTimer);
          nodes[0].textContent=title;
        }
        if(!id || !type || data.adult) nodes[0].textContent=title;
        function update(details){
          var previous=homeMovieQuality && homeMovieQuality.owner===root && homeMovieQuality.id===id;
          var fields=homeFields(data,details,type,previous && homeMovieQuality.quality);
          homeMovieQuality=id && type==='movie' && !data.adult ? {owner:root,id:id,quality:fields.quality} : null;
          nodes[1].textContent=fields.caption;
          nodes[2].textContent='';
          fields.badges.forEach(function(rating){
            var badge=document.createElement('div'), value=document.createElement('div'), label=document.createElement('div');
            badge.className='full-start__rate';
            value.textContent=rating[0];label.textContent=rating[1];
            if(rating[1]==='KP'){badge.className+=' rate--kp';syncKpLabel(label,russianKpLabel());}
            badge.appendChild(value);badge.appendChild(label);nodes[2].appendChild(badge);
          });
          [[fields.age,'full-start__pg'],[fields.status,'full-start__status']].forEach(function(field){
            if(!field[0])return;
            var badge=document.createElement('div');badge.className=field[1];badge.textContent=field[0];nodes[2].appendChild(badge);
          });
          nodes[3].textContent=fields.description;
          nodes[4].textContent=fields.facts;
        }
        update(cache[key]);
        var useArt=data.backdrop_path && !data.adult && Lampa.Storage.field('background') && !Lampa.Storage.field('light_version');
        var requested=false;
        reloadArt=function(){
          if(!useArt || !current())return;
          requested=true;
          showHomeBackdrop(panel,data,current);
        };
        if(!useArt)panel.textContent='';
        else if(matchingBackdrop(data))reloadArt();
        timer=setTimeout(function(){
          if(!current()) return;
          try {
            if(!requested)reloadArt();
            if(!id || !type || data.adult) return;
            titleTimer=setTimeout(fallbackTitle,1600);
            cancelLookup=fetchLogo(id,type,function(logos,reason,ruTitle){
              if(!current()) return;
              if(ruTitle){
                title=ruTitle;
                if(titleDone&&!nodes[0].children.length)nodes[0].textContent=title;
              }
              if(titleDone) return;
              if(!logos || !logos.length) return fallbackTitle();
              var logo=new Image(); logo.className='glass-home-logo'; logo.alt=title;
              cancel=renderLogo(logo,logos,function(){return current() && !titleDone;},function(){
                if(!current() || titleDone) return;
                titleDone=true;
                clearTimeout(titleTimer);
                nodes[0].style.maxHeight='none';
                nodes[0].appendChild(logo);
              },fallbackTitle,'w500');
            },null,title);
            if(cache[key]) return;
            request=requestHomeDetails(source,type,id,lang,function(m){
              if(!current() || !m || String(m.id)!==String(id)) return;
              if(keys.length>=60) delete cache[keys.shift()];
              keys.push(key);
              cache[key]=m;
              update(m);
            },function(){});
          }catch(err){fallbackTitle();reportGlassIssue('homePreview',err,data);}
        },180);
      }
      function pause(){stop();visible(false);}
      return {show:show,stop:pause,refreshBackdrop:refreshBackdrop,destroy:function(){
        stop();
        if(homeMovieQuality && homeMovieQuality.owner===root)homeMovieQuality=null;
        if(panel.style.display!=='none') visible(false);
        panel.remove();info.remove();
      }};
    }

    // Mouse-only swipe: translate distance into native row navigation steps.
    // Keep temporary window handlers only for the lifetime of a pressed button.
    function bindHomeMouseDrag(root,getLine){
      var gesture=null, suppressUntil=0, enabled=false;
      function stopEvent(e){e.preventDefault();e.stopImmediatePropagation();}
      function cancel(){
        if(gesture && gesture.moved)suppressUntil=Date.now()+500;
        gesture=null;
        root.classList.remove('glass-dragging');
        window.removeEventListener('mousemove',move,true);
        window.removeEventListener('mouseup',up,true);
        window.removeEventListener('blur',cancel);
        window.removeEventListener('mouseenter',hover,true);
        window.removeEventListener('mouseover',hover,true);
        window.removeEventListener('mouseleave',hover,true);
        window.removeEventListener('mouseout',hover,true);
      }
      function hover(e){if(gesture && gesture.moved && e.target && e.target.nodeType && root.contains(e.target))e.stopImmediatePropagation();}
      function down(e){
        suppressUntil=0;
        var line=getLine(), card=e.target.closest && e.target.closest('.card,.card-more');
        if(e.button!==0 || !line || !line.wheel || !card || !line.html.contains(card))return;
        if(gesture)cancel();
        suppressUntil=0;
        gesture={line:line,x:e.clientX,y:e.clientY,last:e.clientX,moved:false,stride:Math.max(32,(card.offsetWidth||120)*.75)};
        // A real click still reaches Lampa. Avoid selection, native img drag
        // and its long-press timer while the left button is held.
        stopEvent(e);
        window.addEventListener('mousemove',move,true);
        window.addEventListener('mouseup',up,true);
        window.addEventListener('blur',cancel);
        window.addEventListener('mouseenter',hover,true);
        window.addEventListener('mouseover',hover,true);
        window.addEventListener('mouseleave',hover,true);
        window.addEventListener('mouseout',hover,true);
      }
      function move(e){
        if(!gesture)return;
        if(e.buttons===0 || getLine()!==gesture.line){cancel();return;}
        var g=gesture, dx=e.clientX-g.x,dy=e.clientY-g.y;
        if(!g.moved){
          if(Math.abs(dx)<9 && Math.abs(dy)<9)return;
          g.moved=true;
          root.classList.add('glass-dragging');
          if(Math.abs(dy)>Math.abs(dx)){g.vertical=true;}
        }
        stopEvent(e);
        if(g.vertical)return;
        var delta=e.clientX-g.last;
        var steps=Math.min(8,Math.floor(Math.abs(delta)/g.stride));
        var step=delta<0?1:-1;
        while(steps-- && gesture===g){
          g.last-=step*g.stride;
          g.line.wheel(step);
        }
      }
      function up(e){if(!gesture || e.button!==0)return;if(gesture.moved)stopEvent(e);cancel();}
      function click(e){if(suppressUntil>Date.now() && e.detail!==0){suppressUntil=0;stopEvent(e);}}
      function dragstart(e){if(gesture)stopEvent(e);}
      function sync(on){
        if(on===enabled)return;
        enabled=on;
        root.classList.toggle('glass-mouse-drag',on);
        if(on){
          root.addEventListener('mousedown',down,true);
          root.addEventListener('click',click,true);
          root.addEventListener('dragstart',dragstart,true);
        }else{
          cancel();
          root.removeEventListener('mousedown',down,true);
          root.removeEventListener('click',click,true);
          root.removeEventListener('dragstart',dragstart,true);
          suppressUntil=0;
        }
      }
      return {sync:sync,cancel:cancel};
    }

    // One bounded window of native Cards. Keep only the catalogue records behind it:
    // no hidden image elements or synthetic "More" tile.
    function homeCarousel(page,active,gridOptions){
      var states=[],slot=null,queued=null,dead=false;
      var map=Lampa.Maker&&Lampa.Maker.map&&Lampa.Maker.map('Line');
      function find(line){return states.find(function(s){return s.line===line;});}
      function count(){return (gridOptions&&gridOptions.metrics?gridOptions.metrics():homeMetrics(window.innerWidth,window.innerHeight)).count;}
      function profileBudget(){
        var mode=typeof getPerfMode==='function'?getPerfMode():'min';
        if(mode==='custom')mode=Lampa.Storage.get(graphicsKey('base'),'common');
        return mode==='max'?25:mode==='common'?20:13;
      }
      var budget=profileBudget(),previousStride=0;
      function cap(){return Math.max(budget,count());}
      function own(l){return Lampa.Controller&&Lampa.Controller.own&&Lampa.Controller.own(l);}
      function node(item){return item&&item.render(true);}
      function visible(l){if(Lampa.Layer&&Lampa.Layer.visible)Lampa.Layer.visible(l.scroll.render(true));}
      function note(s,text){
        if(!text){if(s.note){s.note.remove();s.note=null;}return;}
        if(!s.note){var head=s.line.html.querySelector('.items-line__head');if(!head)return;
          s.note=document.createElement('span');s.note.className='glass-rail-status';s.note.setAttribute('role','status');head.appendChild(s.note);}
        if(s.note.textContent!==text)s.note.textContent=text;
      }
      function key(c,s){
        var kind=c&&logoTypeOf(c);
        return c&&kind&&c.id!=null&&c.id!==''?JSON.stringify([String(c.source||s.source),kind,String(c.id)]):'';
      }
      function discard(l,item){
        if(!item)return;
        var el=node(item);
        if(own(l)&&typeof Navigator!=='undefined'&&Navigator.remove)Navigator.remove(el);
        if(item.destroy)item.destroy();else if(el)el.remove();
      }
      function append(s,index,front){
        var l=s.line,items=l.items,n=items.length;
        l.emit('createAndAppend',s.data[index]);
        if(items.length!==n+1)return false;
        if(front&&n){var item=items.pop();l.scroll.body(true).insertBefore(node(item),node(items[0]));items.unshift(item);}
        return true;
      }
      // A CSS flex spacer keeps surviving Cards at the same track coordinates. Do not
      // call Scroll.shift during discrete navigation: it snaps to the queued end of the animation.
      function stride(){var m=gridOptions&&gridOptions.metrics?gridOptions.metrics():homeMetrics(window.innerWidth,window.innerHeight);return m.width+m.gap;}
      function offset(s,base){
        var style=s.track.style;
        if(!s.legacy){style.setProperty('--glass-rail-base',String(base));return;}
        var key='padding-left';
        if(s.written===undefined){s.savedPad=style.getPropertyValue(key);s.savedPriority=style.getPropertyPriority(key);}
        style.setProperty(key,(base*stride())+'px','important');
        s.written=style.getPropertyValue(key);s.priority=style.getPropertyPriority(key);
      }
      function clearOffset(s){
        var style=s.track.style,key='padding-left';
        if(!s.legacy){style.removeProperty('--glass-rail-base');return;}
        if(s.written===undefined||style.getPropertyValue(key)!==s.written||style.getPropertyPriority(key)!==s.priority)return;
        if(s.savedPad)style.setProperty(key,s.savedPad,s.savedPriority);else style.removeProperty(key);
      }
      function setBase(s,previous){
        if(previous===s.base)return;
        if(s.free||s.panning)s.line.scroll.shift((previous-s.base)*stride());
        else offset(s,s.base);
      }
      // A raw swipe can pan independently of focus. Keep its track bounded to the live
      // cards; Lampa itself clamps touch movement to 30,000px on its TV scroll path.
      function pan(line,on){
        var s=find(line);if(!s)return;
        if(on){s.touch=true;s.panAt=null;s.panDir=0;s.want=null;s.panIntent=false;
          s.panRetry=!!s.retry&&(!s.failedAt||Date.now()-s.failedAt>=1400);}
        if(s.free){if(on)beginPan(s);return;}
        if(!!s.panning===on)return;
        s.panning=on;s.track.classList[on?'add':'remove']('glass-rail-panning');
        if(s.base){offset(s,on?0:s.base);s.line.scroll.shift((on?-1:1)*s.base*stride());}
        if(on)beginPan(s);
      }
      // Scroll.vieport() is Lampa's native API (the spelling is intentional).
      // On touch devices onScroll reports physical scrollLeft during the gesture AND
      // its inertia. TV Scroll instead uses a negative transform and only emits on
      // touchend, so mountHome also forwards its actual touchmove events.
      function panViewport(s){
        var scroll=s.line.scroll,v=scroll.vieport&&scroll.vieport();
        if(!v||!(v.content>0))return null;
        var step=stride(),p=s.free?v.position:Math.abs(v.position);
        if(!s.free&&!s.panning)p-=s.base*step;
        if(!(step>0&&isFinite(p)))return null;
        return {step:step,p:Math.max(0,Math.min(p,Math.max(0,s.line.items.length*step-v.content+step))),width:v.content};
      }
      function beginPan(s){var v=panViewport(s);if(v)s.panAt=s.base*v.step+v.p;}
      function panFill(s,v,dir,request){
        var l=s.line,items=l.items;
        if(!items.length||s.moving||!active(l))return false;
        var left=dir<0&&s.base>0&&v.p<=v.step*2;
        var right=dir>0&&items.length*v.step-v.p-v.width<=v.step*2;
        if(!left&&!right)return false;
        var previous=s.base,added=0,limit=cap(),ref=items[l.active];
        // Never evict a partially visible poster. Retain one card outside the
        // viewport when possible; otherwise stop until the next movement.
        var off=left?Math.max(0,items.length-Math.ceil((v.p+v.width)/v.step)-1):Math.max(0,Math.floor(v.p/v.step)-1);
        s.moving=true;
        try{
          while(added<3){
            var prepend=left&&s.base>0,tail=right&&s.base+items.length<s.data.length;
            if(!prepend&&!tail)break;
            if(items.length>=limit){
              if(off<=0)break;
              var kicked=prepend?items.pop():items.shift();
              if(!prepend)s.base++;
              discard(l,kicked);off--;
            }
            if(prepend){if(!append(s,s.base-1,true))break;s.base--;}
            else if(!append(s,s.base+items.length,false))break;
            added++;
          }
          var index=items.indexOf(ref);
          // Keep the selected object whenever it survives. A distant evicted
          // object cannot remain in a bounded window: retain a visible resume
          // anchor in the native line, without firing any hover/focus events.
          if(index<0&&items.length){
            index=Math.max(0,Math.min(items.length-1,Math.floor(v.p/v.step)+previous-s.base));
            l.last=node(items[index]);s.lastPos=s.base+index;
          }
          l.active=Math.max(0,index);
          if(previous!==s.base){
            if(s.free){
              // Native Scroll's private position may be stale in a network reply.
              // Use the physical position read before the DOM mutation, not shift().
              l.scroll.render(true).scrollLeft=Math.max(0,v.p+(previous-s.base)*v.step);
            }else setBase(s,previous);
          }
          if(added)visible(l);
        }finally{s.moving=false;}
        // Load only from new horizontal user movement, never recursively from a
        // network response or from our own compensating scroll event.
        if(request&&right&&s.base+items.length>=s.data.length){
          var retry=s.panRetry;s.panRetry=false;load(s,retry);
        }
        return added>0;
      }
      function panScroll(s,intent){
        if(!s.touch||s.gone||dead||!active(s.line)||s.moving)return false;
        var v=panViewport(s);if(!v)return false;
        var at=s.base*v.step+v.p,delta=s.panAt===null?0:at-s.panAt;
        s.panAt=at;
        // A gesture at an already-clamped edge can have no native scroll event.
        // Consume its first horizontal intent once. Compensating events have
        // the same logical offset (allow rounding on older WebViews).
        var dir=Math.abs(delta)>1.5?(delta>0?1:-1):0;
        if(!dir&&intent&&!s.panIntent)dir=intent;
        if(dir||intent)s.panIntent=true;
        if(!dir)return false;
        s.panDir=dir;
        return panFill(s,v,dir,true);
      }
      function panMove(line,dir){
        var s=find(line);
        if(s&&(!s.free||!s.panIntent))panScroll(s,dir);
      }
      function extend(s,dir){
        var l=s.line,items=l.items,ref=items[l.active],w=count(),pad=Math.ceil(w/2)+1,limit=Math.max(budget,w);
        if(!ref||s.moving)return;
        var left=dir<0&&s.base>0&&l.active<=pad;
        var right=dir>=0&&s.base+items.length<s.data.length&&items.length-l.active<=pad+1;
        if(!left&&!right)return;
        s.moving=true;
        try{
          var previous=s.base,added=0;
          // Evict before building: no temporary overshoot (including fast key repeat).
          while(added<3){
            var prepend=left&&s.base>0,tail=right&&s.base+items.length<s.data.length;
            if(!prepend&&!tail)break;
            if(items.length>=limit){
              if(prepend&&items[items.length-1]!==ref)discard(l,items.pop());
              else if(tail&&items[0]!==ref){discard(l,items.shift());s.base++;}
              else break;
            }
            if(prepend){if(!append(s,s.base-1,true))break;s.base--;}
            else if(!append(s,s.base+items.length,false))break;
            added++;
          }
          l.active=items.indexOf(ref);
          setBase(s,previous);
          if(added)visible(l);
          return added>0;
        }finally{s.moving=false;}
      }
      function focus(s,at){
        var l=s.line,item=l.items[at-s.base];
        if(!item||!own(l)||!active(l))return false;
        Lampa.Controller.collectionFocus(node(item),l.scroll.render(true));return true;
      }
      function drain(){var q=queued;queued=null;if(q&&!dead&&active(q.s.line)&&!q.s.gone)
        load(q.s,q.s.want!==null||q.swipe&&q.s.touch&&q.s.panDir>0);}
      function load(s,explicit){
        var l=s.line;
        if(dead||s.gone||!active(l)||!s.feed||s.end||s.retry&&!explicit)return;
        if(s.flight&&s.flight.epoch===s.epoch)return;
        if(slot){queued={s:s,swipe:!!(explicit&&s.touch||queued&&queued.s===s&&queued.swipe)};
          if(explicit)note(s,'Загрузка…');return;}
        var ticket={s:s,epoch:s.epoch,number:s.next};
        var attempt=s.attemptPage===s.next?Math.min(999,s.attempt+1):1;
        s.attempt=attempt;s.attemptPage=s.next;
        slot=ticket;s.flight=ticket;s.retry=false;
        if(s.want!==null||explicit)note(s,'Загрузка · стр. '+ticket.number+'…');
        function done(batch,reason){
          if(slot!==ticket)return;
          clearTimeout(ticket.timer);s.flight=null;slot=null;
          if(!dead&&!s.gone&&s.epoch===ticket.epoch&&active(l)){
            if(!batch){
              reason=typeof reason==='string'&&/^(http[45][0-9]{2}|timeout|wait|invalid)$/.test(reason)?reason:'unknown';
              var cause=reason.slice(0,4)==='http'?'HTTP '+reason.slice(4):reason==='timeout'?'таймаут источника':
                reason==='wait'?'нет ответа вовремя':reason==='invalid'?'неверные данные страницы':'';
              s.retry=true;s.failedAt=Date.now();s.want=null;
              note(s,'Не загрузилось'+(cause?' ('+cause+')':'')+' · стр. '+ticket.number+
                (attempt>1?' · попытка '+attempt:'')+' · повторить →');
              // Only the last typed failure in this document, no history, URLs or card identifiers.
              var root=l.html&&l.html.ownerDocument&&l.html.ownerDocument.documentElement;
              if(root&&/^(cub|tmdb)$/.test(s.source))root.setAttribute('data-glass-rail-failure',
                s.source+':'+ticket.number+':'+reason+':'+attempt);
            }
            else{
              if(!s.seen){s.seen=Object.create(null);s.data=s.data.slice();s.data.forEach(function(c){var k=key(c,s);if(k)s.seen[k]=true;});}
              var before=s.data.length;
              batch.cards.forEach(function(c){var k=key(c,s);if(k&&!s.seen[k]){s.seen[k]=true;s.data.push(c);}});
              s.next=batch.nextPage;s.end=!batch.more;s.retry=s.data.length===before&&!s.end;
              if(gridOptions)gridOptions.pageReady();
              s.failedAt=0;note(s,s.retry?'Дальше →':'');
              if(s.touch){var v=panViewport(s);if(v&&s.panDir>0)panFill(s,v,1,false);}
              else extend(s,1);
              var target=s.want;s.want=null;
              if(target!==null&&s.base+l.active===target-1&&target<s.data.length)focus(s,target);
            }
          }
          drain();
        }
        ticket.abandon=function(){if(slot===ticket){if(ticket.cancel)ticket.cancel();done(null,'wait');}};
        ticket.timer=setTimeout(function(){
          if(slot!==ticket)return;
          if(!gridOptions&&s.source==='cub'&&!dead&&!s.gone&&s.epoch===ticket.epoch&&active(l)){
            // Native CUB may spend 30s per mirror. Don't discard an eventual successful page at 18s.
            // Still bound missing callbacks; navigating away releases a slow ticket immediately.
            ticket.slow=true;note(s,'CUB ещё загружает · стр. '+ticket.number);
            ticket.timer=setTimeout(ticket.abandon,108000);
          }else ticket.abandon();
        },18000);
        ticket.cancel=s.feed.load(ticket.number,done,function(reason){done(null,reason);});
      }
      function step(s,d,fallback){
        var l=s.line;if(dead||!active(l)||!own(l))return fallback&&fallback();
        s.touch=false;
        var i=s.base+l.active,next=i+d,now=Date.now(),fresh=now-s.lastRight>350;
        if(d>0)s.lastRight=now;else{s.want=null;s.lastRight=0;}
        if(next<0)return gridOptions&&gridOptions.leftEdge?gridOptions.leftEdge():fallback&&fallback();
        // collectionFocus emits onActive, which replenishes the window. Only
        // prebuild here if the next card doesn't exist in the live DOM yet.
        if(next<s.data.length&&(next<s.base||next>=s.base+l.items.length))extend(s,d);
        if(next<s.data.length){
          if(!focus(s,next))return fallback&&fallback();
          if(d>0&&next>=s.data.length-3)load(s,false);
        }else if(d>0&&!s.end&&s.feed){
          if(s.retry&&(!fresh||now-s.failedAt<1400))return;
          s.want=next;if(!s.flight||!s.flight.slow)note(s,'Загрузка…');load(s,true);
        }else if(d>0&&s.end&&gridOptions)gridOptions.endRight();
      }
      function attach(l){
        if(!map||!map.Items||!map.More||!l.has||!l.has(map.Items)||l.has(map.MoreFirst)||!Array.isArray(l.components)||
           !l.scroll||!l.scroll.body||!l.scroll.shift||!l.data||!Array.isArray(l.data.results)||!Array.isArray(l.items)||find(l))return;
        var track=l.scroll.body(true);if(!track||!track.style||!track.classList)return;
        var orig=l.data.results,feed=gridOptions?gridOptions.feed:homeRowFeed(l,page);
        var s={line:l,track:track,free:Lampa.Platform&&Lampa.Platform.screen&&!Lampa.Platform.screen('tv'),source:l.data.source||page.source,feed:feed,next:feed&&feed.startPage,end:!feed,
          data:orig,seen:null,base:0,want:null,epoch:0,lastPos:l.active||0,lastRight:0,failedAt:0,patches:[]};
        s.legacy=!glassModernLayout();if(!previousStride)previousStride=stride();
        track.classList.add('glass-rail-window');states.push(s);
        function patch(mod,change){
          var i=l.components.indexOf(mod);if(i<0)return;
          var local=Object.assign(Object.create(mod),change);l.components[i]=local;s.patches.push([local,mod]);
        }
        // Replace only these instance-local hooks from Maker's verified map; keep add-on scroll handlers.
        patch(map.Items,{onScroll:function(){if(active(l)&&!s.moving){if(!(s.touch?panScroll(s,0):extend(s,0)))visible(l);}}});
        patch(map.More,{onVisible:function(){},onScroll:function(){}});
        if(l.more&&l.items.indexOf(l.more)>=0){
          var idx=l.items.indexOf(l.more);l.items.splice(idx,1);discard(l,l.more);l.more=null;
          if(l.active>=l.items.length){l.active=Math.max(0,l.items.length-1);l.last=node(l.items[l.active]);}
        }
        trim(s,cap());
        s.events={onController:function(ctl){
          var right=ctl.right,left=ctl.left;
          ctl.right=function(){return s.gone?right():step(s,1,right);};
          ctl.left=function(){return s.gone?left():step(s,-1,left);};
        },onActive:function(card){
          if(!active(l)||!card||s.moving)return;
          s.touch=false;
          var pos=s.base+l.active,dir=pos<s.lastPos?-1:1;
          if(s.want!==null&&s.want!==pos+1)s.want=null;
          var advanced=pos>s.lastPos;s.lastPos=pos;extend(s,dir);
          if(advanced&&pos>=s.data.length-3)load(s,false);
        },onDestroy:function(){release(s,true);}};
        l.use(s.events);
      }
      function trim(s,n){
        var l=s.line,items=l.items,ref=items[l.active];if(!ref||items.length<=n)return;
        var previous=s.base;
        var first=Math.max(0,Math.min(l.active-Math.floor(n/2),items.length-n));
        while(first--){discard(l,items.shift());s.base++;l.active--;}
        while(items.length>n)discard(l,items.pop());
        setBase(s,previous);
      }
      // After rotating/resizing, fill real empty spaces from already fetched records only.
      function warm(s){
        if(!s||s.gone||dead||!active(s.line)||s.frame||s.moving)return;
        var l=s.line,items=l.items,ref=items[l.active],want=Math.min(count(),s.data.length);
        if(!ref||items.length>=want)return;
        var previous=s.base,added=0;
        s.moving=true;
        try{
          while(items.length<want&&added<3){
            if(s.base+items.length<s.data.length){if(!append(s,s.base+items.length,false))break;}
            else if(s.base>0){if(!append(s,s.base-1,true))break;s.base--;}else break;
            added++;
          }
          l.active=items.indexOf(ref);
          setBase(s,previous);
          if(added)visible(l);
        }finally{s.moving=false;}
        if(added&&items.length<want&&window.requestAnimationFrame)s.frame=window.requestAnimationFrame(function(){s.frame=0;warm(s);});
      }
      function leave(l,park){
        var s=find(l);if(!s)return;
        s.epoch++;s.want=null;s.touch=false;if(queued&&queued.s===s)queued=null;note(s,'');
        if(slot&&slot.s===s&&slot.slow)slot.abandon();
        if(s.frame&&window.cancelAnimationFrame)window.cancelAnimationFrame(s.frame);s.frame=0;
        if(park&&!s.gone)trim(s,count());
      }
      function release(s,removed){
        if(s.gone)return;s.gone=true;leave(s.line);var l=s.line;
        clearOffset(s);s.track.classList.remove('glass-rail-window');s.track.classList.remove('glass-rail-panning');
        l.unuse(s.events);s.patches.forEach(function(p){var i=l.components.indexOf(p[0]);if(i>=0)l.components[i]=p[1];});
        var at=states.indexOf(s);if(at>=0)states.splice(at,1);
        // A stopped controller can still retain its old arrow handlers. Release records explicitly.
        s.data=null;s.feed=null;s.seen=null;s.patches=[];
        if(removed)return;
        var orig=l.data.results,restore=s.base!==0||l.items.length>orig.length;
        if(restore){
          var ref=l.items[l.active],index=ref?orig.indexOf(ref.data):-1;
          if(index<0)index=Math.max(0,orig.length-1);
          l.items.splice(0).forEach(function(it){discard(l,it);});l.last=null;l.active=0;
          var limit=Math.min(orig.length,Math.max(index+1,l.view||1));
          for(var j=0;j<limit;j++)l.emit('createAndAppend',orig[j]);
          l.active=Math.min(index,Math.max(0,l.items.length-1));l.last=node(l.items[l.active]);
          if(l.last)l.scroll.immediate(l.last,!(l.params.items&&l.params.items.align_left));
          if(own(l)&&l.last){Lampa.Controller.collectionSet(l.scroll.render(true));Lampa.Controller.collectionFocus(l.last,l.scroll.render(true));}
        }
        if(restore&&l.last&&own(l)&&glassConnected(l.html)&&window.requestAnimationFrame){
          // Theme teardown changes poster dimensions after releasing the native row.
          // Recenter only this still-selected entry using its final, native width.
          var anchor=l.last;window.requestAnimationFrame(function(){
            if(!glassConnected(l.html)||l.last!==anchor||!own(l)||l.html.closest('.glass-home'))return;
            l.scroll.immediate(anchor,!(l.params.items&&l.params.items.align_left));
          });
        }
        if(l.has(map.More)&&l.data.total_pages>1&&l.items.length&&glassConnected(l.html)){
          if(!l.html.querySelector('.items-line__more'))map.More.onVisible.call(l);
          if(!l.more&&l.items.length===orig.length)map.More.onScroll.call(l);
        }
      }
      function seek(l,at){
        var s=find(l);if(!s||!(at>=0&&at<s.data.length))return;
        if(at<s.base||at>=s.base+l.items.length){
          l.items.splice(0).forEach(function(it){discard(l,it);});l.last=null;
          var n=Math.min(cap(),count()+2,s.data.length),previous=s.base;
          s.base=Math.min(s.data.length-n,Math.max(0,at-Math.floor(n/2)));
          for(var j=0;j<n;j++)if(!append(s,s.base+j,false))break;
          setBase(s,previous);
        }
        var item=l.items[at-s.base];if(!item)return;
        l.active=at-s.base;s.lastPos=at;l.last=node(item);
        l.scroll.immediate(l.last,!(l.params.items&&l.params.items.align_left));visible(l);
      }
      return {attach:attach,seek:seek,pan:pan,panMove:panMove,leave:leave,cap:cap,show:function(l){warm(find(l));},resize:function(){
        var next=stride(),changed=!!previousStride&&next!==previousStride;previousStride=next;budget=profileBudget();
        states.forEach(function(s){
          var l=s.line,current=active(l);
          trim(s,current?cap():count());
          if(changed&&!s.free&&!s.panning&&s.base&&s.legacy)offset(s,s.base);
          if(changed&&current&&!s.panning&&l.last&&l.scroll.immediate){
            l.scroll.immediate(l.last,!(l.params.items&&l.params.items.align_left));
            // Scroll.immediate clears notransition after 5ms, possibly before
            // the next paint. Commit only this rare resize, never on a swipe.
            if(!s.free&&s.base)s.track.getBoundingClientRect();
          }
          warm(s);
        });
      },has:function(l){return !!find(l);},destroy:function(){
        dead=true;queued=null;if(slot){clearTimeout(slot.timer);if(slot.cancel)slot.cancel();slot=null;}
        states.slice().forEach(function(s){release(s,false);});
      }};
    }

    function homePosterProgressEnabled(){
      try{var value=Lampa.Storage.get('appletv_agnative_home_poster_progress',true);return value===true||value==='true'||value==='on';}catch(e){return false;}
    }
    var posterProgressData=null,posterProgressCache=Object.create(null),posterProgressCount=0;
    var posterTimelineIndex=null,posterTimelineTimer=null;
    function resetPosterTimelineIndex(){
      if(posterTimelineTimer!==null)clearTimeout(posterTimelineTimer);
      posterTimelineTimer=null;posterTimelineIndex=null;
      posterProgressData=null;posterProgressCache=Object.create(null);posterProgressCount=0;
    }
    function refreshHomePosterProgress(){
      posterProgressData=null;posterProgressCache=Object.create(null);posterProgressCount=0;
      if(!homePosterProgressEnabled()){resetPosterTimelineIndex();bindPosterWatchedEvents(false);}
      else if(Lampa.Player&&Lampa.Player.opened&&Lampa.Player.opened())return;
      if(typeof document!=='undefined'&&document.querySelectorAll&&typeof pluginEnabled==='function'&&pluginEnabled()){
        var enabled=homePosterProgressEnabled();
        if(!enabled || !(Lampa.Player&&Lampa.Player.opened&&Lampa.Player.opened())){
          var cards=document.querySelectorAll(enabled?'.card':'.glass-poster-progress-active');
          for(var i=0;i<cards.length;i++)paintStandardPoster(cards[i]);
        }
      }
      homeScreens.forEach(function(m){if(m.__glassHome&&m.__glassHome.refreshPosterProgress)m.__glassHome.refreshPosterProgress();});
    }
    function ensurePosterTimelineIndex(records){
      var profile=Lampa.Timeline.filename();
      if(posterTimelineIndex&&posterTimelineIndex.records===records&&posterTimelineIndex.profile===profile)return posterTimelineIndex;
      resetPosterTimelineIndex();
      var state=posterTimelineIndex={records:records,profile:profile,byCard:Object.create(null),ready:false},keys=null,at=0;
      function chunk(){
        posterTimelineTimer=null;
        if(posterTimelineIndex!==state)return;
        if(!homePosterProgressEnabled()||typeof pluginEnabled==='function'&&!pluginEnabled()||Lampa.Player&&Lampa.Player.opened&&Lampa.Player.opened()){resetPosterTimelineIndex();return;}
        // Defer even key enumeration until after the first frame; process a
        // bounded batch without duplicating timeline values. Keep only the
        // most recently updated linked record for each series.
        if(!keys)keys=Object.keys(records);
        var end=Math.min(at+256,keys.length);
        for(;at<end;at++){
          var hash=keys[at],road=records[hash];
          if(!road||typeof road!=='object'||typeof road.card!=='string')continue;
          var season=Number(road.season),episode=Number(road.episode),updated=Number(road.updated)||0;
          var movie=road.season==null&&road.episode==null;
          if(!movie&&(!isFinite(season)||!isFinite(episode)||season<1||episode<1||season%1||episode%1))continue;
          var best=state.byCard[road.card];
          if(!best||updated>best.updated)state.byCard[road.card]={hash:hash,updated:updated,season:season,episode:episode,ambiguous:false};
          else if(updated===best.updated&&hash!==best.hash)best.ambiguous=true;
        }
        if(at<keys.length){posterTimelineTimer=setTimeout(chunk,16);return;}
        keys=null;state.ready=true;
        refreshHomePosterProgress();
      }
      posterTimelineTimer=setTimeout(chunk,16);
      return state;
    }
    function posterProgressLabel(series,season,episode,seconds){
      var lang=typeof getUiLang==='function'?getUiLang():'ru';
      var words={ru:['Сезон','Серия','Осталось','ч','мин'],uk:['Сезон','Серія','Залишилось','год','хв'],be:['Сезон','Серыя','Засталося','гадз','хв'],en:['Season','Episode','Left','h','min']}[lang];
      if(!words)words=['Season','Episode','Left','h','min'];
      if(series)return words[0]+' '+season+' · '+words[1]+' '+episode;
      if(!(seconds>0))return '';
      var minutes=Math.ceil(seconds/60),hours=Math.floor(minutes/60),rest=minutes%60;
      var duration=(hours?hours+' '+words[3]:'')+(rest||!hours?(hours?' ':'')+rest+' '+words[4]:'');
      return words[2]+' '+duration;
    }
    function homePosterProgress(card,records){
      if(!card||card.id==null||!records||!Lampa.Favorite||!Lampa.Favorite.check||!Lampa.Utils||!Lampa.Utils.hash)return null;
      try{
        var marks=Lampa.Favorite.check(card);
        if(!marks||marks.viewed||marks.thrown)return null;
        var series=!!(card.original_name||card.first_air_date||card.number_of_seasons||card.media_type==='tv');
        var title=series?card.original_name:card.original_title;
        if(!title||!Lampa.Timeline||!Lampa.Timeline.link)return null;
        var road,season,episode;
        if(series){
          var meta=Lampa.Timeline.link(card,1,1);
          if(!meta||!meta.card||typeof Lampa.Timeline.filename!=='function')return null;
          var index=ensurePosterTimelineIndex(records);
          if(!index.ready)return null;
          var best=index.byCard[meta.card];
          if(best){
            if(best.ambiguous)return null;
            road=records[best.hash];season=best.season;episode=best.episode;
            if(!road||road.card!==meta.card||Number(road.season)!==season||Number(road.episode)!==episode)return null;
          }else{
            // Legacy timecodes without a binding can identify only an explicit
            // episode. Do not infer the latest from a guessed season/episode.
            season=Number(card.season_number||card.season);episode=Number(card.episode_number||card.episode);
            // Native online history records the exact last played episode. Only
            // use it with a matching timeline entry; never infer from a subscription.
            if(!season||!episode){
              var last=Lampa.Storage.get('online_watched_last',{})||{};
              var played=last[Lampa.Utils.hash(title)]||card.original_title&&last[Lampa.Utils.hash(card.original_title)];
              if(played){season=Number(played.season);episode=Number(played.episode);}
            }
            if(!isFinite(season)||!isFinite(episode)||season<1||episode<1||season%1||episode%1)return null;
            var prefix=[season,season>10?':':'',episode].join('');
            road=records[Lampa.Utils.hash(prefix+title)];
            if(!road&&card.original_title&&card.original_title!==title)road=records[Lampa.Utils.hash(prefix+card.original_title)];
            if(road&&road.card)return null;
          }
        }else{
          road=records[Lampa.Utils.hash(title)];
          var movie=Lampa.Timeline.link(card);if(!movie||road&&road.card&&road.card!==movie.card)return null;
          // A renamed movie may have a timeline under a different title hash.
          if(!road&&typeof Lampa.Timeline.filename==='function'){
            var movieIndex=ensurePosterTimelineIndex(records);
            if(!movieIndex.ready)return null;
            var linkedMovie=movieIndex.byCard[movie.card];
            if(linkedMovie&&!linkedMovie.ambiguous)road=records[linkedMovie.hash];
          }
        }
        if(!road)return null;
        var time=Number(road.time),duration=Number(road.duration),percent=Number(typeof road==='number'?road:road.percent);
        if(!isFinite(percent)||percent<=0||percent>=100)return null;
        var timed=isFinite(time)&&isFinite(duration)&&time>0&&duration>0;
        if(isFinite(duration)&&duration>0&&(time<=0||time>=duration))return null;
        return {percent:timed?time*100/duration:percent,label:posterProgressLabel(series,season,episode,timed?duration-time:0)};
      }catch(e){return null;}
    }
    function homePosterRecords(){
      try{var tl=Lampa.Timeline;return tl&&typeof tl.filename==='function'?Lampa.Storage.get(tl.filename(),{}):null;}catch(e){return null;}
    }
    function homePosterNode(item){
      try{return item&&item.render&&item.render(true);}catch(e){return null;}
    }
    function restoreNativePosterCaption(span){
      if(!span)return;
      var old=span.__glassPosterCaption;
      if(old&&span.textContent===old.applied)span.textContent=old.original;
      delete span.__glassPosterCaption;
      if(span.classList){span.classList.remove('glass-poster-native-caption');span.classList.remove('glass-poster-native-caption-missing');}
    }
    function clearNativePosterWatched(view){
      if(!view||view.__glassPosterLabel==null||!view.querySelector)return;
      cancelPosterFallback(view);
      var spans=view.querySelectorAll?view.querySelectorAll('.glass-poster-native-caption,.glass-poster-native-caption-missing'):[];
      for(var i=0;i<spans.length;i++)restoreNativePosterCaption(spans[i]);
      var fallback=view.querySelector('.glass-poster-native-fallback');if(fallback&&fallback.remove)fallback.remove();
      delete view.__glassPosterLabel;
    }
    function nativePosterFallback(view){
      // Same Lampa template and item structure, not a second Glass caption.
      // This is needed before Watched materializes (e.g. first pointer hover).
      var wrap=null;
      try{if(Lampa.Template&&Lampa.Template.js)wrap=Lampa.Template.js('card_watched',{});}catch(e){}
      if(!wrap||!wrap.querySelector||!wrap.querySelector('.card-watched__body')){
        wrap=document.createElement('div');wrap.className='card-watched';
        var inner=document.createElement('div');inner.className='card-watched__inner';wrap.appendChild(inner);
        var body=document.createElement('div');body.className='card-watched__body';inner.appendChild(body);
      }
      wrap.classList.add('glass-poster-native-fallback');
      var row=document.createElement('div');row.className='card-watched__item';row.appendChild(document.createElement('span'));
      wrap.querySelector('.card-watched__body').appendChild(row);view.appendChild(wrap);
      return wrap;
    }
    var posterWatchedEvents=false,posterFallbackTimer=null,posterFallbackView=null,posterFallbackPointer=false;
    function cancelPosterFallback(view){
      if(view&&view!==posterFallbackView)return;
      if(posterFallbackTimer!==null)clearTimeout(posterFallbackTimer);
      posterFallbackTimer=null;posterFallbackView=null;posterFallbackPointer=false;
    }
    function posterCardActive(view){
      var card=view&&view.parentNode;
      return !!(card&&card.classList&&(card.classList.contains('focus')||card.classList.contains('hover')));
    }
    function requestPosterFallback(view,pointer){
      if(posterFallbackView===view){if(pointer)posterFallbackPointer=true;return;}
      cancelPosterFallback();posterFallbackView=view;posterFallbackPointer=!!pointer;
      // Do not build native overlay DOM for transient focus while the remote is
      // repeating. Its own fade-in already delays the caption, not the bar.
      posterFallbackTimer=setTimeout(function(){
        var target=posterFallbackView,pointerStable=posterFallbackPointer;
        posterFallbackTimer=null;posterFallbackView=null;posterFallbackPointer=false;
        if(!target||target.__glassPosterLabel==null||!posterCardActive(target)&&!pointerStable||
           document.body&&document.body.contains&&!document.body.contains(target))return;
        syncNativePosterWatched(target,true,true);
      },180);
    }
    function posterWatchedEvent(e){
      var card=e.target;
      while(card&&card!==document&&(!card.classList||!card.classList.contains('card')))card=card.parentNode;
      if(!card||card===document||!card.classList.contains('glass-poster-progress-active')){
        if(e.type==='hover:focus')cancelPosterFallback();
        if(e.type==='mouseover'&&posterFallbackPointer)cancelPosterFallback();return;
      }
      if((e.type==='mouseover'||e.type==='mouseout')&&e.relatedTarget&&card.contains(e.relatedTarget))return;
      var view=card.querySelector('.card__view');
      if(e.type==='mouseout'){if(posterFallbackView===view){posterFallbackPointer=false;if(!card.classList.contains('focus'))cancelPosterFallback(view);}return;}
      if(e.type==='hover:focus'&&posterFallbackView!==view)cancelPosterFallback();
      syncNativePosterWatched(view,true,false,e.type==='mouseover'||e.type==='hover:hover');
    }
    function bindPosterWatchedEvents(on){
      if(!on)cancelPosterFallback();
      if(on===posterWatchedEvents||typeof document==='undefined'||!document.addEventListener)return;
      posterWatchedEvents=on;
      var method=on?'addEventListener':'removeEventListener';
      // Lampa triggers a non-bubbling focus event; capture handles it without
      // forcing focus or intercepting card navigation/playback.
      document[method]('hover:focus',posterWatchedEvent,true);
      document[method]('hover:hover',posterWatchedEvent,true);
      document[method]('mouseover',posterWatchedEvent,true);
      document[method]('mouseout',posterWatchedEvent,true);
    }
    function syncNativePosterWatched(view,force,stable,pointer){
      if(!view||view.__glassPosterLabel==null||!view.querySelector)return;
      var label=view.__glassPosterLabel;
      var fallback=view.querySelector('.glass-poster-native-fallback');
      var native=view.querySelector('.card-watched:not(.glass-poster-native-fallback)');
      if(native){cancelPosterFallback(view);if(fallback){fallback.remove();fallback=null;}}
      if(!native&&!label){cancelPosterFallback(view);if(fallback)fallback.remove();return;}
      if(!native&&!fallback&&!stable){
        if(force||!posterFallbackView&&posterCardActive(view))requestPosterFallback(view,pointer);
        return;
      }
      var wrap=native||fallback||nativePosterFallback(view);
      // Native Watched adds its timeline to the currently viewed item only;
      // subsequent items can describe upcoming episodes. Leave those untouched.
      var line=native&&native.querySelector('.time-line');
      var row=line&&line.parentNode||wrap.querySelector('.card-watched__item');
      var span=row&&row.querySelector('span');if(!span)return;
      if(!label){if(!span.classList.contains('glass-poster-native-caption-missing')){restoreNativePosterCaption(span);span.classList.add('glass-poster-native-caption-missing');}return;}
      var old=span.__glassPosterCaption;
      if(!old||span.textContent!==old.applied)old=span.__glassPosterCaption={original:span.textContent,applied:label};
      old.applied=label;
      if(span.textContent!==label)span.textContent=label;
      if(span.classList.contains('glass-poster-native-caption-missing'))span.classList.remove('glass-poster-native-caption-missing');
      if(!span.classList.contains('glass-poster-native-caption'))span.classList.add('glass-poster-native-caption');
    }
    function clearHomePosterCard(node){
      if(!node||!node.querySelector)return;
      clearNativePosterWatched(node.querySelector('.card__view'));
      var old=node.querySelector('.glass-poster-progress');if(old&&old.remove)old.remove();
      if(node.classList&&node.classList.remove)node.classList.remove('glass-poster-progress-active');
    }
    function paintHomePoster(item,records,cache){
      var node=homePosterNode(item);if(!node||!node.querySelector||!node.classList)return;
      var data=item.data,view=node.querySelector('.card__view');
      var type=data&&(data.media_type||data.method||data.type);
      if(!data||!view||!records||type&&type!=='movie'&&type!=='tv'||node.classList.contains('card--collection')||node.classList.contains('card--person')||node.classList.contains('card--folder')||node.classList.contains('card-episode')||data.profile_path&&!data.poster_path||!data.original_title&&!(data.original_name&&(type==='tv'||data.poster_path||data.first_air_date||data.number_of_seasons))){clearHomePosterCard(node);return;}
      var key=JSON.stringify([data.source||'tmdb',type||null,data.id,data.original_name||null,data.original_title||null,data.season_number||data.season||null,data.episode_number||data.episode||null]);
      var result=Object.prototype.hasOwnProperty.call(cache,key)?cache[key]:(cache[key]=homePosterProgress(data,records));
      if(!result){clearHomePosterCard(node);return;}
      var bar=view.querySelector('.glass-poster-progress');
      if(!bar){bar=document.createElement('div');bar.className='glass-poster-progress';
        var fill=document.createElement('div');fill.className='glass-poster-progress-fill';bar.appendChild(fill);view.appendChild(bar);}
      if(bar.__glassPosterPercent!==result.percent){bar.__glassPosterPercent=result.percent;bar.firstElementChild.style.width=result.percent+'%';}
      if(!node.classList.contains('glass-poster-progress-active'))node.classList.add('glass-poster-progress-active');
      if(result.label)bindPosterWatchedEvents(true);
      view.__glassPosterLabel=result.label;syncNativePosterWatched(view);
    }

    function paintStandardPoster(card){
      if(!card||typeof extractCardData!=='function')return;
      if(!homePosterProgressEnabled())return clearHomePosterCard(card);
      var data=extractCardData(card),records=homePosterRecords();
      if(records!==posterProgressData||posterProgressCount>=256){posterProgressData=records;posterProgressCache=Object.create(null);posterProgressCount=0;}
      posterProgressCount++;
      paintHomePoster({data:data,render:function(){return card;}},records,posterProgressCache);
    }

    // Old WebViews treat an options object as capture=true. Probe once so
    // observing a gesture never blocks native scrolling or changes event order.
    var railTouchOptions;
    function passiveRailEvents(host){
      if(railTouchOptions===undefined){
        railTouchOptions=false;
        try{
          var options=Object.defineProperty({},'passive',{get:function(){railTouchOptions={capture:false,passive:true};return true;}});
          var noop=function(){};
          host.addEventListener('glass-rail-passive',noop,options);
          host.removeEventListener('glass-rail-passive',noop,options);
        }catch(e){railTouchOptions=false;}
      }
      return railTouchOptions;
    }

    function mountHome(main,isMain,page,gridOptions){
      if(!main || main.__glassHome || !main.html || !main.scroll || !main.use || !main.unuse ||
          !Array.isArray(main.items) || !Array.isArray(main.loaded) || !main.scroll.render) return;
      var root=main.html, sc=main.scroll, rows=main.items, geometry=legacyHomeGeometry(root),lastPosterStep=null;
      var live=true, paused=!!(main.activity && main.activity.is_started===false), loading=false, exhausted=false, waiting=false, picked=null, near=[], bound=[], viewChanges=[];
      var retryPending=false, unknownEnd=false, retriedUnknown=false, lastRetry=null;
      var oldUpdate=sc.update, oldImmediate=sc.immediate, preview, touch, wheelAt=0,railWheelAt=0;
      var rail=homeCarousel(page,function(line){return live&&!paused&&line===picked;},gridOptions);
      var mouseDrag=bindHomeMouseDrag(root,function(){return live && !paused && preview ? picked : null;});
      function syncMouseDrag(){mouseDrag.sync(!paused && optionalGlassFlag(homeDragKey));}
      function hold(){}
      function size(){
        var foot=qs('.navigation-bar');
        var metrics=gridOptions&&gridOptions.metrics?gridOptions.metrics():homeMetrics(window.innerWidth,window.innerHeight);
        root.style.setProperty('--poster-w',metrics.width+'px');
        root.style.setProperty('--poster-space',metrics.gap+'px');
        var bottom=foot && foot.offsetHeight ? foot.offsetHeight+16 : 0;
        root.style.setProperty('--home-foot',bottom+'px');
        geometry.size(metrics,window.innerHeight,bottom);
        var step=metrics.width+metrics.gap,changed=lastPosterStep!==null&&lastPosterStep!==step;lastPosterStep=step;return changed;
      }
      function attach(line){
        if(!line || !line.use || !line.unuse || !line.html || bound.indexOf(line)>=0) return;
        // Before the native first Layer.visible pass, keep distant rows outside its viewport.
        root.classList.add('glass-home');
        bound.push(line);
        rail.attach(line);
        var columns=(gridOptions&&gridOptions.metrics?gridOptions.metrics():homeMetrics(window.innerWidth,window.innerHeight)).count;
        var prepared=Math.max(line.view || 1,columns+1);
        if(rail.has(line))prepared=Math.min(prepared,rail.cap());
        if(line.view!==prepared){
          viewChanges.push({line:line,original:line.view,own:Object.prototype.hasOwnProperty.call(line,'view'),prepared:prepared});
          line.view=prepared;
        }
        line.use(events);
      }
      function load(manual){
        if(gridOptions || !preview || !live || paused || loading || exhausted || !rows.length || main.active<rows.length-2) return;
        if(retryPending){
          if(manual!==true || lastRetry!==null && Date.now()-lastRetry<2000) return;
          if(unknownEnd) retriedUnknown=true;
          lastRetry=Date.now();
          retryPending=false;
        }
        loading=true;
        main.emit('next',function(batch){
          if(!live){
            if(!main.destroyed && main.html && main.html.parentNode && batch && batch.length) main.emit('insertLines',batch,[]);
            return;
          }
          var before=rows.length;
          if(batch && batch.length) main.emit('insertLines',batch,[]);
          loading=false;
          exhausted=rows.length===before;
          retriedUnknown=false;lastRetry=null;
          if(waiting && !exhausted && !paused && rows[main.active]===picked && Lampa.Controller.own && Lampa.Controller.own(picked)) move(1);
          waiting=false;
        },function(reason){
          loading=waiting=false;
          // Stock sources also reject without a reason at the end. Permit one
          // explicit retry there, never a polling loop or an automatic retry.
          unknownEnd=reason==null;
          exhausted=unknownEnd && retriedUnknown;
          retryPending=!exhausted;
        });
      }
      var progressRecords=null,progressCache=Object.create(null),progressPaints=0;
      function refreshPosterProgress(){
        var enabled=homePosterProgressEnabled();
        if(enabled&&paused)return;
        progressRecords=enabled?homePosterRecords():null;progressCache=Object.create(null);progressPaints=0;
        (enabled?near:rows).forEach(function(r){(r.items||[]).forEach(function(item){paintHomePoster(item,progressRecords,progressCache);});});
      }
      function paint(direction){
        var line=rows[main.active];
        if(!live || paused || !line || !line.html){
          if(!rows.length) root.classList.remove('glass-home');
          return;
        }
        if(!preview){
          root.classList.add('glass-home');
          size();
          preview=homePreview(root,isMain);
          sc.update=sc.immediate=hold;
          resetCardSwitches(root);
        }
        homeBackdropHost=root;
        var previous=picked;
        if(previous&&previous!==line){stopPan();rail.leave(previous,true);}
        picked=line;
        rail.show(line);
        near.forEach(function(r){r.html.classList.remove('glass-current','glass-near','glass-step');});
        near=rows.slice(Math.max(0,main.active-1),main.active+2);
        near.forEach(function(r){r.html.classList.add('glass-near');});
        line.html.classList.add('glass-current');
        if(direction && previous!==picked){
          root.style.setProperty('--row-enter',direction>0?'2.8vh':'-2.8vh');
          line.html.classList.add('glass-step');
        }
        if(Lampa.Layer && Lampa.Layer.visible) near.forEach(function(r){Lampa.Layer.visible(r.html);});
        var card=line.items && line.items[line.active || 0];
        refreshPosterProgress();
        preview.show(card && card.data || (line.data && line.data.results && line.data.results[0]) || line.data || {});
        load();
      }
      function move(step){
        if(!live || paused || !rows.length) return;
        waiting=false;
        var index=main.active+step;
        if(index<0) return Lampa.Controller.toggle('head');
        if(index>=rows.length){waiting=!exhausted;load(true);return;}
        main.active=index;
        paint(step);
        rows[index].toggle();
      }
      var events={
        onAppend:function(item){if(live&&!paused&&near.indexOf(this)>=0){
          if(++progressPaints>=256){progressCache=Object.create(null);progressPaints=0;}
          paintHomePoster(item,progressRecords,progressCache);
        }},
        onDestroy:function(){
          var i=bound.indexOf(this);if(i>=0)bound.splice(i,1);
          for(var n=viewChanges.length-1;n>=0;n--)if(viewChanges[n].line===this)viewChanges.splice(n,1);
        },
        onActive:function(card,data){
          if(preview && !paused && this===picked) preview.show(data || card.data);
        }
      };
      function hover(e){
        var card=e.target.closest && e.target.closest('.card');
        if(preview && !paused && picked && card && picked.html.contains(card) && card.card_data) preview.show(card.card_data);
      }
      var panLine=null;
      function stopPan(){if(panLine){rail.pan(panLine,false);panLine=null;}}
      function startTouch(e){
        touch=e.touches.length===1 ? e.touches[0] : null;
        if(!panLine&&picked&&picked.scroll.render(true).contains(e.target)){panLine=picked;rail.pan(panLine,true);}
      }
      function moveTouch(e){
        if(!panLine||!touch||!e.touches||e.touches.length!==1)return;
        var point=e.touches[0],dx=point.clientX-touch.clientX,dy=point.clientY-touch.clientY;
        if(Math.abs(dx)>Math.max(8,Math.abs(dy)*1.3))rail.panMove(panLine,dx<0?1:-1);
      }
      function endTouch(e){
        if(!e.touches||!e.touches.length)stopPan();
        if(!touch || !e.changedTouches.length) return;
        var dx=e.changedTouches[0].clientX-touch.clientX, dy=e.changedTouches[0].clientY-touch.clientY;
        touch=null;
        if(Math.abs(dy)>Math.max(45,Math.abs(dx)*1.3)) move(dy<0?1:-1);
      }
      function wheel(e){
        if(!preview)return;
        if(Math.abs(e.deltaX)>Math.abs(e.deltaY||0)){
          if(!picked||!rail.has(picked)||!picked.wheel)return;
          e.preventDefault();e.stopPropagation();
          if(Date.now()-railWheelAt>110){railWheelAt=Date.now();picked.wheel(e.deltaX>0?1:-1);}return;
        }
        if(!e.deltaY)return;
        e.preventDefault();e.stopPropagation();
        if(Date.now()-wheelAt>210){wheelAt=Date.now();move(e.deltaY>0?1:-1);}
      }
      function destroy(){
        if(!live) return;
        live=false;
        rail.destroy();geometry.release();
        mouseDrag.sync(false);
        main.unuse(module);
        bound.forEach(function(r){r.unuse(events);});
        viewChanges.forEach(function(change){
          // Restore only the value this mount wrote. Preserve later changes
          // from other plugins, even for an originally inherited property.
          if(change.line.view!==change.prepared)return;
          if(change.own)change.line.view=change.original;else delete change.line.view;
        });
        viewChanges=[];
        bound=[];
        rows.forEach(function(r){(r.items||[]).forEach(function(item){clearHomePosterCard(homePosterNode(item));});});
        if(preview) preview.destroy();
        if(homeBackdropHost===root){
          homeBackdropHost=null;
          if(typeof homeBackdrop!=='undefined' && homeBackdrop){detachBridge();homeBackdrop=null;}
        }
        if(sc.update===hold) sc.update=oldUpdate;
        if(sc.immediate===hold) sc.immediate=oldImmediate;
        near.forEach(function(r){r.html.classList.remove('glass-current','glass-near','glass-step');});
        root.classList.remove('glass-home');
        ['--poster-w','--poster-space','--row-enter','--home-foot'].forEach(function(k){root.style.removeProperty(k);});
        root.removeEventListener('mouseover',hover);
        root.removeEventListener('wheel',wheel,true);
        root.removeEventListener('mousewheel',wheel,true);
        root.removeEventListener('touchstart',startTouch);
        root.removeEventListener('touchmove',moveTouch);
        root.removeEventListener('touchend',endTouch);
        root.removeEventListener('touchcancel',stopPan);
        homeScreens.splice(homeScreens.indexOf(main),1);
        delete main.__glassHome;
      }
      var module={
        repaintMixed:function(){if(!paused)paint(0);},
        refreshBackdrop:function(){if(preview)preview.refreshBackdrop();},
        syncMouseDrag:syncMouseDrag,syncRailBudget:function(){if(preview&&!paused)size();rail.resize();},seekGrid:rail.seek,
        refreshPosterProgress:refreshPosterProgress,
        onInstance:attach,
        onlyLoadNext:function(){load();},
        onBuild:function(){paint(0);},
        onInsertLines:function(){if(!paused) paint(0);},
        onStart:function(){paused=false;syncMouseDrag();if(preview&&size())rail.resize();paint(0);},
        onPause:function(){paused=true;geometry.release();stopPan();rail.leave(picked);mouseDrag.sync(false);waiting=false;if(preview) preview.stop();},
        onResize:function(){if(preview && !paused){size();rail.resize();}},
        onlyDown:function(){move(1);},
        onlyUp:function(){move(-1);},
        onlyBack:function(){waiting=false;rail.leave(picked);Lampa.Controller.toggle('head');},
        onDestroy:destroy
      };
      main.__glassHome=module;
      homeScreens.push(main);
      main.use(module);
      root.addEventListener('mouseover',hover);
      root.addEventListener('wheel',wheel,true);
      root.addEventListener('mousewheel',wheel,true);
      root.addEventListener('touchstart',startTouch,passiveRailEvents(root));
      root.addEventListener('touchmove',moveTouch,passiveRailEvents(root));
      root.addEventListener('touchend',endTouch,passiveRailEvents(root));
      root.addEventListener('touchcancel',stopPan,passiveRailEvents(root));
      rows.forEach(attach);
      syncMouseDrag();
      paint(0);
    }

    // Use the native grid's own Next event. Keep raw batches for returning to
    // the native screen; only this consumer is cancelled, never shared transport.
    function cinemaGridFeed(grid,page,initialPage,firstBatch){
      function integer(value){return (typeof value==='number'||typeof value==='string'&&/^\d+$/.test(value))&&isFinite(+value)&&+value>=1&&Math.floor(+value)===+value?+value:0;}
      initialPage=integer(initialPage)||1;
      var batches=Object.create(null),byKey=Object.create(null),byObject=typeof WeakMap==='function'?new WeakMap():null;
      var first=Array.isArray(firstBatch)?firstBatch:firstBatch&&firstBatch.results;
      var total=Math.max(initialPage,integer(firstBatch&&firstBatch.total_pages)||integer(grid&&grid.total_pages)||initialPage);
      var active=null,dead=false;
      function identity(card){
        if(!card||card.id===undefined||card.id===null||card.id==='')return '';
        var type=card.media_type||card.method||card.type;
        if(type&&type!=='movie'&&type!=='tv')return '';
        if(!type)type=card.original_name||card.first_air_date||card.number_of_seasons||card.name&&!card.title?'tv':card.original_title||card.release_date||card.title?'movie':'';
        if(!type)return '';
        return JSON.stringify([String(card.source||page.source||'tmdb'),type,String(card.id)]);
      }
      function remember(number,cards){
        number=integer(number);if(dead||!number||!Array.isArray(cards)||number<initialPage)return false;
        if(Object.prototype.hasOwnProperty.call(batches,number))return batches[number]===cards;
        batches[number]=cards;
        cards.forEach(function(card){
          if(!card||typeof card!=='object')return;
          if(byObject&&!byObject.has(card))byObject.set(card,number);
          var key=identity(card);if(key&&!Object.prototype.hasOwnProperty.call(byKey,key))byKey[key]=number;
        });
        total=Math.max(total,number);return true;
      }
      remember(initialPage,Array.isArray(first)?first:[]);
      function route(){
        // Native Next receives the same Activity object; compare only the routing
        // fields so unrelated UI metadata can change while a request is pending.
        try{return JSON.stringify(['component','url','source','type','filter','query','genres','keywords','companies','media','watch_region','watch_providers','networks','sort_by','orig_lang','langs'].map(function(k){return page[k];}));}
        catch(e){return null;}
      }
      var initialRoute=route();
      function live(){return !dead&&grid&&page&&!grid.destroyed&&(!grid.object||grid.object===page)&&initialRoute!==null&&route()===initialRoute;}
      function locate(card){
        if(card&&typeof card==='object'&&byObject&&byObject.has(card))return byObject.get(card);
        var key=identity(card);return key&&byKey[key]||initialPage;
      }
      function batch(number){return batches[number]||[];}
      function load(number,ok,fail){
        number=integer(number);
        var noop=function(){};
        if(!live()||!number||number<initialPage+1||active||grid.next_wait){fail();return noop;}
        if(number>total){ok({cards:[],more:false,nextPage:number+1,page:number});return noop;}
        if(Object.prototype.hasOwnProperty.call(batches,number)){
          ok({cards:batches[number],more:number<total,nextPage:number+1,page:number});return noop;
        }
        var direct=page.component==='category_full'&&typeof Lampa!=='undefined'&&Lampa.Api&&typeof Lampa.Api.list==='function';
        if(page.component==='category_full'&&!direct||!direct&&typeof grid.emit!=='function'){fail();return noop;}
        // TMDB list's asynchronous released-content filtering can increment its
        // params.page even after cancellation. A shallow native request copy
        // isolates that mutation; other Full routes retain their own Next logic.
        var request=direct?Object.assign({},page,{page:number}):null;
        var ticket=active={number:number,previous:page.page,hadPage:Object.prototype.hasOwnProperty.call(page,'page'),hadWait:Object.prototype.hasOwnProperty.call(grid,'next_wait'),previousWait:grid.next_wait,timer:null,settled:false};
        function restoreWait(){if(grid.next_wait===true){if(ticket.hadWait)grid.next_wait=ticket.previousWait;else delete grid.next_wait;}}
        function rollback(){
          // Never roll back a later explicit page or a replaced/filtered activity.
          if(!direct&&live()&&page.page===ticket.number){if(ticket.hadPage)page.page=ticket.previous;else delete page.page;}
        }
        function close(restore){
          if(ticket.settled||active!==ticket)return false;
          ticket.settled=true;active=null;clearTimeout(ticket.timer);
          if(restore)rollback();restoreWait();return true;
        }
        function error(){if(close(true))fail();}
        function cancel(){close(true);}
        ticket.cancel=cancel;
        if(!direct)page.page=number;grid.next_wait=true;
        ticket.timer=setTimeout(error,12000);
        function receive(result){
          if(ticket.settled||active!==ticket)return;
          if(!live()||!result||!Array.isArray(result.results)){error();return;}
          var actual=integer(result.page)||integer(request&&request.page)||number,reported=integer(result.total_pages);
          // Native TMDB may skip completely filtered pages. Its result.page is
          // authoritative only when the native page advanced to the same value.
          var pageUnchanged=direct?page.page===ticket.previous:page.page===number;
          if(!pageUnchanged||actual<number||!direct&&actual!==number||direct&&actual>number&&integer(request.page)!==actual||result.results.length&&reported&&actual>reported){error();return;}
          if(!result.results.length){
            // An empty successful page is a genuine end for our carousel. A
            // non-empty later page cannot be inferred without a native result.
            if(!close(false))return;
            remember(actual,result.results);total=Math.max(initialPage,Math.min(actual,reported||actual));
            // If the server shrank the page count, leave the last valid native
            // cursor rather than installing an out-of-range empty page.
            page.page=Math.min(actual,total);
            ok({cards:result.results,more:false,nextPage:actual+1,page:actual});return;
          }
          if(!close(false))return;page.page=actual;
          if(reported)total=reported;else total=Math.max(actual,total);
          remember(actual,result.results);
          ok({cards:result.results,more:actual<total,nextPage:actual+1,page:actual});
        }
        try{if(direct)Lampa.Api.list(request,receive,error);else grid.emit('next',receive,error);}catch(e){if(!ticket.settled)error();}
        return cancel;
      }
      function destroy(){
        if(active)active.cancel();
        dead=true;batches=Object.create(null);byKey=Object.create(null);byObject=null;
      }
      return {startPage:initialPage+1,load:load,locate:locate,batch:batch,total:function(){return total;},destroy:destroy};
    }

    // Native movie grids keep ownership of requests, card actions, empty states and
    // head controls. Only their poster viewport is presented as a single native Line.
    function cinemaGridRoute(page,g,map){
      if(!page||!g||!map||!map.Items||!g.has||!g.has(map.Items)||
         !g.params||!g.params.items||g.params.items.mapping!=='grid'||!g.scroll||!g.body)return false;
      if(g.has(map.Explorer))return page.component==='ai_recommendations'&&!!(g.explorer&&g.explorer.toggle);
      if(['category_full','favorite','watch_history','relise','subscribes','recomend'].indexOf(page.component)<0)return false;
      var path=String(page.url||'');
      return page.component!=='category_full'||(!/(?:^|\/)person(?:\/|\?|$)/i.test(path)&&
        (!/^search\//i.test(path)||/^search\/(?:movie|tv|anime)(?:$|\?)/i.test(path)));
    }
    function cinemaGridCard(c){
      return !!(c&&c.id!=null&&(c.title||c.name||c.original_title||c.original_name)&&
        (!c.media_type||c.media_type==='movie'||c.media_type==='tv')&&!c.known_for_department&&!Array.isArray(c.known_for)&&
        !(c.params&&typeof c.params.createInstance==='function'));
    }
    function syncCinemaGrid(page){
      var g=page.activity.component,maker=Lampa.Maker;
      if(!g||!maker||!maker.map||!maker.make)return;
      var map=maker.map('Category'),old=g.__glassGrid;
      var wanted=pluginEnabled()&&getHomeMode()==='cinema'&&window.innerWidth>=768&&window.innerWidth>window.innerHeight;
      if(old){if(!wanted)old.release(true);return;}
      if(!wanted||!cinemaGridRoute(page,g,map))return;
      var pos=g.components.indexOf(map.Items);if(pos<0)return;
      var inner,line,feed,seed,dead=false,original=map.Items,local,controls,explorer=page.component==='ai_recommendations'&&g.has(map.Explorer);
      var resumeBus=null,pager=null,pagerWasSelector=false;
      function pagerEnter(){
        // Native already handles actual clicks. A click opens Select before
        // Lampa's delayed hover:enter, so never open a second dialog.
        if(!dead&&inner&&Lampa.Controller.enabled().name==='head')g.emit('right');
      }
      function unbindPager(){
        if(!pager)return;
        pager.removeEventListener('hover:enter',pagerEnter);
        if(!pagerWasSelector)pager.classList.remove('selector');
        pager.classList.remove('glass-grid-page');pager=null;
      }
      function syncPager(){
        if(!inner||!g.has(map.Pagination)||!g.navigator)return;
        map.Pagination.onScroll.call(g);
        var el=g.navigator.nodeType?g.navigator:g.navigator[0];if(pager===el)return;
        unbindPager();if(!el||g.total_pages<=5)return;
        pager=el;pagerWasSelector=el.classList.contains('selector');
        pager.classList.add('selector','glass-grid-page');pager.addEventListener('hover:enter',pagerEnter);
      }
      function stopResume(){if(resumeBus){resumeBus.remove('toggle',resume);resumeBus=null;}}
      function resume(){
        if(!dead&&inner&&Lampa.Controller.own(g)&&Lampa.Controller.enabled().name==='content'&&Lampa.Activity.active()===page){
          stopResume();g.start();
        }
      }
      function dropOld(){
        if(g.items.length)g.items.splice(0).forEach(function(it){it.destroy();});
        Object.keys(g.pages||{}).forEach(function(k){var p=g.pages[k];if(p.placeholder)p.placeholder.remove();});
        g.pages={};g.ids={};g.added=0;g.active=0;g.last=null;g.loaded.length=0;
      }
      function build(data,selected){
        if(!data||!Array.isArray(data.results)||!data.results.length||!data.results.every(cinemaGridCard))return false;
        var host=explorer&&g.html.querySelector('.explorer__files-body');
        if(explorer&&(!host||!host.contains(g.scroll.render(true))))return false;
        seed=Number(data.page||page.page)||1;
        feed=cinemaGridFeed(g,page,seed,data);g.total_pages=Number(data.total_pages)||1;
        var view=maker.make('Main',{params:{}});inner=view;
        // The real Activity, not this presentation-only Main, decides when to
        // take focus, run a filter, navigate back or declare loading complete.
        view.activity={loader:function(){},toggle:function(){},is_started:page.activity.is_started};
        view.use({onInstance:function(row){
          line=row;row.use({onInstance:function(it,rec){g.emit('instance',it,rec);}});
        }});
        view.create();(host||g.html).appendChild(view.html);g.html.classList.add('glass-grid-cinema');
        if(explorer)g.html.classList.add('glass-grid-explorer');
        var options={feed:!explorer&&feed.total()>seed?feed:null,pageReady:function(){g.total_pages=feed.total();if(map.Pagination&&g.has(map.Pagination))map.Pagination.onScroll.call(g);},endRight:function(){if(g.total_pages>5&&map.Pagination&&g.has(map.Pagination))g.emit('right');}};
        if(explorer){
          var lastW,lastH,metrics;
          options.metrics=function(){
            var w=window.innerWidth,h=window.innerHeight;
            if(w!==lastW||h!==lastH){lastW=w;lastH=h;metrics=homeMetrics(host.clientWidth||w*.73,h);}
            return metrics;
          };
          options.leftEdge=function(){g.explorer.toggle();};
        }
        mountHome(view,false,page,options);
        view.use({onlyBack:function(){Lampa.Activity.backward();}});
        view.build([{title:page.title||'',source:page.source||'tmdb',results:data.results,total_pages:1,params:{items:{view:7}}}]);
        if(!line||!line.items.length||!view.__glassHome)throw Error('grid line unavailable');
        if(selected>0)view.__glassHome.seekGrid(line,selected);
        return true;
      }
      function release(restore){
        if(dead)return;dead=true;stopResume();unbindPager();
        var held=line&&line.items[line.active],selected=held&&held.data,wasOwned=line&&Lampa.Controller.own(line);
        var pageNo=feed&&selected?feed.locate(selected):seed,batch=feed&&feed.batch(pageNo);
        if(feed)feed.destroy();
        var i=g.components.indexOf(local);if(i>=0)g.components[i]=original;
        g.unuse(controls);delete g.__glassGrid;
        var gi=gridScreens.indexOf(g);if(gi>=0)gridScreens.splice(gi,1);
        if(inner){inner.destroy();g.html.classList.remove('glass-grid-cinema','glass-grid-explorer');}
        if(restore&&batch&&batch.length&&!page.activity.waite_refresh){
          dropOld();page.page=pageNo;
          g.loaded.push(batch);original.onPushLoaded.call(g);
          var idx=g.items.findIndex(function(it){return it.data===selected;});
          g.active=Math.max(0,idx);g.last=g.items[g.active]&&g.items[g.active].render(true);
          if(g.last&&g.scroll.immediate)g.scroll.immediate(g.last,true);
          if(wasOwned&&page.activity.is_started)g.start();
          if(g.last&&glassConnected(g.html))Lampa.Layer.visible(g.scroll.render(true));
          // The theme's density and header CSS are removed after the viewport.
          // Recenter this exact selection in the final native geometry.
          var anchor=g.last;
          if(anchor&&window.requestAnimationFrame)window.requestAnimationFrame(function(){
            if(!g.__glassGrid&&g.last===anchor&&glassConnected(g.html)&&page.activity.is_started&&!page.activity.waite_refresh){
              g.scroll.immediate(anchor,true);Lampa.Layer.visible(g.scroll.render(true));
            }
          });
        }
        inner=line=feed=null;
      }
      // Replace one instance's native grid viewport module. Leave all output
      // from creators/history/filter/pagination modules and third-party hooks intact.
      local=Object.assign(Object.create(original),{
        onBuild:function(data){
          if(!inner){
            try{if(build(data,0))return;}catch(e){reportGlassIssue('mountHome',e);}
          }
          release(false);original.onBuild.call(g,data);
        },
        onScroll:function(){if(!inner)original.onScroll.call(g);},
        onPageView:function(){if(!inner)original.onPageView.call(g);},
        onResize:function(){if(inner)inner.resize();else original.onResize.call(g);}
      });
      controls={
        onController:function(ctl){
          if(!inner||!line)return;stopResume();
          var fallback=ctl.toggle;ctl.toggle=function(){
            if(!dead&&line&&line.items.length){line.toggle();g.emit('toggle');}
            else if(fallback)fallback.apply(this,arguments);
          };
        },
        onStart:function(){if(inner){inner.emit('start');syncPager();}},
        onPause:function(){if(inner)inner.pause();},
        onDestroy:function(){release(false);}
      };
      g.components[pos]=local;g.use(controls);g.__glassGrid={release:release};gridScreens.push(g);
      // The theme may be enabled after native Lampa has already built a retained grid.
      if(g.items.length){
        var index=Math.max(0,g.active||0),nativeOwned=Lampa.Controller.own(g);
        var existing=g.items.map(function(it){return it.data;});
        var data={results:existing.concat.apply(existing,g.loaded||[]),
          page:page.page||1,total_pages:g.total_pages};
        try{
          if(!build(data,index)){release(false);return;}
          dropOld();syncPager();
          if(nativeOwned&&page.activity.is_started)g.start();
          else{
            // The profile selector/settings may still own focus. When that modal
            // hands control back, replace only this grid's old content controller.
            var bus=Lampa.Controller.listener;
            if(bus&&bus.follow&&bus.remove){resumeBus=bus;bus.follow('toggle',resume);}
          }
        }catch(e){release(false);reportGlassIssue('mountHome',e);}
      }
    }

    function syncHome(page){
      // Native Main and Category contain only rows. Bookmarks also has a
      // folder selector, and person/company/full have their own leading panels.
      if(!page || !page.activity)return;
      if(page.component!=='main' && page.component!=='category'){syncCinemaGrid(page);return;}
      var main=page.activity.component;
      if(!main) return;
      if(pluginEnabled() && getHomeMode()==='cinema' && window.innerWidth>=768 && window.innerWidth>window.innerHeight){
        try {mountHome(main,page.component==='main',page);}catch(err){
          if(main.__glassHome) main.__glassHome.onDestroy();
          reportGlassIssue('mountHome',err);
        }
      } else if(main.__glassHome){
        main.__glassHome.onDestroy();
        if(main.items[main.active]) main.scroll.update(main.items[main.active].render(true));
        if(Lampa.Layer && Lampa.Layer.visible)Lampa.Layer.visible(main.html);
        if(pluginEnabled()) processCards(main.html);
      }
    }

    function injectStyle() {
      if (!document.head && !document.body) return;
      var existing = document.getElementById(STYLE_ID);
      if (existing && styleSignature === STYLE_ID) return;

      var style = existing || document.createElement('style');
      style.id = STYLE_ID;
      var text = [
        'body.' + BODY_CLASS + ' .head,',
        'body.' + BODY_CLASS + ' .head__body,',
        'body.' + BODY_CLASS + ' .head__wrapper,',
        'body.' + BODY_CLASS + ' .head__layer {',
        '  background: transparent !important;',
        '  background-image: none !important;',
        '  border: none !important;',
        '  box-shadow: none !important;',
        '  filter: none !important;',
        '  backdrop-filter: none !important;',
        '  -webkit-backdrop-filter: none !important;',
        '}',
        'body.' + BODY_CLASS + ' .head__body {',
        '  position: relative !important;',
        '  z-index: 12 !important;',
        '  min-height: 0 !important;',
        '  height: var(--glass-header-reserve, 3.8em) !important;',
        '  box-sizing:border-box !important;',
        '  padding-top: 0 !important;',
        '  padding-bottom: 0 !important;',
        '  overflow: visible !important;',
        '}',
        'body.' + BODY_CLASS + ' .activity.activity--active,',
        'body.' + BODY_CLASS + ' .activity__body,',
        'body.' + BODY_CLASS + ' .full-start,',
        'body.' + BODY_CLASS + ' .full-start-new,',
        'body.' + BODY_CLASS + ' .full-start__head,',
        'body.' + BODY_CLASS + ' .full-start-new__head,',
        'body.' + BODY_CLASS + ' .full-start__body,',
        'body.' + BODY_CLASS + ' .full-start-new__body,',
        'body.' + BODY_CLASS + ' .full-start__bottom,',
        'body.' + BODY_CLASS + ' .full-start-new__bottom {',
        '  background: transparent !important;',
        '  background-image: none !important;',
        '  box-shadow: none !important;',
        '  filter: none !important;',
        '}',
        // Reserve header space once, at the common content container.
        'body.' + BODY_CLASS + ' .activity.layer--width.activity--active,',
        'body.' + BODY_CLASS + ' .activity.layer--width.activity--active.application,',
        'body.' + BODY_CLASS + ' .activity.layer--width.activity--active.applecation {',
        '  background: transparent !important;',
        '  background-color: transparent !important;',
        '  background-image: none !important;',
        '  box-shadow: none !important;',
        '}',
        'body.' + BODY_CLASS + ' .activity.layer--width.activity--active::before,',
        'body.' + BODY_CLASS + ' .activity.layer--width.activity--active::after,',
        'body.' + BODY_CLASS + ' .full-start__bottom::before,',
        'body.' + BODY_CLASS + ' .full-start__bottom::after,',
        'body.' + BODY_CLASS + ' .full-start-new__bottom::before,',
        'body.' + BODY_CLASS + ' .full-start-new__bottom::after {',
        '  content: none !important;',
        '  display: none !important;',
        '  background: transparent !important;',
        '  background-image: none !important;',
        '  box-shadow: none !important;',
        '}',
        'body.' + BODY_CLASS + ' .full-start__status,',
        'body.' + BODY_CLASS + ' .full-start__reactions,',
        'body.' + BODY_CLASS + ' .full-start-new__reactions {',
        '  display: none !important;',
        '}',
        'body.' + BODY_CLASS + ' .wrap__content.layer--height.layer--width,',
        'body.' + BODY_CLASS + ' .wrap__content,',
        'body.' + BODY_CLASS + ' .layer--height,',
        'body.' + BODY_CLASS + ' .layer--width {',
        '  background: transparent !important;',
        '  background-image: none !important;',
        '  box-shadow: none !important;',
        '  filter: none !important;',
        '  backdrop-filter: none !important;',
        '  -webkit-backdrop-filter: none !important;',
        '}',
        'body.' + BODY_CLASS + ' .wrap__content .layer--height,',
        'body.' + BODY_CLASS + ' .wrap__content .layer--width {',
        '  padding-top: .3em !important;',
        '}',
        'body.' + BODY_CLASS + ' .wrap__content, body.' + BODY_CLASS + ' .wrap__content.layer--height.layer--width { padding-top:var(--glass-header-reserve, 3.8em) !important; box-sizing:border-box !important; }',
        'body.' + BODY_CLASS + ' .wrap__content.layer--height.layer--width > *,',
        'body.' + BODY_CLASS + ' .wrap__content > *,',
        'body.' + BODY_CLASS + ' .layer--height > *,',
        'body.' + BODY_CLASS + ' .layer--width > * {',
        '  background: transparent !important;',
        '  background-image: none !important;',
        '  box-shadow: none !important;',
        '  filter: none !important;',
        '  mask-image: none !important;',
        '  -webkit-mask-image: none !important;',
        '}',
        'body.' + BODY_CLASS + ' .settings__content.layer--height {',
        '  background: rgba(28,30,34,.82) !important;',
        '  background-image: none !important;',
        '  box-shadow: inset 0 1px 0 rgba(255,255,255,.05), 0 18px 44px rgba(0,0,0,.28) !important;',
        '  border: 1px solid rgba(255,255,255,.05) !important;',
        '  filter: none !important;',
        '  backdrop-filter: blur(18px) saturate(132%) !important;',
        '  -webkit-backdrop-filter: blur(18px) saturate(132%) !important;',
        '}',
        'body.' + BODY_CLASS + ' .wrap__left,',
        'body.' + BODY_CLASS + ' .menu,',
        'body.' + BODY_CLASS + ' .menu__content,',
        'body.' + BODY_CLASS + ' .menu .menu__list {',
        '  background: linear-gradient(180deg, rgba(255,255,255,.14), rgba(255,255,255,.06)) !important;',
        '  background-image: none !important;',
        '  box-shadow: 0 10px 24px rgba(0,0,0,.18) !important;',
        '  border: 0 !important;',
        '  backdrop-filter: none !important;',
        '  -webkit-backdrop-filter: none !important;',
        '}',
        'body.' + BODY_CLASS + ' .wrap__left::before,',
        'body.' + BODY_CLASS + ' .wrap__left::after,',
        'body.' + BODY_CLASS + ' .menu::before,',
        'body.' + BODY_CLASS + ' .menu::after,',
        'body.' + BODY_CLASS + ' .menu__content::before,',
        'body.' + BODY_CLASS + ' .menu__content::after,',
        'body.' + BODY_CLASS + ' .menu .menu__list::before,',
        'body.' + BODY_CLASS + ' .menu .menu__list::after {',
        '  display: none !important;',
        '  content: none !important;',
        '  border: 0 !important;',
        '  box-shadow: none !important;',
        '}',
        'body.' + BODY_CLASS + ' .menu .menu__item {',
        '  background: transparent !important;',
        '  border-radius: 999px !important;',
        '  border: 0 !important;',
        '  box-shadow: none !important;',
        '}',
        'body.' + BODY_CLASS + ' .menu .menu__item + .menu__item {',
        '  margin-top: .18em !important;',
        '}',
        'body.' + BODY_CLASS + ' .menu .menu__item.focus,',
        'body.' + BODY_CLASS + ' .menu .menu__item.hover,',
        'body.' + BODY_CLASS + ' .menu .menu__item.traverse,',
        'body.' + BODY_CLASS + ' .menu .menu__item.active {',
        '  background: rgba(255,255,255,.085) !important;',
        '  border-color: transparent !important;',
        '  box-shadow: inset 0 1px 0 rgba(255,255,255,.10) !important;',
        '}',
        'body.' + BODY_CLASS + ' .scroll--over {',
        '  max-height: 100%;',
        '}',
        'body.' + BODY_CLASS + ' .menu__list {',
        '  border-radius: 1.35em',
        '}',
        'body.' + BODY_CLASS + ' .settings__body {',
        '  min-height: 0;',
        '}',
        'body.' + BODY_CLASS + ' .settings-param,',
        'body.' + BODY_CLASS + ' .settings-folder {',
        '  background: rgba(255,255,255,.05) !important;',
        '  border-radius: 1.05em !important;',
        '  box-shadow: inset 0 1px 0 rgba(255,255,255,.05) !important;',
        '  border: 1px solid rgba(255,255,255,.06) !important;',
        '  padding: .78em 1.1em !important;',
        '  margin: 0 0 .32em !important;',
        '  transition: background .18s ease, box-shadow .18s ease !important;',
        '}',
        'body.' + BODY_CLASS + ' .settings-param:last-child,',
        'body.' + BODY_CLASS + ' .settings-folder:last-child {',
        '  margin-bottom: 0 !important;',
        '}',
        'body.' + BODY_CLASS + ' .settings__body [data-parent] {',
        '  margin-bottom: .32em !important;',
        '}',
        'body.' + BODY_CLASS + ' .settings__body [data-parent]:last-child {',
        '  margin-bottom: 0 !important;',
        '}',
        'body.' + BODY_CLASS + ' .settings-param-title {',
        '  padding: .9em 1.1em .3em !important;',
        '  margin: 0 !important;',
        '  background: transparent !important;',
        '  border: 0 !important;',
        '  box-shadow: none !important;',
        '}',
        'body.' + BODY_CLASS + ' .settings-param-title > span {',
        '  font-size: .82em !important;',
        '  font-weight: 700 !important;',
        '  letter-spacing: .06em !important;',
        '  text-transform: uppercase !important;',
        '  color: rgba(255,255,255,.38) !important;',
        '}',
        'body.' + BODY_CLASS + ' .settings-param-text {',
        '  padding: .5em 1.1em !important;',
        '  font-size: .92em !important;',
        '  color: rgba(255,255,255,.55) !important;',
        '  line-height: 1.5 !important;',
        '}',
        'body.' + BODY_CLASS + ' .settings-param__name {',
        '  font-size: 1em !important;',
        '  font-weight: 600 !important;',
        '  color: rgba(255,255,255,.95) !important;',
        '  margin-bottom: .2em !important;',
        '  line-height: 1.3 !important;',
        '  position: relative !important; z-index: 1 !important;',
        '}',
        'body.' + BODY_CLASS + ' .settings-param__value {',
        '  font-size: .88em !important;',
        '  color: rgba(255,255,255,.52) !important;',
        '  line-height: 1.25 !important;',
        '  position: relative !important; z-index: 1 !important;',
        '}',
        'body.' + BODY_CLASS + ' .settings-param--button .settings-param__name {',
        '  margin-bottom: 0 !important;',
        '}',
        'body.' + BODY_CLASS + ' .settings-param__descr {',
        '  font-size: .82em !important;',
        '  color: rgba(255,255,255,.38) !important;',
        '  opacity: 1 !important;',
        '  margin-top: .55em !important;',
        '  line-height: 1.45 !important;',
        '  position: relative !important; z-index: 1 !important;',
        '}',
        'body.' + BODY_CLASS + ' .settings-param__label {',
        '  font-size: .75em !important;',
        '  background: rgba(255,255,255,.92) !important;',
        '  color: #1a1c20 !important;',
        '  border-radius: .4em !important;',
        '  padding: .15em .55em !important;',
        '}',
        'body.' + BODY_CLASS + ' .settings-param__status {',
        '  left: 95% !important;',
        '  top: 15% !important;',
        '  transform: none !important;',
        '}',
        'body.' + BODY_CLASS + ' .settings-folder {',
        '  display: flex !important;',
        '  align-items: center !important;',
        '}',
        'body.' + BODY_CLASS + ' .settings-folder__icon {',
        '  flex-shrink: 0 !important;',
        '  margin-right: .85em !important;',
        '  width: 1.7em !important;',
        '  height: 1.7em !important;',
        '  display: flex !important;',
        '  align-items: center !important;',
        '  justify-content: center !important;',
        '  color: rgba(255,255,255,.75) !important;',
        '  position: relative !important; z-index: 1 !important;',
        '}',
        'body.' + BODY_CLASS + ' .settings-folder__icon > * {',
        '  width: 1.5em !important;',
        '  height: 1.5em !important;',
        '}',
        'body.' + BODY_CLASS + ' .settings-folder__name {',
        '  font-size: 1em !important;',
        '  font-weight: 600 !important;',
        '  color: rgba(255,255,255,.95) !important;',
        '  line-height: 1.3 !important;',
        '  position: relative !important; z-index: 1 !important;',
        '}',
        'body.' + BODY_CLASS + ' .settings-folder__descr {',
        '  font-size: .82em !important;',
        '  color: rgba(255,255,255,.42) !important;',
        '  margin-top: .18em !important;',
        '  line-height: 1.35 !important;',
        '  position: relative !important; z-index: 1 !important;',
        '}',
        'body.' + BODY_CLASS + ' .settings-param.focus,',
        'body.' + BODY_CLASS + ' .settings-folder.focus,',
        'body.' + BODY_CLASS + ' .settings-param.hover,',
        'body.' + BODY_CLASS + ' .settings-folder.hover {',
        '  background: rgba(255,255,255,.12) !important;',
        '  box-shadow: inset 0 1px 0 rgba(255,255,255,.10), 0 0 0 1px rgba(255,255,255,.10) !important;',
        '  border-color: rgba(255,255,255,.14) !important;',
        '}',
        'body.' + BODY_CLASS + ' .settings-param.focus .settings-param__value {',
        '  color: rgba(255,255,255,.72) !important;',
        '}',
        'body.' + BODY_CLASS + ' .settings-folder.focus::before,',
        'body.' + BODY_CLASS + ' .settings-folder.focus::after,',
        'body.' + BODY_CLASS + ' .settings-param.focus::before,',
        'body.' + BODY_CLASS + ' .settings-param.focus::after {',
        '  display: none !important;',
        '  content: none !important;',
        '}',
        'body.' + BODY_CLASS + ' .selectbox-item {',
        '  border-radius: 1em !important;',
        '}',
        'body.' + BODY_CLASS + ' .selectbox-item__title,',
        'body.' + BODY_CLASS + ' .selectbox-item__subtitle {',
        '  position: relative !important;',
        '  z-index: 1 !important;',
        '}',
        'body.' + BODY_CLASS + ' .selectbox-item .shots-view-button__count {',
        '  position: static !important;',
        '  top: auto !important;',
        '  left: auto !important;',
        '  right: auto !important;',
        '  bottom: auto !important;',
        '  display: inline-block !important;',
        '  vertical-align: baseline !important;',
        '  margin-left: .5em !important;',
        '  background: rgba(255,255,255,.18) !important;',
        '  color: #fff !important;',
        '  font-size: .78em !important;',
        '  font-weight: 700 !important;',
        '  line-height: 1.2 !important;',
        '  padding: .1em .55em !important;',
        '  border-radius: 1em !important;',
        '  min-width: 1.4em !important;',
        '  text-align: center !important;',
        '}',
        'body.' + BODY_CLASS + ' .selectbox-item.focus .shots-view-button__count,',
        'body.' + BODY_CLASS + ' .selectbox-item.hover .shots-view-button__count {',
        '  background: rgba(255,255,255,.28) !important;',
        '  color: #fff !important;',
        '}',
        'body.' + BODY_CLASS + ' .selectbox-item.focus,',
        'body.' + BODY_CLASS + ' .selectbox-item.hover {',
        '  background: rgba(255,255,255,.14) !important;',
        '  box-shadow: inset 0 1px 0 rgba(255,255,255,.10), 0 0 0 1px rgba(255,255,255,.09) !important;',
        '  border-color: rgba(255,255,255,.12) !important;',
        '}',
        'body.' + BODY_CLASS + ' .selectbox-item.focus::before,',
        'body.' + BODY_CLASS + ' .selectbox-item.focus::after {',
        '  display: none !important;',
        '  content: none !important;',
        '}',


        'body.' + BODY_CLASS + '[' + RATING_ATTR + '="off"] .settings-param[data-name="' + RATING_STYLE_KEY + '"] { display: none !important; }',
        'body.' + BODY_CLASS + '[' + CARD_IMAGE_MODE_ATTR + '="poster"] .settings-param[data-name="' + LOGO_SIZE_KEY + '"] { display: none !important; }',
        'body.' + BODY_CLASS + ' .wrap__content.layer--height.layer--width::after,',
        'body.' + BODY_CLASS + ' .wrap__content.layer--height.layer--width > *::before,',
        'body.' + BODY_CLASS + ' .wrap__content.layer--height.layer--width > *::after,',
        'body.' + BODY_CLASS + ' .wrap__content::after,',
        'body.' + BODY_CLASS + ' .wrap__content > *::before,',
        'body.' + BODY_CLASS + ' .wrap__content > *::after,',
        'body.' + BODY_CLASS + ' .layer--height::after,',
        'body.' + BODY_CLASS + ' .layer--height > *::before,',
        'body.' + BODY_CLASS + ' .layer--height > *::after,',
        'body.' + BODY_CLASS + ' .layer--width > *::before,',
        'body.' + BODY_CLASS + ' .layer--width > *::after,',
        'body.' + BODY_CLASS + ' .layer--width::after {',
        '  content: none !important;',
        '  display: none !important;',
        '  background: transparent !important;',
        '  background-image: none !important;',
        '  box-shadow: none !important;',
        '  mask-image: none !important;',
        '  -webkit-mask-image: none !important;',
        '}',
        'body.' + BODY_CLASS + ' .head__title,',
        'body.' + BODY_CLASS + ' .head__time,',
        'body.' + BODY_CLASS + ' .head__split,',
        'body.' + BODY_CLASS + ' .head__logo,',
        'body.' + BODY_CLASS + ' .head__history,',
        'body.' + BODY_CLASS + ' .head__source,',
        'body.' + BODY_CLASS + ' .head__markers,',
        'body.' + BODY_CLASS + ' .head__backward,',
        'body.' + BODY_CLASS + ' .open--search,',
        'body.' + BODY_CLASS + ' .head__settings,',
        'body.' + BODY_CLASS + ' .settings-icon-holder,',
        'body.' + BODY_CLASS + ' .head__action,',
        'body.' + BODY_CLASS + ' .head__button {',
        '  display: none !important;',
        '}',
        'body.' + BODY_CLASS + ' .head__actions {',
        '  position: absolute !important;',
        '  left: calc(1em + 2.6em + .8em) !important;',
        '  top: .46em !important;',
        '  right: auto !important;',
        '  bottom: auto !important;',
        '  height: 2.6em !important;',
        '  margin: 0 !important;',
        '  padding: 0 !important;',
        '  display: inline-flex !important;',
        '  align-items: center !important;',
        '  justify-content: flex-start !important;',
        '  gap: .4em !important;',
        '  z-index: 20 !important;',
        '  background: transparent !important;',
        '  border: 0 !important;',
        '  box-shadow: none !important;',
        '  pointer-events: none !important;',
        '}',
        'body.' + BODY_CLASS + ' .head__actions .watch-history__filter {',
        '  display: inline-flex !important;',
        '  align-items: center !important;',
        '  justify-content: center !important;',
        '  height: 2.6em !important;',
        '  padding: 0 1em !important;',
        '  font-size: calc(.78em * var(--agnative-scale, 1)) !important;',
        '  font-weight: 700 !important;',
        '  color: rgba(255,255,255,.92) !important;',
        '  background: rgba(22,24,30,.26) !important;',
        '  border: 1px solid rgba(255,255,255,.10) !important;',
        '  border-radius: 999px !important;',
        '  white-space: nowrap !important;',
        '  pointer-events: auto !important;',
        '}',
        'body.' + BODY_CLASS + ' .head__navigator {',
        '  display: inline-flex !important;',
        '  align-items: center !important;',
        '  justify-content: center !important;',
        '  height: 2.6em !important;',
        '  padding: 0 1em !important;',
        '  margin: 0 !important;',
        '  font-size: calc(.78em * var(--agnative-scale, 1)) !important;',
        '  font-weight: 700 !important;',
        '  letter-spacing: .04em !important;',
        '  color: rgba(255,255,255,.92) !important;',
        '  background: rgba(22,24,30,.26) !important;',
        '  border: 1px solid rgba(255,255,255,.10) !important;',
        '  border-radius: 999px !important;',
        '  backdrop-filter: blur(18px) saturate(140%) !important;',
        '  -webkit-backdrop-filter: blur(18px) saturate(140%) !important;',
        '  box-shadow: inset 0 1px 0 rgba(255,255,255,.10), 0 8px 18px rgba(0,0,0,.12) !important;',
        '  white-space: nowrap !important;',
        '  pointer-events: auto !important;',
        '}',
        'body.' + BODY_CLASS + ' .head__menu-icon {',
        '  position: absolute !important;',
        '  left: 1em !important;',
        '  top: .46em !important;',
        '  transform: none !important;',
        '  z-index: 20 !important;',
        '  width: 2.6em !important;',
        '  height: 2.6em !important;',
        '  min-width: 2.6em !important;',
        '  margin: 0 !important;',
        '  padding: 0 !important;',
        '  display: none !important;',
        '  align-items: center !important;',
        '  justify-content: center !important;',
        '  border-radius: 999px !important;',
        '  background: rgba(22,24,30,.26) !important;',
        '  border: 1px solid rgba(255,255,255,.10) !important;',
        '  box-shadow: inset 0 1px 0 rgba(255,255,255,.10), 0 8px 18px rgba(0,0,0,.12) !important;',
        '  backdrop-filter: blur(18px) saturate(140%) !important;',
        '  -webkit-backdrop-filter: blur(18px) saturate(140%) !important;',
        '  color: rgba(255,255,255,.95) !important;',
        '}',
        'body.' + BODY_CLASS + ' .head__menu-icon > *,',
        'body.' + BODY_CLASS + ' .head__menu-icon svg,',
        'body.' + BODY_CLASS + ' .head__menu-icon img {',
        '  width: 1.1em !important;',
        '  height: 1.1em !important;',
        '  max-width: 1.1em !important;',
        '  max-height: 1.1em !important;',
        '}',
        'body.' + BODY_CLASS + ' .head::before,',
        'body.' + BODY_CLASS + ' .head::after,',
        'body.' + BODY_CLASS + ' .head__body::before,',
        'body.' + BODY_CLASS + ' .head__body::after,',
        'body.' + BODY_CLASS + ' .head__wrapper::before,',
        'body.' + BODY_CLASS + ' .head__wrapper::after,',
        'body.' + BODY_CLASS + ' .head__layer::before,',
        'body.' + BODY_CLASS + ' .head__layer::after {',
        '  content: none !important;',
        '  display: none !important;',
        '  filter: none !important;',
        '  backdrop-filter: none !important;',
        '  -webkit-backdrop-filter: none !important;',
        '  background: transparent !important;',
        '  box-shadow: none !important;',
        '}',
        'body.' + BODY_CLASS + ' .head__logo-icon {',
        '  display: none !important;',
        '}',
        'body.' + BODY_CLASS + ' .agnative-topnav-shell { position:absolute; left:50%; top:.46em; transform:translateX(-50%); z-index:20; width:max-content; max-width:none; height:2.6em; display:inline-flex; align-items:center; box-sizing:border-box; font-size:1em; }',
        'body.' + BODY_CLASS + ' .agnative-topnav-shell, body.' + BODY_CLASS + ' .agnative-topnav-rightdock, body.' + BODY_CLASS + ' .head__menu-icon { font-size:var(--glass-nav-unit, .9em) !important; }',
        'body.' + BODY_CLASS + ' .agnative-topnav-shell__inner { height:2.6em; box-sizing:border-box; display:inline-flex; align-items:center; gap:.18em; padding:.21em .32em; border-radius:999px; background:rgba(22,24,30,.28); border:1px solid rgba(255,255,255,.10); box-shadow:inset 0 1px 0 rgba(255,255,255,.10), 0 8px 18px rgba(0,0,0,.12); backdrop-filter:blur(18px) saturate(140%); -webkit-backdrop-filter:blur(18px) saturate(140%); }',
        'body.' + BODY_CLASS + ' .agnative-topnav-shell__items { display:flex; flex-direction:row-reverse; align-items:center; justify-content:center; gap:.08em; }',
        'body.' + BODY_CLASS + ' .agnative-topnav-shell__right { display:flex; align-items:center; gap:.08em; margin-left:.12em; padding-left:.18em; }',
        'body.' + BODY_CLASS + ' .agnative-topnav-shell__item.selector { appearance:none; -webkit-appearance:none; border:0; background:none; color:rgba(255,255,255,.92); height:2.16em; display:inline-flex; align-items:center; justify-content:center; text-align:center; padding:0 .96em; border-radius:999px; font-size:.83em; font-weight:700; line-height:1; white-space:nowrap; transition:background .2s ease, transform .2s ease, box-shadow .2s ease; }',
        'body.' + BODY_CLASS + ' .agnative-topnav-shell__item--icon.selector { width:2.16em; min-width:2.16em; padding:0; }',
        'body.' + BODY_CLASS + ' .agnative-topnav-shell__item--icon svg { width:1em; height:1em; }',
        'body.' + BODY_CLASS + ' .agnative-topnav-shell__item.is-active, body.' + BODY_CLASS + ' .agnative-topnav-shell__item.hover, body.' + BODY_CLASS + ' .agnative-topnav-shell__item.focus { background:rgba(255,255,255,.14); box-shadow:inset 0 1px 0 rgba(255,255,255,.10); }',
        'body.' + BODY_CLASS + ' .agnative-topnav-rightdock { position:absolute; right:1.15em; top:.46em; z-index:20; height:2.6em; box-sizing:border-box; display:inline-flex; align-items:center; gap:.08em; padding:.21em .32em; border-radius:999px; background:rgba(22,24,30,.28); border:1px solid rgba(255,255,255,.10); box-shadow:inset 0 1px 0 rgba(255,255,255,.10), 0 8px 18px rgba(0,0,0,.12); backdrop-filter:blur(18px) saturate(140%); -webkit-backdrop-filter:blur(18px) saturate(140%); }',
        'body.' + BODY_CLASS + ' .agnative-topnav-rightdock .agnative-topnav-clock { position:static !important; right:auto !important; top:auto !important; z-index:auto !important; height:2.16em !important; min-width:4.2em !important; font-size:.92em !important; padding:0 .75em !important; background:transparent !important; border:0 !important; box-shadow:none !important; backdrop-filter:none !important; -webkit-backdrop-filter:none !important; transition:background .2s ease, transform .2s ease, box-shadow .2s ease; }',

        'body.' + BODY_CLASS + ' .agnative-topnav-clock { position:absolute; right:1.15em; top:.46em; z-index:20; display:inline-flex; align-items:center; justify-content:center; min-width:4.2em; height:2.6em; padding:0 .95em; border-radius:999px; background:rgba(22,24,30,.26); border:1px solid rgba(255,255,255,.10); box-shadow:inset 0 1px 0 rgba(255,255,255,.10), 0 8px 18px rgba(0,0,0,.12); backdrop-filter:blur(18px) saturate(140%); -webkit-backdrop-filter:blur(18px) saturate(140%); color:rgba(255,255,255,.95); font-size:.92em; font-weight:700; letter-spacing:.01em; }',

        'body.' + BODY_CLASS + ' .items-line--type-default { min-height:auto !important; padding-top:0 !important; padding-bottom:.12em !important; margin-bottom:.32em !important; transition:transform .35s cubic-bezier(.22,.61,.36,1) !important; }',
        'body.' + BODY_CLASS + ' .items-line.layer--visible.layer--render.items-line--type-default { padding-top:0 !important; }',
        'body.' + BODY_CLASS + ' .items-line--type-default .items-line__head { margin-bottom:.65em !important; min-height:auto !important; padding-top:0 !important; padding-bottom:.3em !important; padding-left:2.5em !important; padding-right:2.5em !important; font-size:1em !important; }',
        'body.' + BODY_CLASS + ' .items-line__head { display:flex !important; align-items:center !important; justify-content:space-between !important; }',
        'body.' + BODY_CLASS + ' .items-line__more.selector { position:static !important; align-self:flex-end !important; flex-shrink:0 !important; margin:.18em 0 0 1em !important; transform:none !important; font-size:.7em !important; line-height:1.2 !important; padding:.35em .65em !important; opacity:.9 !important; background:rgba(22,24,30,.28) !important; border:1px solid rgba(255,255,255,.10) !important; border-radius:999px !important; }',
        'body.' + BODY_CLASS + ' .items-line__more.selector.focus, body.' + BODY_CLASS + ' .items-line__more.selector.hover { background:rgba(255,255,255,.14) !important; color:rgba(255,255,255,.92) !important; }',
        'body.' + BODY_CLASS + ' .items-line--type-default .items-cards { padding-top:0 !important; padding-left:2.5em !important; padding-right:2.5em !important; font-size:.86em !important; }',
        'body.' + BODY_CLASS + ' .items-cards { padding-left:1.05em !important; padding-right:1.05em !important; gap:.62em !important; }',
        'body.' + BODY_CLASS + ' .items-line__body { padding-left:0 !important; }',
        'body.' + BODY_CLASS + ' .items-line__title { min-width:0 !important; font-size:1em !important; line-height:1.2 !important; font-weight:700 !important; }',
        'body.' + BODY_CLASS + ' .scroll__body.mapping--line { display:flex !important; gap:1.5em !important; padding-left:1.15em !important; padding-right:1.15em !important; }',
        'body.' + BODY_CLASS + ' .scroll__body.mapping--line .full-person:not(.full-person--small) { padding: .6em .55em !important; display:flex !important; flex-direction:column !important; align-items:center !important; text-align:center !important; width:9em !important; border-radius:1.2em !important; background:transparent !important; color:inherit !important; transition: transform .28s cubic-bezier(.34,1.4,.64,1) !important; will-change: transform !important; }',
        'body.' + BODY_CLASS + ' .scroll__body.mapping--line .full-person:not(.full-person--small) .full-person__photo { width:6.8em !important; height:6.8em !important; border-radius:50% !important; margin:0 0 .65em !important; background-color:rgba(255,255,255,.06) !important; background-size:cover !important; background-position:50% 50% !important; overflow:hidden !important; flex-shrink:0 !important; box-shadow: inset 0 1px 0 rgba(255,255,255,.18), inset 0 0 0 1px rgba(255,255,255,.06), 0 6px 14px rgba(0,0,0,.18), 0 12px 28px rgba(0,0,0,.22) !important; transition: box-shadow .28s ease, filter .28s ease !important; }',
        'body.' + BODY_CLASS + ' .scroll__body.mapping--line .full-person:not(.full-person--small) .full-person__photo > img { width:100% !important; height:100% !important; border-radius:50% !important; object-fit:cover !important; object-position:center 20% !important; }',
        'body.' + BODY_CLASS + ' .scroll__body.mapping--line .full-person:not(.full-person--small) .full-person__body { display:flex !important; flex-direction:column !important; align-items:center !important; padding:0 !important; margin:0 !important; max-width:100% !important; }',
        'body.' + BODY_CLASS + ' .scroll__body.mapping--line .full-person:not(.full-person--small) .full-person__name { font-size:1em !important; font-weight:600 !important; color:rgba(255,255,255,.95) !important; margin:0 0 .2em !important; line-height:1.2 !important; max-width:100% !important; overflow:hidden !important; text-overflow:ellipsis !important; display:-webkit-box !important; -webkit-line-clamp:2 !important; -webkit-box-orient:vertical !important; }',
        'body.' + BODY_CLASS + ' .scroll__body.mapping--line .full-person:not(.full-person--small) .full-person__role { font-size:.82em !important; font-weight:400 !important; color:rgba(255,255,255,.58) !important; margin:0 !important; line-height:1.25 !important; max-width:100% !important; overflow:hidden !important; text-overflow:ellipsis !important; display:-webkit-box !important; -webkit-line-clamp:2 !important; -webkit-box-orient:vertical !important; }',
        'body.' + BODY_CLASS + ' .scroll__body.mapping--line .full-person:not(.full-person--small).focus, body.' + BODY_CLASS + ' .scroll__body.mapping--line .full-person:not(.full-person--small).hover { background:transparent !important; color:inherit !important; transform: scale(1.06) translateY(-4px) !important; z-index:10 !important; position:relative !important; }',
        'body.' + BODY_CLASS + ' .scroll__body.mapping--line .full-person:not(.full-person--small).focus .full-person__photo, body.' + BODY_CLASS + ' .scroll__body.mapping--line .full-person:not(.full-person--small).hover .full-person__photo { box-shadow: inset 0 1px 0 rgba(255,255,255,.22), 0 0 0 2px rgba(86,141,255,.92), 0 18px 42px rgba(0,0,0,.28), 0 8px 20px rgba(0,0,0,.16) !important; filter: saturate(1.06) brightness(1.02) !important; }',
        'body.' + BODY_CLASS + ' .scroll__body.mapping--line .full-person:not(.full-person--small).focus .full-person__name, body.' + BODY_CLASS + ' .scroll__body.mapping--line .full-person:not(.full-person--small).hover .full-person__name { color:#fff !important; }',
        'body.' + BODY_CLASS + ' .scroll__body.mapping--line .full-person:not(.full-person--small).focus .full-person__role, body.' + BODY_CLASS + ' .scroll__body.mapping--line .full-person:not(.full-person--small).hover .full-person__role { color:rgba(255,255,255,.78) !important; }',
        'body.' + BODY_CLASS + '[' + PERF_ATTR + '="low"] .scroll__body.mapping--line .full-person:not(.full-person--small).focus, body.' + BODY_CLASS + '[' + PERF_ATTR + '="low"] .scroll__body.mapping--line .full-person:not(.full-person--small).hover { transform: scale(1.04) translateY(-2px) !important; }',
        'body.' + BODY_CLASS + '[' + PERF_ATTR + '="ultra"] .scroll__body.mapping--line .full-person:not(.full-person--small) { transition:none !important; will-change:auto !important; }',
        'body.' + BODY_CLASS + '[' + PERF_ATTR + '="ultra"] .scroll__body.mapping--line .full-person:not(.full-person--small).focus, body.' + BODY_CLASS + '[' + PERF_ATTR + '="ultra"] .scroll__body.mapping--line .full-person:not(.full-person--small).hover { transform:none !important; }',
        'body.' + BODY_CLASS + ' .mapping--grid { display:grid !important; grid-template-columns:repeat(auto-fit, minmax(17.6em, 1fr)) !important; gap: 1em .52em !important; align-items:start !important; }',
        'body.' + BODY_CLASS + '[' + BACKDROP_ATTR + '="off"] .mapping--grid { grid-template-columns:repeat(auto-fit, minmax(13em, 1fr)) !important; }',
        'body.' + BODY_CLASS + '[' + CARD_SIZE_ATTR + '="xs"] .mapping--grid { grid-template-columns:repeat(auto-fit, minmax(14em, 1fr)) !important; }',
        'body.' + BODY_CLASS + '[' + CARD_SIZE_ATTR + '="xs"][' + BACKDROP_ATTR + '="off"] .mapping--grid { grid-template-columns:repeat(auto-fit, minmax(10.4em, 1fr)) !important; }',
        'body.' + BODY_CLASS + '[' + CARD_SIZE_ATTR + '="sm"] .mapping--grid { grid-template-columns:repeat(auto-fit, minmax(15.8em, 1fr)) !important; }',
        'body.' + BODY_CLASS + '[' + CARD_SIZE_ATTR + '="sm"][' + BACKDROP_ATTR + '="off"] .mapping--grid { grid-template-columns:repeat(auto-fit, minmax(11.7em, 1fr)) !important; }',
        'body.' + BODY_CLASS + '[' + CARD_SIZE_ATTR + '="md"] .mapping--grid { grid-template-columns:repeat(auto-fit, minmax(17.6em, 1fr)) !important; }',
        'body.' + BODY_CLASS + '[' + CARD_SIZE_ATTR + '="md"][' + BACKDROP_ATTR + '="off"] .mapping--grid { grid-template-columns:repeat(auto-fit, minmax(13em, 1fr)) !important; }',
        'body.' + BODY_CLASS + '[' + CARD_SIZE_ATTR + '="lg"] .mapping--grid { grid-template-columns:repeat(auto-fit, minmax(19.4em, 1fr)) !important; }',
        'body.' + BODY_CLASS + '[' + CARD_SIZE_ATTR + '="lg"][' + BACKDROP_ATTR + '="off"] .mapping--grid { grid-template-columns:repeat(auto-fit, minmax(14.3em, 1fr)) !important; }',
        'body.' + BODY_CLASS + '[' + CARD_SIZE_ATTR + '="xl"] .mapping--grid { grid-template-columns:repeat(auto-fit, minmax(21.2em, 1fr)) !important; }',
        'body.' + BODY_CLASS + '[' + CARD_SIZE_ATTR + '="xl"][' + BACKDROP_ATTR + '="off"] .mapping--grid { grid-template-columns:repeat(auto-fit, minmax(15.6em, 1fr)) !important; }',
        '@media (max-width: 1279px) { body.' + BODY_CLASS + ' .mapping--grid { grid-template-columns:repeat(auto-fit, minmax(15em, 1fr)) !important; } }',
        '@media (max-width: 1279px) { body.' + BODY_CLASS + '[' + BACKDROP_ATTR + '="off"] .mapping--grid { grid-template-columns:repeat(auto-fit, minmax(11.1em, 1fr)) !important; } }',
        '@media (max-width: 1279px) { body.' + BODY_CLASS + '[' + CARD_SIZE_ATTR + '="xs"] .mapping--grid { grid-template-columns:repeat(auto-fit, minmax(11.9em, 1fr)) !important; } }',
        '@media (max-width: 1279px) { body.' + BODY_CLASS + '[' + CARD_SIZE_ATTR + '="xs"][' + BACKDROP_ATTR + '="off"] .mapping--grid { grid-template-columns:repeat(auto-fit, minmax(8.8em, 1fr)) !important; } }',
        '@media (max-width: 1279px) { body.' + BODY_CLASS + '[' + CARD_SIZE_ATTR + '="sm"] .mapping--grid { grid-template-columns:repeat(auto-fit, minmax(13.4em, 1fr)) !important; } }',
        '@media (max-width: 1279px) { body.' + BODY_CLASS + '[' + CARD_SIZE_ATTR + '="sm"][' + BACKDROP_ATTR + '="off"] .mapping--grid { grid-template-columns:repeat(auto-fit, minmax(9.9em, 1fr)) !important; } }',
        '@media (max-width: 1279px) { body.' + BODY_CLASS + '[' + CARD_SIZE_ATTR + '="md"] .mapping--grid { grid-template-columns:repeat(auto-fit, minmax(15em, 1fr)) !important; } }',
        '@media (max-width: 1279px) { body.' + BODY_CLASS + '[' + CARD_SIZE_ATTR + '="md"][' + BACKDROP_ATTR + '="off"] .mapping--grid { grid-template-columns:repeat(auto-fit, minmax(11.1em, 1fr)) !important; } }',
        '@media (max-width: 1279px) { body.' + BODY_CLASS + '[' + CARD_SIZE_ATTR + '="lg"] .mapping--grid { grid-template-columns:repeat(auto-fit, minmax(16.5em, 1fr)) !important; } }',
        '@media (max-width: 1279px) { body.' + BODY_CLASS + '[' + CARD_SIZE_ATTR + '="lg"][' + BACKDROP_ATTR + '="off"] .mapping--grid { grid-template-columns:repeat(auto-fit, minmax(12.2em, 1fr)) !important; } }',
        '@media (max-width: 1279px) { body.' + BODY_CLASS + '[' + CARD_SIZE_ATTR + '="xl"] .mapping--grid { grid-template-columns:repeat(auto-fit, minmax(18em, 1fr)) !important; } }',
        '@media (max-width: 1279px) { body.' + BODY_CLASS + '[' + CARD_SIZE_ATTR + '="xl"][' + BACKDROP_ATTR + '="off"] .mapping--grid { grid-template-columns:repeat(auto-fit, minmax(13.3em, 1fr)) !important; } }',
        '@media (max-width: 767px) { body.' + BODY_CLASS + ' .mapping--grid { grid-template-columns:repeat(auto-fit, minmax(15em, 1fr)) !important; } }',
        '@media (max-width: 767px) { body.' + BODY_CLASS + '[' + BACKDROP_ATTR + '="off"] .mapping--grid { grid-template-columns:repeat(auto-fit, minmax(11.1em, 1fr)) !important; } }',
        '@media (max-width: 767px) { body.' + BODY_CLASS + '[' + CARD_SIZE_ATTR + '="xs"] .mapping--grid { grid-template-columns:repeat(auto-fit, minmax(11.9em, 1fr)) !important; } }',
        '@media (max-width: 767px) { body.' + BODY_CLASS + '[' + CARD_SIZE_ATTR + '="xs"][' + BACKDROP_ATTR + '="off"] .mapping--grid { grid-template-columns:repeat(auto-fit, minmax(8.8em, 1fr)) !important; } }',
        '@media (max-width: 767px) { body.' + BODY_CLASS + '[' + CARD_SIZE_ATTR + '="sm"] .mapping--grid { grid-template-columns:repeat(auto-fit, minmax(13.4em, 1fr)) !important; } }',
        '@media (max-width: 767px) { body.' + BODY_CLASS + '[' + CARD_SIZE_ATTR + '="sm"][' + BACKDROP_ATTR + '="off"] .mapping--grid { grid-template-columns:repeat(auto-fit, minmax(9.9em, 1fr)) !important; } }',
        '@media (max-width: 767px) { body.' + BODY_CLASS + '[' + CARD_SIZE_ATTR + '="md"] .mapping--grid { grid-template-columns:repeat(auto-fit, minmax(15em, 1fr)) !important; } }',
        '@media (max-width: 767px) { body.' + BODY_CLASS + '[' + CARD_SIZE_ATTR + '="md"][' + BACKDROP_ATTR + '="off"] .mapping--grid { grid-template-columns:repeat(auto-fit, minmax(11.1em, 1fr)) !important; } }',
        '@media (max-width: 767px) { body.' + BODY_CLASS + '[' + CARD_SIZE_ATTR + '="lg"] .mapping--grid { grid-template-columns:repeat(auto-fit, minmax(16.5em, 1fr)) !important; } }',
        '@media (max-width: 767px) { body.' + BODY_CLASS + '[' + CARD_SIZE_ATTR + '="lg"][' + BACKDROP_ATTR + '="off"] .mapping--grid { grid-template-columns:repeat(auto-fit, minmax(12.2em, 1fr)) !important; } }',
        '@media (max-width: 767px) { body.' + BODY_CLASS + '[' + CARD_SIZE_ATTR + '="xl"] .mapping--grid { grid-template-columns:repeat(auto-fit, minmax(18em, 1fr)) !important; } }',
        '@media (max-width: 767px) { body.' + BODY_CLASS + '[' + CARD_SIZE_ATTR + '="xl"][' + BACKDROP_ATTR + '="off"] .mapping--grid { grid-template-columns:repeat(auto-fit, minmax(13.3em, 1fr)) !important; } }',
        '@supports(display:grid){body.' + BODY_CLASS + ' .card {width:auto !important;}}',
        'body.' + BODY_CLASS + ' .card { margin:0 !important; padding-bottom:0 !important; transform-origin:center center !important; overflow:visible !important; }',
        'body.' + BODY_CLASS + ' .items-line .card { width:17.6em !important; flex:0 0 auto !important; }',
        'body.' + BODY_CLASS + '[' + BACKDROP_ATTR + '="off"] .items-line .card { width:13em !important; }',
        'body.' + BODY_CLASS + '[' + CARD_SIZE_ATTR + '="xs"] .items-line .card { width:14em !important; }',
        'body.' + BODY_CLASS + '[' + CARD_SIZE_ATTR + '="xs"][' + BACKDROP_ATTR + '="off"] .items-line .card { width:10.4em !important; }',
        'body.' + BODY_CLASS + '[' + CARD_SIZE_ATTR + '="sm"] .items-line .card { width:15.8em !important; }',
        'body.' + BODY_CLASS + '[' + CARD_SIZE_ATTR + '="sm"][' + BACKDROP_ATTR + '="off"] .items-line .card { width:11.7em !important; }',
        'body.' + BODY_CLASS + '[' + CARD_SIZE_ATTR + '="md"] .items-line .card { width:17.6em !important; }',
        'body.' + BODY_CLASS + '[' + CARD_SIZE_ATTR + '="md"][' + BACKDROP_ATTR + '="off"] .items-line .card { width:13em !important; }',
        'body.' + BODY_CLASS + '[' + CARD_SIZE_ATTR + '="lg"] .items-line .card { width:19.4em !important; }',
        'body.' + BODY_CLASS + '[' + CARD_SIZE_ATTR + '="lg"][' + BACKDROP_ATTR + '="off"] .items-line .card { width:14.3em !important; }',
        'body.' + BODY_CLASS + '[' + CARD_SIZE_ATTR + '="xl"] .items-line .card { width:21.2em !important; }',
        'body.' + BODY_CLASS + '[' + CARD_SIZE_ATTR + '="xl"][' + BACKDROP_ATTR + '="off"] .items-line .card { width:15.6em !important; }',
        // Auto: size ordinary artwork against the selected visible row count.
        'body.' + BODY_CLASS + '[' + CARD_SIZE_ATTR + '="auto"] .items-line--type-default { font-size:var(--glass-row-unit, 1em) !important; }',
        'body.' + BODY_CLASS + '[' + CARD_SIZE_ATTR + '="auto"] .items-line--type-default .items-cards, body.' + BODY_CLASS + '[' + CARD_SIZE_ATTR + '="auto"] .items-line--type-default .scroll__body.mapping--line { width:100% !important; box-sizing:border-box !important; }',
        'body.' + BODY_CLASS + '[' + CARD_SIZE_ATTR + '="auto"] .items-line--type-default .card:not(.card--button-compact):not(.streaming-card--button-compact):not(.card--genre-compact) { width:var(--glass-landscape-width, 17.6em) !important; }',
        'body.' + BODY_CLASS + '[' + CARD_SIZE_ATTR + '="auto"][' + BACKDROP_ATTR + '="off"] .items-line--type-default .card:not(.card--button-compact):not(.streaming-card--button-compact):not(.card--genre-compact) { width:var(--glass-portrait-width, 13em) !important; }',
        'body.' + BODY_CLASS + '[' + CARD_SIZE_ATTR + '="auto"] .mapping--grid { grid-template-columns:repeat(var(--glass-landscape-cols, 5),minmax(0,1fr)) !important; }',
        'body.' + BODY_CLASS + '[' + CARD_SIZE_ATTR + '="auto"][' + BACKDROP_ATTR + '="off"] .mapping--grid { grid-template-columns:repeat(var(--glass-portrait-cols, 7),minmax(0,1fr)) !important; }',
        'body.' + BODY_CLASS + '[' + CARD_SIZE_ATTR + '="auto"][' + FLEX_GAP_ATTR + '="yes"] .items-line--type-default .scroll__body.mapping--line > * + * { margin-left:0 !important; }',
        // Catalog typography is local: previously saved global font settings still apply outside it.
        'body.' + BODY_CLASS + ' .items-line--type-default .items-line__head { --agnative-scale:1; --agnative-category-scale:1; font-size:calc(1em * var(--glass-manual-density, 1)) !important; }',
        'body.' + BODY_CLASS + ' .items-line--type-default .card:not(.card--button-compact):not(.streaming-card--button-compact):not(.card--genre-compact) .card__view, body.' + BODY_CLASS + ' .mapping--grid .card:not(.card--button-compact):not(.streaming-card--button-compact):not(.card--genre-compact) .card__view { --agnative-scale:1; --agnative-category-scale:1; font-size:calc(1em * var(--glass-manual-density, 1)) !important; }',
        'body.' + BODY_CLASS + '[' + CARD_SIZE_ATTR + '="xs"] { --glass-manual-density:.8; }',
        'body.' + BODY_CLASS + '[' + CARD_SIZE_ATTR + '="sm"] { --glass-manual-density:.9; }',
        'body.' + BODY_CLASS + '[' + CARD_SIZE_ATTR + '="md"] { --glass-manual-density:1; }',
        'body.' + BODY_CLASS + '[' + CARD_SIZE_ATTR + '="lg"] { --glass-manual-density:1.1; }',
        'body.' + BODY_CLASS + '[' + CARD_SIZE_ATTR + '="xl"] { --glass-manual-density:1.2; }',
        'body.' + BODY_CLASS + '[' + CARD_SIZE_ATTR + '="auto"] .items-line--type-default .card:not(.card--button-compact):not(.streaming-card--button-compact):not(.card--genre-compact) .card__view, body.' + BODY_CLASS + '[' + CARD_SIZE_ATTR + '="auto"] .mapping--grid .card:not(.card--button-compact):not(.streaming-card--button-compact):not(.card--genre-compact) .card__view { font-size:var(--glass-landscape-unit, 1em) !important; }',
        'body.' + BODY_CLASS + '[' + CARD_SIZE_ATTR + '="auto"][' + BACKDROP_ATTR + '="off"] .items-line--type-default .card:not(.card--button-compact):not(.streaming-card--button-compact):not(.card--genre-compact) .card__view, body.' + BODY_CLASS + '[' + CARD_SIZE_ATTR + '="auto"][' + BACKDROP_ATTR + '="off"] .mapping--grid .card:not(.card--button-compact):not(.streaming-card--button-compact):not(.card--genre-compact) .card__view { font-size:var(--glass-portrait-unit, 1em) !important; }',
        // Compact service/genre cards (e.g. from SURS plugin) — half size of regular cards
        'body.' + BODY_CLASS + ' .card.card--button-compact .nfx-card-overlay, body.' + BODY_CLASS + ' .card.card--button-compact .nfx-card-logo, body.' + BODY_CLASS + ' .card.card--button-compact .nfx-card-rating, body.' + BODY_CLASS + ' .card.streaming-card--button-compact .nfx-card-overlay, body.' + BODY_CLASS + ' .card.streaming-card--button-compact .nfx-card-logo, body.' + BODY_CLASS + ' .card.streaming-card--button-compact .nfx-card-rating, body.' + BODY_CLASS + ' .card.card--genre-compact .nfx-card-overlay, body.' + BODY_CLASS + ' .card.card--genre-compact .nfx-card-logo, body.' + BODY_CLASS + ' .card.card--genre-compact .nfx-card-rating { display:none !important; }',
        'body.' + BODY_CLASS + ' .card.card--button-compact .card__view, body.' + BODY_CLASS + ' .card.streaming-card--button-compact .card__view, body.' + BODY_CLASS + ' .card.card--genre-compact .card__view { display:flex !important; align-items:center !important; justify-content:center !important; padding-bottom:56% !important; background-color:rgba(200,200,200,.16) !important; }',
        'body.' + BODY_CLASS + ' .card.card--button-compact .card__button-label, body.' + BODY_CLASS + ' .card.card--genre-compact .card__genre-label { display:block !important; position:absolute !important; bottom:.42em !important; left:0 !important; right:0 !important; text-align:center !important; color:#fff !important; padding:.34em !important; font-size:calc(.78em * var(--agnative-scale, 1)) !important; font-weight:600 !important; line-height:1.1 !important; z-index:2 !important; text-shadow:0 1px 2px rgba(0,0,0,.7) !important; pointer-events:none !important; }',
        'body.' + BODY_CLASS + ' .card.card--button-compact .card__svg-icon, body.' + BODY_CLASS + ' .card.card--genre-compact .card__svg-icon { position:absolute !important; top:42% !important; left:50% !important; transform:translate(-50%, -50%) !important; width:42% !important; height:42% !important; display:flex !important; align-items:center !important; justify-content:center !important; z-index:1 !important; }',
        'body.' + BODY_CLASS + ' .card.streaming-card--button-compact .streaming-card__svg-icon { position:absolute !important; top:50% !important; left:50% !important; transform:translate(-50%, -50%) !important; width:60% !important; height:60% !important; display:flex !important; align-items:center !important; justify-content:center !important; z-index:1 !important; }',
        'body.' + BODY_CLASS + ' .card.card--button-compact .card__svg-icon svg, body.' + BODY_CLASS + ' .card.card--genre-compact .card__svg-icon svg, body.' + BODY_CLASS + ' .card.streaming-card--button-compact .streaming-card__svg-icon svg, body.' + BODY_CLASS + ' .card.streaming-card--button-compact .streaming-card__svg-icon img { width:100% !important; height:100% !important; object-fit:contain !important; }',
        'body.' + BODY_CLASS + ' .card.card--button-compact .card__svg-icon, body.' + BODY_CLASS + ' .card.card--genre-compact .card__svg-icon, body.' + BODY_CLASS + ' .card.streaming-card--button-compact .streaming-card__svg-icon { transform: translate(-50%, -50%) !important; transition: transform .14s ease-out !important; }',
        'body.' + BODY_CLASS + ' .card.card--button-compact .card__button-label, body.' + BODY_CLASS + ' .card.card--genre-compact .card__genre-label { transform: translate(0, 0) !important; transition: transform .14s ease-out !important; }',


        'body.' + BODY_CLASS + ' .items-line .card.card--button-compact, body.' + BODY_CLASS + ' .items-line .card.streaming-card--button-compact, body.' + BODY_CLASS + ' .items-line .card.card--genre-compact { width:8.8em !important; flex:0 0 auto !important; }',
        'body.' + BODY_CLASS + '[' + CARD_SIZE_ATTR + '="xs"] .items-line .card.card--button-compact, body.' + BODY_CLASS + '[' + CARD_SIZE_ATTR + '="xs"] .items-line .card.streaming-card--button-compact, body.' + BODY_CLASS + '[' + CARD_SIZE_ATTR + '="xs"] .items-line .card.card--genre-compact { width:7em !important; }',
        'body.' + BODY_CLASS + '[' + CARD_SIZE_ATTR + '="sm"] .items-line .card.card--button-compact, body.' + BODY_CLASS + '[' + CARD_SIZE_ATTR + '="sm"] .items-line .card.streaming-card--button-compact, body.' + BODY_CLASS + '[' + CARD_SIZE_ATTR + '="sm"] .items-line .card.card--genre-compact { width:7.9em !important; }',
        'body.' + BODY_CLASS + '[' + CARD_SIZE_ATTR + '="md"] .items-line .card.card--button-compact, body.' + BODY_CLASS + '[' + CARD_SIZE_ATTR + '="md"] .items-line .card.streaming-card--button-compact, body.' + BODY_CLASS + '[' + CARD_SIZE_ATTR + '="md"] .items-line .card.card--genre-compact { width:8.8em !important; }',
        'body.' + BODY_CLASS + '[' + CARD_SIZE_ATTR + '="lg"] .items-line .card.card--button-compact, body.' + BODY_CLASS + '[' + CARD_SIZE_ATTR + '="lg"] .items-line .card.streaming-card--button-compact, body.' + BODY_CLASS + '[' + CARD_SIZE_ATTR + '="lg"] .items-line .card.card--genre-compact { width:9.7em !important; }',
        'body.' + BODY_CLASS + '[' + CARD_SIZE_ATTR + '="xl"] .items-line .card.card--button-compact, body.' + BODY_CLASS + '[' + CARD_SIZE_ATTR + '="xl"] .items-line .card.streaming-card--button-compact, body.' + BODY_CLASS + '[' + CARD_SIZE_ATTR + '="xl"] .items-line .card.card--genre-compact { width:10.6em !important; }',
        // Scale text inside (logo labels, etc) accordingly
        'body.' + BODY_CLASS + ' .card.card--button-compact .card__view, body.' + BODY_CLASS + ' .card.streaming-card--button-compact .card__view, body.' + BODY_CLASS + ' .card.card--genre-compact .card__view { font-size:.85em !important; }',
        'body.' + BODY_CLASS + ' .card .card-watched { position:absolute !important; left:.55em !important; right:.55em !important; bottom:.55em !important; top:auto !important; z-index:3 !important; display:block !important; opacity:0 !important; transform:translateY(.45em) scale(.94) !important; transition: opacity .18s ease 0s, transform .18s ease 0s !important; pointer-events:none !important; background:rgba(15,17,22,.72) !important; border:1px solid rgba(255,255,255,.09) !important; border-radius:.85em !important; box-shadow:0 10px 22px rgba(0,0,0,.4), inset 0 1px 0 rgba(255,255,255,.07) !important; backdrop-filter:blur(16px) saturate(140%) !important; -webkit-backdrop-filter:blur(16px) saturate(140%) !important; overflow:hidden !important; max-height:calc(100% - 1.2em) !important; }',
        'body.' + BODY_CLASS + ' .card.focus .card-watched, body.' + BODY_CLASS + ' .card.hover .card-watched { opacity:1 !important; transform:translateY(0) scale(1) !important; transition: opacity .32s ease 1s, transform .14s ease-out !important; }',
        'body.' + BODY_CLASS + ' .card .card-watched__inner { padding:.5em .75em .6em !important; }',
        'body.' + BODY_CLASS + ' .card .card-watched__body { font-size:.7em !important; line-height:1.25 !important; }',
        'body.' + BODY_CLASS + ' .card .card-watched__item { margin-top:.4em !important; }',
        'body.' + BODY_CLASS + ' .card .card-watched__item:first-child { margin-top:0 !important; }',
        'body.' + BODY_CLASS + ' .card .card__view { padding-bottom:56.25% !important; margin-bottom:0 !important; border-radius:1.55em !important; overflow:hidden !important; clip-path: inset(0 round 1.55em); -webkit-clip-path: inset(0 round 1.55em); box-shadow: inset 0 1px 0 rgba(255,255,255,.22), inset 0 -1.5px 1px rgba(0,0,0,.18), inset 0 0 0 1px rgba(255,255,255,.06), 0 6px 14px rgba(0,0,0,.14), 0 12px 28px rgba(0,0,0,.16) !important; transition: transform .28s cubic-bezier(.22,.61,.36,1), box-shadow .28s ease, filter .28s ease, opacity .18s ease !important; border: 0.1em solid transparent !important; box-sizing: border-box !important; }',
        'body.' + BODY_CLASS + ' .card[data-nfx-switched="1"] .card__view { opacity:1 !important; }',
        'body.' + BODY_CLASS + ' .card__view > *, body.' + BODY_CLASS + ' .card__view img, body.' + BODY_CLASS + ' .card__view .card__img, body.' + BODY_CLASS + ' .card__view .card__image, body.' + BODY_CLASS + ' .card__img, body.' + BODY_CLASS + ' .card__image, body.' + BODY_CLASS + ' .card__filter, body.' + BODY_CLASS + ' .card__filter::before, body.' + BODY_CLASS + ' .card__filter::after { border-radius:1.55em !important; }',
        'body.' + BODY_CLASS + ' .card__img, body.' + BODY_CLASS + ' .card__image { object-fit:cover !important; object-position:center 20% !important; border:none !important; box-shadow:none !important; background-clip:padding-box !important; }',
        'body.' + BODY_CLASS + ' .card.focus .card__view { transform: translateY(-.08em) scale(1.06) !important; filter: saturate(1.06) brightness(1.02) !important; box-shadow: inset 0 1px 0 rgba(255,255,255,.22), 0 0 0 2px rgba(86,141,255,.92), 0 18px 42px rgba(0,0,0,.26), 0 8px 20px rgba(0,0,0,.14) !important; }',
        'body.' + BODY_CLASS + ' .card.hover .card__view { transform: translateY(-.04em) scale(1.03) !important; filter: saturate(1.02) brightness(1.01) !important; box-shadow: inset 0 1px 0 rgba(255,255,255,.18), 0 10px 24px rgba(0,0,0,.16) !important; }',
        'body.' + BODY_CLASS + ' .card.focus::after, body.' + BODY_CLASS + ' .card.hover::after, body.' + BODY_CLASS + ' .card__view::before, body.' + BODY_CLASS + ' .card__view::after { display:none !important; content:none !important; }',
        'body.' + BODY_CLASS + ' .card { transition: transform .28s cubic-bezier(.34,1.4,.64,1) !important; will-change: transform !important; transform-style: flat !important; }',
        // Long grids scroll as one surface. Keep rounding via overflow + border-radius.
        'body.' + BODY_CLASS + ' .mapping--grid .card { will-change:auto !important; }',
        'body.' + BODY_CLASS + ' .mapping--grid .card .card__view { clip-path:none !important; -webkit-clip-path:none !important; }',
        'body.' + BODY_CLASS + ' .card.focus, body.' + BODY_CLASS + ' .card.hover, body.' + BODY_CLASS + ' .card.traverse { transform: scale(1.07) translateY(-6px) !important; z-index: 10 !important; position: relative !important; }',
        'body.' + BODY_CLASS + ' .items-line .card.focus ~ .card, body.' + BODY_CLASS + ' .items-line .card.hover ~ .card { transform: translateX(4px) !important; transition: transform .22s ease !important; }',
        'body.' + BODY_CLASS + '[' + PERF_ATTR + '="low"] .card.focus, body.' + BODY_CLASS + '[' + PERF_ATTR + '="low"] .card.hover, body.' + BODY_CLASS + '[' + PERF_ATTR + '="low"] .card.traverse { transform: scale(1.05) translateY(-3px) !important; }',
        'body.' + BODY_CLASS + '[' + PERF_ATTR + '="ultra"] .card { transition: none !important; will-change: auto !important; }',
        'body.' + BODY_CLASS + '[' + PERF_ATTR + '="ultra"] .card.focus, body.' + BODY_CLASS + '[' + PERF_ATTR + '="ultra"] .card.hover, body.' + BODY_CLASS + '[' + PERF_ATTR + '="ultra"] .card.traverse { transform: none !important; }',
        'body.' + BODY_CLASS + ' .card-episode { width:17.6em !important; flex:0 0 auto !important; margin:0 !important; padding:0 !important; background:transparent !important; border:0 !important; outline:0 !important; box-shadow:none !important; transform:none !important; transform-origin:center center !important; overflow:visible !important; }',
        'body.' + BODY_CLASS + '[' + CARD_SIZE_ATTR + '="xs"] .card-episode { width:14em !important; }',
        'body.' + BODY_CLASS + '[' + CARD_SIZE_ATTR + '="sm"] .card-episode { width:15.8em !important; }',
        'body.' + BODY_CLASS + '[' + CARD_SIZE_ATTR + '="md"] .card-episode { width:17.6em !important; }',
        'body.' + BODY_CLASS + '[' + CARD_SIZE_ATTR + '="lg"] .card-episode { width:19.4em !important; }',
        'body.' + BODY_CLASS + '[' + CARD_SIZE_ATTR + '="xl"] .card-episode { width:21.2em !important; }',
        'body.' + BODY_CLASS + ' .card-episode.focus, body.' + BODY_CLASS + ' .card-episode.hover, body.' + BODY_CLASS + ' .card-episode.focus .card-episode__body, body.' + BODY_CLASS + ' .card-episode.hover .card-episode__body { border:0 !important; outline:0 !important; box-shadow:none !important; background:transparent !important; }',
        'body.' + BODY_CLASS + ' .card-episode { transition: transform .28s cubic-bezier(.34,1.4,.64,1), box-shadow .28s ease !important; will-change: transform !important; }',
        'body.' + BODY_CLASS + ' .card-episode.focus, body.' + BODY_CLASS + ' .card-episode.hover, body.' + BODY_CLASS + ' .card-episode.traverse { transform: scale(1.05) translateY(-4px) !important; box-shadow: 0 16px 40px rgba(0,0,0,.5), 0 6px 16px rgba(0,0,0,.3) !important; z-index: 10 !important; position: relative !important; }',
        'body.' + BODY_CLASS + ' .card-episode__body { background:transparent !important; border:0 !important; outline:0 !important; box-shadow:none !important; padding:0 !important; margin:0 !important; display:block !important; overflow:visible !important; }',
        'body.' + BODY_CLASS + ' .card-episode .full-episode { position:relative !important; display:block !important; background:transparent !important; border:0 !important; box-shadow:none !important; padding:0 !important; margin:0 !important; overflow:visible !important; transform-origin:center center !important; transition: transform .28s cubic-bezier(.22,.61,.36,1) !important; }',
        'body.' + BODY_CLASS + ' .card-episode .full-episode__img { position:relative !important; width:100% !important; height:0 !important; padding-bottom:56.25% !important; margin:0 !important; border-radius:1.55em !important; overflow:hidden !important; clip-path: inset(0 round 1.55em); -webkit-clip-path: inset(0 round 1.55em); box-shadow: inset 0 1px 0 rgba(255,255,255,.22), inset 0 -1.5px 1px rgba(0,0,0,.18), inset 0 0 0 1px rgba(255,255,255,.06), 0 6px 14px rgba(0,0,0,.14), 0 12px 28px rgba(0,0,0,.16) !important; transition: box-shadow .28s ease, filter .28s ease !important; border: 0.1em solid transparent !important; box-sizing: border-box !important; }',
        'body.' + BODY_CLASS + ' .card-episode .full-episode__img > *, body.' + BODY_CLASS + ' .card-episode .full-episode__img img { border-radius:1.55em !important; }',
        'body.' + BODY_CLASS + ' .card-episode .full-episode__img img { position:absolute !important; top:0 !important; left:0 !important; width:100% !important; height:100% !important; object-fit:cover !important; object-position:center center !important; }',
        'body.' + BODY_CLASS + ' .card-episode .full-episode__img::before { content:none !important; display:none !important; }',
        'body.' + BODY_CLASS + ' .card-episode .full-episode__body { position:absolute !important; left:1.02em !important; right:1.02em !important; bottom:.9em !important; top:auto !important; z-index:3 !important; padding:0 !important; margin:0 !important; background:transparent !important; border:0 !important; display:flex !important; flex-direction:column !important; align-items:flex-start !important; text-shadow:0 1px 2px rgba(0,0,0,.95), 0 2px 8px rgba(0,0,0,.85), 0 4px 16px rgba(0,0,0,.7) !important; pointer-events:none !important; }',
        'body.' + BODY_CLASS + ' .card-episode .full-episode__num { position:absolute !important; top:.72em !important; right:.82em !important; left:auto !important; bottom:auto !important; z-index:4 !important; display:inline-flex !important; align-items:center !important; justify-content:center !important; min-width:1.9em !important; font-size: calc(.72em * var(--agnative-scale, 1)) !important; font-weight:800 !important; color:#fff !important; letter-spacing:.04em !important; line-height:1 !important; margin:0 !important; padding:.34em .66em !important; border-radius:.85em !important; background:rgba(12,14,20,.68) !important; border:1px solid rgba(255,255,255,.14) !important; backdrop-filter: blur(10px) saturate(140%) !important; -webkit-backdrop-filter: blur(10px) saturate(140%) !important; box-shadow: 0 4px 10px rgba(0,0,0,.24) !important; text-shadow:none !important; }',
        'body.' + BODY_CLASS + ' .card-episode .full-episode__num::before { content:"EP " !important; opacity:.7 !important; font-weight:700 !important; margin-right:.04em !important; }',
        'body.' + BODY_CLASS + ' .card-episode .nfx-episode-logo { display:block !important; max-height:2.35em !important; max-width:80% !important; margin:0 0 .32em !important; padding:0 !important; background:transparent !important; border:0 !important; border-radius:0 !important; clip-path:none !important; -webkit-clip-path:none !important; object-fit:contain !important; object-position:left center !important; filter: drop-shadow(0 2px 6px rgba(0,0,0,.55)) !important; }',
        'body.' + BODY_CLASS + ' .card-episode .nfx-episode-title { font-size: calc(.95em * var(--agnative-scale, 1)) !important; font-weight:800 !important; color:#fff !important; line-height:1.14 !important; max-width:100% !important; overflow:hidden !important; text-overflow:ellipsis !important; white-space:nowrap !important; margin:0 0 .3em !important; padding:0 !important; letter-spacing:.005em !important; }',
        'body.' + BODY_CLASS + ' .card-episode .full-episode__name { font-size: calc(.82em * var(--agnative-scale, 1)) !important; font-weight:700 !important; color:#fff !important; line-height:1.18 !important; max-width:100% !important; overflow:hidden !important; text-overflow:ellipsis !important; white-space:nowrap !important; margin:0 !important; padding:0 !important; }',
        'body.' + BODY_CLASS + ' .card-episode .full-episode__date { font-size: calc(.68em * var(--agnative-scale, 1)) !important; font-weight:500 !important; color:rgba(255,255,255,.78) !important; line-height:1.2 !important; margin-top:.18em !important; padding:0 !important; letter-spacing:.01em !important; gap: .5em;}',
        'body.' + BODY_CLASS + ' .card-episode__footer { display:none !important; }',
        'body.' + BODY_CLASS + ' .card-episode::before, body.' + BODY_CLASS + ' .card-episode::after, body.' + BODY_CLASS + ' .card-episode__body::before, body.' + BODY_CLASS + ' .card-episode__body::after, body.' + BODY_CLASS + ' .card-episode .full-episode::before, body.' + BODY_CLASS + ' .card-episode .full-episode::after { display:none !important; content:none !important; border:0 !important; outline:0 !important; box-shadow:none !important; background:transparent !important; }',
        'body.' + BODY_CLASS + ' .card-episode.focus .full-episode__img { filter: saturate(1.06) brightness(1.02) !important; box-shadow: inset 0 1px 0 rgba(255,255,255,.22), 0 0 0 2px rgba(86,141,255,.92), 0 18px 42px rgba(0,0,0,.26), 0 8px 20px rgba(0,0,0,.14) !important; }',
        'body.' + BODY_CLASS + ' .card-episode.hover .full-episode__img { filter: saturate(1.02) brightness(1.01) !important; box-shadow: inset 0 1px 0 rgba(255,255,255,.18), 0 10px 24px rgba(0,0,0,.16) !important; }',
        'body.' + BODY_CLASS + ' .card-episode.focus .full-episode { transform: translateY(-.08em) scale(1.06) !important; }',
        'body.' + BODY_CLASS + ' .card-episode.hover .full-episode { transform: translateY(-.04em) scale(1.03) !important; }',











        'body.' + BODY_CLASS + ' .card__vote, body.' + BODY_CLASS + ' .card__quality, body.' + BODY_CLASS + ' .card__type, body.' + BODY_CLASS + ' .card__promo-text, body.' + BODY_CLASS + ' .card__promo-title, body.' + BODY_CLASS + ' .nfx-card-overlay__match { display:none !important; }',
        'body.' + BODY_CLASS + ' .card__title, body.' + BODY_CLASS + ' .card__age { display:none !important; }',
        'body.' + BODY_CLASS + ' .nfx-card-overlay { position:absolute; left:0; right:0; bottom:0; z-index:2; display:flex !important; flex-direction:column; justify-content:center; align-items:flex-start; opacity:1 !important; visibility:visible !important; border-radius:0 0 1.55em 1.55em !important; background:transparent !important; padding:2.15em 1.02em .92em !important;  transition: transform .28s cubic-bezier(.22,.61,.36,1), opacity .24s ease; pointer-events:none; }',
        'body.' + BODY_CLASS + ' .card__view::before { content:"" !important; display:block !important; position:absolute; left:0; right:0; bottom:0; height:8.5em; z-index:1 !important; pointer-events:none; border-radius:0 0 1.55em 1.55em; background:linear-gradient(to top, rgba(0,0,0,.92) 0%, rgba(0,0,0,.78) 18%, rgba(0,0,0,.5) 42%, rgba(0,0,0,.22) 64%, rgba(0,0,0,.06) 82%, transparent 100%) !important; }',
        'body.' + BODY_CLASS + ' .card.card--button-compact .card__view::before, body.' + BODY_CLASS + ' .card.streaming-card--button-compact .card__view::before, body.' + BODY_CLASS + ' .card.card--genre-compact .card__view::before { height:2.4em !important; }',
        'body.' + BODY_CLASS + ' .card.card--button-compact .card__svg-icon, body.' + BODY_CLASS + ' .card.card--genre-compact .card__svg-icon, body.' + BODY_CLASS + ' .card.streaming-card--button-compact .streaming-card__svg-icon { border-radius:.35em !important; overflow:visible !important; background:transparent !important; clip-path:none !important; -webkit-clip-path:none !important; }',
        'body.' + BODY_CLASS + ' .card.card--button-compact .card__svg-icon svg, body.' + BODY_CLASS + ' .card.card--genre-compact .card__svg-icon svg, body.' + BODY_CLASS + ' .card.streaming-card--button-compact .streaming-card__svg-icon svg, body.' + BODY_CLASS + ' .card.streaming-card--button-compact .streaming-card__svg-icon img { border-radius:0 !important; clip-path:none !important; -webkit-clip-path:none !important; }',
        'body.' + BODY_CLASS + '[' + OVERLAY_ALIGN_ATTR + '="start"] .nfx-card-overlay { align-items:flex-start !important; }',
        'body.' + BODY_CLASS + '[' + OVERLAY_ALIGN_ATTR + '="start"] .nfx-card-overlay__title,',
        'body.' + BODY_CLASS + '[' + OVERLAY_ALIGN_ATTR + '="start"] .nfx-card-overlay__local-title,',
        'body.' + BODY_CLASS + '[' + OVERLAY_ALIGN_ATTR + '="start"] .nfx-card-overlay__meta { text-align:left !important; }',
        'body.' + BODY_CLASS + '[' + OVERLAY_ALIGN_ATTR + '="center"] .nfx-card-overlay { align-items:center !important; }',
        'body.' + BODY_CLASS + '[' + OVERLAY_ALIGN_ATTR + '="center"] .nfx-card-overlay__title,',
        'body.' + BODY_CLASS + '[' + OVERLAY_ALIGN_ATTR + '="center"] .nfx-card-overlay__local-title,',
        'body.' + BODY_CLASS + '[' + OVERLAY_ALIGN_ATTR + '="center"] .nfx-card-overlay__meta { text-align:center !important; }',
        'body.' + BODY_CLASS + '[' + OVERLAY_ALIGN_ATTR + '="end"] .nfx-card-overlay { align-items:flex-end !important; }',
        'body.' + BODY_CLASS + '[' + OVERLAY_ALIGN_ATTR + '="end"] .nfx-card-overlay__title,',
        'body.' + BODY_CLASS + '[' + OVERLAY_ALIGN_ATTR + '="end"] .nfx-card-overlay__local-title,',
        'body.' + BODY_CLASS + '[' + OVERLAY_ALIGN_ATTR + '="end"] .nfx-card-overlay__meta { text-align:right !important; }',
        'body.' + BODY_CLASS + ' .card.focus .nfx-card-overlay { transform: translateY(-.02em); }',
        'body.' + BODY_CLASS + ' .nfx-card-overlay__logo, body.' + BODY_CLASS + ' img.nfx-card-overlay__logo { display:block !important; opacity:1 !important; visibility:visible !important; max-height:2.55em !important; max-width:82% !important; margin-bottom:.28em !important; border-radius:0 !important; clip-path:none !important; -webkit-clip-path:none !important; mask-image:none !important; -webkit-mask-image:none !important; overflow:visible !important; }',
        'body.' + BODY_CLASS + ' .nfx-card-overlay__title { color:#fff; font-size:1.02em !important; line-height:1.14 !important; font-weight:800 !important; text-shadow:0 1px 2px rgba(0,0,0,.95), 0 2px 8px rgba(0,0,0,.85), 0 4px 16px rgba(0,0,0,.7) !important; white-space:normal !important; display:-webkit-box !important; -webkit-line-clamp:2 !important; -webkit-box-orient:vertical !important; overflow:hidden !important; }',
        'body.' + BODY_CLASS + ' .nfx-card-overlay__local-title { color:rgba(255,255,255,.92) !important; opacity:.85 !important; font-size:.78em !important; line-height:1.2 !important; font-weight:600 !important; letter-spacing:.01em !important; text-shadow:0 1px 2px rgba(0,0,0,.95), 0 2px 6px rgba(0,0,0,.85), 0 3px 12px rgba(0,0,0,.7) !important; white-space:normal !important; display:-webkit-box !important; -webkit-line-clamp:2 !important; -webkit-box-orient:vertical !important; overflow:hidden !important; margin-bottom:.22em !important; }',
        'body.' + BODY_CLASS + ' .nfx-card-overlay__meta { color:rgba(255,255,255,.92); font-size:.74em !important; margin-top:.2em !important; line-height:1.28 !important; white-space:normal !important; max-width:100% !important; text-shadow:0 1px 2px rgba(0,0,0,.95), 0 2px 6px rgba(0,0,0,.85), 0 3px 12px rgba(0,0,0,.7) !important; }',
        'body.' + BODY_CLASS + ' .nfx-card-logo { position:absolute; top:.7em; left:.82em; z-index:4; display:inline-flex !important; opacity:1 !important; visibility:visible !important; align-items:center; justify-content:center; padding:.38em .88em; border-radius:.92em; background:rgba(12,14,20,.62); border:1px solid rgba(255,255,255,.12); color:rgba(255,255,255,.96); font-size:.74em; font-weight:800; letter-spacing:.05em; backdrop-filter: blur(10px) saturate(140%); -webkit-backdrop-filter: blur(10px) saturate(140%); pointer-events:none; }',
        'body.' + BODY_CLASS + ' { --agnative-scale: 1; --agnative-category-scale: 1; }',
        'body.' + BODY_CLASS + '[' + FONT_SIZE_ATTR + '="xs"] { --agnative-scale: .85; }',
        'body.' + BODY_CLASS + '[' + FONT_SIZE_ATTR + '="sm"] { --agnative-scale: .92; }',
        'body.' + BODY_CLASS + '[' + FONT_SIZE_ATTR + '="md"] { --agnative-scale: 1; }',
        'body.' + BODY_CLASS + '[' + FONT_SIZE_ATTR + '="lg"] { --agnative-scale: 1.12; }',
        'body.' + BODY_CLASS + '[' + FONT_SIZE_ATTR + '="xl"] { --agnative-scale: 1.24; }',
        'body.' + BODY_CLASS + '[' + CATEGORY_SIZE_ATTR + '="xs"] { --agnative-category-scale: .78; }',
        'body.' + BODY_CLASS + '[' + CATEGORY_SIZE_ATTR + '="sm"] { --agnative-category-scale: .9; }',
        'body.' + BODY_CLASS + '[' + CATEGORY_SIZE_ATTR + '="md"] { --agnative-category-scale: 1; }',
        'body.' + BODY_CLASS + '[' + CATEGORY_SIZE_ATTR + '="lg"] { --agnative-category-scale: 1.18; }',
        'body.' + BODY_CLASS + '[' + CATEGORY_SIZE_ATTR + '="xl"] { --agnative-category-scale: 1.4; }',
        'body.' + BODY_CLASS + ' .agnative-topnav-shell__item.selector { font-size: calc(.85em * var(--agnative-scale, 1)) !important; }',
        'body.' + BODY_CLASS + ' .agnative-topnav-clock { font-size: calc(.88em * var(--agnative-scale, 1)) !important; }',
        'body.' + BODY_CLASS + ' .items-line__title { font-size: calc(1em * var(--agnative-scale, 1) * var(--agnative-category-scale, 1)) !important; }',
        'body.' + BODY_CLASS + ' .items-line__more.selector { font-size: calc(.72em * var(--agnative-scale, 1) * var(--agnative-category-scale, 1)) !important; }',
        'body.' + BODY_CLASS + ' .nfx-card-overlay__title { font-size: calc(1em * var(--agnative-scale, 1)) !important; }',
        'body.' + BODY_CLASS + ' .nfx-card-overlay__meta { font-size: calc(.72em * var(--agnative-scale, 1)) !important; }',
        'body.' + BODY_CLASS + ' .nfx-card-logo { font-size: calc(.72em * var(--agnative-scale, 1)) !important; }',
        'body.' + BODY_CLASS + ' .nfx-card-rating { position:absolute; top:.7em; right:.82em; z-index:4; display:inline-flex; align-items:center; justify-content:center; padding:.32em .66em; border-radius:.85em; background:rgba(12,14,20,.68); border:1px solid rgba(255,255,255,.14); color:rgba(255,255,255,.96); font-size: calc(.72em * var(--agnative-scale, 1)); font-weight:800; letter-spacing:.02em; backdrop-filter: blur(10px) saturate(140%); -webkit-backdrop-filter: blur(10px) saturate(140%); pointer-events:none; box-shadow: 0 4px 10px rgba(0,0,0,.24); }',
        // Keep both pills compact and in distinct horizontal regions.
        'body.' + BODY_CLASS + ' .card__view .nfx-card-logo { top:.6em; left:.65em; padding:.28em .55em; max-width:56%; box-sizing:border-box; line-height:1.1; white-space:nowrap; overflow:hidden; }',
        'body.' + BODY_CLASS + ' .card__view .nfx-card-rating { top:.6em; right:.65em; padding:.28em .5em; max-width:32%; box-sizing:border-box; line-height:1.1; white-space:nowrap; overflow:hidden; }',
        'body.' + BODY_CLASS + '[' + RATING_STYLE_ATTR + '="color"] .nfx-card-rating[data-score="1"]  { color:#ff4444 !important; border-color:rgba(255,68,68,.35) !important; }',
        'body.' + BODY_CLASS + '[' + RATING_STYLE_ATTR + '="color"] .nfx-card-rating[data-score="2"]  { color:#ff6633 !important; border-color:rgba(255,102,51,.35) !important; }',
        'body.' + BODY_CLASS + '[' + RATING_STYLE_ATTR + '="color"] .nfx-card-rating[data-score="3"]  { color:#ff8800 !important; border-color:rgba(255,136,0,.35) !important; }',
        'body.' + BODY_CLASS + '[' + RATING_STYLE_ATTR + '="color"] .nfx-card-rating[data-score="4"]  { color:#ffaa00 !important; border-color:rgba(255,170,0,.35) !important; }',
        'body.' + BODY_CLASS + '[' + RATING_STYLE_ATTR + '="color"] .nfx-card-rating[data-score="5"]  { color:#ffcc00 !important; border-color:rgba(255,204,0,.35) !important; }',
        'body.' + BODY_CLASS + '[' + RATING_STYLE_ATTR + '="color"] .nfx-card-rating[data-score="6"]  { color:#ddee00 !important; border-color:rgba(221,238,0,.35) !important; }',
        'body.' + BODY_CLASS + '[' + RATING_STYLE_ATTR + '="color"] .nfx-card-rating[data-score="7"]  { color:#aadd00 !important; border-color:rgba(170,221,0,.35) !important; }',
        'body.' + BODY_CLASS + '[' + RATING_STYLE_ATTR + '="color"] .nfx-card-rating[data-score="8"]  { color:#66cc33 !important; border-color:rgba(102,204,51,.35) !important; }',
        'body.' + BODY_CLASS + '[' + RATING_STYLE_ATTR + '="color"] .nfx-card-rating[data-score="9"]  { color:#33bb33 !important; border-color:rgba(51,187,51,.35) !important; }',
        'body.' + BODY_CLASS + '[' + RATING_STYLE_ATTR + '="color"] .nfx-card-rating[data-score="10"] { color:#00bb44 !important; border-color:rgba(0,187,68,.35) !important; }',
        'body.' + BODY_CLASS + '[' + RATING_STYLE_ATTR + '="mono"] .nfx-card-rating { color:rgba(255,255,255,.96) !important; background:rgba(255,255,255,.12) !important; border-color:rgba(255,255,255,.18) !important; }',
        'body.' + BODY_CLASS + '[' + BADGE_ATTR + '="off"] .nfx-card-logo { display:none !important; }',
        'body.' + BODY_CLASS + '[' + RATING_ATTR + '="off"] .nfx-card-rating { display:none !important; }',
        'body.' + BODY_CLASS + '[' + BACKDROP_ATTR + '="off"] .card .card__view { padding-bottom:140% !important; }',
        'body.' + BODY_CLASS + '[' + BACKDROP_ATTR + '="off"] .card.card--button-compact .card__view, body.' + BODY_CLASS + '[' + BACKDROP_ATTR + '="off"] .card.streaming-card--button-compact .card__view, body.' + BODY_CLASS + '[' + BACKDROP_ATTR + '="off"] .card.card--genre-compact .card__view { padding-bottom:56% !important; }',
        'body.' + BODY_CLASS + '[' + BACKDROP_ATTR + '="off"] .card__img, body.' + BODY_CLASS + '[' + BACKDROP_ATTR + '="off"] .card__image { object-position:center center !important; }',
        'body.' + BODY_CLASS + '[' + BACKDROP_ATTR + '="off"] .nfx-card-overlay { display:flex !important; background:transparent !important; padding:5em 1em 1em !important; border-radius:0 0 1.55em 1.55em !important; }',
        'body.' + BODY_CLASS + '[' + BACKDROP_ATTR + '="off"] .nfx-card-rating { display:inline-flex !important; }',
        'body.' + BODY_CLASS + '[' + BACKDROP_ATTR + '="off"] .nfx-card-logo { display:inline-flex !important; }',
        'body.' + BODY_CLASS + '[' + BADGE_ATTR + '="off"][' + BACKDROP_ATTR + '="off"] .nfx-card-logo { display:none !important; }',
        'body.' + BODY_CLASS + '[' + RATING_ATTR + '="off"][' + BACKDROP_ATTR + '="off"] .nfx-card-rating { display:none !important; }',
        'body.' + BODY_CLASS + '[' + BACKDROP_ATTR + '="off"] .nfx-card-overlay__logo { max-height:2.2em !important; max-width:78% !important; margin-bottom:.24em !important; }',
        'body.' + BODY_CLASS + '[' + LOGO_SIZE_ATTR + '="xs"] .nfx-card-overlay__logo { max-width:50% !important; max-height:1.7em !important; }',
        'body.' + BODY_CLASS + '[' + LOGO_SIZE_ATTR + '="sm"] .nfx-card-overlay__logo { max-width:64% !important; max-height:1.95em !important; }',
        'body.' + BODY_CLASS + '[' + LOGO_SIZE_ATTR + '="lg"] .nfx-card-overlay__logo { max-width:90% !important; max-height:2.6em !important; }',
        'body.' + BODY_CLASS + '[' + LOGO_SIZE_ATTR + '="xl"] .nfx-card-overlay__logo { max-width:100% !important; max-height:3.1em !important; }',
        'body.' + BODY_CLASS + '[' + BACKDROP_ATTR + '="off"] .nfx-card-overlay__title { font-size: calc(.95em * var(--agnative-scale, 1)) !important; font-weight:800 !important; line-height:1.16 !important; white-space:normal !important; display:-webkit-box !important; -webkit-line-clamp:2 !important; -webkit-box-orient:vertical !important; overflow:hidden !important; }',
        'body.' + BODY_CLASS + '[' + BACKDROP_ATTR + '="off"] .nfx-card-overlay__meta { font-size: calc(.68em * var(--agnative-scale, 1)) !important; margin-top:.18em !important; opacity:.85 !important; white-space:normal !important; }',
        'body.' + BODY_CLASS + '[' + BACKDROP_ATTR + '="off"] .card__title { display:none !important; }',
        'body.' + BODY_CLASS + ' .community-watches-line-title,',
        'body.' + BODY_CLASS + ' .community-watches__title,',
        'body.' + BODY_CLASS + ' .community-watches .items-line__title,',
        'body.' + BODY_CLASS + ' .community-watches__line-title {',
        '  font-size: calc(1em * var(--agnative-scale, 1) * var(--agnative-category-scale, 1)) !important;',
        '  line-height: 1.2 !important;',
        '  font-weight: 700 !important;',
        '  letter-spacing: .01em !important;',
        '  margin: 0 !important;',
        '}',

        // BEGIN FULL CARD GLASS — native layouts, native visibility, no additional images.
        'body.' + BODY_CLASS + ' .full-start-new { padding-bottom:2.5em !important; }',
        'body.' + BODY_CLASS + ' .full-start-new__right { min-width:0 !important; }',
        'body.' + BODY_CLASS + ' .full-start-new__poster, body.' + BODY_CLASS + ' .full-start__poster { border-radius:1.55em !important; }',
        'body.' + BODY_CLASS + ' .full-start-new__img, body.' + BODY_CLASS + ' .full-start__img { border-radius:1.55em !important; }',
        'body.' + BODY_CLASS + ' .full-start-new__poster, body.' + BODY_CLASS + ' .full-start__img { box-shadow:inset 0 1px 0 rgba(255,255,255,.22), 0 0 0 1px rgba(255,255,255,.10), 0 6px 14px rgba(0,0,0,.14), 0 12px 28px rgba(0,0,0,.16) !important; }',
        'body.' + BODY_CLASS + ' .full-start-new__title, body.' + BODY_CLASS + ' .full-start__title { font-size:3em !important; font-size:calc(3em * var(--agnative-scale, 1)) !important; font-weight:800 !important; letter-spacing:-.025em !important; line-height:1.1 !important; margin:0 0 .28em !important; color:rgba(255,255,255,.98) !important; -webkit-line-clamp:2 !important; line-clamp:2 !important; max-height:2.2em !important; }',
        'body.' + BODY_CLASS + ' .full-start-new__head, body.' + BODY_CLASS + ' .full-start-new__details, body.' + BODY_CLASS + ' .full-start__title-original { color:rgba(255,255,255,.76) !important; font-size:1.05em !important; font-weight:500 !important; line-height:1.35 !important; }',
        'body.' + BODY_CLASS + ' .full-start-new__head { margin-bottom:.55em !important; }',
        'body.' + BODY_CLASS + ' .full-start-new__tagline { color:rgba(255,255,255,.78) !important; font-size:1.18em !important; font-weight:500 !important; line-height:1.35 !important; margin:0 0 .8em !important; }',
        'body.' + BODY_CLASS + ' .full-start-new__details { min-height:0 !important; margin-bottom:1.1em !important; }',
        'body.' + BODY_CLASS + ' .full-start-new__details > * { margin:.25em .45em !important; }',
        'body.' + BODY_CLASS + ' .full-start-new__details > .glass-native-quality { display:none !important; }',
        'body.' + BODY_CLASS + ' .full-start-new__details > .glass-full-quality, body.' + BODY_CLASS + ' .full-start-new__details > .glass-quality-separator { display:inline !important; }',
        'body.' + BODY_CLASS + ' .full-start-new__rate-line { flex-wrap:wrap !important; margin-bottom:1.15em !important; }',
        'body.' + BODY_CLASS + ' .full-start-new__rate-line > * { margin:0 .55em .4em 0 !important; }',
        'body.' + BODY_CLASS + ' .full-start-new .full-start__rate, body.' + BODY_CLASS + ' .full-start .full-start__rate, body.' + BODY_CLASS + ' .glass-home-ratings .full-start__rate { border-radius:999px !important; background:rgba(12,14,20,.68) !important; border:1px solid rgba(255,255,255,.14) !important; color:rgba(255,255,255,.96) !important; font-size:1.1em !important; font-weight:700 !important; padding:.22em .55em !important; box-sizing:border-box !important; }',
        'body.' + BODY_CLASS + ' .full-start-new .full-start__rate > div:first-child, body.' + BODY_CLASS + ' .full-start .full-start__rate > div:first-child, body.' + BODY_CLASS + ' .glass-home-ratings .full-start__rate > div:first-child { background:transparent !important; width:auto !important; min-width:1.7em !important; height:auto !important; font-weight:800 !important; font-variant-numeric:tabular-nums; }',
        'body.' + BODY_CLASS + ' .full-start-new .full-start__rate > div:last-child, body.' + BODY_CLASS + ' .full-start .full-start__rate > div:last-child, body.' + BODY_CLASS + ' .glass-home-ratings .full-start__rate > div:last-child { padding:0 0 0 .4em !important; color:rgba(255,255,255,.65) !important; font-size:.72em !important; font-weight:600 !important; }',
        'body.' + BODY_CLASS + ' .full-start-new .full-start__pg, body.' + BODY_CLASS + ' .full-start .full-start__pg, body.' + BODY_CLASS + ' .glass-home-ratings .full-start__pg { border-radius:999px !important; border:1px solid rgba(255,255,255,.16) !important; background:rgba(12,14,20,.5) !important; color:rgba(255,255,255,.86) !important; font-size:.9em !important; padding:.35em .6em !important; }',

        // Style the actual action row only; do not reveal hidden source nodes.
        'body.' + BODY_CLASS + ' .full-start-new__buttons, body.' + BODY_CLASS + ' .full-start__buttons { flex-wrap:wrap !important; overflow:visible !important; align-items:center !important; padding:.12em !important; margin:-.12em !important; }',
        'body.' + BODY_CLASS + ' .full-start-new__buttons > .full-start__button, body.' + BODY_CLASS + ' .full-start__buttons > .full-start__button { flex:0 0 auto !important; max-width:100% !important; height:auto !important; min-height:2.8em !important; box-sizing:border-box !important; margin:0 .4em .4em 0 !important; padding:.55em .85em !important; border-radius:999px !important; border:1px solid rgba(255,255,255,.10) !important; background:rgba(22,24,30,.28) !important; color:rgba(255,255,255,.92) !important; font-size:1em !important; font-weight:700 !important; line-height:1.2 !important; box-shadow:inset 0 1px 0 rgba(255,255,255,.10) !important; transition:background .18s ease, box-shadow .18s ease !important; }',
        'body.' + BODY_CLASS + ' .full-start-new__buttons > .full-start__button > svg, body.' + BODY_CLASS + ' .full-start__buttons > .full-start__button > svg { width:1.18em !important; height:1.18em !important; flex-shrink:0 !important; }',
        'body.' + BODY_CLASS + ' .full-start-new__buttons > .full-start__button > svg + span, body.' + BODY_CLASS + ' .full-start__buttons > .full-start__button > svg + span { margin:.0em 0 0 .5em !important; }',
        'body.' + BODY_CLASS + ' .full-start-new__buttons > .full-start__button > span:not(.hide), body.' + BODY_CLASS + ' .full-start__buttons > .full-start__button > span:not(.hide) { display:block !important; min-width:0 !important; white-space:normal !important; overflow-wrap:break-word; }',
        'body.' + BODY_CLASS + ' .full-start-new__buttons > .full-start__button.focus, body.' + BODY_CLASS + ' .full-start-new__buttons > .full-start__button.hover, body.' + BODY_CLASS + ' .full-start__buttons > .full-start__button.focus, body.' + BODY_CLASS + ' .full-start__buttons > .full-start__button.hover { background:rgba(255,255,255,.14) !important; color:rgba(255,255,255,.92) !important; border-color:rgba(255,255,255,.10) !important; box-shadow:inset 0 1px 0 rgba(255,255,255,.10) !important; outline:none !important; transform:none !important; }',
        'body.' + BODY_CLASS + ' .full-start-new__buttons > .full-start__button:active, body.' + BODY_CLASS + ' .full-start__buttons > .full-start__button:active { background:rgba(255,255,255,.14) !important; }',
        'body.' + BODY_CLASS + ' .full-start-new__buttons > .full-start__button.loading:before, body.' + BODY_CLASS + ' .full-start__buttons > .full-start__button.loading:before { top:50% !important; left:.85em !important; width:1.18em !important; height:1.18em !important; transform:translateY(-50%) !important; filter:none !important; }',
        'body.' + BODY_CLASS + '.true--mobile .full-start-new__buttons > .full-start__button, body.' + BODY_CLASS + '.true--mobile .full-start__buttons > .full-start__button { min-height:44px !important; min-width:44px !important; }',

        // Description and native metadata/tags get the same restrained surfaces.
        'body.' + BODY_CLASS + ' .full-descr__left { min-width:0 !important; border-radius:1.35em !important; padding:1.15em !important; box-sizing:border-box !important; background:rgba(22,24,30,.24) !important; border:1px solid rgba(255,255,255,.10) !important; }',
        'body.' + BODY_CLASS + ' .full-descr__text { font-size:1.12em !important; font-weight:400 !important; line-height:1.5 !important; color:rgba(255,255,255,.92) !important; border-radius:.85em !important; }',
        'body.' + BODY_CLASS + ' .full-descr__text.focus, body.' + BODY_CLASS + ' .full-descr__text.hover { color:#fff !important; background:rgba(255,255,255,.08) !important; outline:2px solid rgba(86,141,255,.92) !important; outline-offset:2px !important; }',
        'body.' + BODY_CLASS + ' .full-descr__info-name { font-size:.85em !important; color:rgba(255,255,255,.60) !important; font-weight:600 !important; margin-bottom:.35em !important; }',
        'body.' + BODY_CLASS + ' .full-descr__info-body { font-size:1.05em !important; color:rgba(255,255,255,.94) !important; font-weight:600 !important; }',
        'body.' + BODY_CLASS + ' .full-descr__tags .tag-count, body.' + BODY_CLASS + ' .full-descr__tag { border-radius:999px !important; background:rgba(22,24,30,.28) !important; color:rgba(255,255,255,.92) !important; border:1px solid rgba(255,255,255,.10) !important; }',
        'body.' + BODY_CLASS + ' .full-descr__tags .tag-count.focus, body.' + BODY_CLASS + ' .full-descr__tags .tag-count.hover, body.' + BODY_CLASS + ' .full-descr__tag.focus, body.' + BODY_CLASS + ' .full-descr__tag.hover { background:rgba(255,255,255,.14) !important; color:rgba(255,255,255,.92) !important; box-shadow:inset 0 1px 0 rgba(255,255,255,.10) !important; outline:none !important; }',
        'body.' + BODY_CLASS + ' .full-descr__tags .tag-count__count { background:transparent !important; color:inherit !important; border:0 !important; box-shadow:none !important; border-radius:0 !important; padding:.4em .6em .4em .15em !important; }',
        '@media (min-width:481px) {',
        '  body.' + BODY_CLASS + ' .full-start-new__left { margin-right:1.6em !important; }',
        '}',
        '@media (max-width:900px) {',
        '  body.' + BODY_CLASS + ' .full-start-new__title, body.' + BODY_CLASS + ' .full-start__title { font-size:2.2em !important; font-size:calc(2.2em * var(--agnative-scale, 1)) !important; }',
        '}',
        '@media (max-width:480px) {',
        '  body.' + BODY_CLASS + ' .full-start-new__title, body.' + BODY_CLASS + ' .full-start__title { font-size:1.9em !important; font-size:calc(1.9em * var(--agnative-scale, 1)) !important; max-height:3.3em !important; -webkit-line-clamp:3 !important; line-clamp:3 !important; }',
        '  body.' + BODY_CLASS + ' .full-start-new__right { background:linear-gradient(to bottom, rgba(22,24,30,.94), rgba(22,24,30,.12)) !important; border-radius:1.55em 1.55em 0 0 !important; }',
        '  body.' + BODY_CLASS + ' .full-descr__left { padding:.85em !important; }',
        '}',
        // Static tints instead of per-button backdrop filters. Keep focus in all profiles.
        'body.' + BODY_CLASS + '[' + PERF_ATTR + '="low"] .full-start-new__buttons > .full-start__button, body.' + BODY_CLASS + '[' + PERF_ATTR + '="low"] .full-start__buttons > .full-start__button { transition-duration:.12s !important; }',
        'body.' + BODY_CLASS + '[' + PERF_ATTR + '="ultra"] .full-start-new__buttons > .full-start__button, body.' + BODY_CLASS + '[' + PERF_ATTR + '="ultra"] .full-start__buttons > .full-start__button { transition:none !important; }',
        'body.' + BODY_CLASS + '[' + PERF_ATTR + '="ultra"] .full-start-new__poster, body.' + BODY_CLASS + '[' + PERF_ATTR + '="ultra"] .full-start__img { box-shadow:none !important; }',
        'body.' + BODY_CLASS + '[' + PERF_ATTR + '="ultra"] .full-start-new__buttons > .full-start__button:not(.focus):not(.hover), body.' + BODY_CLASS + '[' + PERF_ATTR + '="ultra"] .full-start__buttons > .full-start__button:not(.focus):not(.hover) { box-shadow:none !important; }',
        // END FULL CARD GLASS

        // Compact native touch navigation: same glass treatment as the top bar.
        // Leave native visibility and click handlers untouched.
        'body.' + BODY_CLASS + ' .navigation-bar { position:fixed !important; left:50% !important; right:auto !important; top:auto !important; bottom:.8em !important; bottom:calc(.8em + env(safe-area-inset-bottom, 0px)) !important; transform:translateX(-50%) !important; width:17em !important; max-width:calc(100vw - 2em) !important; height:auto !important; padding:0 !important; box-sizing:border-box !important; font-size:1em !important; }',
        'body.' + BODY_CLASS + ' .navigation-bar__body { width:100% !important; height:auto !important; min-width:0 !important; box-sizing:border-box !important; display:flex !important; flex-direction:row !important; align-items:center !important; justify-content:space-between !important; padding:.21em .32em !important; border-radius:999px !important; background:rgba(22,24,30,.28) !important; border:1px solid rgba(255,255,255,.10) !important; box-shadow:inset 0 1px 0 rgba(255,255,255,.10), 0 8px 18px rgba(0,0,0,.12) !important; backdrop-filter:blur(18px) saturate(140%) !important; -webkit-backdrop-filter:blur(18px) saturate(140%) !important; font-size:1em !important; }',
        'body.' + BODY_CLASS + ' .navigation-bar__item { flex:1 1 0 !important; width:auto !important; min-width:44px !important; height:2.6em !important; min-height:44px !important; appearance:none !important; -webkit-appearance:none !important; border:0 !important; background:none !important; color:rgba(255,255,255,.92) !important; display:inline-flex !important; align-items:center !important; justify-content:center !important; text-align:center !important; padding:0 !important; border-radius:999px !important; line-height:1 !important; transition:background .2s ease, box-shadow .2s ease !important; cursor:pointer !important; }',
        'body.' + BODY_CLASS + ' .navigation-bar__icon { width:1.22em !important; height:1.22em !important; display:inline-flex !important; align-items:center !important; justify-content:center !important; margin:0 !important; color:inherit !important; }',
        'body.' + BODY_CLASS + ' .navigation-bar__icon svg { width:100% !important; height:100% !important; stroke-width:2 !important; }',
        'body.' + BODY_CLASS + ' .navigation-bar__label { display:none !important; }',
        'body.' + BODY_CLASS + ' .navigation-bar__item.is-active, body.' + BODY_CLASS + ' .navigation-bar__item.hover, body.' + BODY_CLASS + ' .navigation-bar__item.focus, body.' + BODY_CLASS + ' .navigation-bar__item:active, body.' + BODY_CLASS + ' .navigation-bar__item:focus { background:rgba(255,255,255,.14) !important; box-shadow:inset 0 1px 0 rgba(255,255,255,.10) !important; color:rgba(255,255,255,.98) !important; }',
        // Keep the side layout on short landscape phones; tablets stay horizontal.
        '@media (orientation: landscape) and (max-height: 500px) {',
        '  body.' + BODY_CLASS + '.orientation--landscape .navigation-bar { left:auto !important; right:.8em !important; right:calc(.8em + env(safe-area-inset-right, 0px)) !important; top:50% !important; bottom:auto !important; width:auto !important; max-width:none !important; transform:translateY(-50%) !important; }',
        '  body.' + BODY_CLASS + '.orientation--landscape .navigation-bar__body { width:auto !important; flex-direction:column !important; padding:.32em .21em !important; }',
        '  body.' + BODY_CLASS + '.orientation--landscape .navigation-bar__item { flex:0 0 auto !important; width:2.6em !important; }',
        '}',

        'body.' + BODY_CLASS + '[' + FLEX_GAP_ATTR + '="no"] .agnative-topnav-shell__inner { gap: 0 !important; }',
        'body.' + BODY_CLASS + '[' + FLEX_GAP_ATTR + '="no"] .agnative-topnav-shell__inner > * + * { margin-left: .18em !important; }',
        'body.' + BODY_CLASS + '[' + FLEX_GAP_ATTR + '="no"] .agnative-topnav-shell__items { gap: 0 !important; }',
        'body.' + BODY_CLASS + '[' + FLEX_GAP_ATTR + '="no"] .agnative-topnav-shell__items > * + * { margin-right: .08em !important; }',
        'body.' + BODY_CLASS + '[' + FLEX_GAP_ATTR + '="no"] .agnative-topnav-shell__right { gap: 0 !important; }',
        'body.' + BODY_CLASS + '[' + FLEX_GAP_ATTR + '="no"] .agnative-topnav-shell__right > * + * { margin-left: .08em !important; }',
        'body.' + BODY_CLASS + '[' + FLEX_GAP_ATTR + '="no"] .agnative-topnav-rightdock { gap: 0 !important; }',
        'body.' + BODY_CLASS + '[' + FLEX_GAP_ATTR + '="no"] .agnative-topnav-rightdock > * + * { margin-left: .08em !important; }',
        'body.' + BODY_CLASS + '[' + FLEX_GAP_ATTR + '="no"] .items-cards { gap: 0 !important; }',
        'body.' + BODY_CLASS + '[' + FLEX_GAP_ATTR + '="no"] .items-cards > * + * { margin-left: .62em !important; }',
        'body.' + BODY_CLASS + '[' + FLEX_GAP_ATTR + '="no"] .scroll__body.mapping--line { gap: 0 !important; }',
        'body.' + BODY_CLASS + '[' + FLEX_GAP_ATTR + '="no"] .scroll__body.mapping--line > * + * { margin-left: 1.5em !important; }',
        'body.' + BODY_CLASS + '[' + FLEX_GAP_ATTR + '="no"] .full-episode__date { gap: 0 !important; }',
        'body.' + BODY_CLASS + '[' + FLEX_GAP_ATTR + '="no"] .full-episode__date > * + * { margin-left: .5em !important; }',

        'body.' + BODY_CLASS + '[' + PERF_ATTR + '="low"] .head__navigator,',
        'body.' + BODY_CLASS + '[' + PERF_ATTR + '="low"] .head__menu-icon,',
        'body.' + BODY_CLASS + '[' + PERF_ATTR + '="low"] .agnative-topnav-shell__inner,',
        'body.' + BODY_CLASS + '[' + PERF_ATTR + '="low"] .agnative-topnav-rightdock,',
        'body.' + BODY_CLASS + '[' + PERF_ATTR + '="low"] .agnative-topnav-clock,',
        'body.' + BODY_CLASS + '[' + PERF_ATTR + '="low"] .navigation-bar__body,',
        'body.' + BODY_CLASS + '[' + PERF_ATTR + '="low"] .settings__content.layer--height,',
        'body.' + BODY_CLASS + '[' + PERF_ATTR + '="low"] .selectbox__content.layer--height,',
        'body.' + BODY_CLASS + '[' + PERF_ATTR + '="low"] .nfx-card-logo,',
        'body.' + BODY_CLASS + '[' + PERF_ATTR + '="low"] .nfx-card-rating,',
        'body.' + BODY_CLASS + '[' + PERF_ATTR + '="low"] .card-episode .full-episode__num { backdrop-filter: none !important; -webkit-backdrop-filter: none !important; }',
        'body.' + BODY_CLASS + '[' + PERF_ATTR + '="low"] .head__navigator,',
        'body.' + BODY_CLASS + '[' + PERF_ATTR + '="low"] .head__menu-icon,',
        'body.' + BODY_CLASS + '[' + PERF_ATTR + '="low"] .agnative-topnav-shell__inner,',
        'body.' + BODY_CLASS + '[' + PERF_ATTR + '="low"] .agnative-topnav-rightdock,',
        'body.' + BODY_CLASS + '[' + PERF_ATTR + '="low"] .agnative-topnav-clock { background: rgba(22,24,30,.86) !important; }',
        'body.' + BODY_CLASS + '[' + PERF_ATTR + '="low"] .navigation-bar__body { background: rgba(22,24,30,.86) !important; }',
        'body.' + BODY_CLASS + '[' + PERF_ATTR + '="low"] .settings__content.layer--height { background: rgba(28,30,34,.96) !important; }',
        'body.' + BODY_CLASS + '[' + PERF_ATTR + '="low"] .selectbox__content.layer--height { background: rgba(26,29,34,.97) !important; }',
        'body.' + BODY_CLASS + '[' + PERF_ATTR + '="low"] .nfx-card-logo,',
        'body.' + BODY_CLASS + '[' + PERF_ATTR + '="low"] .nfx-card-rating,',
        'body.' + BODY_CLASS + '[' + PERF_ATTR + '="low"] .card-episode .full-episode__num { background: rgba(12,14,20,.88) !important; }',

        'body.' + BODY_CLASS + '[' + PERF_ATTR + '="low"] .nfx-card-overlay,',
        'body.' + BODY_CLASS + '[' + PERF_ATTR + '="low"] .navigation-bar__item,',
        'body.' + BODY_CLASS + '[' + PERF_ATTR + '="low"] .agnative-topnav-shell__item { transition-duration: .12s !important; }',
        'body.' + BODY_CLASS + '[' + PERF_ATTR + '="low"] .card.focus .card__view { filter: none !important; box-shadow: 0 0 0 2px rgba(86,141,255,.92), 0 6px 14px rgba(0,0,0,.22) !important; }',
        'body.' + BODY_CLASS + '[' + PERF_ATTR + '="low"] .card.hover .card__view { filter: none !important; box-shadow: 0 0 0 2px rgba(86,141,255,.60), 0 6px 14px rgba(0,0,0,.18) !important; }',
        'body.' + BODY_CLASS + '[' + PERF_ATTR + '="low"] .card-episode.focus .full-episode__img { filter: none !important; box-shadow: 0 0 0 2px rgba(86,141,255,.92), 0 6px 14px rgba(0,0,0,.22) !important; }',
        'body.' + BODY_CLASS + '[' + PERF_ATTR + '="low"] .card-episode.hover .full-episode__img { filter: none !important; box-shadow: 0 0 0 2px rgba(86,141,255,.60), 0 6px 14px rgba(0,0,0,.18) !important; }',

        'body.' + BODY_CLASS + '[' + PERF_ATTR + '="ultra"] .card,',
        'body.' + BODY_CLASS + '[' + PERF_ATTR + '="ultra"] .card-episode,',
        'body.' + BODY_CLASS + '[' + PERF_ATTR + '="ultra"] .full-start-new__poster { will-change: auto !important; transform-style: flat !important; }',
        'body.' + BODY_CLASS + '[' + PERF_ATTR + '="ultra"] .nfx-card-overlay,',
        'body.' + BODY_CLASS + '[' + PERF_ATTR + '="ultra"] .navigation-bar__item,',
        'body.' + BODY_CLASS + '[' + PERF_ATTR + '="ultra"] .agnative-topnav-shell__item,',
        'body.' + BODY_CLASS + '[' + PERF_ATTR + '="ultra"] .card__view,',
        'body.' + BODY_CLASS + '[' + PERF_ATTR + '="ultra"] .card-episode .full-episode__img,',
        'body.' + BODY_CLASS + '[' + PERF_ATTR + '="ultra"] .card-episode .full-episode { transition: none !important; }',
        'body.' + BODY_CLASS + '[' + PERF_ATTR + '="ultra"] .card .card__view, body.' + BODY_CLASS + '[' + PERF_ATTR + '="ultra"] .card-episode .full-episode__img { clip-path: none !important; -webkit-clip-path: none !important; }',
        'body.' + BODY_CLASS + '[' + PERF_ATTR + '="ultra"] .card.focus .card__view { transform: none !important; filter: none !important; box-shadow: 0 2px 6px rgba(0,0,0,.4) !important; box-sizing: border-box !important; border-color: rgba(86,141,255,.95) !important; }',
        'body.' + BODY_CLASS + '[' + PERF_ATTR + '="ultra"] .card.hover .card__view { transform: none !important; filter: none !important; box-shadow: 0 2px 6px rgba(0,0,0,.4) !important; box-sizing: border-box !important; border-color: rgba(86,141,255,.65) !important; }',
        'body.' + BODY_CLASS + '[' + PERF_ATTR + '="ultra"] .card-episode.focus .full-episode__img { filter: none !important; box-shadow: 0 2px 6px rgba(0,0,0,.4) !important; box-sizing: border-box !important; border-color: rgba(86,141,255,.95) !important; }',
        'body.' + BODY_CLASS + '[' + PERF_ATTR + '="ultra"] .card-episode.hover .full-episode__img { filter: none !important; box-shadow: 0 2px 6px rgba(0,0,0,.4) !important; box-sizing: border-box !important; border-color: rgba(86,141,255,.65) !important; }',
        'body.' + BODY_CLASS + '[' + PERF_ATTR + '="ultra"] .card-episode.focus .full-episode, body.' + BODY_CLASS + '[' + PERF_ATTR + '="ultra"] .card-episode.hover .full-episode { transform: none !important; }',
        'body.' + BODY_CLASS + '[' + PERF_ATTR + '="ultra"] .head__navigator,',
        'body.' + BODY_CLASS + '[' + PERF_ATTR + '="ultra"] .head__menu-icon,',
        'body.' + BODY_CLASS + '[' + PERF_ATTR + '="ultra"] .agnative-topnav-shell__inner,',
        'body.' + BODY_CLASS + '[' + PERF_ATTR + '="ultra"] .agnative-topnav-rightdock,',
        'body.' + BODY_CLASS + '[' + PERF_ATTR + '="ultra"] .agnative-topnav-clock { background: rgba(22,24,30,.96) !important; box-shadow: none !important; }',
        'body.' + BODY_CLASS + '[' + PERF_ATTR + '="ultra"] .navigation-bar__body { background: rgba(22,24,30,.96) !important; box-shadow: none !important; }',
        'body.' + BODY_CLASS + '[' + PERF_ATTR + '="ultra"] .settings__content.layer--height { background: rgb(22,24,30) !important; box-shadow: 0 4px 12px rgba(0,0,0,.4) !important; }',
        'body.' + BODY_CLASS + '[' + PERF_ATTR + '="ultra"] .selectbox__content.layer--height { background: rgb(22,24,30) !important; box-shadow: 0 4px 12px rgba(0,0,0,.4) !important; }',
        'body.' + BODY_CLASS + '[' + PERF_ATTR + '="ultra"] .nfx-card-logo,',
        'body.' + BODY_CLASS + '[' + PERF_ATTR + '="ultra"] .nfx-card-rating,',
        'body.' + BODY_CLASS + '[' + PERF_ATTR + '="ultra"] .card-episode .full-episode__num { background: rgba(12,14,20,.94) !important; box-shadow: none !important; }',
        'body.' + BODY_CLASS + '[' + PERF_ATTR + '="ultra"] .card .card__view,',
        'body.' + BODY_CLASS + '[' + PERF_ATTR + '="ultra"] .card-episode .full-episode__img { box-shadow: 0 2px 6px rgba(0,0,0,.4) !important; }',
        'body.' + BODY_CLASS + '[' + PERF_ATTR + '="ultra"] .nfx-card-overlay { background: transparent !important; }',

        'body.' + BODY_CLASS + ' .wrap__left,',
        'body.' + BODY_CLASS + ' .menu,',
        'body.' + BODY_CLASS + ' .menu__content,',
        'body.' + BODY_CLASS + ' .menu .menu__list {',
        '  width: 0 !important;',
        '  min-width: 0 !important;',
        '  max-width: 0 !important;',
        '  padding: 0 !important;',
        '  margin: 0 !important;',
        '  border: 0 !important;',
        '  overflow: hidden !important;',
        '  visibility: hidden !important;',
        '  pointer-events: none !important;',
        '  opacity: 0 !important;',
        '  background: transparent !important;',
        '  background-image: none !important;',
        '  box-shadow: none !important;',
        '}',
        'body.' + BODY_CLASS + ' .wrap__left .menu__item,',
        'body.' + BODY_CLASS + ' .menu .menu__item {',
        '  pointer-events: none !important;',
        '}',

        'body.' + BODY_CLASS + ' .agnative-leftdock {',
        '  position: fixed !important;',
        '  left: 1em !important;',
        '  top: 50% !important;',
        '  transform: translateX(-130%) translateY(-50%) !important;',
        '  z-index: 25 !important;',
        '  width: max-content !important;',
        '  max-width: 16em !important;',
        '  max-height: 80vh !important;',
        '  overflow-y: auto !important;',
        '  display: inline-flex !important;',
        '  flex-direction: column !important;',
        '  padding: .32em !important;',
        '  border-radius: 1.35em !important;',
        '  background: rgba(22,24,30,.42) !important;',
        '  border: 1px solid rgba(255,255,255,.10) !important;',
        '  box-shadow: inset 0 1px 0 rgba(255,255,255,.10), 0 12px 32px rgba(0,0,0,.28) !important;',
        '  backdrop-filter: blur(22px) saturate(140%) !important;',
        '  -webkit-backdrop-filter: blur(22px) saturate(140%) !important;',
        '  font-size: calc(clamp(0.92rem, 0.5rem + 1.4vmin, 1.7rem) * var(--agnative-scale, 1)) !important;',
        '  opacity: 0 !important;',
        '  visibility: hidden !important;',
        '  pointer-events: none !important;',
        '  transition: transform .28s cubic-bezier(.22,.61,.36,1), opacity .2s ease !important;',
        '}',
        'body.' + BODY_CLASS + ' .agnative-leftdock.is-visible {',
        '  transform: translateX(0) translateY(-50%) !important;',
        '  opacity: 1 !important;',
        '  visibility: visible !important;',
        '  pointer-events: auto !important;',
        '}',
        'body.' + BODY_CLASS + ' .agnative-leftdock__inner { display: flex; flex-direction: column; gap: .12em; }',
        'body.' + BODY_CLASS + ' .agnative-leftdock__case { display: flex; flex-direction: column; gap: .04em; }',
        'body.' + BODY_CLASS + ' .agnative-leftdock__split { height: 1px; margin: .3em .4em; background: rgba(255,255,255,.10); }',
        'body.' + BODY_CLASS + ' .agnative-leftdock__item.selector {',
        '  appearance: none; -webkit-appearance: none; border: 0; background: none;',
        '  color: rgba(255,255,255,.92);',
        '  min-height: 2.6em;',
        '  display: flex; align-items: center; gap: .35em;',
        '  padding: .4em .9em;',
        '  border-radius: 999px;',
        '  font-size: .92em; font-weight: 700; line-height: 1.1; white-space: nowrap;',
        '  transition: background .2s ease, transform .2s ease, box-shadow .2s ease;',
        '  cursor: pointer;',
        '}',
        'body.' + BODY_CLASS + ' .agnative-leftdock__item.is-active,',
        'body.' + BODY_CLASS + ' .agnative-leftdock__item.hover,',
        'body.' + BODY_CLASS + ' .agnative-leftdock__item.focus {',
        '  background: rgba(255,255,255,.16) !important;',
        '  box-shadow: inset 0 1px 0 rgba(255,255,255,.14) !important;',
        '  transform: translateX(.04em) !important;',
        '}',
        'body.' + BODY_CLASS + ' .agnative-leftdock__item .menu__ico { width: 1.5em; height: 1.5em; min-width: 1.5em; display: inline-flex; align-items: center; justify-content: center; flex: 0 0 auto; margin-right: .3em !important; color: currentColor; }',
        'body.' + BODY_CLASS + ' .agnative-leftdock__item .menu__ico svg { width: 1.5em; height: 1.5em; color: currentColor; }',
        'body.' + BODY_CLASS + ' .agnative-leftdock__item .menu__text { display: inline-block; flex: 1 1 auto; }',

        'body.' + BODY_CLASS + '[' + PERF_ATTR + '="low"] .agnative-leftdock {',
        '  backdrop-filter: none !important;',
        '  -webkit-backdrop-filter: none !important;',
        '  background: rgba(22,24,30,.94) !important;',
        '  box-shadow: 0 4px 12px rgba(0,0,0,.4) !important;',
        '}',
        'body.' + BODY_CLASS + '[' + PERF_ATTR + '="ultra"] .agnative-leftdock {',
        '  backdrop-filter: none !important;',
        '  -webkit-backdrop-filter: none !important;',
        '  background: rgb(22,24,30) !important;',
        '  box-shadow: 0 4px 12px rgba(0,0,0,.4) !important;',
        '}',
        'body.' + BODY_CLASS + '[' + PERF_ATTR + '="low"] .agnative-leftdock {',
        '  transition: opacity .15s ease !important;',
        '}',
        'body.' + BODY_CLASS + '[' + PERF_ATTR + '="ultra"] .agnative-leftdock {',
        '  transition: none !important;',
        '  transform: translateX(-130%) translateY(-50%) !important;',
        '}',
        'body.' + BODY_CLASS + '[' + PERF_ATTR + '="ultra"] .agnative-leftdock.is-visible {',
        '  transform: translateX(0) translateY(-50%) !important;',
        '}',
        'body.' + BODY_CLASS + '[' + PERF_ATTR + '="low"] .agnative-leftdock__item.selector,',
        'body.' + BODY_CLASS + '[' + PERF_ATTR + '="ultra"] .agnative-leftdock__item.selector {',
        '  transition: background .12s ease !important;',
        '}',
        'body.' + BODY_CLASS + '[' + PERF_ATTR + '="ultra"] .agnative-leftdock__item.selector {',
        '  transition: none !important;',
        '}',
        'body.' + BODY_CLASS + '[' + PERF_ATTR + '="low"] .agnative-leftdock__item.is-active,',
        'body.' + BODY_CLASS + '[' + PERF_ATTR + '="low"] .agnative-leftdock__item.hover,',
        'body.' + BODY_CLASS + '[' + PERF_ATTR + '="low"] .agnative-leftdock__item.focus,',
        'body.' + BODY_CLASS + '[' + PERF_ATTR + '="ultra"] .agnative-leftdock__item.is-active,',
        'body.' + BODY_CLASS + '[' + PERF_ATTR + '="ultra"] .agnative-leftdock__item.hover,',
        'body.' + BODY_CLASS + '[' + PERF_ATTR + '="ultra"] .agnative-leftdock__item.focus {',
        '  transform: none !important;',
        '  box-shadow: 0 0 0 2px rgba(86,141,255,.92) !important;',
        '}',

        'body.' + BODY_CLASS + ' .settings {',
        '  position: fixed !important;',
        '  top: 0 !important;',
        '  right: 0 !important;',
        '  bottom: 0 !important;',
        '  left: 0 !important;',
        '  width: 100% !important;',
        '  height: 100% !important;',
        '  max-width: none !important;',
        '  max-height: none !important;',
        '  margin: 0 !important;',
        '  padding: 0 !important;',
        '  background: transparent !important;',
        '  z-index: 30 !important;',
        '  pointer-events: none !important;',
        '  font-size: calc(clamp(0.62rem, 0.34rem + 1.45vmin, 2.05rem) * var(--agnative-scale, 1)) !important;',
        '}',
        'body.' + BODY_CLASS + ' .settings__layer {',
        '  position: absolute !important;',
        '  top: 0 !important; right: 0 !important; bottom: 0 !important; left: 0 !important;',
        '  background: rgba(0,0,0,.28) !important;',
        '  pointer-events: auto !important;',
        '  z-index: 1 !important;',
        '  cursor: pointer !important;',
        '}',
        'body.' + BODY_CLASS + ' .settings__content,',
        'body.' + BODY_CLASS + ' .settings__content.layer--height {',
        '  position: absolute !important;',
        '  top: 5vh !important;',
        '  bottom: 5vh !important;',
        '  right: 1em !important;',
        '  left: auto !important;',
        '  width: min(32em, 42vw) !important;',
        '  min-width: 18em !important;',
        '  max-width: calc(100vw - 2em) !important;',
        '  height: auto !important;',
        '  max-height: none !important;',
        '  margin: 0 !important;',
        '  padding: 1.1em 1em .9em !important;',
        '  border-radius: 1.35em !important;',
        '  background: rgba(22,24,30,.42) !important;',
        '  background-image: none !important;',
        '  box-shadow: inset 0 1px 0 rgba(255,255,255,.10), 0 12px 32px rgba(0,0,0,.28) !important;',
        '  border: 1px solid rgba(255,255,255,.10) !important;',
        '  filter: none !important;',
        '  backdrop-filter: blur(22px) saturate(140%) !important;',
        '  -webkit-backdrop-filter: blur(22px) saturate(140%) !important;',
        '  pointer-events: auto !important;',
        '  z-index: 2 !important;',
        '  transform: translateX(120%) !important;',
        '  opacity: 0 !important;',
        '  transition: transform .28s cubic-bezier(.22,.61,.36,1), opacity .2s ease !important;',
        '  display: flex !important;',
        '  flex-direction: column !important;',
        '}',
        'body.' + BODY_CLASS + '.settings--open .settings__content,',
        'body.' + BODY_CLASS + '.settings--open .settings__content.layer--height {',
        '  transform: translateX(0) !important;',
        '  opacity: 1 !important;',
        '}',
        'body.' + BODY_CLASS + ' .settings__body {',
        '  flex: 1 1 auto !important;',
        '  min-height: 0 !important;',
        '  height: auto !important;',
        '  max-height: none !important;',
        '  overflow-y: auto !important;',
        '  padding-right: .15em !important;',
        '  padding-top: .35em !important;',
        '  padding-bottom: .35em !important;',
        '  -webkit-mask-image: linear-gradient(to bottom, transparent 0, #000 1.6em, #000 calc(100% - 1.6em), transparent 100%) !important;',
        '  mask-image: linear-gradient(to bottom, transparent 0, #000 1.6em, #000 calc(100% - 1.6em), transparent 100%) !important;',
        '}',
        'body.' + BODY_CLASS + ' .settings__title,',
        'body.' + BODY_CLASS + ' .settings__head {',
        '  flex: 0 0 auto !important;',
        '  margin-bottom: .6em !important;',
        '}',
        '@keyframes agnativeSettingsLayerIn { from { opacity: 0; } to { opacity: 1; } }',
        'body.' + BODY_CLASS + '.settings--open .settings__layer { animation: agnativeSettingsLayerIn .25s ease both; }',

        'body.' + BODY_CLASS + ' .settings-input {',
        '  position: fixed !important;',
        '  top: 0 !important; left: 0 !important; right: 0 !important; bottom: 0 !important;',
        '  display: flex !important;',
        '  z-index: 50 !important;',
        '  background: transparent !important;',
        '  backdrop-filter: none !important;',
        '  -webkit-backdrop-filter: none !important;',
        '  font-size: calc(clamp(0.62rem, 0.34rem + 1.45vmin, 2.05rem) * var(--agnative-scale, 1)) !important;',
        '}',
        'body.' + BODY_CLASS + ' .settings-input__content,',
        'body.' + BODY_CLASS + ' .settings-input__content.layer--height {',
        '  width: 100% !important;',
        '  flex-shrink: 0 !important;',
        '  display: flex !important;',
        '  flex-direction: column !important;',
        '  justify-content: center !important;',
        '  padding: 1.5em !important;',
        '  box-sizing: border-box !important;',
        '  background: rgba(22,24,30,.92) !important;',
        '  background-image: none !important;',
        '  backdrop-filter: blur(24px) saturate(140%) !important;',
        '  -webkit-backdrop-filter: blur(24px) saturate(140%) !important;',
        '  filter: none !important;',
        '  border: 0 !important;',
        '  border-radius: 0 !important;',
        '  box-shadow: none !important;',
        '}',
        'body.' + BODY_CLASS + ' .settings-input__title {',
        '  font-size: 2.2em !important;',
        '  font-weight: 300 !important;',
        '  margin-bottom: 0.7em !important;',
        '  color: rgba(255,255,255,.96) !important;',
        '}',
        'body.' + BODY_CLASS + ' .settings-input__input {',
        '  font-size: 2.1em !important;',
        '  margin-bottom: 1em !important;',
        '  min-height: 2.3em !important;',
        '  border-bottom: 2px solid rgba(255,255,255,.08) !important;',
        '  padding: 0.6em 0 !important;',
        '  color: rgba(255,255,255,.95) !important;',
        '}',
        'body.' + BODY_CLASS + ' .settings-input__links {',
        '  margin-top: 1em !important;',
        '  background: rgba(221,221,221,.06) !important;',
        '  border-radius: 10em !important;',
        '  padding: 0.7em 1em !important;',
        '  font-size: 1.2em !important;',
        '  text-align: center !important;',
        '  color: rgba(255,255,255,.65) !important;',
        '}',
        'body.' + BODY_CLASS + ' .settings-input--free {',
        '  background: rgba(22,24,30,.94) !important;',
        '  backdrop-filter: blur(20px) saturate(140%) !important;',
        '  -webkit-backdrop-filter: blur(20px) saturate(140%) !important;',
        '}',
        'body.' + BODY_CLASS + ' .settings-input--free .settings-input__content,',
        'body.' + BODY_CLASS + ' .settings-input--free .settings-input__content.layer--height {',
        '  margin: 0 auto !important;',
        '  background: transparent !important;',
        '  box-shadow: none !important;',
        '  border: 0 !important;',
        '  backdrop-filter: none !important;',
        '  -webkit-backdrop-filter: none !important;',
        '}',
        'body.' + BODY_CLASS + ' .settings-input--focus .settings-input__content,',
        'body.' + BODY_CLASS + ' .settings-input--align-top .settings-input__content { justify-content: flex-start !important; }',
        'body.' + BODY_CLASS + ' .settings-input--align-center .settings-input__content { justify-content: center !important; }',
        'body.' + BODY_CLASS + ' .settings-input--align-bottom .settings-input__content { justify-content: flex-end !important; }',
        'body.' + BODY_CLASS + '[' + PERF_ATTR + '="low"] .settings-input__content,',
        'body.' + BODY_CLASS + '[' + PERF_ATTR + '="ultra"] .settings-input__content,',
        'body.' + BODY_CLASS + '[' + PERF_ATTR + '="low"] .settings-input__content.layer--height,',
        'body.' + BODY_CLASS + '[' + PERF_ATTR + '="ultra"] .settings-input__content.layer--height {',
        '  backdrop-filter: none !important;',
        '  -webkit-backdrop-filter: none !important;',
        '  background: rgba(22,24,30,.99) !important;',
        '}',
        'body.' + BODY_CLASS + '[' + PERF_ATTR + '="low"] .settings-input--free,',
        'body.' + BODY_CLASS + '[' + PERF_ATTR + '="ultra"] .settings-input--free {',
        '  backdrop-filter: none !important;',
        '  -webkit-backdrop-filter: none !important;',
        '  background: rgba(22,24,30,.99) !important;',
        '}',

        'body.' + BODY_CLASS + '[' + PERF_ATTR + '="low"] .settings__content,',
        'body.' + BODY_CLASS + '[' + PERF_ATTR + '="low"] .settings__content.layer--height {',
        '  transition: transform .15s ease, opacity .15s ease !important;',
        '  backdrop-filter: none !important;',
        '  -webkit-backdrop-filter: none !important;',
        '  background: rgba(22,24,30,.94) !important;',
        '  box-shadow: 0 4px 12px rgba(0,0,0,.4) !important;',
        '}',
        'body.' + BODY_CLASS + '[' + PERF_ATTR + '="ultra"] .settings__content,',
        'body.' + BODY_CLASS + '[' + PERF_ATTR + '="ultra"] .settings__content.layer--height {',
        '  transition: none !important;',
        '  backdrop-filter: none !important;',
        '  -webkit-backdrop-filter: none !important;',
        '  background: rgb(22,24,30) !important;',
        '  box-shadow: 0 4px 12px rgba(0,0,0,.4) !important;',
        '}',
        'body.' + BODY_CLASS + '[' + PERF_ATTR + '="ultra"].settings--open .settings__layer { animation: none !important; }',

        'body.' + BODY_CLASS + ' .selectbox {',
        '  display: none !important;',
        '  position: fixed !important;',
        '  top: 0 !important; right: 0 !important; bottom: 0 !important; left: 0 !important;',
        '  width: 100% !important; height: 100% !important;',
        '  max-width: none !important; max-height: none !important;',
        '  margin: 0 !important; padding: 0 !important;',
        '  background: transparent !important;',
        '  z-index: 55 !important;',
        '  pointer-events: none !important;',
        '  font-size: calc(clamp(0.62rem, 0.34rem + 1.45vmin, 2.05rem) * var(--agnative-scale, 1)) !important;',
        '}',
        'body.' + BODY_CLASS + ' .selectbox.animate {',
        '  display: block !important;',
        '}',
        'body.' + BODY_CLASS + ' .selectbox__layer {',
        '  position: absolute !important;',
        '  top: 0 !important; right: 0 !important; bottom: 0 !important; left: 0 !important;',
        '  background: rgba(0,0,0,.42) !important;',
        '  pointer-events: auto !important;',
        '  z-index: 1 !important;',
        '  cursor: pointer !important;',
        '}',
        'body.' + BODY_CLASS + ' .selectbox.animate .selectbox__layer {',
        '  animation: agnativeSelectboxLayerIn .25s ease both;',
        '}',
        '@keyframes agnativeSelectboxLayerIn { from { opacity: 0; } to { opacity: 1; } }',
        'body.' + BODY_CLASS + ' .selectbox__content,',
        'body.' + BODY_CLASS + ' .selectbox__content.layer--height {',
        '  position: absolute !important;',
        '  top: 5vh !important;',
        '  bottom: 5vh !important;',
        '  right: 1em !important;',
        '  left: auto !important;',
        '  width: min(32em, 42vw) !important;',
        '  min-width: 18em !important;',
        '  max-width: calc(100vw - 2em) !important;',
        '  height: auto !important;',
        '  max-height: none !important;',
        '  margin: 0 !important;',
        '  padding: 1.1em 1em .9em !important;',
        '  border-radius: 1.35em !important;',
        '  background: rgba(22,24,30,.42) !important;',
        '  background-image: none !important;',
        '  box-shadow: inset 0 1px 0 rgba(255,255,255,.10), 0 18px 44px rgba(0,0,0,.34) !important;',
        '  border: 1px solid rgba(255,255,255,.10) !important;',
        '  filter: none !important;',
        '  backdrop-filter: blur(22px) saturate(140%) !important;',
        '  -webkit-backdrop-filter: blur(22px) saturate(140%) !important;',
        '  pointer-events: auto !important;',
        '  z-index: 2 !important;',
        '  display: flex !important;',
        '  flex-direction: column !important;',
        '}',
        'body.' + BODY_CLASS + ' .selectbox.animate .selectbox__content,',
        'body.' + BODY_CLASS + ' .selectbox.animate .selectbox__content.layer--height {',
        '  animation: agnativeSelectboxIn .28s cubic-bezier(.22,.61,.36,1) both;',
        '}',
        '@keyframes agnativeSelectboxIn {',
        '  from { opacity: 0; transform: translateX(120%); }',
        '  to   { opacity: 1; transform: translateX(0); }',
        '}',
        'body.' + BODY_CLASS + ' .selectbox__head {',
        '  flex: 0 0 auto !important;',
        '  margin: 0 0 .6em !important;',
        '  padding: 0 .2em !important;',
        '}',
        'body.' + BODY_CLASS + ' .selectbox__title {',
        '  font-size: 1.05em !important;',
        '  font-weight: 700 !important;',
        '  letter-spacing: .01em !important;',
        '  color: rgba(255,255,255,.96) !important;',
        '  text-align: center !important;',
        '  margin: 0 !important;',
        '  padding: 0 !important;',
        '}',
        'body.' + BODY_CLASS + ' .selectbox__body,',
        'body.' + BODY_CLASS + ' .selectbox__body.layer--wheight {',
        '  flex: 1 1 auto !important;',
        '  min-height: 0 !important;',
        '  height: auto !important;',
        '  max-height: none !important;',
        '  overflow-y: auto !important;',
        '  -webkit-mask-image: linear-gradient(to bottom, transparent 0, #000 1.6em, #000 calc(100% - 1.6em), transparent 100%) !important;',
        '  mask-image: linear-gradient(to bottom, transparent 0, #000 1.6em, #000 calc(100% - 1.6em), transparent 100%) !important;',
        '  padding: .35em .15em !important;',
        '}',
        'body.' + BODY_CLASS + ' .selectbox-item.selector {',
        '  background: rgba(255,255,255,.04) !important;',
        '  border: 1px solid rgba(255,255,255,.06) !important;',
        '  border-radius: 1em !important;',
        '  padding: .75em 1em !important;',
        '  margin: 0 0 .35em !important;',
        '  color: rgba(255,255,255,.92) !important;',
        '  transition: background .2s ease, transform .2s ease, box-shadow .2s ease !important;',
        '  cursor: pointer !important;',
        '}',
        'body.' + BODY_CLASS + ' .selectbox-item.selector:last-child { margin-bottom: 0 !important; }',
        'body.' + BODY_CLASS + ' .selectbox-item.focus,',
        'body.' + BODY_CLASS + ' .selectbox-item.hover {',
        '  background: rgba(255,255,255,.14) !important;',
        '  box-shadow: inset 0 1px 0 rgba(255,255,255,.12), 0 0 0 1px rgba(255,255,255,.09) !important;',
        '  transform: translateY(-.02em) !important;',
        '}',
        'body.' + BODY_CLASS + ' .selectbox-item.selected {',
        '  background: rgba(255,255,255,.10) !important;',
        '  border-color: rgba(255,255,255,.22) !important;',
        '  box-shadow: inset 0 1px 0 rgba(255,255,255,.08) !important;',
        '}',
        'body.' + BODY_CLASS + ' .selectbox-item.selected.focus,',
        'body.' + BODY_CLASS + ' .selectbox-item.selected.hover {',
        '  background: rgba(255,255,255,.20) !important;',
        '  border-color: rgba(255,255,255,.35) !important;',
        '  box-shadow: inset 0 1px 0 rgba(255,255,255,.16), 0 0 0 1px rgba(255,255,255,.14) !important;',
        '}',
        'body.' + BODY_CLASS + ' .selectbox-item__title {',
        '  font-size: .98em !important;',
        '  font-weight: 600 !important;',
        '  line-height: 1.25 !important;',
        '  color: inherit !important;',
        '  flex: 1 1 auto !important;',
        '}',
        'body.' + BODY_CLASS + ' .selectbox-item--checkbox {',
        '  padding-right: 3.2em !important;',
        '}',
        'body.' + BODY_CLASS + ' .selectbox-item__checkbox {',
        '  position: absolute !important;',
        '  top: 50% !important;',
        '  right: .9em !important;',
        '  transform: translateY(-50%) !important;',
        '  width: 1.1em !important;',
        '  height: 1.1em !important;',
        '  border-radius: .28em !important;',
        '  border: 2px solid rgba(255,255,255,.28) !important;',
        '  background: transparent !important;',
        '  transition: border-color .15s ease, background .15s ease !important;',
        '}',
        'body.' + BODY_CLASS + ' .selectbox-item.selected .selectbox-item__checkbox {',
        '  border-color: rgba(255,255,255,.75) !important;',
        '  background: rgba(255,255,255,.18) !important;',
        '}',
        'body.' + BODY_CLASS + ' .selectbox-item.selected .selectbox-item__checkbox::after {',
        '  content: "" !important;',
        '  position: absolute !important;',
        '  left: .22em !important; top: .04em !important;',
        '  width: .35em !important; height: .6em !important;',
        '  border: 2px solid rgba(255,255,255,.92) !important;',
        '  border-top: none !important; border-left: none !important;',
        '  transform: rotate(44deg) !important;',
        '}',
        'body.' + BODY_CLASS + ' .selectbox-item.selected:not(.nomark):not(.selectbox-item--checkbox)::after,',
        'body.' + BODY_CLASS + ' .selectbox-item.picked:not(.selectbox-item--checkbox)::after {',
        '  content: "◉" !important;',
        '  display: block !important;',
        '  width: auto !important;',
        '  height: fit-content !important;',
        '  border: none !important;',
        '  position: absolute !important;',
        '  top: 0 !important;',
        '  bottom: 0 !important;',
        '  right: 1em !important;',
        '  margin: auto 0 !important;',
        '  transform: none !important;',
        '  font-size: 1.1em !important;',
        '  font-weight: 700 !important;',
        '  color: rgba(255,255,255,.82) !important;',
        '  line-height: 1 !important;',
        '  z-index: 2 !important;',
        '}',
        'body.' + BODY_CLASS + ' .selectbox-item.selected:not(.nomark):not(.selectbox-item--checkbox),',
        'body.' + BODY_CLASS + ' .selectbox-item.picked:not(.selectbox-item--checkbox) {',
        '  padding-right: 2.8em !important;',
        '}',

        'body.' + BODY_CLASS + '[' + PERF_ATTR + '="low"] .selectbox__content,',
        'body.' + BODY_CLASS + '[' + PERF_ATTR + '="low"] .selectbox__content.layer--height,',
        'body.' + BODY_CLASS + '[' + PERF_ATTR + '="ultra"] .selectbox__content,',
        'body.' + BODY_CLASS + '[' + PERF_ATTR + '="ultra"] .selectbox__content.layer--height {',
        '  backdrop-filter: none !important;',
        '  -webkit-backdrop-filter: none !important;',
        '  background: rgba(22,24,30,.96) !important;',
        '  box-shadow: 0 8px 24px rgba(0,0,0,.45) !important;',
        '  animation: none !important;',
        '}',
        'body.' + BODY_CLASS + '[' + PERF_ATTR + '="low"].selectbox--open .selectbox__content,',
        'body.' + BODY_CLASS + '[' + PERF_ATTR + '="low"].selectbox--open .selectbox__content.layer--height,',
        'body.' + BODY_CLASS + '[' + PERF_ATTR + '="ultra"].selectbox--open .selectbox__content,',
        'body.' + BODY_CLASS + '[' + PERF_ATTR + '="ultra"].selectbox--open .selectbox__content.layer--height {',
        '  transform: translate3d(0, 0, 0) !important;',
        '}',
        'body.' + BODY_CLASS + '[' + PERF_ATTR + '="ultra"] .selectbox__layer { animation: none !important; }',
        'body.' + BODY_CLASS + '[' + PERF_ATTR + '="ultra"] .selectbox-item.selector { transition: none !important; }',
        'body.' + BODY_CLASS + '[' + PERF_ATTR + '="ultra"] .selectbox-item.focus,',
        'body.' + BODY_CLASS + '[' + PERF_ATTR + '="ultra"] .selectbox-item.hover { transform: none !important; outline: 2px solid rgba(86,141,255,.92) !important; outline-offset: -2px !important; box-shadow: none !important; }',
        'body.' + BODY_CLASS + '[' + PERF_ATTR + '="ultra"] .settings-param.focus,',
        'body.' + BODY_CLASS + '[' + PERF_ATTR + '="ultra"] .settings-param.hover,',
        'body.' + BODY_CLASS + '[' + PERF_ATTR + '="ultra"] .settings-folder.focus,',
        'body.' + BODY_CLASS + '[' + PERF_ATTR + '="ultra"] .settings-folder.hover { outline: 2px solid rgba(86,141,255,.92) !important; outline-offset: -2px !important; box-shadow: none !important; transform: none !important; }',
        'body.' + BODY_CLASS + '[' + PERF_ATTR + '="ultra"] .selectbox-item__checkbox { transition: none !important; }',

        '@media (max-width: 767px) {',
        '  body.' + BODY_CLASS + ' .head__menu-icon { display:inline-flex !important; }',
        '  body.' + BODY_CLASS + ' .agnative-topnav-shell { display: none !important; }',
        '  body.' + BODY_CLASS + ' .head__menu-icon.selector.focus { outline:2px solid rgba(86,141,255,.92)!important; outline-offset:1px!important; }',
        '  body.' + BODY_CLASS + ' .head__menu-icon, body.' + BODY_CLASS + ' .agnative-topnav-rightdock { min-height:44px !important; }',
        '  body.' + BODY_CLASS + ' .head__menu-icon { min-width:44px !important; }',
        '  body.' + BODY_CLASS + ' .head__navigator { position: absolute !important; top: 0 !important; left: 1em !important; font-size: 1.3em !important; }',
        '  body.' + BODY_CLASS + ' .activity.layer--width.activity--active { padding: 0 !important; }',
        '  body.' + BODY_CLASS + ' .head__navigator:empty { display: none !important; }',
        '  body.' + BODY_CLASS + ' .settings__content { top: .75em !important; bottom: .75em !important; right: .5em !important; width: calc(100vw - 1em) !important; max-width: calc(100vw - 1em) !important; }',
        '  body.' + BODY_CLASS + ' .selectbox__content,',
        '  body.' + BODY_CLASS + ' .selectbox__content.layer--height { top: .75em !important; bottom: .75em !important; right: .5em !important; width: calc(100vw - 1em) !important; max-width: calc(100vw - 1em) !important; }',
        '  body.' + BODY_CLASS + ' .settings-input__content,',
        '  body.' + BODY_CLASS + ' .settings-input__content.layer--height { width: 100% !important; }',
        '  body.' + BODY_CLASS + ' .settings-input__links { display: none !important; }',
        '  body.' + BODY_CLASS + ' .selectbox-item.selector { padding: .65em .85em !important; }',
        '}',
        '@media (max-width: 480px) {',
        '  body.' + BODY_CLASS + ' .settings__content,',
        '  body.' + BODY_CLASS + ' .settings__content.layer--height {',
        '    width: 100% !important;',
        '    max-width: 100% !important;',
        '    left: 0 !important;',
        '    right: 0 !important;',
        '    top: unset !important;',
        '    bottom: 0 !important;',
        '    height: auto !important;',
        '    max-height: 92vh !important;',
        '    border-radius: 1.8em 1.8em 0 0 !important;',
        '    transform: translate3d(0, 100%, 0) !important;',
        '    transition: none !important;',
        '    opacity: 1 !important;',
        '  }',
        '  body.' + BODY_CLASS + '.settings--open .settings__content,',
        '  body.' + BODY_CLASS + '.settings--open .settings__content.layer--height {',
        '    transform: translate3d(0, 0, 0) !important;',
        '  }',
        '  body.' + BODY_CLASS + ' .selectbox__content,',
        '  body.' + BODY_CLASS + ' .selectbox__content.layer--height {',
        '    width: 100% !important;',
        '    max-width: 100% !important;',
        '    left: 0 !important;',
        '    right: 0 !important;',
        '    top: unset !important;',
        '    bottom: 0 !important;',
        '    height: auto !important;',
        '    max-height: 92vh !important;',
        '    border-radius: 1.8em 1.8em 0 0 !important;',
        '    transform: translate3d(0, 100%, 0) !important;',
        '    animation: none !important;',
        '  }',
        '  body.selectbox--open body.' + BODY_CLASS + ' .selectbox__content,',
        '  body.' + BODY_CLASS + ' .selectbox.animate .selectbox__content,',
        '  body.' + BODY_CLASS + ' .selectbox.animate .selectbox__content.layer--height {',
        '    transform: translate3d(0, 0, 0) !important;',
        '    animation: none !important;',
        '  }',
        '  body.' + BODY_CLASS + ' .settings__body { font-size: 1.1em !important; }',
        '}',
        'body.' + BODY_CLASS + ' .agnative-beta-badge { display:inline-block; margin-left:.6em; padding:.12em .5em; font-size:.55em; font-weight:800; letter-spacing:.06em; color:#fff; background:linear-gradient(135deg, #ff6b35, #c1272d); border-radius:.4em; vertical-align:middle; line-height:1.2; box-shadow:0 1px 4px rgba(193,39,45,.4); }',
        'body.' + BODY_CLASS + ' .activity--active .items-line, body.' + BODY_CLASS + ' .activity--active .scroll__content { position:relative; z-index:10; }',

        /* ── Explorer (online / torrent source picker) ── */
        // Main layout — hide left info panel, center the files list in a tidy zone
        'body.' + BODY_CLASS + ' .explorer.layer--width { background:transparent !important; box-shadow:none !important; display:block !important; }',
        'body.' + BODY_CLASS + ' .explorer__left, body.' + BODY_CLASS + ' .explorer__card { display:none !important; }',
        'body.' + BODY_CLASS + ' .explorer__files { width:100% !important; max-width:78em !important; margin:0 auto !important; padding:0 1.5em !important; }',
        'body.' + BODY_CLASS + ' .explorer__files-head { padding:4.1em 0 .8em !important; }',
        'body.' + BODY_CLASS + ' .explorer__files-head .torrent-filter { display:flex !important; justify-content:center !important; align-items:center !important; gap:.55em !important; flex-wrap:wrap !important; }',

        // Filter / search buttons
        'body.' + BODY_CLASS + ' .explorer__files .torrent-filter .simple-button { background:rgba(255,255,255,.08) !important; border:1px solid rgba(255,255,255,.13) !important; border-radius:999px !important; padding:.42em 1.15em !important; color:rgba(255,255,255,.88) !important; font-size:.88em !important; font-weight:600 !important; line-height:1.2 !important; transition:background .18s ease, box-shadow .18s ease, transform .18s ease !important; box-shadow:inset 0 1px 0 rgba(255,255,255,.08) !important; margin:0 !important; height:auto !important; }',
        'body.' + BODY_CLASS + ' .explorer__files .torrent-filter .simple-button.focus, body.' + BODY_CLASS + ' .explorer__files .torrent-filter .simple-button.hover { background:rgba(255,255,255,.18) !important; border-color:rgba(255,255,255,.16) !important; outline:none !important; box-shadow:inset 0 1px 0 rgba(255,255,255,.16), 0 4px 10px rgba(0,0,0,.22) !important; transform:scale(1.04) !important; color:#fff !important; }',

        'body.' + BODY_CLASS + ' .explorer__files .torrent-filter .simple-button.agnative-explorer-back { display:inline-flex !important; align-items:center !important; justify-content:center !important; width:auto !important; height:auto !important; aspect-ratio:1 / 1 !important; padding:.42em !important; border-radius:50% !important; flex-shrink:0 !important; line-height:1 !important; color:rgba(255,255,255,.95) !important; }',
        'body.' + BODY_CLASS + ' .explorer__files .torrent-filter .simple-button.agnative-explorer-back > svg { display:block !important; width:1.2em !important; height:1.2em !important; color:inherit !important; fill:none !important; stroke:currentColor !important; margin:0 !important; flex-shrink:0 !important; }',
        'body.' + BODY_CLASS + ' .explorer__files .torrent-filter .simple-button.agnative-explorer-back.focus, body.' + BODY_CLASS + ' .explorer__files .torrent-filter .simple-button.agnative-explorer-back.hover { color:#fff !important; transform:scale(1.04) !important; animation:none !important; }',

        // Torrent / online-prestige / watched-history result rows
        'body.' + BODY_CLASS + ' .torrent-item.selector, body.' + BODY_CLASS + ' .online-prestige.selector, body.' + BODY_CLASS + ' .watched-history.selector { background:rgba(255,255,255,.055) !important; border:1px solid rgba(255,255,255,.09) !important; border-radius:1.1em !important; margin-bottom:.55em !important; padding:.85em 1.1em !important; box-shadow:inset 0 1px 0 rgba(255,255,255,.06) !important; transition:background .2s ease, box-shadow .2s ease, transform .2s ease !important; }',
        'body.' + BODY_CLASS + ' .torrent-item.selector.focus, body.' + BODY_CLASS + ' .torrent-item.selector.hover, body.' + BODY_CLASS + ' .online-prestige.selector.focus, body.' + BODY_CLASS + ' .online-prestige.selector.hover, body.' + BODY_CLASS + ' .watched-history.selector.focus, body.' + BODY_CLASS + ' .watched-history.selector.hover { background:rgba(255,255,255,.13) !important; border-color:rgba(255,255,255,.14) !important; outline:none !important; box-shadow:inset 0 1px 0 rgba(255,255,255,.14), 0 14px 36px rgba(0,0,0,.4), 0 6px 16px rgba(0,0,0,.22) !important; transform:scale(1.025) !important; position:relative !important; z-index:5 !important; }',
        'body.' + BODY_CLASS + ' .torrent-item.selector.focus::after, body.' + BODY_CLASS + ' .torrent-item.selector.focus::before, body.' + BODY_CLASS + ' .torrent-item.selector.hover::after, body.' + BODY_CLASS + ' .torrent-item.selector.hover::before, body.' + BODY_CLASS + ' .online-prestige.selector.focus::after, body.' + BODY_CLASS + ' .online-prestige.selector.focus::before, body.' + BODY_CLASS + ' .online-prestige.selector.hover::after, body.' + BODY_CLASS + ' .online-prestige.selector.hover::before, body.' + BODY_CLASS + ' .watched-history.selector.focus::after, body.' + BODY_CLASS + ' .watched-history.selector.focus::before, body.' + BODY_CLASS + ' .watched-history.selector.hover::after, body.' + BODY_CLASS + ' .watched-history.selector.hover::before { display:none !important; content:none !important; border:0 !important; box-shadow:none !important; }',

        // Row content
        'body.' + BODY_CLASS + ' .torrent-item__title { font-size:.92em !important; font-weight:600 !important; color:rgba(255,255,255,.92) !important; line-height:1.35 !important; margin-bottom:.45em !important; }',
        'body.' + BODY_CLASS + ' .torrent-item__details { display:flex !important; flex-wrap:wrap !important; gap:.3em !important; margin-bottom:.45em !important; align-items:center !important; }',
        'body.' + BODY_CLASS + ' .torrent-item__bitrate.bitrate, body.' + BODY_CLASS + ' .bitrate > span { background:rgba(255,255,255,.1) !important; border-radius:.4em !important; padding:.12em .45em !important; font-size:.7em !important; font-weight:700 !important; color:rgba(255,255,255,.8) !important; border:0 !important; }',
        'body.' + BODY_CLASS + ' .torrent-item__size { background:rgba(255,255,255,.14) !important; border-radius:.55em !important; padding:.22em .7em !important; font-size:.78em !important; font-weight:700 !important; color:#fff !important; white-space:nowrap !important; }',
        'body.' + BODY_CLASS + ' .torrent-item__date, body.' + BODY_CLASS + ' .torrent-item__tracker { font-size:.7em !important; color:rgba(255,255,255,.45) !important; }',
        'body.' + BODY_CLASS + ' .torrent-item__seeds, body.' + BODY_CLASS + ' .torrent-item__grabs { font-size:.7em !important; color:rgba(255,255,255,.45) !important; }',
        'body.' + BODY_CLASS + ' .torrent-item__viewed { opacity:.5 !important; }',

        // Torrent serial (season/episode list within item)
        'body.' + BODY_CLASS + ' .torrent-serial.selector { background:rgba(255,255,255,.04) !important; border:1px solid rgba(255,255,255,.08) !important; border-radius:1em !important; margin-bottom:.4em !important; transition:background .18s ease, box-shadow .18s ease !important; }',
        'body.' + BODY_CLASS + ' .torrent-serial.selector.focus, body.' + BODY_CLASS + ' .torrent-serial.selector.hover { background:rgba(255,255,255,.11) !important; border-color:rgba(255,255,255,.12) !important; outline:none !important; box-shadow:inset 0 1px 0 rgba(255,255,255,.12), 0 10px 28px rgba(0,0,0,.32) !important; transform:scale(1.02) !important; position:relative !important; z-index:5 !important; }',
        'body.' + BODY_CLASS + ' .torrent-serial.selector.focus::after, body.' + BODY_CLASS + ' .torrent-serial.selector.focus::before, body.' + BODY_CLASS + ' .torrent-serial.selector.hover::after, body.' + BODY_CLASS + ' .torrent-serial.selector.hover::before { display:none !important; content:none !important; border:0 !important; box-shadow:none !important; }',

        // Performance mode "low" — smaller scale, lighter shadows
        'body.' + BODY_CLASS + '[' + PERF_ATTR + '="low"] .torrent-item.selector, body.' + BODY_CLASS + '[' + PERF_ATTR + '="low"] .torrent-serial.selector, body.' + BODY_CLASS + '[' + PERF_ATTR + '="low"] .online-prestige.selector, body.' + BODY_CLASS + '[' + PERF_ATTR + '="low"] .watched-history.selector, body.' + BODY_CLASS + '[' + PERF_ATTR + '="low"] .explorer__files .torrent-filter .simple-button { transition: background .15s ease, transform .15s ease !important; }',
        'body.' + BODY_CLASS + '[' + PERF_ATTR + '="low"] .torrent-item.selector.focus, body.' + BODY_CLASS + '[' + PERF_ATTR + '="low"] .torrent-item.selector.hover, body.' + BODY_CLASS + '[' + PERF_ATTR + '="low"] .online-prestige.selector.focus, body.' + BODY_CLASS + '[' + PERF_ATTR + '="low"] .online-prestige.selector.hover, body.' + BODY_CLASS + '[' + PERF_ATTR + '="low"] .watched-history.selector.focus, body.' + BODY_CLASS + '[' + PERF_ATTR + '="low"] .watched-history.selector.hover { transform:scale(1.015) !important; box-shadow:inset 0 1px 0 rgba(255,255,255,.12), 0 6px 16px rgba(0,0,0,.28) !important; }',
        'body.' + BODY_CLASS + '[' + PERF_ATTR + '="low"] .torrent-serial.selector.focus, body.' + BODY_CLASS + '[' + PERF_ATTR + '="low"] .torrent-serial.selector.hover { transform:scale(1.012) !important; box-shadow:inset 0 1px 0 rgba(255,255,255,.10), 0 4px 12px rgba(0,0,0,.22) !important; }',
        'body.' + BODY_CLASS + '[' + PERF_ATTR + '="low"] .explorer__files .torrent-filter .simple-button.focus, body.' + BODY_CLASS + '[' + PERF_ATTR + '="low"] .explorer__files .torrent-filter .simple-button.hover { transform:scale(1.03) !important; box-shadow:inset 0 1px 0 rgba(255,255,255,.14), 0 3px 8px rgba(0,0,0,.18) !important; }',

        // Performance mode "ultra" — no scale, no shadows, only background change
        'body.' + BODY_CLASS + '[' + PERF_ATTR + '="ultra"] .torrent-item.selector, body.' + BODY_CLASS + '[' + PERF_ATTR + '="ultra"] .torrent-serial.selector, body.' + BODY_CLASS + '[' + PERF_ATTR + '="ultra"] .online-prestige.selector, body.' + BODY_CLASS + '[' + PERF_ATTR + '="ultra"] .watched-history.selector, body.' + BODY_CLASS + '[' + PERF_ATTR + '="ultra"] .explorer__files .torrent-filter .simple-button { transition:none !important; will-change:auto !important; }',
        'body.' + BODY_CLASS + '[' + PERF_ATTR + '="ultra"] .torrent-item.selector.focus, body.' + BODY_CLASS + '[' + PERF_ATTR + '="ultra"] .torrent-item.selector.hover, body.' + BODY_CLASS + '[' + PERF_ATTR + '="ultra"] .torrent-serial.selector.focus, body.' + BODY_CLASS + '[' + PERF_ATTR + '="ultra"] .torrent-serial.selector.hover, body.' + BODY_CLASS + '[' + PERF_ATTR + '="ultra"] .online-prestige.selector.focus, body.' + BODY_CLASS + '[' + PERF_ATTR + '="ultra"] .online-prestige.selector.hover, body.' + BODY_CLASS + '[' + PERF_ATTR + '="ultra"] .watched-history.selector.focus, body.' + BODY_CLASS + '[' + PERF_ATTR + '="ultra"] .watched-history.selector.hover { transform:none !important; box-shadow:none !important; background:rgba(255,255,255,.18) !important; border-color:rgba(255,255,255,.28) !important; }',
        'body.' + BODY_CLASS + '[' + PERF_ATTR + '="ultra"] .explorer__files .torrent-filter .simple-button.focus, body.' + BODY_CLASS + '[' + PERF_ATTR + '="ultra"] .explorer__files .torrent-filter .simple-button.hover { transform:none !important; box-shadow:none !important; background:rgba(255,255,255,.26) !important; }'
        ,// Cinematic detail page and independent experimental effects
        'body.' + BODY_CLASS + ' .shots-view-button, body.' + BODY_CLASS + ' .shots-player-button, body.' + BODY_CLASS + ' .shots-player-segments, body.' + BODY_CLASS + ' .full-episode__shot-icon, body.' + BODY_CLASS + ' .settings [data-component="shots"], body.' + BODY_CLASS + ' .menu-edit-list__item[data-row="shots_main"] { display:none !important; }',
        'body.' + BODY_CLASS + ' .activity--load .glass-cinematic { pointer-events:none !important; }',
        'body.' + BODY_CLASS + ' .glass-cinema-art, body.' + BODY_CLASS + ' .glass-cinema-shade, body.' + BODY_CLASS + ' .glass-cinema-overview, body.' + BODY_CLASS + ' .glass-cinema-logo { display:none !important; }',
        'body.' + BODY_CLASS + '.glass-full-loading .activity--active .glass-cinema-host .full-start__background, body.' + BODY_CLASS + '.glass-full-loading .background > canvas, body.' + BODY_CLASS + '.glass-full-loading .activity:not(.activity--active) {visibility:hidden!important;}',
        'body.' + BODY_CLASS + ' .glass-cinema-more { display:none !important; }',
        'body.' + BODY_CLASS + ' .glass-cinema-more:not(.hide).focus, body.' + BODY_CLASS + ' .glass-cinema-more:not(.hide).hover { background:rgba(255,255,255,.18); color:#fff; }',
        'body.' + BODY_CLASS + ' .glass-cinema-description-dialog { font-size:1.05em; font-size:clamp(16px,2.1vh,28px); line-height:1.55; white-space:pre-wrap; overflow-wrap:break-word; }',
        'body.' + BODY_CLASS + ' .full-start-new.glass-cinema-summary .glass-cinema-overview { display:-webkit-box !important; -webkit-box-orient:vertical; -webkit-line-clamp:'+cinemaOverviewMaxLines+'; overflow:hidden; max-height:14.5em; color:rgba(255,255,255,.86); line-height:1.45; margin:0 0 .35em; }',
        'body.' + BODY_CLASS + ' .full-start-new.glass-cinema-summary .glass-cinema-more:not(.hide) { display:inline-flex !important; }',
        'body.' + BODY_CLASS + ' .full-start-new .glass-cinema-more { order:4; align-items:center; font-size:.86em; line-height:1.2; color:rgba(255,255,255,.9); border-radius:.6em; padding:.35em .6em; margin:0 0 .5em; background:rgba(0,0,0,.24); cursor:pointer; }',
        '@media (min-width: 791px) and (orientation: landscape) {',
        'body.' + BODY_CLASS + ' .full-start-new.glass-cinematic { position:relative !important; min-height:var(--glass-cinema-height, calc(100vh - var(--glass-header-reserve, 3.8em) - 2.5em)) !important; box-sizing:border-box !important; padding:0 2.8vw var(--glass-cinema-bottom, 6vh) !important; overflow:visible !important; display:flex !important; flex-direction:column !important; }',
        'body.' + BODY_CLASS + '.glass-cinema-active .background > .glass-cinema-art { display:block !important; position:absolute; top:0; left:0; width:100%; height:100%; object-fit:cover; object-position:50% 25%; z-index:1; pointer-events:none; }',
        'body.' + BODY_CLASS + '.glass-cinema-active .background > .glass-cinema-shade { display:block !important; position:absolute; top:0; left:0; right:0; bottom:0; z-index:2; pointer-events:none; background:linear-gradient(90deg,rgba(0,0,0,.92),rgba(0,0,0,.58) 35%,transparent 78%),linear-gradient(0deg,rgba(0,0,0,.86),rgba(0,0,0,0) 58%) !important; }',
        'body.' + BODY_CLASS + '.glass-cinema-active .activity--active .glass-cinema-host .full-start__background { display:none !important; }',
        'body.' + BODY_CLASS + ' .full-start-new.glass-cinematic .full-start-new__body { position:relative !important; z-index:2; min-height:calc(var(--glass-cinema-height, calc(100vh - var(--glass-header-reserve, 3.8em) - 2.5em)) - var(--glass-cinema-bottom, 6vh)) !important; flex:0 0 auto !important; align-items:flex-end !important; justify-content:flex-start !important; display:flex !important; }',
        'body.' + BODY_CLASS + ' .full-start-new.glass-cinematic .full-start-new__left { display:none !important; }',
        'body.' + BODY_CLASS + ' .full-start-new.glass-cinematic .full-start-new__right { display:flex !important; flex-direction:column; align-items:flex-start; flex:0 1 54%; width:54%; max-width:48em; font-size:var(--glass-cinema-unit, 1.25em) !important; min-width:0 !important; overflow:visible !important; background:transparent !important; padding:0 !important; margin:0 !important; }',
        'body.' + BODY_CLASS + ' .full-start-new.glass-cinematic.glass-cinema-compact .full-start-new__right { flex-basis:50%; width:50%; max-width:39em; }',
        'body.' + BODY_CLASS + ' .glass-cinema-host .scroll, body.' + BODY_CLASS + ' .full-start-new.glass-cinematic { overflow-anchor:none; }',
        'body.' + BODY_CLASS + ' .full-start-new.glass-cinematic .full-start-new__right { flex-basis:var(--glass-cinema-width,50%) !important; width:var(--glass-cinema-width,50%) !important; }',
        'body.' + BODY_CLASS + ' .full-start-new.glass-cinematic.glass-cinema-compact.glass-cinema-has-logo .glass-cinema-logo { width:82%; max-width:82%; }',
        'body.' + BODY_CLASS + ' .full-start-new.glass-cinematic .glass-cinema-more:not(.hide) { display:inline-flex !important; }',
        'body.' + BODY_CLASS + ' .full-start-new.glass-cinematic .full-start-new__title { order:0; font-size:2.9em !important; text-shadow:0 2px 10px rgba(0,0,0,.8); max-height:3.3em !important; -webkit-line-clamp:3 !important; }',
        'body.' + BODY_CLASS + ' .full-start-new.glass-cinematic.glass-cinema-has-logo .full-start-new__title { display:none !important; }',
        'body.' + BODY_CLASS + ' .full-start-new.glass-cinematic.glass-cinema-has-logo .glass-cinema-logo { display:block !important; order:0; width:90%; height:auto; max-width:90%; max-height:var(--glass-cinema-logo-limit,20vh); object-fit:contain; object-position:left bottom; margin:0 0 .7em; }',
        'body.' + BODY_CLASS + ' .full-start-new.glass-cinematic .full-start-new__head { order:1; margin:0 0 .3em !important; }',
        'body.' + BODY_CLASS + ' .full-start-new.glass-cinematic .full-start-new__rate-line { order:2; margin:0 0 .55em !important; }',
        'body.' + BODY_CLASS + ' .full-start-new.glass-cinematic .full-start-new__tagline { order:3; display:none !important; }',
        'body.' + BODY_CLASS + ' .full-start-new.glass-cinematic .glass-cinema-overview { order:4; display:-webkit-box !important; -webkit-box-orient:vertical; -webkit-line-clamp:var(--glass-cinema-lines,'+cinemaOverviewMaxLines+'); overflow:hidden; font-size:1.04em; line-height:1.45; color:rgba(255,255,255,.82); margin:0 0 .35em; max-height:calc(var(--glass-cinema-lines,'+cinemaOverviewMaxLines+') * 1.45em); }',
        'body.' + BODY_CLASS + ' .full-start-new.glass-cinematic .full-start-new__details { order:5; margin:0 0 .65em !important; line-height:1.3 !important; }',
        'body.' + BODY_CLASS + ' .full-start-new.glass-cinematic .full-start-new__reactions { order:6; min-height:0 !important; margin:0 0 .3em !important; font-size:.8em; }',
        'body.' + BODY_CLASS + ' .full-start-new.glass-cinematic .full-start-new__buttons { order:7; margin:0 !important; max-width:100%; }',
        'body.' + BODY_CLASS + ' .full-start-new.glass-cinematic .full-start-new__buttons > .full-start__button { background:rgba(0,0,0,.18) !important; border:1px solid transparent !important; box-shadow:none !important; padding:.75em !important; min-height:3em !important; min-width:3em !important; border-radius:50px !important; }',
        'body.' + BODY_CLASS + ' .full-start-new.glass-cinematic .full-start-new__buttons > .full-start__button > svg { width:1.55em !important; height:1.55em !important; }',
        'body.' + BODY_CLASS + ' .full-start-new.glass-cinematic .full-start-new__buttons > .full-start__button:not(.focus):not(.hover) > svg + span { display:none !important; }',
        'body.' + BODY_CLASS + ' .full-start-new.glass-cinematic .full-start-new__buttons > .full-start__button.focus, body.' + BODY_CLASS + ' .full-start-new.glass-cinematic .full-start-new__buttons > .full-start__button.hover { background:linear-gradient(180deg,rgba(255,255,255,.28),rgba(255,255,255,.13)) !important; color:#fff !important; border-color:rgba(255,255,255,.45) !important; box-shadow:inset 0 1px 0 rgba(255,255,255,.22) !important; }',
        '}',
        '@media (min-width:791px) and (orientation:landscape) and (max-aspect-ratio:3/2) {',
        'body.' + BODY_CLASS + ' .full-start-new.glass-cinematic.glass-cinema-compact .full-start-new__right { flex-basis:62%; width:62%; }',
        '}',
        'body.' + BODY_CLASS + '[data-glass-opt-panel-blur="low"][data-glass-opt-panel-blur="low"] .head__navigator, body.' + BODY_CLASS + '[data-glass-opt-panel-blur="low"][data-glass-opt-panel-blur="low"] .head__menu-icon, body.' + BODY_CLASS + '[data-glass-opt-panel-blur="low"][data-glass-opt-panel-blur="low"] .agnative-topnav-shell__inner, body.' + BODY_CLASS + '[data-glass-opt-panel-blur="low"][data-glass-opt-panel-blur="low"] .agnative-topnav-rightdock, body.' + BODY_CLASS + '[data-glass-opt-panel-blur="low"][data-glass-opt-panel-blur="low"] .agnative-topnav-clock, body.' + BODY_CLASS + '[data-glass-opt-panel-blur="low"][data-glass-opt-panel-blur="low"] .navigation-bar__body, body.' + BODY_CLASS + '[data-glass-opt-panel-blur="low"][data-glass-opt-panel-blur="low"] .agnative-leftdock, body.' + BODY_CLASS + '[data-glass-opt-panel-blur="low"][data-glass-opt-panel-blur="low"] .settings__content, body.' + BODY_CLASS + '[data-glass-opt-panel-blur="low"][data-glass-opt-panel-blur="low"] .settings-input__content, body.' + BODY_CLASS + '[data-glass-opt-panel-blur="low"][data-glass-opt-panel-blur="low"] .settings-input--free, body.' + BODY_CLASS + '[data-glass-opt-panel-blur="low"][data-glass-opt-panel-blur="low"] .selectbox__content, body.' + BODY_CLASS + '[data-glass-opt-panel-blur="ultra"][data-glass-opt-panel-blur="ultra"] .head__navigator, body.' + BODY_CLASS + '[data-glass-opt-panel-blur="ultra"][data-glass-opt-panel-blur="ultra"] .head__menu-icon, body.' + BODY_CLASS + '[data-glass-opt-panel-blur="ultra"][data-glass-opt-panel-blur="ultra"] .agnative-topnav-shell__inner, body.' + BODY_CLASS + '[data-glass-opt-panel-blur="ultra"][data-glass-opt-panel-blur="ultra"] .agnative-topnav-rightdock, body.' + BODY_CLASS + '[data-glass-opt-panel-blur="ultra"][data-glass-opt-panel-blur="ultra"] .agnative-topnav-clock, body.' + BODY_CLASS + '[data-glass-opt-panel-blur="ultra"][data-glass-opt-panel-blur="ultra"] .navigation-bar__body, body.' + BODY_CLASS + '[data-glass-opt-panel-blur="ultra"][data-glass-opt-panel-blur="ultra"] .agnative-leftdock, body.' + BODY_CLASS + '[data-glass-opt-panel-blur="ultra"][data-glass-opt-panel-blur="ultra"] .settings__content, body.' + BODY_CLASS + '[data-glass-opt-panel-blur="ultra"][data-glass-opt-panel-blur="ultra"] .settings-input__content, body.' + BODY_CLASS + '[data-glass-opt-panel-blur="ultra"][data-glass-opt-panel-blur="ultra"] .settings-input--free, body.' + BODY_CLASS + '[data-glass-opt-panel-blur="ultra"][data-glass-opt-panel-blur="ultra"] .selectbox__content { backdrop-filter:none !important; -webkit-backdrop-filter:none !important; }',
        'body.' + BODY_CLASS + '[data-glass-opt-badge-blur="low"][data-glass-opt-badge-blur="low"] .nfx-card-logo, body.' + BODY_CLASS + '[data-glass-opt-badge-blur="low"][data-glass-opt-badge-blur="low"] .nfx-card-rating, body.' + BODY_CLASS + '[data-glass-opt-badge-blur="low"][data-glass-opt-badge-blur="low"] .card-episode .full-episode__num, body.' + BODY_CLASS + '[data-glass-opt-badge-blur="ultra"][data-glass-opt-badge-blur="ultra"] .nfx-card-logo, body.' + BODY_CLASS + '[data-glass-opt-badge-blur="ultra"][data-glass-opt-badge-blur="ultra"] .nfx-card-rating, body.' + BODY_CLASS + '[data-glass-opt-badge-blur="ultra"][data-glass-opt-badge-blur="ultra"] .card-episode .full-episode__num { backdrop-filter:none !important; -webkit-backdrop-filter:none !important; }',
        'body.' + BODY_CLASS + '[data-glass-opt-shadows="off"][data-glass-opt-shadows="off"] .card, body.' + BODY_CLASS + '[data-glass-opt-shadows="off"][data-glass-opt-shadows="off"] .card__view, body.' + BODY_CLASS + '[data-glass-opt-shadows="off"][data-glass-opt-shadows="off"] .card__view *, body.' + BODY_CLASS + '[data-glass-opt-shadows="off"][data-glass-opt-shadows="off"] .card-episode, body.' + BODY_CLASS + '[data-glass-opt-shadows="off"][data-glass-opt-shadows="off"] .card-episode *, body.' + BODY_CLASS + '[data-glass-opt-shadows="off"][data-glass-opt-shadows="off"] .full-person, body.' + BODY_CLASS + '[data-glass-opt-shadows="off"][data-glass-opt-shadows="off"] .full-start-new__poster, body.' + BODY_CLASS + '[data-glass-opt-shadows="off"][data-glass-opt-shadows="off"] .full-start-new__buttons > .full-start__button, body.' + BODY_CLASS + '[data-glass-opt-shadows="off"][data-glass-opt-shadows="off"] .full-start-new__title, body.' + BODY_CLASS + '[data-glass-opt-shadows="off"][data-glass-opt-shadows="off"] .agnative-topnav-shell__inner, body.' + BODY_CLASS + '[data-glass-opt-shadows="off"][data-glass-opt-shadows="off"] .agnative-topnav-clock, body.' + BODY_CLASS + '[data-glass-opt-shadows="off"][data-glass-opt-shadows="off"] .agnative-topnav-rightdock, body.' + BODY_CLASS + '[data-glass-opt-shadows="off"][data-glass-opt-shadows="off"] .agnative-leftdock, body.' + BODY_CLASS + '[data-glass-opt-shadows="off"][data-glass-opt-shadows="off"] .agnative-leftdock__item, body.' + BODY_CLASS + '[data-glass-opt-shadows="off"][data-glass-opt-shadows="off"] .navigation-bar__body, body.' + BODY_CLASS + '[data-glass-opt-shadows="off"][data-glass-opt-shadows="off"] .settings__content, body.' + BODY_CLASS + '[data-glass-opt-shadows="off"][data-glass-opt-shadows="off"] .selectbox__content, body.' + BODY_CLASS + '[data-glass-opt-shadows="off"][data-glass-opt-shadows="off"] .settings-param, body.' + BODY_CLASS + '[data-glass-opt-shadows="off"][data-glass-opt-shadows="off"] .selectbox-item, body.' + BODY_CLASS + '[data-glass-opt-shadows="off"][data-glass-opt-shadows="off"] .torrent-item, body.' + BODY_CLASS + '[data-glass-opt-shadows="off"][data-glass-opt-shadows="off"] .torrent-serial, body.' + BODY_CLASS + '[data-glass-opt-shadows="off"][data-glass-opt-shadows="off"] .online-prestige, body.' + BODY_CLASS + '[data-glass-opt-shadows="off"][data-glass-opt-shadows="off"] .watched-history { box-shadow:none !important; text-shadow:none !important; }',
        'body.' + BODY_CLASS + '[data-glass-opt-shadows="off"][data-glass-opt-shadows="off"] .card.focus .card__view, body.' + BODY_CLASS + '[data-glass-opt-shadows="off"][data-glass-opt-shadows="off"] .card.hover .card__view, body.' + BODY_CLASS + '[data-glass-opt-shadows="off"][data-glass-opt-shadows="off"] .card-episode.focus .full-episode__img, body.' + BODY_CLASS + '[data-glass-opt-shadows="off"][data-glass-opt-shadows="off"] .card-episode.hover .full-episode__img { outline:2px solid rgba(255,255,255,.92) !important; outline-offset:-2px; }',
        'body.' + BODY_CLASS + '[data-glass-opt-clip="ultra"][data-glass-opt-clip="ultra"] .card__view, body.' + BODY_CLASS + '[data-glass-opt-clip="ultra"][data-glass-opt-clip="ultra"] .card__view *, body.' + BODY_CLASS + '[data-glass-opt-clip="ultra"][data-glass-opt-clip="ultra"] .full-episode__img { clip-path:none !important; -webkit-clip-path:none !important; }',
        'body.' + BODY_CLASS + '[data-glass-opt-filters="ultra"][data-glass-opt-filters="ultra"] .card.focus .card__view, body.' + BODY_CLASS + '[data-glass-opt-filters="ultra"][data-glass-opt-filters="ultra"] .card.hover .card__view, body.' + BODY_CLASS + '[data-glass-opt-filters="ultra"][data-glass-opt-filters="ultra"] .card-episode.focus .full-episode__img, body.' + BODY_CLASS + '[data-glass-opt-filters="ultra"][data-glass-opt-filters="ultra"] .card-episode.hover .full-episode__img { filter:none !important; }',
        'body.' + BODY_CLASS + '[data-glass-opt-focus="ultra"][data-glass-opt-focus="ultra"] .card.focus, body.' + BODY_CLASS + '[data-glass-opt-focus="ultra"][data-glass-opt-focus="ultra"] .card.hover, body.' + BODY_CLASS + '[data-glass-opt-focus="ultra"][data-glass-opt-focus="ultra"] .card.traverse, body.' + BODY_CLASS + '[data-glass-opt-focus="ultra"][data-glass-opt-focus="ultra"] .card.focus ~ .card, body.' + BODY_CLASS + '[data-glass-opt-focus="ultra"][data-glass-opt-focus="ultra"] .card.hover ~ .card, body.' + BODY_CLASS + '[data-glass-opt-focus="ultra"][data-glass-opt-focus="ultra"] .card.focus .card__view, body.' + BODY_CLASS + '[data-glass-opt-focus="ultra"][data-glass-opt-focus="ultra"] .card.hover .card__view, body.' + BODY_CLASS + '[data-glass-opt-focus="ultra"][data-glass-opt-focus="ultra"] .card-episode.focus, body.' + BODY_CLASS + '[data-glass-opt-focus="ultra"][data-glass-opt-focus="ultra"] .card-episode.hover, body.' + BODY_CLASS + '[data-glass-opt-focus="ultra"][data-glass-opt-focus="ultra"] .card-episode.focus .full-episode, body.' + BODY_CLASS + '[data-glass-opt-focus="ultra"][data-glass-opt-focus="ultra"] .card-episode.hover .full-episode, body.' + BODY_CLASS + '[data-glass-opt-focus="ultra"][data-glass-opt-focus="ultra"] .full-person.focus, body.' + BODY_CLASS + '[data-glass-opt-focus="ultra"][data-glass-opt-focus="ultra"] .full-person.hover { transform:none !important; }',
        'body.' + BODY_CLASS + '[data-glass-opt-focus="ultra"][data-glass-opt-focus="ultra"] .card.focus .card__view, body.' + BODY_CLASS + '[data-glass-opt-focus="ultra"][data-glass-opt-focus="ultra"] .card.hover .card__view, body.' + BODY_CLASS + '[data-glass-opt-focus="ultra"][data-glass-opt-focus="ultra"] .card-episode.focus .full-episode__img, body.' + BODY_CLASS + '[data-glass-opt-focus="ultra"][data-glass-opt-focus="ultra"] .card-episode.hover .full-episode__img { outline:2px solid rgba(255,255,255,.9) !important; outline-offset:-2px; }',
        'body.' + BODY_CLASS + '[data-glass-opt-card-motion="low"][data-glass-opt-card-motion="low"] .card, body.' + BODY_CLASS + '[data-glass-opt-card-motion="low"][data-glass-opt-card-motion="low"] .card__view, body.' + BODY_CLASS + '[data-glass-opt-card-motion="low"][data-glass-opt-card-motion="low"] .card-episode, body.' + BODY_CLASS + '[data-glass-opt-card-motion="low"][data-glass-opt-card-motion="low"] .card-episode .full-episode, body.' + BODY_CLASS + '[data-glass-opt-card-motion="low"][data-glass-opt-card-motion="low"] .full-person { transition-duration:.12s !important; }',
        'body.' + BODY_CLASS + '[data-glass-opt-card-motion="ultra"][data-glass-opt-card-motion="ultra"] .card, body.' + BODY_CLASS + '[data-glass-opt-card-motion="ultra"][data-glass-opt-card-motion="ultra"] .card__view, body.' + BODY_CLASS + '[data-glass-opt-card-motion="ultra"][data-glass-opt-card-motion="ultra"] .card__view::before, body.' + BODY_CLASS + '[data-glass-opt-card-motion="ultra"][data-glass-opt-card-motion="ultra"] .card__view::after, body.' + BODY_CLASS + '[data-glass-opt-card-motion="ultra"][data-glass-opt-card-motion="ultra"] .nfx-card-overlay, body.' + BODY_CLASS + '[data-glass-opt-card-motion="ultra"][data-glass-opt-card-motion="ultra"] .card-episode, body.' + BODY_CLASS + '[data-glass-opt-card-motion="ultra"][data-glass-opt-card-motion="ultra"] .card-episode .full-episode, body.' + BODY_CLASS + '[data-glass-opt-card-motion="ultra"][data-glass-opt-card-motion="ultra"] .card-episode .full-episode__img, body.' + BODY_CLASS + '[data-glass-opt-card-motion="ultra"][data-glass-opt-card-motion="ultra"] .full-person { transition:none !important; animation:none !important; }',
        'body.' + BODY_CLASS + '[data-glass-opt-layers="ultra"][data-glass-opt-layers="ultra"] .card, body.' + BODY_CLASS + '[data-glass-opt-layers="ultra"][data-glass-opt-layers="ultra"] .card__view, body.' + BODY_CLASS + '[data-glass-opt-layers="ultra"][data-glass-opt-layers="ultra"] .card-episode, body.' + BODY_CLASS + '[data-glass-opt-layers="ultra"][data-glass-opt-layers="ultra"] .card-episode .full-episode, body.' + BODY_CLASS + '[data-glass-opt-layers="ultra"][data-glass-opt-layers="ultra"] .full-person, body.' + BODY_CLASS + '[data-glass-opt-layers="ultra"][data-glass-opt-layers="ultra"] .full-start-new__poster { will-change:auto !important; transform-style:flat !important; }',
        'body.' + BODY_CLASS + '[data-glass-opt-overlay="ultra"][data-glass-opt-overlay="ultra"] .nfx-card-overlay { background:transparent !important; }',
        'body.' + BODY_CLASS + ' .glass-graphics-value { display:block !important; margin-top:.22em; color:rgba(255,255,255,.8); font-weight:600; }'
      ].join('\n');
      text = splitPerformanceCSS(text) + '\n' + playerGlassCSS() + '\n' + unifiedControlsCSS() + '\n' + homeCSS();
      if (style.textContent !== text) style.textContent = text;
      if (!style.parentNode) {
        if (document.body) document.body.appendChild(style);
        else document.head.appendChild(style);
      }
      styleSignature = STYLE_ID;
    }

    function iconMenu() {
      return '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 6h16M4 12h16M4 18h16"/></svg>';
    }

    function iconSearch() {
      return '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="11" cy="11" r="6.5" stroke="currentColor" stroke-width="2"></circle><path d="M16 16L21 21" stroke="currentColor" stroke-width="2" stroke-linecap="round"></path></svg>';
    }

    function iconSettings() {
      return '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path stroke="none" d="M0 0h24v24H0z" fill="none"/><path d="M19.875 6.27a2.225 2.225 0 0 1 1.125 1.948v7.284c0 .809 -.443 1.555 -1.158 1.948l-6.75 4.27a2.269 2.269 0 0 1 -2.184 0l-6.75 -4.27a2.225 2.225 0 0 1 -1.158 -1.948v-7.285c0 -.809 .443 -1.554 1.158 -1.947l6.75 -3.98a2.33 2.33 0 0 1 2.25 0l6.75 3.98h-.033"/><path d="M9 12a3 3 0 1 0 6 0a3 3 0 1 0 -6 0"/></svg>';
    }

    function iconReload() {
      return '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 11a8 8 0 1 0-2.34 6.66M20 4v7h-7"/></svg>';
    }

    function iconFavorite() {
      return '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M7 3.5H15.5C17.433 3.5 19 5.067 19 7V21L12 17.1L5 21V7C5 5.067 6.567 3.5 8.5 3.5H7Z" stroke="currentColor" stroke-width="2" stroke-linejoin="round"></path></svg>';
    }


    function iconEdit() {
      return '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 17V21H7L17 11L13 7L3 17Z"/><path d="M14 6L18 10"/></svg>';
    }

    function iconCircleLetter(letter) {
      var ch = (letter || '').charAt(0).toUpperCase() || '·';
      return '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">'
        + '<circle cx="12" cy="12" r="9.5" stroke="currentColor" stroke-width="2"/>'
        + '<text x="12" y="16" text-anchor="middle" font-size="11" font-weight="700" fill="currentColor">' + escapeHtml(ch) + '</text>'
        + '</svg>';
    }

    function pickLeftdockIcon(action, label) {
      var a = normalizeTopnavAction(action);
      if (a === 'search') return iconSearch();
      if (a === 'favorite') return iconFavorite();
      if (a === 'settings') return iconSettings();
      if (a === 'edit' || a === 'more') return iconEdit();
      return iconCircleLetter(label);
    }

    function triggerSelectorEvent(node, eventName) {
      if (!node || !eventName) return false;
      try {
        if (window.$) {
          $(node).trigger(eventName);
          return true;
        }
      } catch (e) { }
      return false;
    }

    function triggerSelectorEnter(node) {
      if (!node) return false;
      if (triggerSelectorEvent(node, 'hover:enter')) return true;
      clickNode(node);
      return true;
    }

    function normalizeTopnavAction(action) {
      var value = String(action || '').trim().toLowerCase();
      if (!value) return '';
      if (value === 'release' || value === 'releases') return 'relise';
      if (value === 'bookmarks') return 'favorite';
      if (value === 'schedule') return 'timetable';
      if (value === 'collection' || value === 'collections') return 'catalog';
      return value;
    }

    function clickNode(node) {
      if (!node) return;
      try {
        if (typeof node.click === 'function') node.click();
        else node.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
      } catch (e) { }
    }

    function getMenuItem(action) {
      action = normalizeTopnavAction(action);
      var items=qsa('.menu .menu__item.selector[data-action]'),alias=null;
      for(var i=0;i<items.length;i++){
        var item=items[i],nativeAction=item.getAttribute('data-action');
        if(item.classList.contains('hidden')||item.classList.contains('hide'))continue;
        if(nativeAction===action)return item;
        if(!alias&&normalizeTopnavAction(nativeAction)===action)alias=item;
      }
      return alias;
    }

    function triggerMenuAction(action) {
      action = normalizeTopnavAction(action);
      try {
        if (!window.Lampa) return false;
        var nativeMenuItem = getMenuItem(action);
        if (nativeMenuItem && triggerSelectorEnter(nativeMenuItem)) return true;

        var Storage = Lampa.Storage;
        var Lang = Lampa.Lang;
        if (!Storage || !Lang || !Lampa.Activity) return false;

        if (action === 'movie' || action === 'tv' || action === 'anime') {
          Lampa.Activity.push({
            url: action,
            title: (action === 'movie' ? Lang.translate('menu_movies') : action === 'anime' ? Lang.translate('menu_anime') : Lang.translate('menu_tv')) + ' - ' + Storage.field('source').toUpperCase(),
            component: 'category',
            source: action === 'anime' ? 'cub' : Storage.field('source'),
            page: 1
          });
          return true;
        }

        if (action === 'cartoon') {
          Lampa.Activity.push({
            url: 'movie',
            title: Lang.translate('menu_multmovie') + ' - ' + Storage.field('source').toUpperCase(),
            component: 'category',
            genres: 16,
            page: 1
          });
          return true;
        }

        if (action === 'main') {
          Lampa.Activity.push({
            url: '',
            title: Lang.translate('title_main') + ' - ' + Storage.field('source').toUpperCase(),
            component: 'main',
            source: Storage.field('source')
          });
          return true;
        }
      } catch (e) { }
      return false;
    }

    function triggerSearch() {

      try {
        var menuItem = getMenuItem('search');
        if (menuItem && triggerSelectorEnter(menuItem)) return true;

        if (window.Lampa && Lampa.Search && typeof Lampa.Search.open === 'function') {
          Lampa.Search.open({});
          return true;
        }
      } catch (e) { }
      return false;
    }

    function triggerReload() {
      window.location.reload();
    }

    function triggerSettings() {

      try {
        var menuItem = getMenuItem('settings');
        if (menuItem) {
          triggerSelectorEnter(menuItem);
          return true;
        }

        if (window.Lampa && Lampa.ParentalControl && typeof Lampa.ParentalControl.personal === 'function') {
          Lampa.ParentalControl.personal('settings', function () {
            var nativeBtn = qs('.head__settings, .settings-icon-holder, .head__action.open--settings, .open--settings');
            if (nativeBtn) {
              triggerSelectorEnter(nativeBtn);
              return;
            }
            if (Lampa.Controller && typeof Lampa.Controller.toggle === 'function') {
              Lampa.Controller.toggle('settings');
            }
          }, false, true);
          return true;
        }
      } catch (e) { }
      return false;
    }

    function triggerFavorite() {

      try {
        var menuItem = getMenuItem('favorite');
        if (menuItem && triggerSelectorEnter(menuItem)) return true;

        if (window.Lampa && Lampa.ParentalControl && typeof Lampa.ParentalControl.personal === 'function' && Lampa.Activity && Lampa.Lang) {
          Lampa.ParentalControl.personal('bookmarks', function () {
            Lampa.Activity.push({ component: 'bookmarks', title: Lampa.Lang.translate('settings_input_links') });
          }, false, true);
          return true;
        }
      } catch (e) { }
      return false;
    }

    function langText(key, fallback) {
      try {
        if (window.Lampa && Lampa.Lang && typeof Lampa.Lang.translate === 'function') {
          var value = Lampa.Lang.translate(key);
          if (value && value !== key) return value;
        }
      } catch (e) { }
      return fallback;
    }


    function bindAction(btn, fn) {
      if (!btn || !fn) return;
      var busy = false;
      function run(e) {
        if (busy) return false;
        busy = true;
        setTimeout(function () { busy = false; }, 180);
        if (e && e.preventDefault) e.preventDefault();
        if (e && e.stopPropagation) e.stopPropagation();
        fn();
        return false;
      }
      btn.addEventListener('click', run);
      btn.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') run(e);
      });
      btn.addEventListener('mouseenter', function () { btn.classList.add('hover'); });
      btn.addEventListener('mouseleave', function () { btn.classList.remove('hover'); });
      if (window.$) {
        try {
          $(btn).off('.agnativeTopnavAction');
          $(btn).on('hover:enter.agnativeTopnavAction', run);
          $(btn).on('hover:focus.agnativeTopnavAction hover:hover.agnativeTopnavAction', function () {
            btn.classList.add('focus');
          });
          $(btn).on('hover:blur.agnativeTopnavAction hover:out.agnativeTopnavAction', function () {
            btn.classList.remove('focus');
          });
        } catch (e) { }
      }
    }

    function bindMenu(btn, actionName, sourceNode) {
      if (!btn) return;
      var busy = false;
      function run(e) {
        if (busy) return false;
        busy = true;
        setTimeout(function () { busy = false; }, 180);
        if (e && e.preventDefault) e.preventDefault();
        if (e && e.stopPropagation) e.stopPropagation();
        rememberCatalogReturn(normalizeTopnavAction(actionName),btn,false);
        if (actionName && triggerMenuAction(actionName)) return;
        if (sourceNode) clickNode(sourceNode);
        return false;
      }
      btn.addEventListener('click', run);
      btn.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') run(e);
      });
      btn.addEventListener('mouseenter', function () { btn.classList.add('hover'); });
      btn.addEventListener('mouseleave', function () { btn.classList.remove('hover'); });
      if (window.$) {
        try {
          $(btn).off('.agnativeTopnavMenu');
          $(btn).on('hover:enter.agnativeTopnavMenu', run);
          $(btn).on('hover:focus.agnativeTopnavMenu hover:hover.agnativeTopnavMenu', function () {
            btn.classList.add('focus');
          });
          $(btn).on('hover:blur.agnativeTopnavMenu hover:out.agnativeTopnavMenu', function () {
            btn.classList.remove('focus');
          });
        } catch (e) { }
      }
    }

    function forwardWheelBelowTopnav(e) {
      if (e.__agnativeForwardedWheel) return;
      var head = qs('.head');
      if (!head) return;
      var prev = head.style.pointerEvents;
      head.style.pointerEvents = 'none';
      var below = null;
      try { below = document.elementFromPoint(e.clientX, e.clientY); } catch (err) { }
      head.style.pointerEvents = prev;
      if (!below || head.contains(below)) return;
      var WE = window.WheelEvent;
      if (typeof WE !== 'function') return;
      try {
        var clone = new WE('wheel', {
          bubbles: true,
          cancelable: true,
          deltaX: e.deltaX,
          deltaY: e.deltaY,
          deltaZ: e.deltaZ,
          deltaMode: e.deltaMode,
          clientX: e.clientX,
          clientY: e.clientY,
          ctrlKey: e.ctrlKey,
          shiftKey: e.shiftKey,
          altKey: e.altKey,
          metaKey: e.metaKey
        });
        clone.__agnativeForwardedWheel = true;
        below.dispatchEvent(clone);
        if (e.preventDefault) e.preventDefault();
        if (e.stopPropagation) e.stopPropagation();
      } catch (err) { }
    }

    function attachTopnavWheelForwarding() {
      var head = qs('.head');
      if (!head || head.__agnativeWheelBound) return;
      head.__agnativeWheelBound = true;
      head.addEventListener('wheel', forwardWheelBelowTopnav, { passive: false });
    }

    function leftdockAllowed(closedSelect){
      try{
        var page=Lampa.Activity&&Lampa.Activity.active&&Lampa.Activity.active();
        var ctl=Lampa.Controller&&Lampa.Controller.enabled&&Lampa.Controller.enabled();
        if(!page||!ctl)return false;
        if(!(closedSelect&&ctl.name==='select')&&!/^(?:head|content|items_line|items_list|category_full|full_start|full_descr|explorer|search_sources|search_results)$/.test(ctl.name))return false;
        // Don't open over input, the video player, or an active native dialog.
        var focus=typeof document!=='undefined'&&document.activeElement;
        if(focus&&(/^(?:INPUT|TEXTAREA|SELECT)$/.test(focus.tagName)||focus.isContentEditable))return false;
        if([Lampa.Player,Lampa.Select,Lampa.Modal].some(function(api){return api&&typeof api.opened==='function'&&api.opened();}))return false;
        return true;
      }catch(e){return false;}
    }

    // Lampa closes the genre selector before Menu.open() asks for 'menu'.
    // Remember only a real Catalogue action; never open under an active dialog.
    function rememberCatalogReturn(action,button,dock){
      catalogReturn=action==='catalog'&&Lampa.Activity&&Lampa.Activity.active&&Lampa.Controller.enabled&&(!dock||leftdockReturn)?{
        page:Lampa.Activity.active(),button:button,origin:dock?leftdockReturn:null,select:null
      }:null;
    }

    function restoreCatalogReturn(){
      var entry=catalogReturn;
      if(!entry||!entry.select)return false;
      var current=Lampa.Controller.enabled();
      if(current.name!=='select'||current.controller!==entry.select||
         !Lampa.Select||typeof Lampa.Select.opened!=='function'||Lampa.Select.opened()||!leftdockAllowed(true))return false;
      catalogReturn=null;
      if(Lampa.Activity.active()!==entry.page){Lampa.Controller.toggle('content');return true;}
      var name=entry.origin?'agnative_leftdock':'head';
      if(entry.origin){leftdockReturn=entry.origin;leftdockAuthorized=true;}
      Lampa.Controller.toggle(name);
      if(Lampa.Controller.enabled().name===name){
        var button=entry.button;
        if(!button||!glassConnected(button)||button.offsetParent===null)
          button=qs((entry.origin?'.agnative-leftdock__item':'.agnative-topnav-shell__item')+'[data-action="catalog"]');
        if(button&&button.offsetParent!==null)Lampa.Controller.collectionFocus(button);
      }
      return true;
    }

    function releaseLeftdockEdge(){
      var patch=leftdockEdgePatch;leftdockEdgePatch=null;
      if(patch&&patch.target.left===patch.wrapped){
        if(patch.own)patch.target.left=patch.original;else delete patch.target.left;
      }
    }

    // These stock controllers use an empty onLeft/edge action, unlike the
    // normal line and grid controllers that already emit the menu transition.
    // Patch the currently active instance only; never intercept key presses.
    function bindLeftdockEdge(){
      var active=Lampa.Controller.enabled&&Lampa.Controller.enabled();
      if(leftdockEdgePatch&&active&&active.controller===leftdockEdgePatch.target&&active.controller.left===leftdockEdgePatch.wrapped)return;
      releaseLeftdockEdge();
      if(!active||!/^(?:full_start|full_descr|search_sources)$/.test(active.name)||!active.controller||typeof active.controller.left!=='function')return;
      var target=active.controller,original=target.left,own=Object.prototype.hasOwnProperty.call(target,'left');
      function wrapped(){
        if(leftdockEdgePatch&&leftdockEdgePatch.wrapped===wrapped&&pluginEnabled()&&leftdockAllowed()&&window.Navigator&&Navigator.canmove&&!Navigator.canmove('left'))return triggerLeftdock();
        return original.apply(this,arguments);
      }
      target.left=wrapped;leftdockEdgePatch={target:target,original:original,own:own,wrapped:wrapped};
    }

    function patchActivityPushForMenu() {
      if (activityPushPatched) return;
      if (!window.Lampa || !Lampa.Activity || typeof Lampa.Activity.push !== 'function') return;
      activityPushPatched = true;
      try {
        var original = activityPushOriginal = Lampa.Activity.push;
        function wrapped(params) {
          if (activityPushPatched === wrapped && pluginEnabled() && params && params.component === 'menu') {
            if(leftdockAllowed())triggerLeftdock();
            return;
          }
          return original.apply(Lampa.Activity, arguments);
        }
        Lampa.Activity.push = activityPushPatched = wrapped;
      } catch (e) {
        activityPushPatched = false;
        activityPushOriginal = null;
      }
    }

    // A native mouseenter can fire on the relocated history filter when its
    // selector disappears under the stationary pointer. If Back came from the
    // keyboard, keep the restored content focus until a real mouse movement.
    function historyFilterBackGuard(doc,ctl,activity,enabled){
      var ticket=null,timer=null,bus=ctl.listener;
      function current(){return ticket&&enabled()&&activity.active()===ticket.page&&glassConnected(ticket.button);}
      function clear(){
        if(timer!==null)clearTimeout(timer);timer=null;
        if(!ticket)return;
        doc.removeEventListener('keydown',key,true);
        if(bus&&bus.follow&&bus.remove)bus.remove('toggle',toggled);
        if(ticket.armed){ticket.button.removeEventListener('mouseenter',hover,true);
          doc.removeEventListener('mousemove',mouse,true);doc.removeEventListener('mousedown',mouse,true);}
        ticket=null;
      }
      function entered(e){
        if(ticket)clear();
        var node=e.target;
        if(!node||!node.classList||!node.classList.contains('watch-history__filter')||!node.addEventListener)return;
        var page=activity.active(),origin=ctl.enabled().name;
        if(!enabled()||!page||page.component!=='watch_history'||!/^(?:content|items_line)$/.test(origin))return;
        ticket={page:page,button:node,armed:false};
        doc.addEventListener('keydown',key,true);
        if(bus&&bus.follow&&bus.remove)bus.follow('toggle',toggled);
      }
      function key(e){
        if(!current()||ctl.enabled().name!=='select'){clear();return;}
        var back=e.key==='Escape'||e.key==='Backspace'||e.key==='BrowserBack'||e.key==='GoBack'||e.key==='ArrowLeft'||[27,8,37,461,10009].indexOf(e.keyCode)>=0;
        if(!back){if(ticket.armed)clear();return;}
        if(!ticket.armed){ticket.armed=true;ticket.button.addEventListener('mouseenter',hover,true);
          doc.addEventListener('mousemove',mouse,true);doc.addEventListener('mousedown',mouse,true);}
        if(timer!==null)clearTimeout(timer);timer=setTimeout(clear,350);
      }
      function toggled(){
        if(!current()||!ticket.armed&&ctl.enabled().name!=='select'||ticket.armed&&!/^(?:select|content|items_line)$/.test(ctl.enabled().name))clear();
      }
      function mouse(e){if(e.type==='mousedown'||e.movementX!==0||e.movementY!==0)clear();}
      function hover(e){
        if(!current()){clear();return;}
        if(ticket.armed&&e.target===ticket.button&&/^(?:content|items_line)$/.test(ctl.enabled().name))e.stopImmediatePropagation();
      }
      // A single cheap bootstrap; key and pointer listeners live only for this
      // particular native filter selector and are removed on every exit path.
      doc.addEventListener('hover:enter',entered,true);
      return function(){clear();doc.removeEventListener('hover:enter',entered,true);};
    }

    function releaseTopnavController(){
      if(typeof topnavControllerReady==='function') topnavControllerReady();
    }

    function headSelection(){
      var current=Lampa.Controller.enabled&&Lampa.Controller.enabled();
      if(!current||current.name!=='head')return null;
      var node=window.Navigator&&Navigator.getFocusedElement&&Navigator.getFocusedElement();
      return node||qs('.head__body .selector.focus');
    }
    function refreshHeadSelection(preferred){
      var headEl=qs('.head__body')||qs('.head');
      if(!headEl)return false;
      var view=$(headEl),items=qsa('.selector',headEl).filter(function(item){return item.offsetParent!==null;});
      // Stock Controller.collectionSet deliberately leaves a previous collection
      // intact on an empty visible list. Never leave head navigating content.
      if(!items.length){Lampa.Controller.toggle('content');return false;}
      var selected=items.indexOf(preferred)>=0?preferred:null;
      if(!selected&&preferred&&preferred.getAttribute){
        var role=preferred.getAttribute('data-role'),action=preferred.getAttribute('data-action');
        if(role||action)selected=items.find(function(item){return role?item.getAttribute('data-role')===role:item.getAttribute('data-action')===action;});
      }
      Lampa.Controller.collectionSet(view,false,true);
      Lampa.Controller.collectionFocus(selected||items[0],view,true);
      return true;
    }

    function registerTopnavController(shell) {
      if (!shell || !window.Lampa || !Lampa.Controller || !window.$ || topnavControllerReady) return;
      var ctrl=Lampa.Controller, bus=ctrl.listener, target=null, patches=[],stopHistoryGuard=null;
      // Only the active controller is exposed. Never replace the registered
      // "head": the original object, its last focus, and other plugins survive.
      if(!ctrl.enabled || !bus || !bus.follow || !bus.remove) return;
      if(typeof historyFilterBackGuard==='function'&&document.addEventListener&&Lampa.Activity&&Lampa.Activity.active)stopHistoryGuard=historyFilterBackGuard(document,ctrl,Lampa.Activity,pluginEnabled);
      var handlers={
          toggle: function () {
            refreshHeadSelection(null);
          },
          update: function () { },
          left: function () {
            if (window.Navigator && Navigator.canmove && !Navigator.canmove('left')) {
              if (!pluginEnabled() || leftdockAllowed()) Lampa.Controller.toggle('menu');
              return;
            }
            if (window.Navigator && Navigator.move) Navigator.move('left');
          },
          right: function () {
            if (window.Navigator && Navigator.move) Navigator.move('right');
          },
          up: function () { },
          down: function () {
            if (window.Navigator && Navigator.canmove && Navigator.canmove('down')) {
              Navigator.move('down');
              return;
            }
            try { Lampa.Controller.toggle('content'); } catch (e) { }
          },
          back: function () {
            if ((!pluginEnabled() || qs('.activity--active .glass-home')) && Lampa.Activity && Lampa.Activity.backward) Lampa.Activity.backward();
            else Lampa.Controller.toggle('content');
          }
      };
      function release(){
        if(topnavControllerReady!==release)return;
        topnavControllerReady=false;
        if(stopHistoryGuard)stopHistoryGuard();
        bus.remove('toggle',selected);
        patches.forEach(function(p){
          if(target[p.key]!==p.fn)return;
          if(p.own)target[p.key]=p.original;
          else delete target[p.key];
        });
        target=null;patches=[];
      }
      function selected(){
        if(target || topnavControllerReady!==release || !pluginEnabled())return;
        var active=ctrl.enabled();
        if(!active || active.name!=='head' || !active.controller)return;
        target=active.controller;
        try{
          Object.keys(handlers).forEach(function(key){
            var original=target[key],own=Object.prototype.hasOwnProperty.call(target,key);
            function fn(){
              if(topnavControllerReady===release && pluginEnabled())return handlers[key].apply(this,arguments);
              if(typeof original==='function')return original.apply(this,arguments);
            }
            target[key]=fn;
            patches.push({key:key,own:own,original:original,fn:fn});
          });
          handlers.toggle();
        }catch(e){release();}
      }
      topnavControllerReady=release;
      bus.follow('toggle',selected);
      selected();
    }

    function showLeftdock() {
      var dock = qs('.agnative-leftdock');
      if (!dock) return;
      dock.classList.add('is-visible');
      if (leftdockHoverHideTimer) {
        clearTimeout(leftdockHoverHideTimer);
        leftdockHoverHideTimer = 0;
      }
    }

    function hideLeftdock(immediate, force) {
      var dock = qs('.agnative-leftdock');
      if (!dock) return;
      if (!force && window.Lampa && Lampa.Controller && typeof Lampa.Controller.enabled === 'function') {
        var enabled = Lampa.Controller.enabled();
        if (enabled && enabled.name === 'agnative_leftdock') return;
      }
      if (immediate) {
        if (leftdockHoverHideTimer) {
          clearTimeout(leftdockHoverHideTimer);
          leftdockHoverHideTimer = 0;
        }
        dock.classList.remove('is-visible');
        return;
      }
      if (leftdockHoverHideTimer) clearTimeout(leftdockHoverHideTimer);
      leftdockHoverHideTimer = setTimeout(function () {
        dock.classList.remove('is-visible');
        leftdockHoverHideTimer = 0;
      }, 220);
    }

    function scrollSettingsItemIntoView(item, scroller) {
      if (!item || !scroller) return;
      var scrollerRect = scroller.getBoundingClientRect();
      var itemRect = item.getBoundingClientRect();
      var pad = 18;
      if (itemRect.top < scrollerRect.top + pad) {
        scroller.scrollTop -= (scrollerRect.top + pad - itemRect.top);
      } else if (itemRect.bottom > scrollerRect.bottom - pad) {
        scroller.scrollTop += (itemRect.bottom - (scrollerRect.bottom - pad));
      }
    }

    function watchSettingsLifecycle() {
      bindHiddenSettingsNavigation();
      if (settingsLifecycleObserver || typeof MutationObserver !== 'function' || !document.body) return;

      var attachInner = function () {
        if (!settingsLifecycleObserver || !pluginEnabled()) return;
        var sb = qs('.settings__body');
        if (!sb || sb.__agnativeSettingsScrollObserver) return;
        var inner = new MutationObserver(function (muts) {
          for (var i = 0; i < muts.length; i++) {
            var m = muts[i];
            if (m.type !== 'attributes' || m.attributeName !== 'class') continue;
            var t = m.target;
            if (!t || !t.classList || !t.classList.contains('focus')) continue;
            scrollSettingsItemIntoView(t, sb);
          }
        });
        inner.observe(sb, {
          attributes: true,
          attributeFilter: ['class'],
          subtree: true
        });
        sb.__agnativeSettingsScrollObserver = inner;
      };

      var detachInner = function () {
        var sb = qs('.settings__body');
        if (sb && sb.__agnativeSettingsScrollObserver) {
          sb.__agnativeSettingsScrollObserver.disconnect();
          sb.__agnativeSettingsScrollObserver = null;
        }
      };

      settingsLifecycleObserver = new MutationObserver(function () {
        if (document.body.classList.contains('settings--open')) {
          clearTimeout(settingsAttachTimer);
          settingsAttachTimer = setTimeout(attachInner, 80);
        } else {
          clearTimeout(settingsAttachTimer);
          detachInner();
        }
      });
      settingsLifecycleObserver.observe(document.body, {
        attributes: true,
        attributeFilter: ['class']
      });
    }

    function disconnectSettingsLifecycle() {
      unbindHiddenSettingsNavigation();
      if (settingsLifecycleObserver) {
        settingsLifecycleObserver.disconnect();
        settingsLifecycleObserver = null;
      }
      var sb = qs('.settings__body');
      if (sb && sb.__agnativeSettingsScrollObserver) {
        sb.__agnativeSettingsScrollObserver.disconnect();
        sb.__agnativeSettingsScrollObserver = null;
      }
    }

    function observeMenuChanges() {
      var menuList = qs('.menu');
      if (!menuList) return;
      if (menuListObservedNode === menuList && menuChangesObserver) return;
      if (menuChangesObserver) {
        menuChangesObserver.disconnect();
        menuChangesObserver = null;
      }
      menuListObservedNode = menuList;
      if (typeof MutationObserver !== 'function') return;
      menuChangesObserver = new MutationObserver(function () {
        if (menuRebuildTimer) clearTimeout(menuRebuildTimer);
        menuRebuildTimer = setTimeout(function () {
          menuRebuildTimer = 0;
          buildLeftdock();
          syncLeftdockActive();
        }, 80);
      });
      menuChangesObserver.observe(menuList, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ['class','data-action']
      });
    }

    function disconnectMenuObserver() {
      if (menuChangesObserver) {
        menuChangesObserver.disconnect();
        menuChangesObserver = null;
      }
      menuListObservedNode = null;
      if (menuRebuildTimer) {
        clearTimeout(menuRebuildTimer);
        menuRebuildTimer = 0;
      }
    }

    function patchControllerToggleForLeftdock() {
      if (controllerTogglePatched) return;
      if (!window.Lampa || !Lampa.Controller || typeof Lampa.Controller.toggle !== 'function') return;
      controllerTogglePatched = true;
      try {
        var original = controllerToggleOriginal = Lampa.Controller.toggle;
        function wrapped(name) {
          if (controllerTogglePatched !== wrapped || !pluginEnabled()) return original.apply(Lampa.Controller, arguments);
          // Route the native left-edge transition from content into the themed menu.
          if (name === 'menu') {
            if(!restoreCatalogReturn()&&leftdockAllowed())triggerLeftdock();
            return;
          }
          if (name === 'agnative_leftdock' && !leftdockAuthorized) return;
          var entry=name==='select'&&catalogReturn&&!catalogReturn.select?catalogReturn:null;
          if(name&&!entry)catalogReturn=null;
          if (name && name !== 'agnative_leftdock') {
            leftdockAuthorized = false;leftdockReturn=null;
            hideLeftdock(true, true);
          }
          var result=original.apply(Lampa.Controller, arguments);
          if(entry&&entry===catalogReturn){
            var current=Lampa.Controller.enabled();
            if(current.name==='select')entry.select=current.controller;else catalogReturn=null;
          }
          bindLeftdockEdge();
          return result;
        }
        Lampa.Controller.toggle = controllerTogglePatched = wrapped;
        bindLeftdockEdge();
      } catch (e) {
        controllerTogglePatched = false;
        controllerToggleOriginal = null;
      }
    }

    // Restore the exact previous native controller, not an arbitrary content screen.
    function closeLeftdock() {
      var previous=leftdockReturn;leftdockReturn=null;leftdockAuthorized=false;
      hideLeftdock(true,true);
      var page=Lampa.Activity&&Lampa.Activity.active&&Lampa.Activity.active();
      if(!previous||previous.page!==page){Lampa.Controller.toggle('content');return;}
      Lampa.Controller.toggle(previous.name);
      var active=Lampa.Controller.enabled();
      if(active.name===previous.name&&active.controller===previous.controller&&previous.focus&&glassConnected(previous.focus)&&previous.focus.offsetParent!==null){
        Lampa.Controller.collectionFocus(previous.focus);
      }
    }

    function triggerLeftdock() {
      if (!pluginEnabled() || !window.Lampa || !Lampa.Controller) return;
      var enabled = Lampa.Controller.enabled && Lampa.Controller.enabled();
      if (enabled && enabled.name === 'agnative_leftdock') return closeLeftdock();
      if(!leftdockAllowed())return;
      var dock = buildLeftdock();
      if (!dock || !qs('.agnative-leftdock__item.selector', dock)) return;
      leftdockReturn={name:enabled.name,controller:enabled.controller,page:Lampa.Activity.active(),focus:(window.Navigator&&Navigator.getFocusedElement&&Navigator.getFocusedElement())||qs('.selector.focus')};
      leftdockAuthorized = true;
      try {
        Lampa.Controller.toggle('agnative_leftdock');
      } finally {
        var current = Lampa.Controller.enabled && Lampa.Controller.enabled();
        if (!current || current.name !== 'agnative_leftdock'){leftdockAuthorized=false;leftdockReturn=null;}
      }
    }

    // In the compact layout the existing native menu icon is the visible
    // header control. Opt it into the native selector collection only while
    // narrow, without creating or replacing any action.
    function syncCompactHeadMenu(){
      var btn=qs('.head__menu-icon');if(!btn)return;
      if(pluginEnabled()&&window.innerWidth<768){
        if(!btn.classList.contains('selector')){btn.classList.add('selector');btn.__glassCompactSelector=true;}
      }else if(btn.__glassCompactSelector){
        btn.classList.remove('selector','focus');delete btn.__glassCompactSelector;
      }
    }

    function bindHeadMenuIconClick() {
      var btn = qs('.head__menu-icon');
      if (!btn || btn.__agnativeMenuIconBound) return;
      btn.__agnativeMenuIconBound = true;

      var lastTrigger = 0;
      var trigger = function (e) {
        if (!pluginEnabled()) return;
        var now = Date.now();
        if (now - lastTrigger < 250) {
          if (e && e.preventDefault) e.preventDefault();
          if (e && e.stopPropagation) e.stopPropagation();
          if (e && e.stopImmediatePropagation) e.stopImmediatePropagation();
          return;
        }
        lastTrigger = now;
        if (e && e.preventDefault) e.preventDefault();
        if (e && e.stopPropagation) e.stopPropagation();
        if (e && e.stopImmediatePropagation) e.stopImmediatePropagation();
        try { triggerLeftdock();
          // A mouse hover may have highlighted this icon outside the current
          // Navigator collection; don't leave a second cursor over the dock.
          if(btn.__glassCompactSelector&&Lampa.Controller.enabled().name==='agnative_leftdock')btn.classList.remove('focus');
        } catch (err) { reportGlassIssue('triggerLeftdock', err); }
      };

      var swallow = function (e) {
        if (!pluginEnabled()) return;
        if (e && e.stopPropagation) e.stopPropagation();
        if (e && e.stopImmediatePropagation) e.stopImmediatePropagation();
      };

      btn.addEventListener('pointerup', trigger, true);
      btn.addEventListener('click', trigger, true);
      btn.addEventListener('hover:enter',trigger,true);
      btn.addEventListener('touchstart', swallow, { capture: true, passive: true });
      btn.addEventListener('touchend', swallow, { capture: true, passive: true });
      btn.addEventListener('mousedown', swallow, true);
      btn.__agnativeMenuIconRelease = function () {
        btn.removeEventListener('pointerup', trigger, true);
        btn.removeEventListener('click', trigger, true);
        btn.removeEventListener('hover:enter',trigger,true);
        if(btn.__glassCompactSelector){btn.classList.remove('selector','focus');delete btn.__glassCompactSelector;}
        ['touchstart','touchend','mousedown'].forEach(function (type) { btn.removeEventListener(type, swallow, true); });
        btn.__agnativeMenuIconRelease = null;
        btn.__agnativeMenuIconBound = false;
      };
    }

    function leftdockHidesService() {
      try {
        var value=Lampa.Storage.get(LEFTDOCK_HIDE_SERVICE_KEY,'true');
        return !(value===false||value==='false'||value==='off'||value===0||value==='0');
      } catch(e) { return true; }
    }

    // Only native actions shown in the requested order; do not modify native
    // menu elements, settings, or callbacks used by the top navigation.
    function leftdockSourceItems(items, hideService) {
      var order=['relise','feed','myperson','catalog','filter','anime','favorite','history','subscribes','mytorrents'];
      if(!hideService)order.push('about','console');
      var byAction=Object.create(null);
      items.forEach(function(item){
        if(!item||!item.classList||item.classList.contains('hidden')||item.classList.contains('hide'))return;
        var nativeAction=item.getAttribute('data-action'),action=normalizeTopnavAction(nativeAction);
        if(order.indexOf(action)>=0&&(!byAction[action]||byAction[action].getAttribute('data-action')!==action&&nativeAction===action))byAction[action]=item;
      });
      return order.map(function(action){return byAction[action];}).filter(Boolean);
    }

    function buildLeftdock() {
      if (!document.body) return null;
      var dock = qs('.agnative-leftdock');
      if (!dock) {
        dock = document.createElement('div');
        dock.className = 'agnative-leftdock';
        document.body.appendChild(dock);
      }

      var sourceMenu = qs('.menu');
      if (!sourceMenu) return dock;
      var items=leftdockSourceItems(qsa('.menu__item.selector',sourceMenu),leftdockHidesService());
      var previous=dock.__glassLeftdockItems;
      var markup=items.map(function(item){return item.innerHTML;});
      var controller=Lampa.Controller;
      var enabled=controller&&controller.enabled&&controller.enabled();
      var isOpen=enabled&&enabled.name==='agnative_leftdock';
      if(previous&&previous.length===items.length&&items.every(function(item,i){
        return previous[i]===item&&dock.__glassLeftdockMarkup[i]===markup[i];
      })){
        syncLeftdockActive();
        return dock;
      }
      var focused=isOpen&&qs('.agnative-leftdock__item.focus, .agnative-leftdock__item.hover',dock);
      var focusedAction=focused&&normalizeTopnavAction(focused.getAttribute('data-action'));

      var inner=document.createElement('div');
      inner.className='agnative-leftdock__inner';
      var caseEl=document.createElement('div');
      caseEl.className='agnative-leftdock__case';
      var nextFocus=null;
      items.forEach(function(item){
        var action=normalizeTopnavAction(item.getAttribute('data-action'));
        var btn=document.createElement('div');
        btn.className='agnative-leftdock__item selector';
        btn.setAttribute('data-selector','true');
        btn.setAttribute('tabindex','0');
        btn.setAttribute('data-action',action);
        btn.innerHTML=item.innerHTML;
        var labelNode=qs('.menu__text, .menu__item-name, .menu__item-text',btn);
        var label=labelNode?(labelNode.textContent||'').trim():'';
        var icoEl=qs('.menu__ico',btn);
        if(icoEl)icoEl.innerHTML=pickLeftdockIcon(action,label||action);
        bindAction(btn,function(){rememberCatalogReturn(action,btn,true);triggerSelectorEnter(item);});
        if(action===focusedAction)nextFocus=btn;
        caseEl.appendChild(btn);
      });
      if(caseEl.children.length)inner.appendChild(caseEl);
      dock.innerHTML='';
      dock.appendChild(inner);
      dock.__glassLeftdockItems=items;
      dock.__glassLeftdockMarkup=markup;
      registerLeftdockController(dock);
      bindLeftdockAutoScroll(dock);
      syncLeftdockActive();
      if(isOpen){
        if(!items.length)closeLeftdock();
        else if(window.$){
          var view=$(dock);
          controller.collectionSet(view);
          controller.collectionFocus(nextFocus||qs('.agnative-leftdock__item.is-active',dock)||qs('.agnative-leftdock__item.selector',dock)||false,view,true);
        }
      }
      return dock;
    }

    function scrollLeftdockItemIntoView(item, dock) {
      if (!item || !dock) return;
      var dockRect = dock.getBoundingClientRect();
      var itemRect = item.getBoundingClientRect();
      var pad = 6;
      if (itemRect.top < dockRect.top + pad) {
        dock.scrollTop -= (dockRect.top + pad - itemRect.top);
      } else if (itemRect.bottom > dockRect.bottom - pad) {
        dock.scrollTop += (itemRect.bottom - (dockRect.bottom - pad));
      }
    }

    function bindLeftdockAutoScroll(dock) {
      if (!dock || dock.__agnativeAutoScrollObserver || typeof MutationObserver !== 'function') return;
      var observer = new MutationObserver(function (mutations) {
        for (var i = 0; i < mutations.length; i++) {
          var m = mutations[i];
          if (m.type !== 'attributes' || m.attributeName !== 'class') continue;
          var target = m.target;
          if (!target || !target.classList) continue;
          if (!target.classList.contains('agnative-leftdock__item')) continue;
          if (!target.classList.contains('focus')) continue;
          scrollLeftdockItemIntoView(target, dock);
        }
      });
      observer.observe(dock, {
        attributes: true,
        attributeFilter: ['class'],
        subtree: true
      });
      dock.__agnativeAutoScrollObserver = observer;
    }

    function syncLeftdockActive() {
      var dock = qs('.agnative-leftdock');
      if (!dock) return;
      qsa('.agnative-leftdock__item[data-action]', dock).forEach(function (btn) {
        btn.classList.remove('is-active');
        var source = getMenuItem(btn.getAttribute('data-action'));
        if (source && (source.classList.contains('active') || source.classList.contains('focus') || source.classList.contains('hover'))) {
          btn.classList.add('is-active');
        }
      });
    }

    function registerLeftdockController(dock) {
      if (leftdockControllerReady) return;
      if (!dock || !window.Lampa || !Lampa.Controller || typeof Lampa.Controller.add !== 'function' || !window.$) return;
      leftdockControllerReady = true;
      try {
        Lampa.Controller.add('agnative_leftdock', {
          toggle: function () {
            var d = qs('.agnative-leftdock');
            if (!leftdockAuthorized || !d) {
              leftdockAuthorized = false;
              Lampa.Controller.toggle('content');
              return;
            }
            showLeftdock();
            var view = $(d);
            var current = qs('.agnative-leftdock__item.is-active', d)
              || qs('.agnative-leftdock__item.selector', d);
            Lampa.Controller.collectionSet(view);
            Lampa.Controller.collectionFocus(current || false, view, true);
          },
          update: function () { },
          gone: function (next) {
            if (next === 'agnative_leftdock' && leftdockAuthorized) return;
            leftdockAuthorized = false;leftdockReturn=null;
            hideLeftdock(true, true);
          },
          up: function () {
            if (window.Navigator && Navigator.move) Navigator.move('up');
          },
          down: function () {
            if (window.Navigator && Navigator.move) Navigator.move('down');
          },
          left: function () { },
          right: function () {
            try { closeLeftdock(); } catch (e) { reportGlassIssue('closeLeftdock', e); }
          },
          back: function () {
            try { closeLeftdock(); } catch (e) { reportGlassIssue('closeLeftdock', e); }
          }
        });
      } catch (e) {
        leftdockControllerReady = false;
      }
    }

    function ensureRightDock(head) {
      if (!head) return null;
      var dock = qs('.agnative-topnav-rightdock', head);
      if (!dock) {
        dock = document.createElement('div');
        dock.className = 'agnative-topnav-rightdock';
        head.appendChild(dock);
      }
      return dock;
    }

    function ensureClock(head) {
      if (!head) return null;
      var dock = ensureRightDock(head) || head;
      var clock = qs('#' + CLOCK_ID, dock) || qs('#' + CLOCK_ID, head);
      if (!clock) {
        clock = document.createElement('div');
        clock.id = CLOCK_ID;
        clock.className = 'agnative-topnav-clock';

      }
      if (clock.parentNode !== dock) dock.appendChild(clock);
      return clock;
    }

    function clockDigits(value) {
      return (value < 10 ? '0' : '') + value;
    }

    function updateClock() {
      var clock = document.getElementById(CLOCK_ID);
      if (!clock) return;
      var d = new Date();
      var text = clockDigits(d.getHours()) + ':' + clockDigits(d.getMinutes());
      if (clockSecondsEnabled()) text += ':' + clockDigits(d.getSeconds());
      clock.textContent = text;
    }

    function startClock() {
      if (!pluginEnabled()) return;
      updateClock();
      if (clockTimer) return;
      var period = clockSecondsEnabled() ? 1000 : 1000 * 20;
      clockTimer = setInterval(updateClock, period);
    }

    function restartClock() {
      if (clockTimer) {
        clearInterval(clockTimer);
        clockTimer = null;
      }
      startClock();
    }

    function adaptiveCardLayout(width, height, base, reserve, bottom, categoryScale, rows) {
      rows = Math.max(2, Math.min(4, Math.round(Number(rows) || 3)));
      // Native Lampa scales body text by width; use the equivalent 16:9
      // height only for automatic ordinary rows on ultrawide displays.
      var baseUnit = Math.max(10.6, Math.min(base, height / 47.35));
      // Row headings, padding and gaps follow density, not independent font settings.
      var unit = baseUnit * (rows === 2 ? 1.12 : rows === 4 ? .8 : 1);
      var available = Math.max(height * .35, height - reserve - bottom - unit * 3);
      // Known row CSS: title, "more", margins, border and focus clearance.
      var overhead = unit * (1.85 + 1.4 * categoryScale);
      var artHeight = Math.max(unit * 3, available / rows - overhead);
      var usable = Math.max(width * .6, width - unit * 5);
      var gap = unit * 1.5;
      function shape(ratio, minimum, minCols) {
        var maxWidth = Math.max(32,(usable - gap * (minCols - 1)) / minCols);
        var cardWidth = Math.max(32, Math.min(maxWidth, Math.max(minimum, artHeight / ratio)));
        cardWidth = Math.floor(cardWidth);
        return {width:cardWidth, cols:Math.max(1,Math.min(24,Math.floor((usable + gap) / (cardWidth + gap) + 1e-6)))};
      }
      var portrait = shape(1.4, unit * 3.5, width < 480 ? 2 : 3);
      var landscape = shape(.5625, unit * 5, width < 480 ? 1 : 2);
      // Set the artwork's em independently of its parent's width.
      portrait.unit = Math.min(unit, portrait.width / 9.5);
      landscape.unit = Math.min(unit, landscape.width / 23.65);
      return {unit:unit, portrait:portrait, landscape:landscape, rows:rows, artHeight:artHeight};
    }

    function getCardRows() {
      var fallback = backdropEnabled() ? 3 : 2;
      try {
        var size = Lampa.Storage.get(CARD_SIZE_KEY, 'auto');
        if (/^auto[234]$/.test(size)) return Number(size.slice(-1));
        return Math.max(2, Math.min(4, Math.round(Number(Lampa.Storage.get(CARD_SIZE_KEY + '_rows',String(fallback))) || fallback)));
      } catch (e) { return fallback; }
    }

    // One-way link on explicit orientation selection, not on render/restart.
    function applyOrientationDensity(value) {
      var density = value === 'on' ? 'auto3' : 'auto2';
      if (Lampa.Storage.get(CARD_SIZE_KEY,'') !== density) Lampa.Storage.set(CARD_SIZE_KEY,density);
      qsa('[data-name="'+CARD_SIZE_KEY+'"] .settings-param__value').forEach(function(node){
        node.textContent=t(value === 'on' ? 'val_density_3' : 'val_density_2');
      });
      syncCardSize();
      syncTopnavSize();
    }

    var adaptiveRowHook = false;
    function installAdaptiveRowHook() {
      if (adaptiveRowHook || !Lampa.Utils || typeof Lampa.Utils.createInstance !== 'function') return;
      var original = Lampa.Utils.createInstance;
      Lampa.Utils.createInstance = function () {
        var item = original.apply(this, arguments);
        try {
          if (item && item.data === arguments[1] &&
              item.params && item.params.type === 'default' && item.params.items &&
              item.params.items.mapping === 'line' && item.html && item.html.classList &&
              item.html.classList.contains('items-line') && Array.isArray(item.data.results) &&
              typeof item.view === 'number' && item.view > 0 && pluginEnabled() && getCardSize() === 'auto') {
            var key = backdropEnabled() ? '--glass-landscape-cols' : '--glass-portrait-cols';
            var count = parseInt(document.body.style.getPropertyValue(key),10) || 7;
            // Keep native creation, lazy loading and pagination. Expand only
            // the first batch for visible cards plus a small lookahead.
            item.view = Math.max(item.view, Math.min(item.data.results.length, count + 2, 26));
          }
        } catch (e) {}
        return item;
      };
      adaptiveRowHook = true;
    }

    function topnavUnit(size, width, height, base) {
      var scales = {xs:.78,sm:.88,md:.98,lg:1.06,xl:1.14};
      var scale = scales[size] || scales.md;
      var ceiling = Math.max(1, height / 1440);
      var normal = Math.max(16, Math.min(base, height * .028, 38 * ceiling));
      return Math.max(14, Math.min(normal * scale, height * .032, 42 * ceiling));
    }

    var topnavResizeBound = false, resizeTimer = 0;
    function onTopnavResize() {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(function(){
        var active=Lampa.Controller&&Lampa.Controller.enabled&&Lampa.Controller.enabled();
        var preferred=active&&active.name==='head'?headSelection():null;
        syncCompactHeadMenu();
        syncTopnavSize();
        if(active&&active.name==='head'&&Lampa.Controller.enabled().name==='head')refreshHeadSelection(preferred);
        if(Lampa.Activity && Lampa.Activity.active) syncHome(Lampa.Activity.active());
      }, 160);
    }
    // Keep DOM order for head.toggle(). Only the section buttons grow left.
    function centerTopnavEntry(shell, dock, width, unit, leftReserve) {
      var entry = qs('.agnative-topnav-shell__item.selector', shell);
      if (!entry) return;
      var bar = shell.getBoundingClientRect();
      var button = entry.getBoundingClientRect();
      var center = (bar.left + bar.right) / 2;
      var shift = center - (button.left + button.right) / 2;
      // Long menus can shift off center to keep both ends and the clock visible.
      var room = (width - bar.width) / 2;
      var left = Math.max(unit,leftReserve||0) - room;
      var right = dock.getBoundingClientRect().left - unit * .5 - width + room;
      var margin = Math.round(Math.max(left, Math.min(right, shift))) + 'px';
      if (shell.style.marginLeft !== margin) shell.style.marginLeft = margin;
    }

    function syncTopnavSize() {
      if (!document.body || !pluginEnabled()) return;
      var size = 'md';
      try { size = Lampa.Storage.get(TOPNAV_SIZE_KEY, 'md'); } catch (e) { }
      if (!/^(xs|sm|md|lg|xl)$/.test(size)) size = 'md';
      document.body.setAttribute(TOPNAV_SIZE_ATTR, size);
      var width = window.innerWidth || 1280, height = window.innerHeight || 720;
      var base = 0;
      try { base = parseFloat(window.getComputedStyle(document.body).fontSize); } catch (e) {}
      base = base || width / 84.17;
      var unit = topnavUnit(size,width,height,base);
      var style = document.body.style, cache=null;
      if(!glassModernLayout()){
        if(syncTopnavSize.legacyStyle!==style){syncTopnavSize.legacyStyle=style;syncTopnavSize.legacyValues={};}
        cache=syncTopnavSize.legacyValues;
      }
      function setMetric(key,value){
        var old=style.getPropertyValue(key);
        if(old===value||!old&&cache&&cache[key]===value)return false;
        style.setProperty(key,value);
        // Only remember values which the CSSOM demonstrably discarded.
        if(cache)cache[key]=style.getPropertyValue(key)===''?value:null;
        return true;
      }
      function setUnit(n) {
        var px = n.toFixed(2) + 'px';
        setMetric('--glass-nav-unit',px);
      }
      setUnit(unit);
      var shell = qs('.agnative-topnav-shell'), dock = qs('.agnative-topnav-rightdock'), menu = qs('.head__menu-icon');
      // Keep the shell and independent clock disjoint even with long labels
      // or a manually large scale. No per-frame measurements.
      if (width >= 768 && shell && dock && shell.offsetWidth && dock.offsetWidth) {
        var filter=qs('.head__actions .watch-history__filter');
        var leftReserve=filter&&filter.offsetWidth&&filter.parentNode ? filter.parentNode.getBoundingClientRect().right+unit*.5 : 0;
        var needed = Math.max(shell.offsetWidth + 2 * (dock.offsetWidth + unit * 1.65),shell.offsetWidth+leftReserve+dock.offsetWidth+unit*1.65);
        if (needed > width) {
          unit *= width / needed * .98;
          setUnit(unit);
        }
        centerTopnavEntry(shell, dock, width, unit,leftReserve);
      }
      var reserve = unit * 3.5;
      var head = qs('.head__body');
      if (head) {
        var top = head.getBoundingClientRect().top;
        [shell,dock,menu].forEach(function (node) {
          if (node && node.offsetHeight) reserve = Math.max(reserve, node.getBoundingClientRect().bottom - top + unit * .55);
        });
      }
      var bottom = 0;
      var navigation = qs('.navigation-bar');
      if (navigation && navigation.offsetHeight && !(width > height && height <= 500)) bottom = navigation.offsetHeight + 16;
      var layout = adaptiveCardLayout(width,height,base,reserve,bottom,1,getCardRows());
      var layoutChanged = false;
      function setLayoutValue(key,value) {
        if(setMetric(key,value))layoutChanged=true;
      }
      setLayoutValue('--glass-row-unit',layout.unit.toFixed(2)+'px');
      setLayoutValue('--glass-portrait-cols',String(layout.portrait.cols));
      setLayoutValue('--glass-landscape-cols',String(layout.landscape.cols));
      setLayoutValue('--glass-portrait-width',layout.portrait.width+'px');
      setLayoutValue('--glass-landscape-width',layout.landscape.width+'px');
      setLayoutValue('--glass-portrait-unit',layout.portrait.unit.toFixed(2)+'px');
      setLayoutValue('--glass-landscape-unit',layout.landscape.unit.toFixed(2)+'px');
      var px = Math.ceil(reserve) + 'px';
      var changed=setMetric('--glass-header-reserve',px);
      syncCinemaLayer(true);
      if(changed && typeof homeScreens!=='undefined') homeScreens.forEach(function(m){m.__glassHome.onResize();});
      if (changed || layoutChanged) {
        try { if (Lampa.Layer && Lampa.Layer.update) Lampa.Layer.update(); } catch (e) {}
      }
      if (!topnavResizeBound) {
        topnavResizeBound = true;
        window.addEventListener('resize', onTopnavResize);
      }
    }

    function touchNavigationSelected() {
      var storage = Lampa.Storage;
      if (!storage) return false;
      var mode = typeof storage.field === 'function' ? storage.field('navigation_type') : '';
      if (!mode && typeof storage.get === 'function') mode = storage.get('navigation_type', '');
      return mode === 'touch';
    }

    function patchTopnav() {
      var head = qs('.head__body') || qs('.head');
      if (!head) return false;

      document.body.setAttribute('data-glass-touch-nav', touchNavigationSelected() ? 'true' : 'false');
      attachTopnavWheelForwarding();
      bindHeadMenuIconClick();
      syncCompactHeadMenu();
      ensureClock(head);
      startClock();

      var shell = qs('.agnative-topnav-shell', head);
      if (!shell) {
        shell = document.createElement('div');
        shell.className = 'agnative-topnav-shell';
        shell.innerHTML = '<div class="agnative-topnav-shell__inner"><div class="agnative-topnav-shell__items"></div><div class="agnative-topnav-shell__right"></div></div>';
      }
      if (shell.parentNode !== head || head.firstChild !== shell) {
        head.insertBefore(shell, head.firstChild);
      }

      var itemsWrap = qs('.agnative-topnav-shell__items', shell);
      var rightWrap = qs('.agnative-topnav-shell__right', shell);
      if (!itemsWrap || !rightWrap) return false;

      var preferred=headSelection();
      itemsWrap.innerHTML = '';
      rightWrap.innerHTML = '';

      getSelectedTopnavItems().forEach(function (def) {
        var sourceNode = getMenuItem(def.action);
        var btn = document.createElement('div');
        btn.className = 'agnative-topnav-shell__item selector';
        btn.setAttribute('data-action', def.action);
        btn.setAttribute('data-selector', 'true');
        btn.setAttribute('tabindex', '0');
        btn.textContent = def.label;
        bindMenu(btn, def.action, sourceNode);
        itemsWrap.appendChild(btn);
      });

      function buildIconButton(def) {
        var btn = document.createElement('div');
        btn.className = 'agnative-topnav-shell__item agnative-topnav-shell__item--icon selector';
        btn.setAttribute('data-role', def.role);
        btn.setAttribute('data-selector', 'true');
        btn.setAttribute('tabindex', '0');
        if (def.label) {
          btn.setAttribute('title', def.label);
          btn.setAttribute('aria-label', def.label);
        }
        btn.innerHTML = def.svg;
        bindAction(btn, def.handler);
        return btn;
      }

      var searchDef = { role: 'search', svg: iconSearch(), handler: triggerSearch };
      var favoriteDef = { role: 'favorite', svg: iconFavorite(), handler: triggerFavorite };

      // Reload follows settings.
      var endDefs = [searchDef];
      endDefs.push({ role: 'menu', svg: iconMenu(), handler: triggerLeftdock, label: t('nav_menu') });
      endDefs.push(favoriteDef);
      endDefs.push({ role: 'settings', svg: iconSettings(), handler: triggerSettings });
      endDefs.push({ role: 'reload', svg: iconReload(), handler: triggerReload, label: t('nav_reload') });

      endDefs.forEach(function (def) {
        rightWrap.appendChild(buildIconButton(def));
      });

      syncTopnavSize();
      registerTopnavController(shell);
      if(Lampa.Controller.enabled&&Lampa.Controller.enabled().name==='head')refreshHeadSelection(preferred);

      qsa('.agnative-topnav-shell__item[data-action]', shell).forEach(function (btn) {
        btn.classList.remove('is-active');
        var source = getMenuItem(btn.getAttribute('data-action'));
        if (source && (source.classList.contains('active') || source.classList.contains('focus') || source.classList.contains('hover'))) {
          btn.classList.add('is-active');
        }
      });

      return true;
    }


    // Request through Lampa's own API route, including any installed TMDB proxy.
    function artworkApiQuery(path) {
      var tmdb = window.Lampa && Lampa.TMDB;
      var key = tmdb && typeof tmdb.key === 'function' ? tmdb.key() : TMDB_KEY;
      return path + (path.indexOf('?') < 0 ? '?' : '&') + 'api_key=' + encodeURIComponent(key);
    }

    function artworkApiUrl(path) {
      var tmdb = window.Lampa && Lampa.TMDB, query = artworkApiQuery(path);
      return tmdb && typeof tmdb.api === 'function' ? tmdb.api(query) : 'https://api.themoviedb.org/3/' + query;
    }

    function logoTypeOf(data) {
      if (!data) return null;
      var type = data.media_type || data.method || data.type;
      if (type === 'movie' || type === 'tv') return type;
      if (type === 'person' || type === 'collection') return null;
      return data.name || data.original_name || data.first_air_date ? 'tv' : 'movie';
    }

    function logoIdOf(data) {
      if (!data) return null;
      var id = data.tmdb_id || data.tmdbId;
      if (!id && (!data.source || data.source === 'tmdb' || data.source === 'cub')) id = data.id;
      return /^\d+$/.test(String(id || '')) && Number(id) > 0 ? String(id) : null;
    }

    function logoLanguage(value) {
      var code=String(value || '').toLowerCase().split(/[-_]/)[0];
      return code==='ua' ? 'uk' : /^[a-z]{2}$/.test(code) ? code : '';
    }

    function rankLogos(logos) {
      var seen = {};
      return logos.filter(function (l) {
        return l && logoLanguage(l.iso_639_1)==='ru' && /^\/[\w.-]+\.(?:png|svg|webp|jpe?g)$/i.test(l.file_path || '');
      }).sort(function (a,b) {
        return ((Number(b.vote_average)||0) - (Number(a.vote_average)||0)) ||
          ((Number(b.vote_count)||0) - (Number(a.vote_count)||0)) ||
          ((Number(b.width)||0) - (Number(a.width)||0));
      }).filter(function(l) {
        if(seen[l.file_path])return false;
        seen[l.file_path]=true;
        return true;
      }).slice(0, 4).map(function (l) {
        return {path:l.file_path, width:l.width, height:l.height, iso_639_1:logoLanguage(l.iso_639_1) || null};
      });
    }

    function fetchCinemaLogo(movie,callback,target) {
      var supplied=movie.images&&movie.images.logos;
      var ranked=Array.isArray(supplied)?rankLogos(supplied):[];
      return fetchLogo(logoIdOf(movie),logoTypeOf(movie),callback,target,movie.title||movie.name,ranked);
    }

    function validLogoEntry(entry) {
      return entry && Array.isArray(entry.logos) && entry.logos.every(function(l){return l && l.iso_639_1==='ru';}) && entry.until > Date.now();
    }

    function rememberLogoEntry(key, entry) {
      delete logoCache[key];
      logoCache[key] = entry;
      var keys = Object.keys(logoCache);
      while (keys.length > 500) delete logoCache[keys.shift()];
    }

    function logoLimit() {
      var level = graphicsRuntimeLevel('logo_queue');
      return level === 'ultra' ? 1 : level === 'low' ? 2 : 4;
    }

    var logoOverflow=false;
    function logoUrgent(w){
      var c=w.target&&w.target.classList;
      return !w.target||c&&(c.contains('focus')||c.contains('hover')||c.contains('glass-cinematic'));
    }
    function detachLogoWaiter(job,w){
      if(logoPending[job.key]!==job)return;
      var i=job.waiters.indexOf(w);if(i>=0)job.waiters.splice(i,1);
      if(job.waiters.length)return;
      delete logoPending[job.key];
      i=logoQueue.indexOf(job);
      if(i>=0)logoQueue.splice(i,1);
      else if(job.cancel){job.cancel();logoActive--;}
      pumpLogoQueue();
    }
    function pumpLogoQueue() {
      while (logoActive < logoLimit() && logoQueue.length) {
        var job = logoQueue.shift();
        if (!job.waiters.some(function (w) { return !w.target || document.body.contains(w.target); })) {
          delete logoPending[job.key];
          job.waiters.forEach(function (w) { try { w.callback([], 'detached'); } catch (e) {} });
          continue;
        }
        logoActive++;
        loadLogoJob(job);
      }
      // Overflow is remembered by cards, not by a second queue of DOM references.
      if(logoOverflow&&logoQueue.length<=64){
        logoOverflow=false;
        var cards=qsa('[data-glass-logo-wait]');
        for(var i=0;i<cards.length;i++){
          if(logoQueue.length>=128){logoOverflow=true;break;}
          cards[i].removeAttribute('data-glass-logo-wait');
          if(cards[i].__glassLogoResume)cards[i].__glassLogoResume();
        }
      }
    }

    function loadLogoJob(job) {
      var key = job.key, finished = false, lookupTimer, xhr, nativeRequest;
      job.cancel = function () {
        finished = true;
        clearTimeout(lookupTimer);
        try { if (nativeRequest) nativeRequest.clear(); } catch (e) {}
        try { if (xhr) xhr.abort(); } catch (e) {}
      };
      function finish(logos, cacheable, reason, ruTitle) {
        if (finished) return;
        finished = true;
        clearTimeout(lookupTimer);
        if (cacheable) {
          var entry = {logos:logos, title:ruTitle, until:Date.now() + (logos.length ? 7 : 1)*86400000};
          rememberLogoEntry(key, entry);
          try { metaSet(key, entry); } catch (e) { reportGlassIssue('metaSet', e); }
        }
        delete logoPending[key];
        logoActive--;
        job.waiters.forEach(function (w) {
          try { w.callback(logos || [], reason || (logos.length ? 'ok' : 'no_logo'), ruTitle); } catch (e) { reportGlassIssue('loadLogoJob', e, job); }
        });
        pumpLogoQueue();
      }
      function network() {
        if (finished) return;
        clearTimeout(lookupTimer);
        var url;
        try { url = artworkApiUrl(job.type + '/' + job.id + (job.needTitle ? '?language=ru-RU&append_to_response=images&include_image_language=ru' : '/images?include_image_language=ru')); }
        catch (e) { reportGlassIssue('logoRoute', e, job); return finish([], false, 'route'); }
        var attempt = 0;
        function request() {
          if (finished) return;
          var current = ++attempt, settled = false;
          nativeRequest = null;
          function done(data, error) {
            if (finished || settled || attempt !== current) return;
            settled = true;
            clearTimeout(lookupTimer);
            if (!error && typeof data === 'string') {
              try { data = JSON.parse(data); } catch (e) { error = 'response'; }
            }
            var images = job.needTitle && data ? data.images : data;
            if (!error && data && data.success !== false && images && Array.isArray(images.logos)) {
              var logos = rankLogos(images.logos);
              var localized = job.needTitle && (data.title || data.name);
              return finish(logos, true, logos.length ? 'ok' : 'no_logo', typeof localized==='string' && /[а-яё]/i.test(localized) ? localized : '');
            }
            // Native Lampa networking supports Android and CUB mirror handling.
            // If that transport fails, try the old working XHR transport once.
            // Do not retry rate limits or authentication/authorization failures.
            var reason = error || 'response';
            if (current === 1 && nativeRequest && !/^(?:HTTP (?:401|403|404|429))$/.test(reason)) return request();
            finish([], false, reason);
          }
          lookupTimer = setTimeout(function () {
            var expired = nativeRequest;
            done(null, 'timeout');
            try { if (expired) expired.clear(); } catch (e) { }
            try { if (xhr && current === 2) xhr.abort(); } catch (e) { }
          }, 7000);
          try {
            if (current === 1 && typeof Lampa.Reguest === 'function') {
              nativeRequest = new Lampa.Reguest();
              if (typeof nativeRequest.native === 'function') {
                nativeRequest.native(url, function (data) { done(data); }, function (err) {
                  done(null, err && err.status ? 'HTTP ' + err.status : 'network');
                }, false, {timeout:5500, dataType:'json'});
                return;
              }
              nativeRequest = null;
            }
            xhr = new XMLHttpRequest();
            xhr.open('GET', url, true);
            xhr.timeout = 5500;
            xhr.onload = function () {
              if (xhr.status < 200 || xhr.status >= 300) return done(null, 'HTTP ' + xhr.status);
              done(xhr.responseText);
            };
            xhr.onerror = function () { done(null, 'network'); };
            xhr.onabort = function () { done(null, 'abort'); };
            xhr.ontimeout = function () { done(null, 'timeout'); };
            xhr.send();
          } catch (e) { done(null, 'network'); }
        }
        request();
      }
      // Never let a blocked IndexedDB open stall the request queue.
      var lookupStarted = false;
      function lookup(entry) {
        if (lookupStarted || finished) return;
        lookupStarted = true;
        if (validLogoEntry(entry)) {
          rememberLogoEntry(key, entry);
          finish(entry.logos, false, null, entry.title);
        } else network();
      }
      lookupTimer = setTimeout(function () { lookup(null); }, 350);
      try { metaGet(key, lookup); } catch (e) { lookup(null); }
    }

    function fetchLogo(id, type, callback, target, title, supplied) {
      // Keep embedded Russian artwork even if a separate localized title lookup fails.
      if (supplied && supplied.length) {
        if (/[а-яё]/i.test(title || '')) return callback(supplied, 'ok');
        var deliver = callback;
        callback = function (logos, reason, ruTitle) {
          deliver(supplied, 'ok', ruTitle);
        };
      }
      if (imageCacheClearing || !pluginEnabled()) return callback([], 'disabled');
      if (!/^\d+$/.test(String(id || '')) || !/^(movie|tv)$/.test(type || '')) return callback([], 'id');
      var needTitle = !/[а-яё]/i.test(title || '');
      var key = 'logo-v5/ru/' + type + '/' + id + (needTitle ? '/title' : '');
      var entry = logoCache[key];
      if (validLogoEntry(entry)) return callback(entry.logos, entry.logos.length ? 'ok' : 'no_logo', entry.title);
      if(target)target.__glassLogoKey=key;
      var waiter={callback:callback,target:target},urgent=logoUrgent(waiter),job=logoPending[key],i;
      if(job){
        // Coalescing must also bound consumers of one popular ID (24 is the widest native row).
        if(job.waiters.length>=24){
          if(!urgent){logoOverflow=true;callback([], 'deferred');return;}
          for(i=job.waiters.length-1;i>=0&&logoUrgent(job.waiters[i]);i--){}
          var old=job.waiters.splice(i<0?job.waiters.length-1:i,1)[0];logoOverflow=true;old.callback([], 'deferred');
        }
        job.waiters.push(waiter);
        if(urgent&&(i=logoQueue.indexOf(job))>0){logoQueue.splice(i,1);logoQueue.unshift(job);}
      }else{
        // Reuse the poster queue budget. A focused title should not wait behind a screenful of old cards.
        if(logoQueue.length>=128){
          if(!urgent){logoOverflow=true;callback([], 'deferred');return;}
          for(i=logoQueue.length-1;i>=0&&logoQueue[i].waiters.some(logoUrgent);i--){}
          var dropped=logoQueue.splice(i<0?logoQueue.length-1:i,1)[0];
          delete logoPending[dropped.key];logoOverflow=true;
          dropped.waiters.forEach(function(w){w.callback([], 'deferred');});
        }
        job=logoPending[key]={key:key,id:id,type:type,needTitle:needTitle,waiters:[waiter]};
        if(urgent)logoQueue.unshift(job);else logoQueue.push(job);
        pumpLogoQueue();
      }
      return function(){detachLogoWaiter(job,waiter);};
    }

    function forgetLogo(target) {
      if (!target.__glassLogoRequest) return;
      if (logoObserver) logoObserver.unobserve(target);
      if (window.$) try { $(target).off('.glassLogo'); } catch (e) {}
      target.__glassLogoRequest = null;
      target.__glassLogoResume = null;
      if(target.removeAttribute)target.removeAttribute('data-glass-logo-wait');
      if(typeof target.__glassLogoLookup==='function')target.__glassLogoLookup();
      target.__glassLogoLookup=target.__glassLogoKey=target.__glassPauseLogo=null;
      if (target.__glassCancelLogo) target.__glassCancelLogo();
      target.__glassCancelLogo = null;
    }

    function requestVisibleLogo(target, data, callback, typeOverride, titleNode) {
      var type = typeOverride || logoTypeOf(data), id = logoIdOf(data);
      var epoch = imageEpoch, attempts = 0, state = 'waiting', retryAt = 0, looking=false;
      if (!id || !type) return;
      forgetLogo(target);
      function retry(detached) {
        if (target.__glassLogoRequest !== start) return;
        target.__glassCancelLogo = null;
        if (detached) attempts--;
        state = 'waiting';
        retryAt = detached ? 0 : Date.now() + 2500;
        if (detached && document.body.contains(target)) resume();
      }
      function start() {
        if(state==='loading'&&target.__glassLogoKey){
          var queued=logoPending[target.__glassLogoKey],i=queued?logoQueue.indexOf(queued):-1;
          if(i>0&&logoUrgent({target:target})){logoQueue.splice(i,1);logoQueue.unshift(queued);}
        }
        if (epoch !== imageEpoch || !document.body.contains(target) || !pluginEnabled() ||
            target.__glassLogoRequest !== start || state !== 'waiting' ||
            attempts >= 2 || Date.now() < retryAt) return;
        attempts++;
        state = 'loading';looking=true;
        function received(logos, reason, ruTitle) {
          if (target.__glassLogoRequest !== start) return;
          looking=false;target.__glassLogoLookup=null;
          if(reason==='deferred'){
            state='waiting';attempts--;retryAt=0;
            if(target.setAttribute)target.setAttribute('data-glass-logo-wait','1');
            return;
          }
          if (!document.body.contains(target) || reason === 'detached') return retry(true);
          if (ruTitle && titleNode && target.contains(titleNode)) titleNode.textContent=ruTitle;
          if (!logos.length) {
            if (reason === 'no_logo') return forgetLogo(target);
            return retry(false);
          }
          function settled(ok) {
            if (target.__glassLogoRequest !== start) return;
            target.__glassCancelLogo = null;
            if (ok) forgetLogo(target);
            else retry(!document.body.contains(target));
          }
          try {
            var cancel = callback(logos, settled);
            if (target.__glassLogoRequest === start && state === 'loading') target.__glassCancelLogo = cancel;
          } catch (e) { reportGlassIssue('requestVisibleLogo', e, data); settled(false); }
        }
        var supplied = data.images && data.images.logos;
        if (Array.isArray(supplied) && supplied.length) {
          var ranked = rankLogos(supplied);
        }
        var lookup=fetchLogo(id,type,received,target,data.title||data.name,ranked);
        if(target.__glassLogoRequest===start&&looking)target.__glassLogoLookup=lookup;
      }
      function resume() {
        if (state !== 'waiting' || attempts >= 2 || Date.now() < retryAt) return;
        if (target.classList.contains('focus') || target.classList.contains('hover') || !window.IntersectionObserver) return start();
        if (!logoObserver) {
          try {
            logoObserver = new window.IntersectionObserver(function (entries, observer) {
              if (logoObserver !== observer) return;
              entries.forEach(function (entry) {
                if (!entry.isIntersecting && !entry.intersectionRatio) return;
                var el = entry.target, run = el.__glassLogoRequest;
                observer.unobserve(el);
                if (run) run();
              });
            }, {rootMargin:'80px'});
          } catch (e) { return start(); }
        }
        logoObserver.observe(target);
      }
      target.__glassLogoRequest = start;
      target.__glassLogoResume = resume;
      target.__glassPauseLogo=function(){
        if(logoObserver)logoObserver.unobserve(target);
        var cancel=target.__glassLogoLookup;
        if(!looking||typeof cancel!=='function')return;
        looking=false;target.__glassLogoLookup=null;attempts--;state='waiting';retryAt=0;cancel();
      };
      if (window.$) {
        try { $(target).on('hover:focus.glassLogo hover:hover.glassLogo', start); } catch (e) {}
      }
      resume();
    }

    function logoImgUrls(path, preferredSize) {
      var size = preferredSize || (graphicsRuntimeLevel('logo_quality') === 'high' ? 'w300' : 'w185');
      var paths = /\.svg$/i.test(path) ?
        ['t/p/' + size + path.replace(/\.svg$/i, '.png'), 't/p/original' + path] :
        ['t/p/' + size + path, 't/p/original' + path];
      return paths.map(function (p) { return Lampa.TMDB.image(p); });
    }

    // Only replace text after load. Try a direct image URL after a failed cached
    // Blob, then an alternate size/format before moving to another candidate.
    function renderLogo(img, logos, isCurrent, ready, failed, preferredSize) {
      var index = 0, variants = [], logo, url, useCache = true, cancel;
      function next() {
        if (!isCurrent()) { if (failed) failed(); return; }
        if (!variants.length) {
          if (index >= logos.length) { if (failed) failed(); return; }
          logo = logos[index++];
          if (!logo || logo.iso_639_1 !== 'ru') return next();
          try { variants = logoImgUrls(logo.path, preferredSize); } catch (e) { return next(); }
        }
        url = variants.shift();
        useCache = true;
        attempt();
      }
      function attempt() {
        if (!isCurrent()) { if (failed) failed(); return; }
        var settled = false, started = false, timer, cacheTimer, source, discard;
        cancel = function () {
          if (settled) return;
          settled = true;
          clearTimeout(timer);
          clearTimeout(cacheTimer);
          img.onload = img.onerror = null;
          release(source);
        };
        var currentUrl = url, cached = useCache;
        function release(src) {
          if (src && src.indexOf('blob:') === 0) try { URL.revokeObjectURL(src); } catch (e) {}
        }
        function finish(ok) {
          if (settled) return;
          settled = true;
          clearTimeout(timer);
          clearTimeout(cacheTimer);
          img.onload = img.onerror = null;
          try {
            if (!isCurrent()) { if (failed) failed(); return; }
            if (ok) ready(logo);
            else if (cached && source && source.indexOf('blob:') === 0) { if (discard) discard(); useCache = false; attempt(); }
            else next();
          } finally { release(source); }
        }
        function setSource(src) {
          if (settled || started) { release(src); return; }
          if (!isCurrent()) { release(src); finish(false); return; }
          started = true;
          source = src;
          img.onload = function () { finish(true); };
          img.onerror = function () { finish(false); };
          img.src = src;
        }
        timer = setTimeout(function () { finish(false); }, 5500);
        if (!cached) return setSource(currentUrl);
        cacheTimer = setTimeout(function () { setSource(currentUrl); }, 300);
        try { imgLoad(currentUrl, function (src, invalid) { clearTimeout(cacheTimer); discard = invalid; setSource(src); }); }
        catch (e) { clearTimeout(cacheTimer); setSource(currentUrl); }
      }
      next();
      return function () { if (cancel) cancel(); };
    }

    // An overflow card owns its continuation. We never keep a second queue
    // of DOM nodes, and only refill in batches after the first queue drains.
    function clearPosterWait(card) {
      card.removeAttribute('data-glass-poster-wait');
      card.__glassPosterResume = null;
      if (card.__glassPosterFocus && window.$) {
        try { $(card).off('.glassPoster'); } catch (e) {}
        card.__glassPosterFocus = false;
      }
    }

    function resumePosters(selector, online, refill) {
      if (!pluginEnabled() || imageCacheClearing) return;
      var cards = qsa(selector);
      for (var i = 0; i < cards.length; i++) {
        if (refill && posterQueue.length >= 128) {
          posterOverflow = true;
          break;
        }
        if (cards[i].__glassPosterResume) cards[i].__glassPosterResume(online);
      }
    }

    function resumeOnlinePosters() {
      resumePosters('[data-glass-poster-wait="retry"],[data-glass-poster-wait="manual"]', true);
    }

    // One shared one-shot wakeup, no polling. A second failure waits for
    // connectivity, focus or another display of the same card.
    function wakePostersAt(at) {
      at = Math.ceil(at / 100) * 100;
      if (posterRetryTimer && posterWakeAt <= at) return;
      clearTimeout(posterRetryTimer);
      posterWakeAt = at;
      posterRetryTimer = setTimeout(function () {
        posterRetryTimer = posterWakeAt = 0;
        resumePosters('[data-glass-poster-wait="retry"]');
      }, Math.min(2147483647, Math.max(0, at - Date.now())));
    }

    function resolveCardPoster(card, current, load, id, type, apply) {
      var failures = 0, due = 0, serverDue = 0;
      function wait(reason) {
        card.__glassPosterResume = resume;
        card.setAttribute('data-glass-poster-wait', reason);
        if (!card.__glassPosterFocus && window.$) {
          try {
            $(card).on('hover:focus.glassPoster hover:hover.glassPoster', function () { resume(); });
            card.__glassPosterFocus = true;
          } catch (e) {}
        }
      }
      function resume(online) {
        if (!current() || !document.body.contains(card) || imageCacheClearing) return;
        var now = Date.now();
        if (now < serverDue || (online !== true && now < due)) {
          if (failures === 1) wakePostersAt(due);
          return;
        }
        if (posterQueue.length >= 128) {
          posterOverflow = true;
          wait('queue');
          return;
        }
        clearPosterWait(card);
        load(id, type, function (path, transient, retryAt) {
          if (!current()) return;
          if (transient) {
            failures++;
            serverDue = retryAt || 0;
            due = Math.max(serverDue, Date.now() + (failures === 1 ? 2500 : 15000));
            wait(failures === 1 ? 'retry' : 'manual');
            if (failures === 1 && document.body.contains(card)) wakePostersAt(due);
          }
          apply(path);
        });
      }
      if (document.body.contains(card)) resume();
      else wait('queue');
    }

    function fetchTitledBackdrop(id, type, callback) {
      requestPoster(id, type, 'ru', callback);
    }

    function fetchCleanPoster(id, type, callback) {
      requestPoster(id, type, '', callback);
    }

    function requestPoster(id, type, lang, callback) {
      if (!id || imageCacheClearing || !pluginEnabled()) return callback(null);
      var key = (lang ? 'titled_backdrop_v2/' : 'poster/') + type + '/' + id + (lang ? '/' + lang : '');
      var cache = lang ? titledBackdropCache : posterCache, hit = cache[key];
      if (hit && hit.until > Date.now()) return callback(hit.value);
      if (posterPending[key]) { posterPending[key].waiters.push(callback); return; }
      var job = posterPending[key] = {key:key, id:id, type:type, lang:lang, cache:cache, waiters:[callback]};
      posterQueue.push(job);
      pumpPosters();
    }

    function pumpPosters() {
      while (posterActive < 4 && posterQueue.length && pluginEnabled()) {
        posterActive++;
        loadPoster(posterQueue.shift());
      }
      if (posterOverflow && posterQueue.length <= 64) {
        posterOverflow = false;
        resumePosters('[data-glass-poster-wait="queue"]', false, true);
      }
    }

    function loadPoster(job) {
      var key = job.key, lang = job.lang;
      function finish(path, remember, persistent, transient, retryAt) {
        if (posterPending[key] !== job) return;
        delete posterPending[key];
        posterActive--;
        if (remember) {
          var cache = job.cache;
          cache[key] = {value:path, until:Date.now() + (path ? 7 : 1) * DAY};
          var keys = Object.keys(cache);
          if (keys.length > 500) delete cache[keys[0]];
          if (persistent) metaSet(key, path);
        }
        job.waiters.forEach(function (cb) { try { cb(path, !!transient, retryAt); } catch (e) { reportGlassIssue('loadPoster', e, job); } });
        pumpPosters();
      }
      metaGet(key, function (persisted) {
        if (posterPending[key] !== job) return;
        if (persisted === null || artworkPath(persisted)) return finish(persisted, true, false);
        var langs = lang || 'null';
        var url;
        try { url = artworkApiUrl(job.type + '/' + job.id + '/images?include_image_language=' + langs); }
        catch (e) { reportGlassIssue('posterRoute', e, job); return finish(null, false, false, true); }
        job.cancel = fetchAsset(url, false, function (data, status, retryAt) {
          if (posterPending[key] !== job) return;
          var images = data && (lang ? data.backdrops : data.posters);
          if (!Array.isArray(images) || data.success === false) {
            var temporary = !status || status === 408 || status === 429 || status >= 500 || (status < 400 && !data);
            return finish(null, false, false, temporary, retryAt);
          }
          var valid = images.filter(function (img) { return img && artworkPath(img.file_path); });
          if (images.length && !valid.length) return finish(null, false);
          var preferred = valid.filter(function (img) { return lang ? img.iso_639_1 === lang : !img.iso_639_1; });
          if (!preferred.length && !lang) preferred = valid;
          if (lang) preferred.sort(function (a,b) { return (b.vote_average || 0) - (a.vote_average || 0); });
          // Only a valid API response can mean "no alternative".
          finish(preferred.length ? preferred[0].file_path : null, true, true);
        });
      });
    }

    // A small session-local index of presentation data, not DOM elements or bitmaps.
    // The original card_data is never changed. Only resolve conflicting copies.
    function artworkIdentity(data) {
      var type = logoTypeOf(data), id = logoIdOf(data);
      return type && id ? type + '/' + id : null;
    }

    function artworkPath(path) {
      return typeof path === 'string' && /^\/[\w.-]+\.(?:png|webp|jpe?g)$/i.test(path) ? path : null;
    }

    function artworkValues(data) {
      var vote = Number(data.vote_average);
      return {backdrop_path:artworkPath(data.backdrop_path), poster_path:artworkPath(data.poster_path),
        vote_average:isFinite(vote) && vote > 0 && vote <= 10 ? Math.round(vote * 10) / 10 : null};
    }

    function mergeArtworkValues(values, incoming, authoritative) {
      var changed = false, conflict = false;
      ['backdrop_path','poster_path','vote_average'].forEach(function (field) {
        var next = incoming[field];
        if (next == null || next === values[field]) return;
        if (values[field] == null || authoritative) {
          values[field] = next;
          changed = true;
        } else conflict = true;
      });
      return {changed:changed, conflict:conflict};
    }

    function updateArtworkCopies(record) {
      // Only find copies of this specific film; never rebuild the entire page.
      if (!pluginEnabled()) return;
      qsa('.card[data-glass-art-key="' + record.key + '"]').forEach(function (card) {
        if (card.__glassApplyArtwork) card.__glassApplyArtwork(record);
      });
    }

    function queueArtworkCheck(record) {
      if (record.pending || record.verified || Date.now() < (record.retryAt || 0) || artworkQueue.length >= 100) return;
      record.pending = true;
      artworkQueue.push(record);
      if (artworkTimer == null) artworkTimer = setTimeout(pumpArtworkChecks, 150);
    }

    function pumpArtworkChecks() {
      if (artworkTimer != null) clearTimeout(artworkTimer);
      artworkTimer = null;
      var limit = graphicsRuntimeLevel('art_queue') === 'high' ? 2 : 1;
      while (artworkActive < limit && artworkQueue.length) {
        var record = artworkQueue.shift();
        if (artworkRecords[record.key] !== record || !pluginEnabled()) {
          record.pending = false;
          continue;
        }
        artworkActive++;
        checkArtworkRecord(record);
      }
    }

    function checkArtworkRecord(record) {
      var ended = false, timer, xhr, request;
      function finish(data) {
        if (ended) return;
        ended = true;
        clearTimeout(timer);
        record.cancel = null;
        artworkActive--;
        record.pending = false;
        if (artworkRecords[record.key] === record) {
          if (data && typeof data === 'string') {
            try { data = JSON.parse(data); } catch (e) { data = null; }
          }
          if (data && String(data.id) === record.key.split('/')[1] &&
              (Object.prototype.hasOwnProperty.call(data,'backdrop_path') ||
               Object.prototype.hasOwnProperty.call(data,'poster_path') ||
               Object.prototype.hasOwnProperty.call(data,'vote_average'))) {
            record.verified = true;
            if (mergeArtworkValues(record.values, artworkValues(data), true).changed) {
              record.revision++;
              updateArtworkCopies(record);
            }
          } else record.retryAt = Date.now() + 60000;
        }
        if (artworkQueue.length && artworkTimer == null) artworkTimer = setTimeout(pumpArtworkChecks, 0);
      }
      record.cancel = function () {
        finish(null);
        try { if (request && request.clear) request.clear(); } catch (e) {}
        try { if (xhr) xhr.abort(); } catch (e) {}
      };
      timer = setTimeout(record.cancel, 7000);
      try {
        var url = artworkApiUrl(record.key);
        if (typeof Lampa.Reguest === 'function') {
          request = new Lampa.Reguest();
          if (typeof request.native === 'function') {
            request.native(url, finish, function () { finish(null); }, false, {timeout:5500, dataType:'json'});
            return;
          }
        }
        xhr = new XMLHttpRequest();
        xhr.open('GET', url, true);
        xhr.timeout = 5500;
        xhr.onload = function () { finish(xhr.status >= 200 && xhr.status < 300 ? xhr.responseText : null); };
        xhr.onerror = xhr.onabort = xhr.ontimeout = function () { finish(null); };
        xhr.send();
      } catch (e) { finish(null); }
    }

    function getCardArtwork(data) {
      var key = artworkIdentity(data), incoming = artworkValues(data);
      if (!key) return {key:null, values:incoming, revision:0};
      var record = artworkRecords[key];
      if (!record) {
        record = artworkRecords[key] = {key:key, values:incoming, revision:0};
        artworkOrder.push(key);
        if(artworkOrder.length>800){
          var index=0,old=artworkRecords[artworkOrder[0]];
          // Keep work with a live copy. There are far fewer pending checks than records.
          if(old.pending&&qsa('.card[data-glass-art-key="'+old.key+'"]').length){
            while(index<artworkOrder.length-1&&artworkRecords[artworkOrder[index]].pending)index++;
          }
          old=artworkRecords[artworkOrder.splice(index,1)[0]];
          delete artworkRecords[old.key];
          var queued=artworkQueue.indexOf(old);if(queued>=0)artworkQueue.splice(queued,1);
          if(old.cancel)old.cancel();
        }
        return record;
      }
      var result = mergeArtworkValues(record.values, incoming, false);
      if (result.changed) {
        record.revision++;
        updateArtworkCopies(record);
      }
      if (result.conflict) queueArtworkCheck(record);
      return record;
    }

    function cardArtworkChoice(values, mode, horizontal, alternative, alternateDone) {
      if (alternative) return {path:alternative, backdrop:mode === 'poster'};
      if (mode === 'backdrop' && (horizontal || alternateDone) && values.backdrop_path) {
        return {path:values.backdrop_path, backdrop:true};
      }
      if (values.poster_path) return {path:values.poster_path, backdrop:false};
      return values.backdrop_path ? {path:values.backdrop_path, backdrop:true} : null;
    }

    function cardMetaHtml(data, vote) {
      var year = (data.release_date || data.first_air_date || '').substring(0,4);
      var left = [], parts = [], genres = getGenreNames(data);
      if (vote > 0) left.push('<span class="nfx-card-overlay__match">' + Math.round(vote * 10) + '%</span>');
      if (year) left.push('<span>' + escapeHtml(year) + '</span>');
      if (left.length) parts.push(left.join(' '));
      if (genres.length) parts.push('<span>' + escapeHtml(genres.slice(0,2).join(', ')) + '</span>');
      return parts.length ? '<div class="nfx-card-overlay__meta">' + parts.join('<span style="opacity:0.4"> · </span>') + '</div>' : '';
    }

    function updateArtworkRating(view, data, vote) {
      if (!view) return;
      var overlay = view.querySelector('.nfx-card-overlay'), meta = overlay && overlay.querySelector('.nfx-card-overlay__meta');
      // Keep the logo/title and every other DOM node intact.
      var match = meta && meta.querySelector('.nfx-card-overlay__match');
      if (match && vote > 0) match.textContent = Math.round(vote * 10) + '%';
      else if (vote > 0 || match) {
        if (!overlay) {
          overlay = document.createElement('div');
          overlay.className = 'nfx-card-overlay';
          view.appendChild(overlay);
        }
        if (meta) meta.remove();
        overlay.insertAdjacentHTML('beforeend', cardMetaHtml(data, vote));
      }
      var rating = view.querySelector('.nfx-card-rating');
      if (ratingEnabled() && vote > 0) {
        if (!rating) {
          rating = document.createElement('div');
          rating.className = 'nfx-card-rating';
          view.appendChild(rating);
        }
        rating.setAttribute('data-score', Math.min(10, Math.max(1, Math.round(vote))));
        rating.textContent = vote.toFixed(1);
      } else if (rating) rating.remove();
    }

    function isSursButtonCard(cardEl) {
      if (!cardEl || !cardEl.classList) return false;
      return cardEl.classList.contains('card--button-compact') ||
             cardEl.classList.contains('streaming-card--button-compact') ||
             cardEl.classList.contains('card--genre-compact');
    }

    function switchCardToBackdrop(cardEl) {
      if (!pluginEnabled()) return;
      if (cardEl.getAttribute('data-nfx-switched')) {
        var key = cardEl.getAttribute('data-glass-art-key');
        if (cardEl.getAttribute('data-nfx-switched') === 'surs' && isSursButtonCard(cardEl)) return;
        if (cardEl.__glassArtToken && cardEl.__glassArtToken.epoch === imageEpoch && key === artworkIdentity(extractCardData(cardEl))) {
          var latest = artworkRecords[key];
          if (latest && cardEl.__glassApplyArtwork) cardEl.__glassApplyArtwork(latest);
          if (cardEl.__glassResumeArt) cardEl.__glassResumeArt();
          else if (cardEl.__glassCheckGrid) cardEl.__glassCheckGrid();
          if (cardEl.__glassPosterResume) cardEl.__glassPosterResume();
          if (cardEl.__glassLogoResume) cardEl.__glassLogoResume();
          return;
        }
        resetOneCard(cardEl);
      }
      if (isSursButtonCard(cardEl)) {
        cardEl.setAttribute('data-nfx-switched', 'surs');
        return;
      }
      var data = extractCardData(cardEl);
      if (!data || !cardEl.querySelector('.card__view')) return;
      cardEl.setAttribute('data-nfx-switched', '1');

      var isUltra = graphicsRuntimeLevel('poster_logos') === 'ultra';
      var cardImageMode = getCardImageMode();

      var imgEl = cardEl.querySelector('.card__img');
      var useHorizontal = backdropEnabled();
      var artRecord = getCardArtwork(data), art = artRecord.values, artRevision = artRecord.revision;
      var alternative = null, alternateDone = false, lastUrl = null;
      var artToken = {epoch:imageEpoch};
      cardEl.__glassArtToken = artToken;
      if (artRecord.key) cardEl.setAttribute('data-glass-art-key', artRecord.key);

      function isCurrentArt() {
        return artToken.epoch === imageEpoch && cardEl.__glassArtToken === artToken && cardEl.getAttribute('data-nfx-switched') === '1' &&
          pluginEnabled() && (!artRecord.key || artworkIdentity(extractCardData(cardEl)) === artRecord.key);
      }

      function releaseArt(src) {
        if (src && src.indexOf('blob:') === 0) try { URL.revokeObjectURL(src); } catch (e) {}
      }

      // lastUrl tracks the requested artwork, not the current DOM image.
      // Recheck on native visibility and reattachment, never on a polling timer.
      var pendingArt = false, retriedUrl = null;
      function gridImage() {
        var live = cardEl.querySelector('.card__img');
        if (!live || live.tagName !== 'IMG') return null;
        if (live !== imgEl) {
          if (imgEl.__glassRelease) imgEl.__glassRelease();
          imgEl = live;
          retriedUrl = null;
        }
        return live;
      }
      if (imgEl && imgEl.tagName === 'IMG' && cardEl.closest && cardEl.closest('.mapping--grid')) {
        cardEl.__glassCheckGrid = function (event) {
          if (event && event.type === 'load') {
            if (event.target === imgEl && imgEl.naturalWidth) retriedUrl = null;
            return;
          }
          if (!lastUrl || pendingArt || !document.body.contains(cardEl) || !isCurrentArt()) return;
          var live = gridImage();
          if (!live) return;
          var src = live.getAttribute('src');
          if (src && (!live.complete || live.naturalWidth)) {
            if (live.naturalWidth) retriedUrl = null;
            return;
          }
          if (retriedUrl === lastUrl) return;
          retriedUrl = lastUrl;
          lastUrl = null;
          applyArtImage();
        };
        cardEl.addEventListener('visible', cardEl.__glassCheckGrid);
        cardEl.addEventListener('load', cardEl.__glassCheckGrid, true);
      }

      function setImgUrl(url, path) {
        if (!imgEl || lastUrl === url || !isCurrentArt()) return;
        if (!document.body.contains(cardEl)) { cardEl.__glassResumeArt = applyArtImage; return; }
        cardEl.__glassResumeArt = null;
        lastUrl = url;
        pendingArt = true;
        function applySource(src, discard) {
          if (!isCurrentArt() || lastUrl !== url) { releaseArt(src); return; }
          pendingArt = false;
          if (!document.body.contains(cardEl) || (cardEl.__glassCheckGrid && !gridImage())) {
            lastUrl = null;
            cardEl.__glassResumeArt = applyArtImage;
            releaseArt(src);
            return;
          }
          cardEl.setAttribute('data-glass-art-path', path);
          var label = pView && alternative && path === alternative && pView.querySelector('.nfx-card-overlay__local-title');
          if (label && imgEl.tagName === 'IMG') {
            function loaded() {
              cleanup();
              if (isCurrentArt() && lastUrl === url && imgEl.getAttribute('src') === imgEl.__glassSource) label.style.display='none';
            }
            function cleanup() {
              imgEl.removeEventListener('load',loaded);
              imgEl.removeEventListener('error',cleanup);
            }
            imgEl.addEventListener('load',loaded);
            imgEl.addEventListener('error',cleanup);
          } else if (label) label.style.display='none';
          setCardImage(imgEl, src, url, isCurrentArt, discard);
        }
        // Lampa may already be loading this exact poster. Let that request
        // finish rather than issuing a copy just for the optional cache.
        if ((imgEl.tagName === 'IMG' && imgEl.getAttribute('src') === url && (!imgEl.complete || imgEl.naturalWidth)) ||
            (imgEl.tagName !== 'IMG' && (!cardObserver || imgEl.style.backgroundImage === 'url(\"' + url + '\")' || imgEl.style.backgroundImage === 'url(' + url + ')'))) return applySource(url);
        imgLoad(url, applySource, true);
      }

      function applyArtImage() {
        var choice = cardArtworkChoice(art, cardImageMode, useHorizontal, alternative, alternateDone);
        if (choice) setImgUrl(Lampa.TMDB.image('t/p/' + (choice.backdrop ? getBackdropQuality() : getPosterQuality()) + choice.path), choice.path);
      }

      cardEl.__glassApplyArtwork = function (record) {
        if (!isCurrentArt() || (artRecord === record && artRevision === record.revision)) return;
        artRecord = record;
        art = record.values;
        artRevision = record.revision;
        if (record.key) cardEl.setAttribute('data-glass-art-key', record.key);
        applyArtImage();
        if (lastArtVote !== art.vote_average) {
          lastArtVote = art.vote_average;
          updateArtworkRating(cardEl.querySelector('.card__view'), data, lastArtVote || 0);
        }
      };
      var lastArtVote = art.vote_average;

      if (imgEl && cardImageMode === 'backdrop') {
        applyArtImage();
        if (!useHorizontal) {
          var bTmdbType = logoTypeOf(data), bTmdbId = logoIdOf(data);
          if (bTmdbType && bTmdbId) {
            resolveCardPoster(cardEl, isCurrentArt, fetchCleanPoster, bTmdbId, bTmdbType, function (cleanPath) {
              if (!isCurrentArt()) return;
              alternative = artworkPath(cleanPath);
              alternateDone = true;
              applyArtImage();
            });
          } else {
            alternateDone = true;
            applyArtImage();
          }
        }
      }

      if (cardImageMode === 'poster') {
        var pTmdbType = logoTypeOf(data), pTmdbId = logoIdOf(data);
        var pView = cardEl.querySelector('.card__view');

        function buildPosterOverlay() {
          if (!pView || pView.querySelector('.nfx-card-overlay')) return;
          var pVote = art.vote_average || 0, pMetaHtml = cardMetaHtml(data, pVote);
          var pTitleText = data.title || data.name || '';
          var pPosterNonLocal = pTitleText && data.original_language && data.original_language !== 'ru';
          var pTitleHtml = (useHorizontal && !isUltra && pTmdbId && pTmdbType ? pTitleText : logoTitleEnabled() && pPosterNonLocal) ? '<div class="nfx-card-overlay__local-title">' + escapeHtml(pTitleText) + '</div>' : '';
          if (pTitleHtml || pMetaHtml) {
            var pOverlay = document.createElement('div');
            pOverlay.className = 'nfx-card-overlay';
            pOverlay.innerHTML = pTitleHtml + pMetaHtml;
            pView.appendChild(pOverlay);
          }
          if (badgeEnabled() && (data.title || data.name)) {
            var pBadge = document.createElement('div');
            pBadge.className = 'nfx-card-logo';
            pBadge.textContent = data.name ? t('badge_tv') : t('badge_movie');
            pView.appendChild(pBadge);
          }
          if (ratingEnabled() && pVote > 0) {
            var pRating = document.createElement('div');
            pRating.className = 'nfx-card-rating';
            pRating.setAttribute('data-score', Math.min(10, Math.max(1, Math.round(pVote))));
            pRating.textContent = pVote.toFixed(1);
            pView.appendChild(pRating);
          }
        }

        // Render metadata immediately, even while a titled image is being resolved.
        applyArtImage();
        buildPosterOverlay();
        if (useHorizontal && pTmdbType && pTmdbId && !isUltra) {
          resolveCardPoster(cardEl, isCurrentArt, fetchTitledBackdrop, pTmdbId, pTmdbType, function (titledPath) {
            if (!isCurrentArt()) return;
            alternative = artworkPath(titledPath);
            applyArtImage();
          });
        }
        return;
      }

      var view = cardEl.querySelector('.card__view');
      if (!view || view.querySelector('.nfx-card-overlay')) return;

      var title = data.title || data.name || '';
      if (!title) {
        var titleEl = cardEl.querySelector('.card__title');
        if (titleEl) title = titleEl.textContent.trim();
      }

      var vote = art.vote_average || 0;
      var overlay = document.createElement('div');
      overlay.className = 'nfx-card-overlay';
      var metaHtml = cardMetaHtml(data, vote);

      var titleHtml = title ? '<div class="nfx-card-overlay__title">' + escapeHtml(title) + '</div>' : '';
      overlay.innerHTML = titleHtml + metaHtml;
      view.appendChild(overlay);

      var titleDiv = overlay.querySelector('.nfx-card-overlay__title');
      if (titleDiv) requestVisibleLogo(cardEl, data, function (logos, settled) {
        function current() {
          return pluginEnabled() && document.body.contains(titleDiv) && titleDiv.parentNode === overlay &&
            logoIdOf(extractCardData(cardEl)) === logoIdOf(data) && logoTypeOf(extractCardData(cardEl)) === logoTypeOf(data);
        }
        if (!logos.length || !current()) return settled(false);
        var img = document.createElement('img');
        img.className = 'nfx-card-overlay__logo';
        img.alt = title;
        img.decoding = 'async';
        return renderLogo(img, logos, current, function () {
          if (!current()) return;
          titleDiv.parentNode.replaceChild(img, titleDiv);
          settled(true);
        }, function () { settled(false); });
      }, null, titleDiv);

      if (badgeEnabled() && (data.title || data.name)) {
        var badge = document.createElement('div');
        badge.className = 'nfx-card-logo';
        badge.textContent = data.name ? t('badge_tv') : t('badge_movie');
        view.appendChild(badge);
      }

      if (ratingEnabled() && vote > 0) {
        var rating = document.createElement('div');
        rating.className = 'nfx-card-rating';
        rating.setAttribute('data-score', Math.min(10, Math.max(1, Math.round(vote))));
        rating.textContent = vote.toFixed(1);
        view.appendChild(rating);
      }
    }

    function extractEpisodeShowId(cardEl, data) {
      if (data) {
        if (data.serial && data.serial.id) return { id: data.serial.id, name: data.serial.name || data.serial.original_name || '' };
        if (data.show && data.show.id) return { id: data.show.id, name: data.show.name || data.show.original_name || '' };
        if (data.show_id) return { id: data.show_id, name: data.show_name || '' };
        if (data.tv_id) return { id: data.tv_id, name: data.tv_name || '' };
        if (data.source_id) return { id: data.source_id, name: data.source_name || '' };
        if (data.id && (data.name || data.original_name) && (data.first_air_date || data.episode_run_time || data.number_of_seasons)) {
          return { id: data.id, name: data.name || data.original_name };
        }
      }
      if (cardEl) {
        var titleEl = cardEl.querySelector('.card-episode__footer .card__title');
        if (titleEl) return { id: null, name: titleEl.textContent.trim() };
      }
      return null;
    }

    function syncEpisodeCards() {
      if (!pluginEnabled()) return;
      qsa('.card-episode').forEach(switchEpisodeCardToBackdrop);
    }

    function switchEpisodeCardToBackdrop(cardEl) {
      if (!cardEl || !pluginEnabled()) return;
      if (isMobile() || graphicsRuntimeLevel('episodes') === 'ultra') {
        if (cardEl.getAttribute('data-nfx-ep-switched')) resetEpisode(cardEl);
        return;
      }
      if (cardEl.getAttribute('data-nfx-ep-switched') && cardEl.__glassEpisodeEpoch !== imageEpoch) resetEpisode(cardEl);
      if (cardEl.getAttribute('data-nfx-ep-switched')) {
        if (cardEl.__glassLogoResume) cardEl.__glassLogoResume();
        return;
      }
      var body = cardEl.querySelector('.full-episode__body');
      if (!body) return;
      cardEl.__glassEpisodeEpoch = imageEpoch;
      cardEl.setAttribute('data-nfx-ep-switched', '1');

      var fullEp = cardEl.querySelector('.full-episode');
      var numEl = cardEl.querySelector('.full-episode__num');
      if (fullEp && numEl && numEl.parentNode !== fullEp) {
        cardEl.__glassEpisodeNumber = {node:numEl,parent:numEl.parentNode,next:numEl.nextSibling};
        fullEp.appendChild(numEl);
      }

      var data = extractCardData(cardEl);
      var showInfo = extractEpisodeShowId(cardEl, data);

      if (body.querySelector('.nfx-episode-title') || body.querySelector('.nfx-episode-logo')) return;

      var titleEl = document.createElement('div');
      titleEl.className = 'nfx-episode-title';
      titleEl.textContent = (showInfo && showInfo.name) ? showInfo.name : '';
      if (titleEl.textContent) body.insertBefore(titleEl, body.firstChild);

      if (showInfo && showInfo.id) {
        requestVisibleLogo(cardEl, {id:showInfo.id, name:showInfo.name, source:data && data.source, tmdb_id:data && data.tv_id}, function (logos, settled) {
          var host = cardEl.querySelector('.full-episode__body');
          function current() { return pluginEnabled() && host && document.body.contains(host) && cardEl.querySelector('.full-episode__body') === host; }
          if (!logos.length || !current()) return settled(false);
          var img = document.createElement('img');
          img.className = 'nfx-episode-logo';
          img.alt = showInfo.name || '';
          img.decoding = 'async';
          return renderLogo(img, logos, current, function () {
            if (!current()) return;
            var existing = host.querySelector('.nfx-episode-title');
            if (existing) existing.parentNode.replaceChild(img, existing);
            else if (!host.querySelector('.nfx-episode-logo')) host.insertBefore(img, host.firstChild);
            settled(true);
          }, function () { settled(false); });
        }, 'tv', titleEl);
      }
    }

    function activityBody(object) {
      try {
        var render = object && object.activity && object.activity.render && object.activity.render();
        if (!render || !render.length) return null;
        var body = render.find ? (render.find('.activity__body')[0] || render[0]) : render[0];
        return body && document.body.contains(body) ? body : null;
      } catch (err) { reportGlassIssue('activityBody', err); return null; }
    }

    function beginActivityCards(object) {
      var work = activityWork = {object:object, root:null, missing:[]};
      // Resolve the current screen in the same batch as its DOM additions.
      if (queueCardRoot) queueCardRoot();
      activityTimer = setTimeout(function () {
        if (activityWork !== work) return;
        activityWork = null;
        activityTimer = 0;
        if (!pluginEnabled()) return;
        var body = activityBody(object) || work.root;
        if (!body || !document.body.contains(body)) return;
        try { resumeFullCards(body); } catch (err) { reportGlassIssue('resumeFullCards', err); }
        // Keep the delayed fallback for late mounts and older WebViews.
        if (!cardObserver || body !== work.root) return processCards(body);
        retryMissingCards(body, work.missing);
      }, 500);
    }

    function retryMissingCards(body, missing) {
      for (var i = 0; i < missing.length; i++) {
        var card = missing[i];
        if (body.contains(card) && !card.hasAttribute('data-nfx-switched') &&
            !card.hasAttribute('data-nfx-ep-switched')) processCardNode(card);
      }
    }

    function processCardNode(card) {
      if(typeof homeScreens!=='undefined' && homeScreens.length && card.closest && card.closest('.glass-home')) return;
      var episode = false;
      try {
        var missing = activityWork ? activityWork.missing : startupMissing;
        episode = card.classList.contains('card-episode');
        if (episode) {
          switchEpisodeCardToBackdrop(card);
          if (!missing || card.hasAttribute('data-nfx-ep-switched') ||
              isMobile() || graphicsRuntimeLevel('episodes') === 'ultra') return;
        } else {
          switchCardToBackdrop(card);
          if(typeof paintStandardPoster==='function')paintStandardPoster(card);
          if (!missing || card.hasAttribute('data-nfx-switched')) return;
        }
        missing.push(card);
      } catch (err) {
        reportGlassIssue(episode ? 'switchEpisodeCardToBackdrop' : 'switchCardToBackdrop', err, card);
      }
    }

    var kpLabelSelector='.full-start__rate.rate--kp > div:last-child,.feed-item .feed-item__info';
    function russianKpLabel(){
      var lang=Lampa.Storage.get(UI_LANG_KEY,'auto');
      if(!lang||lang==='auto')lang=Lampa.Storage.get('language','')||(Lampa.Lang&&Lampa.Lang.selected&&Lampa.Lang.selected());
      return /^ru(?:$|[-_])/i.test(lang||getUiLang());
    }
    function syncKpLabel(el,ru){
      var old=el.__glassKpLabel,text=el.textContent;
      if(old){
        if(ru&&text===old[1])return;
        if(!ru&&text===old[1])el.textContent=old[0]; // Never undo a later change by another renderer.
        delete el.__glassKpLabel;el.removeAttribute('data-glass-kp-label');
      }
      if(!ru||!text||el.childElementCount)return;
      var next=el.classList.contains('feed-item__info')?text.replace(/( \/ )KP(?= \d+(?:[.,]\d+)?(?:$| \/ ))/,'$1КП'):(text==='KP'?'КП':text);
      if(next!==text){el.__glassKpLabel=[text,next];el.setAttribute('data-glass-kp-label','');el.textContent=next;}
    }

    function processCards(container) {
      if (!container || !pluginEnabled()) return;
      if (container === document.body) cardsDirty = false;
      // Reuse the existing batched pass; do not observe or rescan cards just for a caption.
      var page=Lampa.Activity&&Lampa.Activity.active&&Lampa.Activity.active();
      var nativeRatings=container===document.body||page&&(page.component==='full'||page.component==='feed');
      var nodes=container.querySelectorAll('.card,.card-episode'+(nativeRatings?','+kpLabelSelector:'')),ru;
      for(var i=0;i<nodes.length;i++){
        var el=nodes[i];
        if(nativeRatings&&(el.classList.contains('feed-item__info')||(el.parentElement&&el.parentElement.classList.contains('rate--kp')))){
          if(ru===undefined)ru=russianKpLabel();
          syncKpLabel(el,ru);
        }else processCardNode(el);
      }
    }

    function injectExplorerBackButton(scope) {
      if (!scope || scope.nodeType !== 1 || !pluginEnabled()) return;
      var filters = [];
      if (scope.classList && scope.classList.contains('torrent-filter')) {
        filters.push(scope);
      } else if (scope.querySelectorAll) {
        var found = scope.querySelectorAll('.torrent-filter');
        for (var k = 0; k < found.length; k++) filters.push(found[k]);
      }
      for (var i = 0; i < filters.length; i++) {
        var filter = filters[i];
        if (filter.__agnativeBackInjected) continue;
        if (filter.querySelector('.agnative-explorer-back')) continue;
        filter.__agnativeBackInjected = true;
        var btn = document.createElement('div');
        btn.className = 'simple-button selector agnative-explorer-back';
        btn.setAttribute('data-selector', 'true');
        btn.setAttribute('tabindex', '0');
        btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><path d="M14.5 5.5L8 12l6.5 6.5" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
        bindAction(btn, function () {
          if (!pluginEnabled()) return;
          try { if (window.Lampa && Lampa.Activity && Lampa.Activity.backward) Lampa.Activity.backward(); } catch (e) {}
        });
        filter.insertBefore(btn, filter.firstChild);
      }
    }

    function observeCards() {
      if (!window.MutationObserver) return;
      if (cardObserver || !pluginEnabled()) return;

      // Older WebViews can have MutationObserver without ES6 Set.
      function newBatch() {
        if (typeof Set === 'function') return new Set();
        var list = [];
        return {
          size:0,
          has:function (node) { return list.indexOf(node) !== -1; },
          add:function (node) { if (!this.has(node)) this.size = list.push(node); },
          forEach:function (fn) { list.forEach(fn); }
        };
      }
      var pendingNodes = newBatch();

      function flushPending() {
        cardPatchTimer = 0;
        if (cardObserver !== observer || !pluginEnabled()) return;
        var nodes = pendingNodes;
        pendingNodes = newBatch();
        if (activityWork && !activityWork.root) {
          var root = activityBody(activityWork.object) || qs('.activity--active .scroll__content');
          if (root) {
            activityWork.root = root;
            nodes.add(root);
            cardsDirty = false;
          }
        }
        // A newly appended row and its children can appear in the same batch.
        // Walk only the outermost connected roots, regardless of insertion order.
        nodes.forEach(function (node) {
          if (!document.body.contains(node)) return;
          for (var parent = node.parentNode; parent; parent = parent.parentNode) {
            if (nodes.has(parent)) return;
          }
          if (node.classList && (node.classList.contains('card') || node.classList.contains('card-episode'))) {
            processCardNode(node);
          } else if (node.firstElementChild) processCards(node);
          injectExplorerBackButton(node);
        });
      }

      queueCardRoot = function (node) {
        if (node) pendingNodes.add(node);
        if (cardPatchTimer) return;
        var delay = graphicsRuntimeLevel('patch_delay') === 'ultra' ? 160 : 60;
        cardPatchTimer = setTimeout(flushPending, delay);
      };

      var observer = cardObserver = new MutationObserver(function (mutations) {
        if (cardObserver !== observer || !pluginEnabled()) return;
        for (var i = 0; i < mutations.length; i++) {
          var added = mutations[i].addedNodes, removed = mutations[i].removedNodes;
          for (var j = 0; j < added.length; j++) if (added[j].nodeType === 1) {
            var child=added[j];pendingNodes.add(child);
            if(mutations[i].target&&mutations[i].target.__glassPosterLabel!=null&&child.classList&&child.classList.contains('card-watched')&&!child.classList.contains('glass-poster-native-fallback'))syncNativePosterWatched(mutations[i].target);
          }
          for (var k = 0; k < removed.length; k++) {
            var node = removed[k];
            if(mutations[i].target&&mutations[i].target.__glassPosterLabel!=null&&node.classList&&node.classList.contains('card-watched')&&!node.classList.contains('glass-poster-native-fallback'))syncNativePosterWatched(mutations[i].target);
            if (node.nodeType !== 1 || document.body.contains(node)) continue;
            if(posterFallbackView&&node.contains&&node.contains(posterFallbackView))cancelPosterFallback();
            if (node.__glassPauseLogo) node.__glassPauseLogo();
            if (node.__glassRelease) releaseDetachedCardImage(node);
            if (node.firstElementChild) {
              if(cardBlobLeases) qsa('[data-glass-blob-image]',node).forEach(releaseDetachedCardImage);
              if(logoObserver||logoActive||logoQueue.length) qsa('[data-nfx-switched],[data-nfx-ep-switched]',node).forEach(function (el) {
                if (el.__glassPauseLogo) el.__glassPauseLogo();
              });
            }
          }
        }
        if (pendingNodes.size) queueCardRoot();
      });
      observer.observe(document.body, { childList: true, subtree: true });
    }

    function safePatch() {
      try { patchInterface(); } catch (err) { reportGlassIssue('patchInterface', err); }
    }

    function patchInterface() {
      scheduled = 0;
      if(profileWait)profileWait.schedule();
      if (!pluginEnabled()) {
        removePluginUi();
        return;
      }
      injectStyle();
      if (document.body) document.body.classList.add(BODY_CLASS);
      syncFontSize();
      syncCardFlags();
      syncPerfMode();
      syncCinemaLayer(false);

      patchTopnav();
      buildLeftdock();
      syncLeftdockActive();
      observeMenuChanges();
      var missing = startupMissing;
      startupMissing = null;
      if (missing && !activityWork && cardObserver) retryMissingCards(document.body, missing);
      var pendingActivity = activityWork && !activityWork.root;
      if (!cardObserver || (pendingActivity ? !cardPatchTimer : cardsDirty)) {
        var content = qs('.activity--active .scroll__content') || qs('.scroll__content');
        if (content) {
          cardsDirty = false;
          processCards(content);
        }
      }
      injectExplorerBackButton(document.body);

    }

    function schedulePatch() {
      if (scheduled || !pluginEnabled()) return;
      scheduled = setTimeout(safePatch, 120);
    }

    // Main screen only: keep native editor/known rows intact, then filter the
    // TMDB main loader list before requests are dispatched. Never alter Storage.
    var mainRowsHook = false;
    // Only the named home row is extended. Categories, history, timeline and the source APIs stay native.
    var mixedPages=typeof WeakMap==='function'?new WeakMap():null,mixedRevision=0,mixedEvents=false,mixedTimer=null;
    function mixedKey(c,source){
      return c&&c.id!=null&&c.id!==''?JSON.stringify([String(c.source||source),c.number_of_seasons||c.first_air_date?'tv':'movie',String(c.id)]):'';
    }
    function mixedChoices(source){
      var f=Lampa.Favorite;
      if(!f||typeof f.continues!=='function'||typeof f.get!=='function')return null;
      var tv=f.continues('tv'),movies=f.continues('movie');
      if(!Array.isArray(tv)||!Array.isArray(movies))return null;
      if(!movies.length||!tv.length)return {tv:tv,movies:movies,ordered:(movies.length?movies:tv)};
      // The order of native history spans both media types; dates on cards are release dates, not watch times.
      var order=f.get({type:'history'}),byKey=Object.create(null),out=[];
      tv.concat(movies).forEach(function(c){var k=mixedKey(c,source);if(k&&!byKey[k])byKey[k]=c;});
      function take(c){var k=mixedKey(c,source);if(out.length<19&&byKey[k]){out.push(byKey[k]);delete byKey[k];}}
      if(Array.isArray(order))for(var i=0;i<order.length&&out.length<19;i++)take(order[i]);
      tv.concat(movies).forEach(take);return {tv:tv,movies:movies,ordered:out};
    }
    function mixedLine(st,choices,native){
      var decorated=Object.create(null),used=Object.create(null),out=[];
      (native&&Array.isArray(native.results)?native.results:[]).forEach(function(c){var k=mixedKey(c,st.source);if(k)decorated[k]=c;});
      choices.ordered.forEach(function(c){var k=mixedKey(c,st.source);if(k&&!used[k]&&out.length<19){used[k]=true;out.push(decorated[k]||c);}});
      var line=Object.assign({},native||{},{row_name:'continue_watch',title:native&&native.title||st.title,results:out,glass_continue_mixed:true});
      return line;
    }
    function mixedSignature(line,source){return JSON.stringify(line.results.map(function(c){return [mixedKey(c,source),c.subscribe&&c.subscribe.season,c.subscribe&&c.subscribe.episode,c.subscribe&&c.subscribe.voice];}));}
    function prepareMixed(screen,p,calls){
      if(!pluginEnabled()||!mixedPages||screen!=='main'||!p||!Array.isArray(calls)||p.genres||p.keywords)return;
      var source=p.source;
      if(!source){var named=calls.find(function(x){return x&&/^(tmdb|cub)_/.test(x.row_name);});source=named&&named.row_name.split('_')[0];}
      if(source!=='cub'&&source!=='tmdb')return;
      var field=Lampa.Storage&&Lampa.Storage.get&&Lampa.Storage.get('content_rows_continue_watch',true);
      if(field===false||field===0||field==='false'||field==='0')return;
      var choices=mixedChoices(source);if(!choices)return;
      var st={source:source,title:Lampa.Lang.translate('title_continue'),rev:mixedRevision,choices:choices,after:[],seen:false,used:false};
      if(!choices.tv.length){
        // Native omits even the loader if there are no series. Place a local slot BEFORE its normal
        // profile ordering/hiding pass. Empty rows never materialize; no duplicate settings/registration.
        st.slot=function(done){done({results:[]});};st.slot.row_name='continue_watch';st.slot.row_title=st.title;
        calls.splice(Math.min(1,calls.length),0,st.slot);
      }
      return st;
    }
    function installMixed(st,p,calls){
      if(!st)return;
      var at=-1;
      for(var i=0;i<calls.length;i++)if(calls[i]&&calls[i].row_name==='continue_watch'&&calls[i]!==st.slot){at=i;break;}
      if(at>=0&&st.slot&&calls.indexOf(st.slot)>=0){calls.splice(calls.indexOf(st.slot),1);at=calls.findIndex(function(x){return x&&x.row_name==='continue_watch';});}
      if(at<0&&st.slot)at=calls.indexOf(st.slot);
      mixedPages.set(p,st);if(at<0||typeof calls[at]!=='function'){st.hidden=true;return;}
      var native=calls[at];st.after=calls.slice(at+1).map(function(x){return x&&x.row_name;}).filter(Boolean);
      if(native===st.slot&&!st.choices.movies.length){calls.splice(at,1);st.seen=true;return;} // Empty: do not consume a page slot.
      function wrapped(done){
        var args=Array.prototype.slice.call(arguments);
        args[0]=function(row){
          if(!pluginEnabled())return done.apply(this,arguments);
          try{
            st.native=native===st.slot?null:row;st.seen=true;
            if(st.rev!==mixedRevision){st.choices=mixedChoices(st.source)||st.choices;st.rev=mixedRevision;}
            var line=mixedLine(st,st.choices,st.native);st.used=line.results.length>0;st.flight=true;
          }catch(e){return done.apply(this,arguments);}
          var values=Array.prototype.slice.call(arguments);values[0]=line;return done.apply(this,values);
        };
        return native.apply(this,args);
      }
      Object.keys(native).forEach(function(k){wrapped[k]=native[k];});calls[at]=wrapped;
    }
    function syncMixedHome(p){
      if(!pluginEnabled()||!mixedPages||!p||p.component!=='main'||!p.activity||p.activity.waite_refresh)return;
      var main=p.activity.component,st=mixedPages.get(p);
      if(!main||main.destroyed||!Array.isArray(main.items)||typeof main.emit!=='function')return;
      if(!st){
        // An extension can be installed after the current home was built; only rebuild that pre-hook home once.
        if(!main.items.length||!p.activity.refresh||(p.source!=='cub'&&p.source!=='tmdb'))return;
        mixedPages.set(p,{legacy:true,source:p.source,rev:-1});st=mixedPages.get(p);
      }
      if(st.hidden||st.rev===mixedRevision)return;
      st.rev=mixedRevision;
      var choices=mixedChoices(st.source);if(!choices)return;
      if(st.legacy){if(choices.movies.length&&!st.reloading){st.reloading=true;p.activity.refresh();}return;}
      st.choices=choices;if(st.flight){st.deferred=true;return;}if(!st.seen)return; // A pending native page will consume these latest choices.
      var old=main.items.find(function(r){return r&&r.data&&r.data.row_name==='continue_watch';});
      var next=mixedLine(st,choices,st.native);st.used=next.results.length>0;
      if(!old&&Array.isArray(main.loaded)){
        for(var i=0;i<main.loaded.length;i++){var pending=main.loaded[i];if(!Array.isArray(pending))continue;
          var j=pending.findIndex(function(r){return r&&r.row_name==='continue_watch';});
          if(j>=0){if(next.results.length)pending[j]=next;else pending.splice(j,1);return;}
        }
      }
      if((!old&&!next.results.length)||(old&&mixedSignature(old.data,st.source)===mixedSignature(next,st.source)))return;
      var active=main.items[main.active],oldIdx=main.items.indexOf(old),ctl=Lampa.Controller;
      var owned=!!(old&&ctl&&ctl.own&&ctl.own(old)),last=old&&old.items&&old.items[old.active||0];
      if(next.results.length)main.emit('insertLines',[next],old?['continue_watch']:st.after);
      var replacement=main.items.find(function(r){return r!==old&&r.data===next;});
      if(next.results.length&&!replacement)return;
      if(old){main.items.splice(main.items.indexOf(old),1);old.destroy();}
      if(active===old&&old){main.active=replacement?main.items.indexOf(replacement):Math.min(oldIdx,main.items.length-1);}
      else if(active)main.active=main.items.indexOf(active);
      main.active=Math.max(0,main.active);
      if(main.__glassHome&&main.__glassHome.repaintMixed)main.__glassHome.repaintMixed();
      if(replacement&&last&&replacement.items){var item=replacement.items.find(function(x){return mixedKey(x.data,st.source)===mixedKey(last.data,st.source);});
        if(item){replacement.active=replacement.items.indexOf(item);replacement.last=item.render(true);}}
      if(owned&&main.items[main.active])main.items[main.active].toggle();
    }
    function requestMixedHome(){
      if(!pluginEnabled()||mixedTimer!==null||!Lampa.Activity||!Lampa.Activity.active)return;
      var page=Lampa.Activity.active();if(!page||page.component!=='main')return;
      mixedTimer=setTimeout(function(){mixedTimer=null;if(Lampa.Activity.active()===page&&!(Lampa.Player&&Lampa.Player.opened&&Lampa.Player.opened()))try{syncMixedHome(page);}catch(e){}},0);
    }
    function bindMixedHome(){
      if(mixedEvents||!Lampa.Listener||!Lampa.Listener.follow)return;mixedEvents=true;
      Lampa.Listener.follow('state:changed',function(e){
        if(e&&e.target==='timeline'&&typeof resetPosterTimelineIndex==='function')resetPosterTimelineIndex();
        if(pluginEnabled()&&e&&(e.target==='timeline'||e.target==='favorite')&&typeof refreshHomePosterProgress==='function')refreshHomePosterProgress();
        if(!pluginEnabled()||!e||e.target!=='favorite'||e.type&&['history','viewed','thrown'].indexOf(e.type)<0)return;
        mixedRevision++;requestMixedHome();
      });
      if(Lampa.Player&&Lampa.Player.listener&&Lampa.Player.listener.follow)Lampa.Player.listener.follow('destroy',function(){if(pluginEnabled()){mixedRevision++;requestMixedHome();if(typeof refreshHomePosterProgress==='function')setTimeout(refreshHomePosterProgress,0);}});
    }
    function releaseMixedHome(){
      if(mixedTimer!==null){clearTimeout(mixedTimer);mixedTimer=null;}
      if(!mixedPages||!Lampa.Activity||!Lampa.Activity.all)return;
      var old=mixedPages;mixedPages=new WeakMap();
      (Lampa.Activity.all()||[]).forEach(function(p){var st=old.get(p);if(st&&st.used&&p.activity&&p.activity.refresh)p.activity.refresh();});
    }

    var shotsGuardOwned=false,shotsFieldHook=false;
    function releaseShotsGuard(){
      if(shotsGuardOwned&&typeof window!=='undefined'&&window.plugin_shots_ready===true)delete window.plugin_shots_ready;
      shotsGuardOwned=false;
    }
    function suppressShots(){
      // The bundled Shots checks this guard before starting. Never claim an
      // existing guard: an already started instance uses the fallback below.
      if(typeof window!=='undefined'&&!('plugin_shots_ready' in window)){
        window.plugin_shots_ready=true;
        shotsGuardOwned=true;
      }
      try{
        var storage=Lampa.Storage;
        if(!shotsFieldHook&&storage&&typeof storage.field==='function'){
          var native=storage.field;
          storage.field=function(name){
            if(pluginEnabled()&&(name==='shots_in_card'||name==='shots_in_player'))return false;
            return native.apply(this,arguments);
          };
          shotsFieldHook=true;
        }
      }catch(e){}
    }
    function isShotsRow(item){
      return !!(item&&(item.row_name==='shots_main'||item.row_name==='shots'||
        item.row_title==='Shots'||item.title==='Shots'||
        (typeof item.icon_svg==='string'&&item.icon_svg.indexOf('#sprite-shots')>=0)));
    }
    function isShotsBookmark(item){
      if(isShotsRow(item))return true;
      if(!item||!Lampa.Lang||typeof Lampa.Lang.translate!=='function')return false;
      return (item.type==='favorite'&&item.title===Lampa.Lang.translate('shots_title_favorite'))||
        (item.type==='created'&&item.title===Lampa.Lang.translate('shots_title_created'));
    }
    function allowedMainRow(item,tmdb) {
      return !isShotsRow(item)&&(!tmdb||!item||['tmdb_now_watch','tmdb_trend_day','tmdb_trend_week','tmdb_upcoming'].indexOf(item.row_name)<0);
    }
    function installMainRowsHook() {
      if(pluginEnabled())suppressShots();
      if(mainRowsHook||typeof WeakMap!=='function')return;
      try{
        var rows=Lampa.ContentRows,api=Lampa.Api;
        if(!rows||!api||typeof rows.call!=='function'||typeof rows.attach!=='function'||typeof api.partNext!=='function')return;
        var nativeCall=rows.call,nativeAttach=rows.attach,nativeNext=api.partNext;
        var mainLists=new WeakMap(),mainParams=new WeakMap(),mixedLists=new WeakMap();
        rows.call=function(screen,params,calls){
          // The source's named rows exist before the native editor filters them.
          // Only enable this policy for the TMDB main layout, not other sources.
          var supported=screen==='main'&&Array.isArray(calls)&&calls.some(function(item){
            return item&&['tmdb_now_watch','tmdb_popular_movie','tmdb_top_movie'].indexOf(item.row_name)>=0;
          });
          var mixed;try{mixed=prepareMixed(screen,params,calls);}catch(ignore){}
          var result=nativeCall.apply(this,arguments);
          try{installMixed(mixed,params,calls);if(mixed)mixedLists.set(calls,mixed);}catch(ignore){}
          if(screen==='main'&&Array.isArray(calls)){
            mainLists.set(calls,supported);
            if(params&&typeof params==='object')mainParams.set(params,supported);
          }else if(pluginEnabled()&&Array.isArray(calls)){
            for(var i=calls.length-1;i>=0;i--){
              if(screen==='bookmarks'?isShotsBookmark(calls[i]):isShotsRow(calls[i]))calls.splice(i,1);
            }
          }
          return result;
        };
        api.partNext=function(parts,limit,loaded,empty){
          if(!pluginEnabled()||!parts||!mainLists.has(parts))return nativeNext.apply(this,arguments);
          var tmdb=mainLists.get(parts);
          // Keep original positions for the native keyword/person shuffle
          // offsets and late-row insertion; skip only the four blocked loaders.
          for(var i=0;i<parts.length;i++){
            var item=parts[i];
            if(typeof item==='function'&&!allowedMainRow(item,tmdb)&&!item.part_taken&&!item.part_loaded){
              parts[i]={row_name:item.row_name,row_title:item.row_title,row_late:item.row_late};
            }
          }
          var args=Array.prototype.slice.call(arguments),st=mixedLists.get(parts);
          function settled(){if(st&&st.flight){st.flight=false;if(st.deferred){st.deferred=false;st.rev=-1;requestMixedHome();}}}
          if(st&&typeof empty==='function')args[3]=function(){settled();return empty.apply(this,arguments);};
          args[2]=function(data){
            settled();
            if(!Array.isArray(data))return loaded.apply(this,arguments);
            if(!pluginEnabled()){
              if(!st||!data.some(function(r){return r&&r.glass_continue_mixed;}))return loaded.apply(this,arguments);
              var original=data.reduce(function(out,r){if(!r||!r.glass_continue_mixed)out.push(r);
                else if(st.native&&st.native.results&&st.native.results.length)out.push(Object.assign({},st.native,{row_name:'continue_watch'}));return out;},[]);
              if(!original.length)return typeof empty==='function'?empty.call(this):undefined;
              var values=Array.prototype.slice.call(arguments);values[0]=original;return loaded.apply(this,values);
            }
            var filtered=data.filter(function(item){return allowedMainRow(item,tmdb);});
            if(!filtered.length)return typeof empty==='function'?empty.call(this):undefined;
            var forwarded=Array.prototype.slice.call(arguments);
            forwarded[0]=filtered;
            return loaded.apply(this,forwarded);
          };
          return nativeNext.apply(this,args);
        };
        rows.attach=function(params,view){
          if(!params||!mainParams.has(params)||typeof view!=='function')return nativeAttach.apply(this,arguments);
          var args=Array.prototype.slice.call(arguments);
          var tmdb=mainParams.get(params);
          args[1]=function(data,after){
            if(!pluginEnabled()||!Array.isArray(data))return view.apply(this,arguments);
            var filtered=data.filter(function(item){return allowedMainRow(item,tmdb);});
            if(!filtered.length)return;
            var forwarded=Array.prototype.slice.call(arguments);
            forwarded[0]=filtered;
            return view.apply(this,forwarded);
          };
          return nativeAttach.apply(this,args);
        };
        mainRowsHook=true;bindMixedHome();
      }catch(e){}
    }

    function queueStart() {
      if (startTimer) return;
      startTimer = setTimeout(function () {
        startTimer = 0;
        if (pluginEnabled()) startPlugin();
      }, 50);
    }

    function startPlugin() {
      registerSettings();
      bindRuntimeListeners();
      bindPlayerCache();
      bindPlayerLayout();
      bindPlayerAudioMemory();
      bindPlayerMkvFallback();
      bindTorrentPreloadSkip();
      if(optionalGlassFlag(seasonCollapseKey))bindSeasonGroups();
      if (!pluginEnabled()) {
        removePluginUi();
        return;
      }

      syncDiscussionPolicy(true);
      syncCinemaMetadataPolicy(true);
      if (!running) {
        prune(getCacheMaxBytes());
        window.addEventListener('online', resumeOnlinePosters);
      }
      running = true;
      injectStyle();
      syncContentScales(true);
      if (document.body) document.body.classList.add(BODY_CLASS);
      syncGlareClass();
      syncFontSize();
      syncCardSize();
      syncLogoSize();
      syncCardFlags();
      syncPerfMode();
      installFocusBackgroundHook();
      installSharedFullBackgroundHook();
      installMainRowsHook();
      syncFlexGapFlag();
      syncOverlayAlign();
      syncTopnavSize();
      installAdaptiveRowHook();
      applyHiddenSettingsSectionsCSS();
      observeCards();


      patchActivityPushForMenu();
      patchControllerToggleForLeftdock();
      watchSettingsLifecycle();
      initializeCatalogSource();
      resumeFullCards(document.body);
      if(Lampa.Activity && Lampa.Activity.active) syncHome(Lampa.Activity.active());
      requestMixedHome();
      startupMissing = [];
      processCards(document.body);
      schedulePatch();
    }

    var startupRequested = false, startupBooted = false;
    // Lampa keeps plugin preferences after removal, but creates a new local
    // entry on add. Only mark our own entry, never a remote account record.
    var profileEntryPresent=false, profileWait=null, profileOpen=false;
    function glassPluginUrl(entry){
      var url=String(entry.url||'').replace(/[?#].*$/,'');
      return /^https?:\/\/(?:thenem1roff\.github\.io\/lampautils\/|raw\.githubusercontent\.com\/thenem1roff\/lampautils\/(?:refs\/heads\/)?main\/|github\.com\/thenem1roff\/lampautils\/(?:blob|raw)\/main\/)lampa-tv-os-glass\.js$/i.test(url);
    }
    function localGlassEntry(){
      var api=Lampa.Plugins;
      if(!api||!api.get||!api.save)return null;
      var list=api.get()||[];
      for(var i=0;i<list.length;i++){
        var entry=list[i];
        if(entry && typeof entry==='object' && glassPluginUrl(entry))return entry;
      }
      return null;
    }
    function finishProfileOffer(){
      profileOpen=false;
      try{
        var entry=localGlassEntry();
        if(entry && !entry.tvosGlassProfileDone){
          entry.tvosGlassProfileDone=true;
          Lampa.Plugins.save();
        }
        Lampa.Storage.set(PERF_MODE_KEY+'_setup',entry?'local':'external');
        Lampa.Storage.set(PERF_MODE_KEY+'_pending',false);
      }catch(err){reportGlassIssue('profileSave',err);}
    }
    function onGlassListChanged(){
      var entry=localGlassEntry(),wasPresent=profileEntryPresent;
      profileEntryPresent=!!entry;
      if(wasPresent && !entry && profileWait)profileWait.stop();
      // Plugins.push deduplicates URLs for the session, so re-adding the same
      // URL may never execute this script again until a restart.
      if(!wasPresent && entry && !entry.tvosGlassProfileDone && Number(entry.status)===1 && pluginEnabled()){
        Lampa.Storage.set(PERF_MODE_KEY+'_pending',true);
        tvCatalogSettings();
        chooseProfile('min');
        posterCache={};logoCache={};titledBackdropCache={};
        syncCardFlags();syncCardSize();syncOverlayAlign();syncTopnavSize();restartClock();
        resetCardSwitches();
        if(Lampa.Activity && Lampa.Activity.active)syncHome(Lampa.Activity.active());
        offerInitialProfile();
      }
    }
    function offerInitialProfile(){
      var ctl=Lampa.Controller, events=ctl&&ctl.listener, queued=false, finished=false;
      if(profileWait||profileOpen||!ctl||!ctl.enabled||!Lampa.Select||!Lampa.Select.show)return;
      function stop(){
        finished=true;
        profileWait=null;
        if(events&&events.remove)events.remove('toggle',schedule);
      }
      function offer(){
        queued=false;
        if(finished)return;
        if(!pluginEnabled()){stop();return;}
        var current=ctl.enabled()||{};
        if(!/^(content|items_line|head|full_start|category_full|items_list|menu)$/.test(current.name)||
           qs('.activity--active.activity--load'))return;
        stop();
        profileOpen=true;
        try{
          var mode=getPerfMode();
          graphicsSelect('Профиль производительности',profileLabels(),mode,function(value){
            if(value!==mode)chooseProfile(value);
          },profileDescriptions,finishProfileOffer);
        }catch(err){profileOpen=false;reportGlassIssue('initialProfile',err);}
      }
      function schedule(){
        if(!queued&&!finished){queued=true;setTimeout(offer,0);}
      }
      profileWait={schedule:schedule,stop:stop};
      if(events&&events.follow&&events.remove)events.follow('toggle',schedule);
      schedule();
    }
    function bootPlugin() {
      if (startupBooted) return;
      startupBooted = true;
      try{
        var old=Lampa.Storage.get(PERF_MODE_KEY,'');
        var entry=localGlassEntry();
        profileEntryPresent=!!entry;
        var pending=Lampa.Storage.get(PERF_MODE_KEY+'_pending','');
        var fresh=!old && !Lampa.Storage.get(CATALOG_SOURCE_INITIALIZED,false);
        var unmarked=entry && !entry.tvosGlassProfileDone;
        var setup=Lampa.Storage.get(PERF_MODE_KEY+'_setup','');
        var reinstall=unmarked && setup==='local';
        // Pre-marker installations cannot be distinguished from upgrades.
        // Offer once with the saved profile selected, without resetting it.
        if(fresh || unmarked || (!entry && !setup && Lampa.Plugins && Lampa.Plugins.get)){
          Lampa.Storage.set(PERF_MODE_KEY+'_pending',true);
        }
        if(fresh || (reinstall && pending!==true)){
          Lampa.Storage.set(PERF_MODE_KEY,'min');
          tvCatalogSettings();
        }else if(old!=='min'&&old!=='common'&&old!=='max'&&old!=='custom'){
          Lampa.Storage.set(PERF_MODE_KEY,'common');
        }
      }catch(e){reportGlassIssue('initialProfileDefaults',e);}
      registerSettings();
      startPlugin();
      resumeProfileOffer();
    }
    function resumeProfileOffer(){
      try{
        if(pluginEnabled() && Lampa.Storage.get(PERF_MODE_KEY+'_pending',false)===true)offerInitialProfile();
      }catch(err){reportGlassIssue('resumeProfile',err);}
    }

    function onStartupReady() {
      if(startupRequested||startupBooted)return;
      startupRequested=true;
      bootPlugin();
    }
    if (window.appready) bootPlugin();
    else {
      try { if (Lampa.Storage.get(ENABLE_KEY, 'on') === 'on') syncDiscussionPolicy(true); } catch (e) { }
      try { if (Lampa.Storage.get(ENABLE_KEY, 'on') === 'on') syncCinemaMetadataPolicy(true); } catch (e) { }
      if(pluginEnabled())installMainRowsHook();
      try {
        Lampa.Listener.follow('app', function (e) {
          if (e.type === 'ready') onStartupReady();
        });
      } catch (e) {
        // Without a reliable app-ready signal do not measure a partially loaded app.
        if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bootPlugin);
        else bootPlugin();
      }
    }
  })();

})();
