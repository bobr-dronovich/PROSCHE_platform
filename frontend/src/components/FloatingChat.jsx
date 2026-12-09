import React, { useState, useEffect, useRef } from 'react';
import {
  MessageSquare,
  X,
  Minimize2,
  Maximize2,
  Send,
  CreditCard,
  Lock,
  Download,
  CheckCircle,
  FileCode,
  ImagePlus,
} from 'lucide-react';
import { Avatar } from '../utils/avatar.jsx';

// Статусы проекта — иконки и подписи
const STATUS_ICONS = {
  DISCUSSING:       { icon: '○', name: 'Обсуждение' },
  IN_PROGRESS:      { icon: '◷', name: 'В работе' },
  APPROVED:         { icon: '✓', name: 'Согласовано' },
  AWAITING_PAYMENT: { icon: '₸', name: 'Ожидает оплаты' },
  COMPLETED:        { icon: '◆', name: 'Завершён' },
  CANCELLED:        { icon: '×', name: 'Отменён' },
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
  const [chatImage, setChatImage] = useState(null);
  const [chatImagePreview, setChatImagePreview] = useState('');
  const [chatError, setChatError] = useState('');
  const [isInvoiceDrawerOpen, setIsInvoiceDrawerOpen] = useState(false);
  const [invoicePrice, setInvoicePrice] = useState(50000);
  const [invoiceMethod, setInvoiceMethod] = useState('Банковская карта');
  const [invoiceNote, setInvoiceNote] = useState('');
  const [invoiceFile, setInvoiceFile] = useState(null);
  const [isSubmittingInvoice, setIsSubmittingInvoice] = useState(false);
  const [invoiceError, setInvoiceError] = useState('');
  const [isMaximized, setIsMaximized] = useState(false);

  const messagesEndRef = useRef(null);
  const chatImageInputRef = useRef(null);

  useEffect(() => {
    if (!chatImage) {
      setChatImagePreview('');
      return undefined;
    }
    const previewUrl = URL.createObjectURL(chatImage);
    setChatImagePreview(previewUrl);
    return () => URL.revokeObjectURL(previewUrl);
  }, [chatImage]);

  const activeOrder = orders.find((o) => o.id === activeOrderId) || orders[0];
  const activeStatus = activeOrder ? STATUS_ICONS[activeOrder.status] || STATUS_ICONS.DISCUSSING : null;
  const hasInvoice = Boolean(activeOrder && messages.some(
    (message) => Number(message.orderId) === Number(activeOrder.id) && message.type === 'PAYMENT_REQUEST'
  ));

  // Скролл вниз при новых сообщениях
  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen]);

  const handleSend = async (e) => {
    e.preventDefault();
    if ((!inputText.trim() && !chatImage) || !activeOrder) return;
    setChatError('');
    try {
      await onSendMessage(activeOrder.id, inputText.trim(), chatImage);
      setInputText('');
      setChatImage(null);
      if (chatImageInputRef.current) chatImageInputRef.current.value = '';
    } catch (error) {
      setChatError(error.message || 'Не удалось отправить сообщение');
    }
  };

  const handleInvoiceSubmit = async (e) => {
    e.preventDefault();
    if (!activeOrder || hasInvoice || isSubmittingInvoice) return;
    setIsSubmittingInvoice(true);
    setInvoiceError('');
    try {
      await onRequestPayment(activeOrder.id, {
        price: Number(invoicePrice),
        paymentMethod: invoiceMethod,
        note: invoiceNote,
        file: invoiceFile,
      });
      setIsInvoiceDrawerOpen(false);
      setInvoiceFile(null);
      setInvoiceNote('');
    } catch (error) {
      setInvoiceError(error.message || 'Не удалось выставить счёт. Проверьте данные и попробуйте ещё раз.');
    } finally {
      setIsSubmittingInvoice(false);
    }
  };

  const isDesigner = Boolean(currentUser && activeOrder && Number(currentUser.id) === Number(activeOrder.designerId));
  const isClient = Boolean(currentUser && activeOrder && Number(currentUser.id) === Number(activeOrder.clientId));

  return (
    <>
      {/* Плавающая кнопка чата — всегда видна в правом нижнем углу */}
      <div className="fixed bottom-6 right-6 z-40 flex items-center gap-3">
        {/* Статус проекта рядом с кнопкой */}
        {activeOrder && activeStatus && (
          <div
            onClick={onToggle}
            className="hidden sm:flex items-center gap-2 px-3 py-2 border border-neutral-800 bg-[#0a0a0a] cursor-pointer hover:border-neutral-600 transition-colors"
          >
            <span className="text-sm">{activeStatus.icon}</span>
            <div className="font-mono">
              <div className="text-[9px] uppercase text-neutral-700">Статус</div>
              <div className="text-xs font-bold text-white leading-none">{activeStatus.name}</div>
            </div>
          </div>
        )}

        {/* Кнопка открытия чата */}
        <button
          onClick={onToggle}
          className="relative p-4 bg-white text-black hover:bg-neutral-200 active:scale-95 transition-all duration-200 cursor-pointer"
        >
          {isOpen ? <X className="w-6 h-6" /> : (
            <>
              <MessageSquare className="w-6 h-6" />
              {activeOrder && (
                <span className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-white border-2 border-[#0a0a0a] rounded-full" />
              )}
            </>
          )}
        </button>
      </div>

      {/* Окно чата */}
      {isOpen && (
        <div
          className={`chat-window fixed z-50 bg-white border border-neutral-300 flex flex-col transition-all duration-300 ${
            isMaximized
              ? 'chat-window--maximized inset-4'
              : 'left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[min(1100px,calc(100vw-3rem))] h-[min(760px,calc(100vh-3rem))]'
          }`}
        >
          {/* Шапка чата */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-neutral-900 shrink-0">
            <div className="flex items-center gap-3">
              <span className="text-xs font-mono uppercase tracking-widest text-neutral-600">Чат</span>
              {activeOrder && (
                <span className="text-xs text-neutral-500 font-mono border-l border-neutral-900 pl-3 max-w-[200px] truncate">
                  {activeOrder.title}
                </span>
              )}
            </div>
            <div className="flex items-center gap-1">
              <button
                onClick={() => setIsMaximized(!isMaximized)}
                className="p-2 text-neutral-700 hover:text-white transition-colors hidden sm:block"
              >
                {isMaximized ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
              </button>
              <button onClick={onToggle} className="p-2 text-neutral-700 hover:text-white transition-colors">
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Тело: сайдбар + диалог */}
          <div className="flex-1 flex overflow-hidden">
            {/* Список заказов (сайдбар) */}
            <div className="w-56 border-r border-neutral-900 flex-col hidden md:flex shrink-0">
              <div className="p-3 border-b border-neutral-900 text-[10px] font-mono uppercase tracking-widest text-neutral-700">
                Диалоги ({orders.length})
              </div>
              <div className="flex-1 overflow-y-auto">
                {orders.length === 0 ? (
                  <div className="p-4 text-[11px] font-mono text-neutral-800 text-center">
                    Нет заказов
                  </div>
                ) : (
                  orders.map((o) => {
                    const st = STATUS_ICONS[o.status] || STATUS_ICONS.DISCUSSING;
                    const isSel = o.id === activeOrder?.id;
                    return (
                      <button
                        key={o.id}
                        onClick={() => onSelectOrder(o.id)}
                        className={`w-full p-3 text-left border-b border-neutral-900 cursor-pointer flex flex-col gap-1 transition-colors ${
                          isSel ? 'bg-neutral-100 border-l-2 border-l-black' : 'hover:bg-neutral-50'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-white truncate max-w-[110px]">{o.title}</span>
                          <span className="text-xs">{st.icon}</span>
                        </div>
                        <span className="text-[10px] font-mono text-neutral-600 truncate">
                          {currentUser?.role === 'DESIGNER' ? o.client?.name : o.designer?.name}
                        </span>
                        <span className="text-[10px] font-mono text-neutral-700">
                          {o.totalAmount > 0 ? `${o.totalAmount.toLocaleString()} ₸` : 'В обсуждении'}
                        </span>
                      </button>
                    );
                  })
                )}
              </div>
            </div>

            {/* Основное окно диалога */}
            {!activeOrder ? (
              <div className="flex-1 flex items-center justify-center p-8 text-center text-xs font-mono text-neutral-800">
                Выберите диалог или найдите дизайнера в каталоге
              </div>
            ) : (
              <div className="flex-1 flex flex-col overflow-hidden">
                {/* Статус-панель */}
                <div className="px-4 py-3 border-b border-neutral-900 flex items-center justify-between shrink-0">
                  <div className="flex items-center gap-2">
                    <Avatar
                      name={isDesigner ? (activeOrder.client?.name || 'C') : (activeOrder.designer?.name || 'D')}
                      imageUrl={isDesigner ? activeOrder.client?.avatarUrl : activeOrder.designer?.avatarUrl}
                      size="xs"
                    />
                    <span className="min-w-0 max-w-[min(34vw,240px)] truncate text-xs font-mono text-neutral-500">
                      {isDesigner
                        ? `Заказчик: ${activeOrder.client?.name}`
                        : `Дизайнер: ${activeOrder.designer?.name}`}
                    </span>
                  </div>

                  {/* Переключатель статуса (только для дизайнера) */}
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-mono text-neutral-700">Статус:</span>
                    {isDesigner ? (
                      <select
                        value={activeOrder.status}
                        onChange={(e) => onUpdateStatus(activeOrder.id, e.target.value)}
                        className="bg-transparent border border-neutral-800 text-xs text-white font-mono px-2 py-1 focus:outline-none cursor-pointer"
                      >
                        <option value="DISCUSSING">Обсуждение</option>
                        <option value="IN_PROGRESS">В работе</option>
                        <option value="APPROVED">Согласовано</option>
                        <option value="AWAITING_PAYMENT">Ожидает оплаты</option>
                        <option value="COMPLETED">Завершён</option>
                      </select>
                    ) : (
                      <span className="text-xs font-mono text-neutral-500 border border-neutral-900 px-2 py-1">
                        {activeStatus?.icon} {activeStatus?.name}
                      </span>
                    )}
                  </div>
                </div>

                {/* Список сообщений */}
                <div className="flex-1 overflow-y-auto p-4 space-y-3">
                  {messages.length === 0 ? (
                    <div className="text-center py-10 text-[11px] font-mono text-neutral-800">
                      Напишите первое сообщение
                    </div>
                  ) : (
                    messages.map((msg) => {
                      const messageSenderId = msg.senderId ?? msg.sender?.id;
                      const isMe = Boolean(
                        currentUser && Number(messageSenderId) === Number(currentUser.id)
                      );
                      let messageMeta = {};
                      try {
                        messageMeta = typeof msg.meta === 'string' ? JSON.parse(msg.meta) : msg.meta || {};
                      } catch {
                        messageMeta = {};
                      }
                      const attachedImage = messageMeta.image;

                      // Системное сообщение о статусе
                      if (msg.type === 'STATUS_UPDATE') {
                        return (
                          <div key={msg.id} className="flex justify-center">
                            <span className="chat-system-message px-3 py-1 border border-neutral-900 text-[10px] font-mono text-neutral-700">
                              {msg.content}
                            </span>
                          </div>
                        );
                      }

                      // Карточка счёта на оплату
                      if (msg.type === 'PAYMENT_REQUEST') {
                        let meta = {};
                        try { meta = typeof msg.meta === 'string' ? JSON.parse(msg.meta) : msg.meta || {}; } catch (e) {}
                        const isOrderPaid = activeOrder.paymentStatus === 'PAID';
                        const attachedOrderFile = meta.file?.id
                          ? activeOrder.files?.find((file) => Number(file.id) === Number(meta.file.id))
                          : null;
                        const downloadUrl = meta.file?.fileUrl || attachedOrderFile?.fileUrl;
                        const downloadName = meta.file?.fileName || attachedOrderFile?.fileName;

                        return (
                          <div key={msg.id} className="flex justify-center my-4">
                            <div className="chat-payment-card w-full max-w-sm border border-neutral-800 bg-neutral-950 p-5">
                              {/* Шапка счёта */}
                              <div className="flex items-center justify-between border-b border-neutral-900 pb-3 mb-3">
                                <div className="flex items-center gap-2 text-xs font-bold text-white uppercase font-mono">
                                  <CreditCard className="w-4 h-4" />
                                  Счёт на оплату
                                </div>
                                <span className={`text-[10px] font-mono px-2 py-0.5 border ${isOrderPaid ? 'border-neutral-700 text-white' : 'border-neutral-800 text-neutral-500'}`}>
                                  {isOrderPaid ? 'ОПЛАЧЕНО' : 'ОЖИДАЕТ'}
                                </span>
                              </div>

                              {/* Расчёт */}
                              <div className="space-y-2 text-xs font-mono mb-4">
                                <div className="flex justify-between text-neutral-600">
                                  <span>Работа дизайнера:</span>
                                  <span className="text-neutral-400">{(meta.price || 0).toLocaleString()} ₸</span>
                                </div>
                                <div className="flex justify-between text-neutral-600">
                                  <span>Комиссия сервиса (5%):</span>
                                  <span className="text-neutral-400">+{(meta.serviceFee || 0).toLocaleString()} ₸</span>
                                </div>
                                <div className="flex justify-between font-bold text-white border-t border-neutral-900 pt-2">
                                  <span>Итого:</span>
                                  <span>{(meta.totalAmount || activeOrder.totalAmount || 0).toLocaleString()} ₸</span>
                                </div>
                              </div>

                              {/* Комментарий */}
                              {meta.note && (
                                <p className="text-[11px] font-mono text-neutral-600 border border-neutral-900 p-2 mb-4">
                                  «{meta.note}»
                                </p>
                              )}

                              {/* Файл */}
                              <div className="border border-neutral-900 p-3 flex items-center justify-between mb-4">
                                <div className="flex items-center gap-2">
                                  <FileCode className="w-4 h-4 text-neutral-600" />
                                  <div>
                                    <div className="text-xs font-bold text-neutral-400">
                                      {downloadName || 'Файл не приложен'}
                                    </div>
                                    <div className="text-[10px] font-mono text-neutral-800">
                                      {!meta.file && !attachedOrderFile ? 'К счёту не прикреплён файл' : isOrderPaid ? 'Доступно для скачивания' : 'Заблокировано'}
                                    </div>
                                  </div>
                                </div>
                                {isOrderPaid && downloadUrl ? (
                                  <a
                                    href={downloadUrl}
                                    download={downloadName || true}
                                    className="text-xs font-mono text-white border border-neutral-700 px-2 py-1 hover:border-neutral-500 flex items-center gap-1 transition-colors"
                                  >
                                    <Download className="w-3 h-3" />
                                    Скачать
                                  </a>
                                ) : (meta.file || attachedOrderFile) && !isOrderPaid ? (
                                  <Lock className="w-4 h-4 text-neutral-700" />
                                ) : null}
                              </div>

                              {/* Кнопка оплаты */}
                              {!isOrderPaid ? (
                                isClient ? (
                                  <button
                                    onClick={() => onOpenPaymentModal(activeOrder)}
                                    className="w-full py-3 bg-white text-black text-xs font-bold uppercase tracking-widest hover:bg-neutral-200 active:scale-95 transition-all cursor-pointer flex items-center justify-center gap-2"
                                  >
                                    <CreditCard className="w-4 h-4" />
                                    Оплатить ({(meta.totalAmount || activeOrder.totalAmount || 0).toLocaleString()} ₸)
                                  </button>
                                ) : (
                                  <div className="text-center text-[11px] font-mono text-neutral-700">
                                    Ожидание оплаты от {activeOrder.client?.name}
                                  </div>
                                )
                              ) : (
                                <div className="text-center text-xs font-mono text-white flex items-center justify-center gap-1.5">
                                  <CheckCircle className="w-4 h-4" />
                                  Оплата подтверждена!
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      }

                      // Уведомление об успешной оплате
                      if (msg.type === 'PAYMENT_SUCCESS') {
                        return (
                          <div key={msg.id} className="flex justify-center">
                            <span className="chat-system-message px-4 py-2 border border-neutral-800 text-xs font-mono text-white flex items-center gap-2">
                              <CheckCircle className="w-3.5 h-3.5" />
                              {msg.content}
                            </span>
                          </div>
                        );
                      }

                      // Обычное сообщение
                      return (
                        <div key={msg.id} className={`flex w-full flex-col ${isMe ? 'items-end' : 'items-start'}`}>
                          <div className="flex items-center gap-1.5 mb-1 px-1">
                            <span className="max-w-[180px] truncate text-[10px] font-mono text-neutral-700">
                              {msg.sender?.name || (isMe ? 'Вы' : 'Собеседник')}
                            </span>
                            <span className="text-[9px] font-mono text-neutral-800">
                              {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                          </div>
                          <div
                            className={`max-w-[80%] px-4 py-2.5 text-xs leading-relaxed ${
                              isMe ? 'chat-bubble-mine font-medium' : 'chat-bubble-other'
                            }`}
                          >
                            {attachedImage?.fileUrl && (
                              <a href={attachedImage.fileUrl} target="_blank" rel="noreferrer" className="mb-2 block overflow-hidden rounded-xl">
                                <img
                                  src={attachedImage.fileUrl}
                                  alt={attachedImage.fileName || 'Изображение из чата'}
                                  className="max-h-72 max-w-full rounded-xl object-contain"
                                  loading="lazy"
                                />
                              </a>
                            )}
                            {msg.content && <p className="whitespace-pre-wrap">{msg.content}</p>}
                          </div>
                        </div>
                      );
                    })
                  )}
                  <div ref={messagesEndRef} />
                </div>

                {/* Форма выставления счёта (только для дизайнера) */}
                {isInvoiceDrawerOpen && !hasInvoice && (
                  <div className="p-4 border-t border-neutral-900 bg-neutral-950 shrink-0">
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-xs font-mono uppercase tracking-widest text-neutral-500">
                        Выставить счёт
                      </span>
                      <button onClick={() => setIsInvoiceDrawerOpen(false)} className="text-neutral-700 hover:text-white">
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                    {invoiceError && <p role="alert" className="mb-3 rounded-xl bg-red-950 px-3 py-2 text-xs text-red-200">{invoiceError}</p>}
                    <form onSubmit={handleInvoiceSubmit} className="space-y-3">
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-[10px] font-mono text-neutral-700 mb-1 uppercase">Сумма (₸)</label>
                          <input
                            type="number"
                            required
                            value={invoicePrice}
                            onChange={(e) => setInvoicePrice(e.target.value)}
                            className="w-full bg-transparent border border-neutral-800 px-3 py-2 text-xs text-white focus:outline-none focus:border-neutral-600"
                          />
                          <span className="text-[9px] font-mono text-neutral-700 mt-0.5 block">
                            +5%: {(invoicePrice * 0.05).toLocaleString()} ₸
                          </span>
                        </div>
                        <div>
                          <label className="block text-[10px] font-mono text-neutral-700 mb-1 uppercase">Способ оплаты</label>
                          <select
                            value={invoiceMethod}
                            onChange={(e) => setInvoiceMethod(e.target.value)}
                            className="w-full bg-neutral-900 border border-neutral-800 px-3 py-2 text-xs text-white focus:outline-none"
                          >
                            <option value="Банковская карта">Visa / Mastercard</option>
                            <option value="Kaspi Pay">Kaspi Pay</option>
                            <option value="Счёт юрлица">Счёт юрлица</option>
                          </select>
                        </div>
                      </div>

                      <input
                        type="file"
                        accept=".png,.jpg,.jpeg,.svg,.ai,.psd,.pdf,.zip,.fig"
                        onChange={(e) => setInvoiceFile(e.target.files[0])}
                        className="w-full text-xs text-neutral-600 file:mr-3 file:py-1.5 file:px-3 file:border file:border-neutral-800 file:text-xs file:font-mono file:bg-neutral-900 file:text-white hover:file:bg-neutral-800 cursor-pointer"
                      />

                      <input
                        type="text"
                        placeholder="Комментарий к счёту..."
                        value={invoiceNote}
                        onChange={(e) => setInvoiceNote(e.target.value)}
                        className="w-full bg-transparent border border-neutral-800 px-3 py-2 text-xs text-white placeholder-neutral-700 focus:outline-none"
                      />

                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setIsInvoiceDrawerOpen(false)}
                          className="px-4 py-2 border border-neutral-800 text-xs font-mono text-neutral-500 hover:text-white transition-colors"
                        >
                          Отмена
                        </button>
                        <button
                          type="submit"
                          disabled={isSubmittingInvoice}
                          className="px-4 py-2 bg-white text-black font-bold text-xs uppercase hover:bg-neutral-200 transition-colors disabled:opacity-50"
                        >
                          Отправить счёт
                        </button>
                      </div>
                    </form>
                  </div>
                )}

                {/* Поле ввода сообщения */}
                {chatImage && (
                  <div className="flex items-center gap-3 border-t border-neutral-900 px-4 py-2">
                    <img src={chatImagePreview} alt="Предпросмотр вложения" className="h-14 w-14 rounded-lg object-cover" />
                    <span className="min-w-0 flex-1 truncate text-xs text-neutral-600">{chatImage.name}</span>
                    <button type="button" onClick={() => setChatImage(null)} className="rounded-full p-2 text-neutral-600 hover:bg-neutral-100" aria-label="Удалить изображение">
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                )}
                {chatError && <p role="alert" className="px-4 pt-2 text-xs text-red-700">{chatError}</p>}
                <form onSubmit={handleSend} className="px-4 py-3 border-t border-neutral-900 flex items-center gap-2 shrink-0">
                  <input
                    ref={chatImageInputRef}
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    className="hidden"
                    onChange={(event) => {
                      const file = event.target.files?.[0];
                      if (!file) return;
                      if (file.size > 8 * 1024 * 1024) {
                        setChatError('Изображение должно быть не больше 8 МБ.');
                        event.target.value = '';
                        return;
                      }
                      setChatError('');
                      setChatImage(file);
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => chatImageInputRef.current?.click()}
                    disabled={!activeOrder}
                    className="rounded-xl border border-neutral-300 p-2.5 text-neutral-700 transition-colors hover:bg-neutral-100 disabled:opacity-40"
                    title="Прикрепить изображение"
                    aria-label="Прикрепить изображение"
                  >
                    <ImagePlus className="h-4 w-4" />
                  </button>
                  {isDesigner && (
                    <button
                      type="button"
                      onClick={() => {
                        setInvoiceError('');
                        setIsInvoiceDrawerOpen(!isInvoiceDrawerOpen);
                      }}
                      className="px-3 py-2 border border-neutral-800 hover:border-neutral-600 text-neutral-500 hover:text-white text-xs font-mono flex items-center gap-1.5 transition-colors cursor-pointer shrink-0"
                      disabled={hasInvoice}
                      title={hasInvoice ? 'Счёт по этому заказу уже выставлен' : 'Выставить счёт'}
                    >
                      <CreditCard className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">{hasInvoice ? 'Счёт выставлен' : 'Счёт'}</span>
                    </button>
                  )}

                  <input
                    type="text"
                    placeholder="Написать..."
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    className="flex-1 bg-transparent border border-neutral-800 focus:border-neutral-600 px-3 py-2 text-xs text-white placeholder-neutral-700 focus:outline-none transition-colors"
                  />

                  <button
                    type="submit"
                    disabled={!inputText.trim() && !chatImage}
                    className="chat-send-button p-2.5 bg-white text-black active:scale-95 transition-all disabled:cursor-not-allowed cursor-pointer"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </form>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
};
