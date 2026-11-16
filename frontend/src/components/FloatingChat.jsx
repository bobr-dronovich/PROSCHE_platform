import React, { useState, useEffect, useRef } from 'react';
import {
  MessageSquare,
  X,
  Minimize2,
  Maximize2,
  Send,
  Paperclip,
  CreditCard,
  Lock,
  Unlock,
  Download,
  CheckCircle,
  Clock,
  Palette,
  FileCode,
  AlertCircle,
  ChevronDown,
} from 'lucide-react';

const STATUS_ICONS = {
  DISCUSSING: { icon: '📝', name: 'Обсуждение', color: 'bg-blue-500/20 text-blue-300 border-blue-500/40' },
  IN_PROGRESS: { icon: '🎨', name: 'В работе', color: 'bg-purple-500/20 text-purple-300 border-purple-500/40' },
  APPROVED: { icon: '✅', name: 'Согласовано', color: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40' },
  AWAITING_PAYMENT: { icon: '💳', name: 'Ожидает оплаты', color: 'bg-amber-500/20 text-amber-300 border-amber-500/40' },
  COMPLETED: { icon: '🚀', name: 'Завершён', color: 'bg-green-500/20 text-green-300 border-green-500/40' },
  CANCELLED: { icon: '❌', name: 'Отменён', color: 'bg-red-500/20 text-red-300 border-red-500/40' },
};

export const FloatingChat = ({
  isOpen,
  onToggle,
  currentUser,
  orders = [],
  activeOrderId,
  onSelectOrder,
  messages = [],
  onSendMessage,
  onRequestPayment,
  onOpenPaymentModal,
  onUpdateStatus,
}) => {
  const [inputText, setInputText] = useState('');
  const [isInvoiceDrawerOpen, setIsInvoiceDrawerOpen] = useState(false);
  const [invoicePrice, setInvoicePrice] = useState(50000);
  const [invoiceMethod, setInvoiceMethod] = useState('Банковская карта');
  const [invoiceNote, setInvoiceNote] = useState('');
  const [invoiceFile, setInvoiceFile] = useState(null);
  const [isMaximized, setIsMaximized] = useState(false);

  const messagesEndRef = useRef(null);

  // Текущий активный заказ
  const activeOrder = orders.find((o) => o.id === activeOrderId) || orders[0];
  const activeStatus = activeOrder ? STATUS_ICONS[activeOrder.status] || STATUS_ICONS.DISCUSSING : null;

  // Автоскролл чата вниз при новых сообщениях
  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen]);

  const handleSend = (e) => {
    e.preventDefault();
    if (!inputText.trim() || !activeOrder) return;
    onSendMessage(activeOrder.id, inputText.trim());
    setInputText('');
  };

  const handleInvoiceSubmit = (e) => {
    e.preventDefault();
    if (!activeOrder) return;

    onRequestPayment(activeOrder.id, {
      price: Number(invoicePrice),
      paymentMethod: invoiceMethod,
      note: invoiceNote,
      file: invoiceFile,
    });

    setIsInvoiceDrawerOpen(false);
    setInvoiceFile(null);
    setInvoiceNote('');
  };

  const isDesigner = currentUser && activeOrder && currentUser.id === activeOrder.designerId;
  const isClient = currentUser && activeOrder && currentUser.id === activeOrder.clientId;

  return (
    <>
      {/* 1. Постоянная плавающая кнопка в нижнем правом углу (доступна на любой странице!) */}
      <div className="fixed bottom-6 right-6 z-40 flex items-center gap-3">
        {/* Индикатор статуса текущего проекта рядом со значком чата */}
        {activeOrder && activeStatus && (
          <div
            onClick={onToggle}
            className={`hidden sm:flex items-center gap-2 px-3.5 py-2 rounded-full border shadow-2xl backdrop-blur-md cursor-pointer transition-all duration-300 hover:scale-105 ${activeStatus.color}`}
          >
            <span className="text-base">{activeStatus.icon}</span>
            <div className="text-left font-mono">
              <div className="text-[10px] uppercase opacity-75">Статус проекта</div>
              <div className="text-xs font-bold leading-none">{activeStatus.name}</div>
            </div>
          </div>
        )}

        {/* Главная кнопка открытия чата */}
        <button
          onClick={onToggle}
          className="group relative p-4 bg-white text-black hover:bg-neutral-200 rounded-full shadow-[0_0_30px_rgba(255,255,255,0.3)] transition-all duration-300 active:scale-95 cursor-pointer flex items-center justify-center"
        >
          {isOpen ? (
            <X className="w-6 h-6" />
          ) : (
            <>
              <MessageSquare className="w-6 h-6" />
              {activeOrder && (
                <span className="absolute -top-1 -right-1 w-4 h-4 bg-emerald-500 rounded-full border-2 border-[#0c0c0c] flex items-center justify-center text-[9px] font-bold text-black font-mono">
                  1
                </span>
              )}
            </>
          )}
        </button>
      </div>

      {/* 2. Большое всплывающее окно сквозного чата поверх сайта */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-6 bg-black/60 backdrop-blur-sm">
          <div
            className={`relative bg-neutral-950 border border-neutral-800 rounded-3xl shadow-2xl overflow-hidden flex flex-col transition-all duration-300 ${
              isMaximized
                ? 'w-full h-full rounded-none'
                : 'w-full max-w-5xl h-[85vh] max-h-[750px]'
            }`}
          >
            {/* Верхняя шапка окна чата */}
            <div className="px-6 py-4 bg-neutral-900 border-b border-neutral-800 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></div>
                  <span className="text-xs font-mono uppercase tracking-wider text-neutral-400">
                    Сквозной чат проектов
                  </span>
                </div>

                {activeOrder && (
                  <div className="hidden sm:flex items-center gap-2 border-l border-neutral-800 pl-4">
                    <span className="text-xs font-bold text-white max-w-[200px] truncate">
                      {activeOrder.title}
                    </span>
                    <span className="text-xs text-neutral-500">#{activeOrder.id}</span>
                  </div>
                )}
              </div>

              {/* Управление окном (развернуть / свернуть / закрыть) */}
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setIsMaximized(!isMaximized)}
                  className="p-2 text-neutral-400 hover:text-white rounded-lg hover:bg-neutral-800 transition-colors hidden sm:block"
                  title={isMaximized ? 'Восстановить размер' : 'Развернуть на весь экран'}
                >
                  {isMaximized ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
                </button>
                <button
                  onClick={onToggle}
                  className="p-2 text-neutral-400 hover:text-white rounded-lg hover:bg-neutral-800 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Тело чата: Сайдбар со списком заказов + Основная область переписки */}
            <div className="flex-1 flex overflow-hidden">
              {/* Сайдбар заказов */}
              <div className="w-64 sm:w-72 border-r border-neutral-800 bg-neutral-950/80 flex flex-col hidden md:flex">
                <div className="p-3 border-b border-neutral-800/80 text-[11px] font-mono uppercase text-neutral-500">
                  Ваши диалоги ({orders.length})
                </div>
                <div className="flex-1 overflow-y-auto divide-y divide-neutral-900">
                  {orders.length === 0 ? (
                    <div className="p-6 text-center text-xs text-neutral-500 font-mono">
                      Нет активных заказов. Выберите дизайнера в каталоге и нажмите «Заказать».
                    </div>
                  ) : (
                    orders.map((o) => {
                      const st = STATUS_ICONS[o.status] || STATUS_ICONS.DISCUSSING;
                      const isSel = o.id === activeOrder?.id;
                      return (
                        <button
                          key={o.id}
                          onClick={() => onSelectOrder(o.id)}
                          className={`w-full p-4 text-left transition-colors cursor-pointer flex flex-col gap-1.5 ${
                            isSel ? 'bg-neutral-900 border-l-2 border-white' : 'hover:bg-neutral-900/40'
                          }`}
                        >
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-bold text-white truncate max-w-[130px]">
                              {o.title}
                            </span>
                            <span className="text-[10px] font-mono text-neutral-400">
                              {st.icon}
                            </span>
                          </div>
                          <div className="text-[11px] text-neutral-400 truncate">
                            {currentUser?.role === 'DESIGNER' ? o.client?.name : o.designer?.name}
                          </div>
                          <div className="text-[10px] font-mono text-neutral-500 flex items-center justify-between">
                            <span>{o.totalAmount > 0 ? `${o.totalAmount.toLocaleString()} ₸` : 'В обсуждении'}</span>
                            <span className={`px-1.5 py-0.5 rounded text-[9px] ${st.color}`}>
                              {st.name}
                            </span>
                          </div>
                        </button>
                      );
                    })
                  )}
                </div>
              </div>

              {/* Основное окно диалога */}
              {!activeOrder ? (
                <div className="flex-1 flex items-center justify-center p-8 text-center text-neutral-400 font-mono text-sm">
                  Выберите диалог слева или перейдите в каталог дизайнеров для создания заказа.
                </div>
              ) : (
                <div className="flex-1 flex flex-col bg-neutral-950">
                  {/* Верхняя статус-панель активного проекта */}
                  <div className="px-6 py-3 bg-neutral-900/40 border-b border-neutral-800 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      {/* Собеседник */}
                      <div className="flex items-center gap-2">
                        {isDesigner ? (
                          <>
                            <div className="w-7 h-7 rounded-full bg-neutral-800 flex items-center justify-center text-xs font-bold text-white">
                              {activeOrder.client?.name?.[0] || 'C'}
                            </div>
                            <span className="text-xs font-medium text-white">
                              Заказчик: {activeOrder.client?.name}
                            </span>
                          </>
                        ) : (
                          <>
                            <div className="w-7 h-7 rounded-full bg-neutral-800 flex items-center justify-center text-xs font-bold text-white">
                              {activeOrder.designer?.name?.[0] || 'D'}
                            </div>
                            <span className="text-xs font-medium text-white">
                              Дизайнер: {activeOrder.designer?.name}
                            </span>
                          </>
                        )}
                      </div>
                    </div>

                    {/* Выбор статуса дизайнером (с иконками) */}
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono text-neutral-400">Статус:</span>
                      {isDesigner ? (
                        <div className="relative">
                          <select
                            value={activeOrder.status}
                            onChange={(e) => onUpdateStatus(activeOrder.id, e.target.value)}
                            className="bg-neutral-900 border border-neutral-700 text-xs text-white rounded-lg px-2.5 py-1 font-mono focus:outline-none cursor-pointer"
                          >
                            <option value="DISCUSSING">📝 Обсуждение</option>
                            <option value="IN_PROGRESS">🎨 В работе</option>
                            <option value="APPROVED">✅ Согласовано</option>
                            <option value="AWAITING_PAYMENT">💳 Ожидает оплаты</option>
                            <option value="COMPLETED">🚀 Завершён</option>
                          </select>
                        </div>
                      ) : (
                        <span
                          className={`px-2.5 py-1 rounded-lg text-xs font-mono border flex items-center gap-1.5 ${activeStatus.color}`}
                        >
                          <span>{activeStatus.icon}</span>
                          <span>{activeStatus.name}</span>
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Список сообщений */}
                  <div className="flex-1 overflow-y-auto p-6 space-y-4">
                    {messages.length === 0 ? (
                      <div className="text-center py-12 text-xs text-neutral-500 font-mono">
                        История сообщений пуста. Напишите первое сообщение!
                      </div>
                    ) : (
                      messages.map((msg) => {
                        const isMe = currentUser && msg.senderId === currentUser.id;

                        // 1. Системное сообщение обновления статуса
                        if (msg.type === 'STATUS_UPDATE') {
                          return (
                            <div key={msg.id} className="flex justify-center my-3">
                              <div className="px-4 py-1.5 rounded-full bg-neutral-900/90 border border-neutral-800 text-[11px] font-mono text-neutral-300 flex items-center gap-2 shadow-sm">
                                <span>{msg.content}</span>
                              </div>
                            </div>
                          );
                        }

                        // 2. Интерактивная карточка выставления счёта дизайнером
                        if (msg.type === 'PAYMENT_REQUEST') {
                          let meta = {};
                          try {
                            meta = typeof msg.meta === 'string' ? JSON.parse(msg.meta) : msg.meta || {};
                          } catch (e) {}

                          const isOrderPaid = activeOrder.paymentStatus === 'PAID';

                          return (
                            <div key={msg.id} className="flex justify-center my-6">
                              <div className="w-full max-w-md bg-neutral-900/90 border-2 border-neutral-700 hover:border-neutral-500 rounded-3xl p-6 shadow-2xl transition-all">
                                <div className="flex items-center justify-between pb-4 border-b border-neutral-800">
                                  <div className="flex items-center gap-2 text-white font-bold text-sm uppercase">
                                    <CreditCard className="w-4 h-4 text-amber-400" />
                                    <span>Счёт на оплату проекта</span>
                                  </div>
                                  <span
                                    className={`text-[10px] font-mono px-2 py-0.5 rounded-full ${
                                      isOrderPaid
                                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                                        : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                                    }`}
                                  >
                                    {isOrderPaid ? 'ОПЛАЧЕНО' : 'ОЖИДАЕТ ОПЛАТЫ'}
                                  </span>
                                </div>

                                {/* Расчёт стоимости и комиссии 5% */}
                                <div className="py-4 space-y-2 text-xs font-mono">
                                  <div className="flex justify-between text-neutral-400">
                                    <span>Стоимость работы дизайнера:</span>
                                    <span className="text-white">
                                      {(meta.price || activeOrder.price || 0).toLocaleString()} ₸
                                    </span>
                                  </div>
                                  <div className="flex justify-between text-neutral-400">
                                    <span>Комиссия сервиса (5%):</span>
                                    <span className="text-emerald-400">
                                      +{(meta.serviceFee || activeOrder.serviceFee || 0).toLocaleString()} ₸
                                    </span>
                                  </div>
                                  <div className="flex justify-between text-sm font-bold text-white pt-2 border-t border-neutral-800">
                                    <span>Итого к оплате:</span>
                                    <span className="text-lg text-white">
                                      {(meta.totalAmount || activeOrder.totalAmount || 0).toLocaleString()} ₸
                                    </span>
                                  </div>
                                </div>

                                {meta.note && (
                                  <p className="text-xs text-neutral-300 italic mb-4 bg-neutral-950 p-3 rounded-xl border border-neutral-800">
                                    «{meta.note}»
                                  </p>
                                )}

                                {/* Прикреплённый файл макета (заблокирован до оплаты!) */}
                                <div className="p-3 bg-neutral-950 border border-neutral-800 rounded-2xl mb-4">
                                  <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-2.5">
                                      <FileCode className="w-5 h-5 text-neutral-400" />
                                      <div>
                                        <div className="text-xs font-bold text-white">
                                          {meta.file?.fileName || 'design-final-mockup.zip'}
                                        </div>
                                        <div className="text-[10px] font-mono text-neutral-500">
                                          {isOrderPaid ? 'Разблокировано для скачивания' : 'Заблокировано до оплаты'}
                                        </div>
                                      </div>
                                    </div>

                                    {isOrderPaid ? (
                                      <a
                                        href={meta.file?.fileUrl || '/uploads/sample-fintech-design.fig'}
                                        download
                                        className="p-2 bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 rounded-lg text-xs font-mono flex items-center gap-1 transition-colors"
                                      >
                                        <Download className="w-3.5 h-3.5" />
                                        <span>Скачать</span>
                                      </a>
                                    ) : (
                                      <div className="flex items-center gap-1 text-[11px] font-mono text-amber-400 bg-amber-400/10 px-2 py-1 rounded-md">
                                        <Lock className="w-3.5 h-3.5" />
                                        <span>Защищено</span>
                                      </div>
                                    )}
                                  </div>
                                </div>

                                {/* Кнопка оплаты для Заказчика */}
                                {!isOrderPaid ? (
                                  isClient ? (
                                    <button
                                      onClick={() => onOpenPaymentModal(activeOrder)}
                                      className="w-full py-3 bg-white hover:bg-neutral-200 text-black text-xs font-bold uppercase rounded-xl transition-transform active:scale-95 flex items-center justify-center gap-2 cursor-pointer shadow-[0_0_20px_rgba(255,255,255,0.25)]"
                                    >
                                      <CreditCard className="w-4 h-4" />
                                      <span>Оплатить проект ({(meta.totalAmount || activeOrder.totalAmount).toLocaleString()} ₸)</span>
                                    </button>
                                  ) : (
                                    <div className="text-center text-[11px] font-mono text-neutral-500">
                                      Ожидается оплата от заказчика ({activeOrder.client?.name})
                                    </div>
                                  )
                                ) : (
                                  <div className="text-center text-xs font-mono text-emerald-400 flex items-center justify-center gap-1.5 py-1">
                                    <CheckCircle className="w-4 h-4" />
                                    <span>Оплата подтверждена. Все исходники переданы!</span>
                                  </div>
                                )}
                              </div>
                            </div>
                          );
                        }

                        // 3. Подтверждение успешной оплаты
                        if (msg.type === 'PAYMENT_SUCCESS') {
                          return (
                            <div key={msg.id} className="flex justify-center my-4">
                              <div className="max-w-md p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-2xl text-xs font-mono text-emerald-300 flex items-center gap-3">
                                <span className="text-2xl">🎉</span>
                                <div>
                                  <div className="font-bold text-white">Оплата успешно проведена!</div>
                                  <div className="text-[11px] text-neutral-400 mt-0.5">{msg.content}</div>
                                </div>
                              </div>
                            </div>
                          );
                        }

                        // 4. Обычное текстовое сообщение
                        return (
                          <div
                            key={msg.id}
                            className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}
                          >
                            <div className="flex items-center gap-2 mb-1 px-1">
                              <span className="text-[10px] font-medium text-neutral-400">
                                {msg.sender?.name || (isMe ? 'Вы' : 'Собеседник')}
                              </span>
                              <span className="text-[9px] font-mono text-neutral-500">
                                {new Date(msg.createdAt).toLocaleTimeString([], {
                                  hour: '2-digit',
                                  minute: '2-digit',
                                })}
                              </span>
                            </div>

                            <div
                              className={`max-w-[80%] rounded-2xl px-4 py-3 text-xs leading-relaxed ${
                                isMe
                                  ? 'bg-white text-black font-medium rounded-br-none'
                                  : 'bg-neutral-900 border border-neutral-800 text-neutral-200 rounded-bl-none'
                              }`}
                            >
                              {msg.content}
                            </div>
                          </div>
                        );
                      })
                    )}
                    <div ref={messagesEndRef} />
                  </div>

                  {/* Выдвижное меню дизайнера для выставления счёта */}
                  {isInvoiceDrawerOpen && (
                    <div className="p-4 bg-neutral-900 border-t border-neutral-800 animate-slide-up">
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-xs font-bold uppercase text-white font-mono flex items-center gap-1.5">
                          <CreditCard className="w-3.5 h-3.5 text-amber-400" />
                          Выставить счёт и прикрепить файлы проекта
                        </span>
                        <button
                          onClick={() => setIsInvoiceDrawerOpen(false)}
                          className="text-neutral-400 hover:text-white"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>

                      <form onSubmit={handleInvoiceSubmit} className="space-y-3">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div>
                            <label className="block text-[11px] font-mono text-neutral-400 mb-1">
                              Стоимость работы дизайнера (₸):
                            </label>
                            <input
                              type="number"
                              required
                              value={invoicePrice}
                              onChange={(e) => setInvoicePrice(e.target.value)}
                              className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                            />
                            <span className="text-[10px] text-neutral-500 font-mono mt-1 block">
                              +5% комиссия платформы: {(invoicePrice * 0.05).toLocaleString()} ₸
                            </span>
                          </div>

                          <div>
                            <label className="block text-[11px] font-mono text-neutral-400 mb-1">
                              Способ получения средств:
                            </label>
                            <select
                              value={invoiceMethod}
                              onChange={(e) => setInvoiceMethod(e.target.value)}
                              className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                            >
                              <option value="Банковская карта">Банковская карта (Visa / Mastercard)</option>
                              <option value="Kaspi Pay">Kaspi Pay</option>
                              <option value="Счёт юрлица">Счёт для юридических лиц</option>
                            </select>
                          </div>
                        </div>

                        <div>
                          <label className="block text-[11px] font-mono text-neutral-400 mb-1">
                            Прикрепить макет (PNG, JPG, SVG, AI, PSD, ZIP):
                          </label>
                          <input
                            type="file"
                            accept=".png,.jpg,.jpeg,.svg,.ai,.psd,.pdf,.zip,.fig"
                            onChange={(e) => setInvoiceFile(e.target.files[0])}
                            className="w-full text-xs text-neutral-400 file:mr-4 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-mono file:bg-neutral-800 file:text-white hover:file:bg-neutral-700 cursor-pointer"
                          />
                        </div>

                        <div>
                          <input
                            type="text"
                            placeholder="Комментарий к оплате (например: финальный исходник согласован)"
                            value={invoiceNote}
                            onChange={(e) => setInvoiceNote(e.target.value)}
                            className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                          />
                        </div>

                        <div className="flex justify-end gap-2 pt-2">
                          <button
                            type="button"
                            onClick={() => setIsInvoiceDrawerOpen(false)}
                            className="px-3 py-1.5 bg-neutral-800 text-xs text-neutral-300 rounded-lg"
                          >
                            Отмена
                          </button>
                          <button
                            type="submit"
                            className="px-4 py-1.5 bg-white text-black font-bold text-xs uppercase rounded-lg hover:bg-neutral-200"
                          >
                            Отправить счёт в чат
                          </button>
                        </div>
                      </form>
                    </div>
                  )}

                  {/* Нижняя панель ввода сообщения */}
                  <form
                    onSubmit={handleSend}
                    className="p-4 bg-neutral-900 border-t border-neutral-800 flex items-center gap-3"
                  >
                    {/* Кнопка дизайнера "Выставить счёт" */}
                    {isDesigner && (
                      <button
                        type="button"
                        onClick={() => setIsInvoiceDrawerOpen(!isInvoiceDrawerOpen)}
                        className="px-3 py-2 bg-neutral-800 hover:bg-neutral-700 text-amber-300 text-xs font-mono rounded-xl border border-neutral-700 flex items-center gap-1.5 transition-colors cursor-pointer shrink-0"
                        title="Выставить счёт на оплату и прикрепить файлы"
                      >
                        <CreditCard className="w-3.5 h-3.5" />
                        <span className="hidden sm:inline">Счёт на оплату</span>
                      </button>
                    )}

                    <input
                      type="text"
                      placeholder="Напишите сообщение..."
                      value={inputText}
                      onChange={(e) => setInputText(e.target.value)}
                      className="flex-1 bg-neutral-950 border border-neutral-800 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-neutral-500"
                    />

                    <button
                      type="submit"
                      disabled={!inputText.trim()}
                      className="p-2.5 bg-white text-black hover:bg-neutral-200 rounded-xl transition-transform active:scale-95 disabled:opacity-40 cursor-pointer"
                    >
                      <Send className="w-4 h-4" />
                    </button>
                  </form>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};
