# LampaUtils

Каталог плагинов для Lampa с установкой через штатное меню расширений.

## Плагины

- **Lampa tvOS Glass** — тема в стиле Apple TV с переработанным интерфейсом, кинематографическим каталогом, русскими логотипами и настройками оформления и производительности.
- **Автопарсер** — автоматическое переключение парсеров при ошибках поиска.
- **Диагностика** — ручной сбор диагностических отчётов.
- **TorrServer Settings** — управление настройками TorrServer прямо в Lampa.

## Установка

Добавьте ссылку в разделе «Настройки → Расширения»:

```text
https://thenem1roff.github.io/lampautils/installer.js
```

Перезапустите Lampa, откройте «Плагины LampaUtils» в расширениях и выберите нужный плагин. Перед установкой Lampa tvOS Glass отключите старую тему Lampa Glass, если она активна. Поддержка текстовых субтитров MKV для совместимых настольных плееров уже входит в тему. Отдельно устанавливать MKV Subtitles не нужно.

## Авторы

Lampa tvOS Glass основана на [AppleTV AgNative NG](https://github.com/Llowmikee/AppleTVAGNativeNG/tree/v0.4.3) от Llowmikee и соавторов.

TorrServer Settings — [pavelpikta](https://lampaplugins.github.io/store/pavelpikta/torrserver-settings.js).

Происхождение проверено 22.12.2026:

- Исходная версия темы — [релизный файл v0.4.3](https://github.com/Llowmikee/AppleTVAGNativeNG/blob/228a54e659428ff0bc453f3376a39550e6aaacce/release/appletv_agnative.js). В дереве этой версии не обнаружено файла лицензии, а в `package.json` нет поля `license`. Авторство сохранено; разрешение на распространение адаптации остаётся неподтверждённым, отдельная лицензия оригиналу не назначается.
- Встроенные библиотеки QR локальные, их точные версии и контрольные суммы перечислены в [THIRD_PARTY_DIAGNOSTICS.md](THIRD_PARTY_DIAGNOSTICS.md).
- TorrServer Settings 1.1.1 на дату проверки совпадал с [файлом источника](https://github.com/lampaplugins/store/blob/f68bb659d48169b575bbeaee243e5565ccf2d9a4/pavelpikta/torrserver-settings.js) (SHA-256 `9c394eff7d21a37b7f8ec1506ab311a5a1c311a91dd9796ecbff8a6035dbdf40`). Это контрольная точка, не закрепление установленного URL: внешний адрес обновляется автором без участия LampaUtils. Код не вендорится; разрешение на его распространение не подтверждено.

Расширения загружаются из оригинальных источников и принадлежат своим авторам. Используйте сторонние плагины на своё усмотрение.
