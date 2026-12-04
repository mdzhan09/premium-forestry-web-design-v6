/** Настройки подключения. Всё, что зависит от окружения, собрано здесь — компоненты эти значения не знают. */
export const siteConfig = {
  name: "ЮграЛесСтрой",
  /** Адрес сайта для canonical. До заполнения домена — технический домен .example (RFC 2606). */
  siteUrl: "https://ugralesstroy.example",
  /**
   * Обработчик заявки WordPress (admin-ajax.php или свой REST-маршрут).
   * Пока пусто — форма работает в деморежиме: данные никуда не отправляются, об этом сказано в интерфейсе.
   * После подключения: форма отправляет FormData (name, org, phone, email, place, comment, types[], consent)
   * и ожидает JSON { ok: true } или { ok: false, error: "текст" }.
   */
  formEndpoint: "",
  /** Демонстрационное превью: noindex, пометка «демо» у форм и примеров. */
  demoMode: true,
};
