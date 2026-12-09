import React, { useState, useEffect, useRef } from 'react';
import { Navbar } from './components/Navbar.jsx';
import { Hero } from './components/Hero.jsx';
import { Catalog } from './components/Catalog.jsx';
import { DesignerProfileModal } from './components/DesignerProfileModal.jsx';
import { DesignerEditModal } from './components/DesignerEditModal.jsx';
import { CreateOrderModal } from './components/CreateOrderModal.jsx';
import { FloatingChat } from './components/FloatingChat.jsx';
import { PaymentModal } from './components/PaymentModal.jsx';
import { ReviewModal } from './components/ReviewModal.jsx';
import { AdminViewModal } from './components/AdminViewModal.jsx';
import { AuthModal } from './components/AuthModal.jsx';
import { UserProfileModal } from './components/UserProfileModal.jsx';
import { WorkflowSection } from './components/WorkflowSection.jsx';
import { Footer } from './components/Footer.jsx';
import { apiRequest } from './api/client.js';

export function App() {
  const [currentUser, setCurrentUser] = useState(null);
  const [designers, setDesigners] = useState([]);
  const [tags, setTags] = useState([]);
  const [orders, setOrders] = useState([]);
  const [messages, setMessages] = useState([]);

  // Фильтры каталога
  const [selectedTagIds, setSelectedTagIds] = useState([]);
  const [minRating, setMinRating] = useState(0);
  const [maxBudget, setMaxBudget] = useState(150000);

  // Модальные окна
  const [selectedDesignerId, setSelectedDesignerId] = useState(null);
  const [isEditingDesigner, setIsEditingDesigner] = useState(false);
  const [orderingDesigner, setOrderingDesigner] = useState(null);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [activeOrderId, setActiveOrderId] = useState(null);
  const [payingOrder, setPayingOrder] = useState(null);
  const designerRequestId = useRef(0);
  const [reviewingOrder, setReviewingOrder] = useState(null);
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [authTab, setAuthTab] = useState('login');
  const [isUserProfileOpen, setIsUserProfileOpen] = useState(false);

  // 1. Инициализация при монтировании
  useEffect(() => {
    checkCurrentUser();
    loadTags();
  }, []);

  // 2. Загрузка дизайнеров при изменении фильтров
  useEffect(() => {
    loadDesigners();
  }, [selectedTagIds, minRating, maxBudget]);

  // 3. Загрузка заказов пользователя
  useEffect(() => {
    if (currentUser && currentUser.role !== 'ADMIN') {
      loadOrders();
    } else {
      setOrders([]);
      setMessages([]);
      setActiveOrderId(null);
    }
  }, [currentUser]);

  // 4. Загрузка сообщений чата при выборе активного заказа
  useEffect(() => {
    if (activeOrderId && currentUser) {
      loadMessages(activeOrderId);
    }
  }, [activeOrderId, currentUser]);

  // Keep the chat in sync across the designer and client sessions. In
  // particular, the client should receive a newly issued invoice without
  // having to reload the page or reopen the chat.
  useEffect(() => {
    if (!isChatOpen || !activeOrderId || !currentUser) return undefined;
    const refreshChat = () => loadMessages(activeOrderId);
    const intervalId = window.setInterval(refreshChat, 4000);
    return () => window.clearInterval(intervalId);
  }, [isChatOpen, activeOrderId, currentUser]);

  const checkCurrentUser = async () => {
    const token = localStorage.getItem('proshche_token');
    if (!token) return;
    try {
      const res = await apiRequest('/auth/me');
      setCurrentUser(res.data);
    } catch (err) {
      localStorage.removeItem('proshche_token');
      setCurrentUser(null);
    }
  };

  const loadTags = async () => {
    try {
      const res = await apiRequest('/tags');
      setTags(res.data || []);
    } catch (err) {
      console.error('Ошибка загрузки тегов:', err);
    }
  };

  const loadDesigners = async () => {
    const requestId = ++designerRequestId.current;
    try {
      const params = new URLSearchParams();
      if (selectedTagIds.length > 0) params.append('tagIds', selectedTagIds.join(','));
      if (minRating > 0) params.append('minRating', minRating);
      if (maxBudget < 150000) params.append('maxBudget', maxBudget);

      const res = await apiRequest(`/designers?${params.toString()}`);
      if (requestId === designerRequestId.current) {
        setDesigners(res.data?.designers || []);
      }
    } catch (err) {
      console.error('Ошибка загрузки дизайнеров:', err);
    }
  };

  const loadOrders = async () => {
    try {
      const res = await apiRequest('/orders');
      const orderList = res.data?.orders || [];
      setOrders(orderList);

      if (orderList.length > 0 && !activeOrderId) {
        setActiveOrderId(orderList[0].id);
      }
    } catch (err) {
      console.error('Ошибка загрузки заказов:', err);
    }
  };

  const loadMessages = async (orderId) => {
    try {
      const res = await apiRequest(`/chat/${orderId}/messages`);
      setMessages(res.data || []);
    } catch (err) {
      console.error('Ошибка загрузки сообщений:', err);
    }
  };

  // Переключение тега в фильтре
  const handleToggleTag = (tagId) => {
    setSelectedTagIds((prev) =>
      prev.includes(tagId) ? prev.filter((id) => id !== tagId) : [...prev, tagId]
    );
  };

  const handleLogin = async ({ email, password }) => {
    const res = await apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    localStorage.setItem('proshche_token', res.data.token);
    setOrders([]);
    setMessages([]);
    setActiveOrderId(null);
    setIsChatOpen(false);
    setCurrentUser(res.data.user);
  };

  const handleRegister = async ({ email, password, name, role }) => {
    const res = await apiRequest('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ email, password, name, role }),
    });
    localStorage.setItem('proshche_token', res.data.token);
    setOrders([]);
    setMessages([]);
    setActiveOrderId(null);
    setIsChatOpen(false);
    setCurrentUser(res.data.user);
  };

  const handleLogout = () => {
    localStorage.removeItem('proshche_token');
    setCurrentUser(null);
    setOrders([]);
    setMessages([]);
    setActiveOrderId(null);
    setIsChatOpen(false);
    setIsUserProfileOpen(false);
    setSelectedDesignerId(null);
    setIsEditingDesigner(false);
  };

  // Создание заказа заказчиком
  const handleCreateOrder = async (orderData) => {
    const res = await apiRequest('/orders', {
      method: 'POST',
      body: JSON.stringify(orderData),
    });

    const newOrder = res.data;
    setOrders((prev) => [newOrder, ...prev]);
    setActiveOrderId(newOrder.id);
    setIsChatOpen(true);
    loadMessages(newOrder.id);
  };

  // Отправка сообщения в чат
  const handleSendMessage = async (orderId, content, imageFile) => {
    try {
      let body = JSON.stringify({ content });
      if (imageFile) {
        body = new FormData();
        body.append('content', content);
        body.append('image', imageFile);
      }
      const res = await apiRequest(`/chat/${orderId}/messages`, {
        method: 'POST',
        body,
      });
      setMessages((prev) => [...prev, res.data]);
      return res.data;
    } catch (err) {
      console.error('Ошибка отправки:', err);
      throw err;
    }
  };

  // Дизайнер выставляет счёт и прикрепляет файл
  const handleRequestPayment = async (orderId, { price, paymentMethod, note, file }) => {
    try {
      const formData = new FormData();
      formData.append('price', price);
      formData.append('paymentMethod', paymentMethod);
      formData.append('note', note);
      if (file) {
        formData.append('file', file);
      }

      const res = await apiRequest(`/chat/${orderId}/request-payment`, {
        method: 'POST',
        body: formData,
      });

      // Обновляем заказ и добавляем сообщение
      await Promise.all([loadOrders(), loadMessages(orderId)]);
      return res.data;
    } catch (err) {
      console.error('Ошибка выставления счёта:', err);
      throw err;
    }
  };

  // Изменение статуса заказа дизайнером
  const handleUpdateStatus = async (orderId, newStatus) => {
    try {
      await apiRequest(`/orders/${orderId}`, {
        method: 'PATCH',
        body: JSON.stringify({ status: newStatus }),
      });
      loadOrders();
      loadMessages(orderId);
    } catch (err) {
      console.error('Ошибка смены статуса:', err);
    }
  };

  // Проведение оплаты заказа
  const handleSuccessPayment = async (orderId, cardData) => {
    try {
      const res = await apiRequest(`/payments/orders/${orderId}/pay`, {
        method: 'POST',
        body: JSON.stringify(cardData),
      });

      await loadOrders();
      await loadMessages(orderId);
      await loadDesigners();

      const finishedOrder = orders.find((o) => Number(o.id) === Number(orderId)) || payingOrder;
      setPayingOrder(null);

      // Сразу открываем модалку отзыва по 5-звёздочной системе!
      setTimeout(() => {
        setReviewingOrder(finishedOrder);
      }, 500);
      return res.data;
    } catch (err) {
      console.error('Ошибка оплаты:', err);
      throw err;
    }
  };

  // Отправка отзыва
  const handleSubmitReview = async ({ orderId, rating, comment }) => {
    try {
      await apiRequest('/reviews', {
        method: 'POST',
        body: JSON.stringify({ orderId, rating, comment }),
      });
      loadDesigners();
      if (selectedDesignerId) {
        loadSelectedDesigner(selectedDesignerId);
      }
    } catch (err) {
      console.error('Ошибка отзыва:', err);
    }
  };

  // Сохранение настроек профиля дизайнера (в стиле X / Spotify)
  const handleSaveDesignerProfile = async (formData, assets = {}) => {
    try {
      const payload = new FormData();
      payload.append('profile', JSON.stringify(formData));
      if (assets.avatar) payload.append('avatar', assets.avatar);
      if (assets.banner) payload.append('banner', assets.banner);
      const res = await apiRequest('/designers/profile', {
        method: 'PATCH',
        body: payload,
      });
      setCurrentUser((prev) => ({
        ...prev,
        name: formData.name,
        avatarUrl: res.data.avatarUrl,
        designerProfile: res.data,
      }));
      loadDesigners();
      return res.data;
    } catch (err) {
      console.error('Ошибка сохранения профиля:', err);
      throw err;
    }
  };

  const handleUpdateUserAvatar = async (file) => {
    const payload = new FormData();
    payload.append('avatar', file);
    const res = await apiRequest('/auth/profile/avatar', { method: 'PATCH', body: payload });
    setCurrentUser((prev) => ({ ...prev, ...res.data }));
    return res.data;
  };

  const handleUpdateUserProfile = async (name) => {
    const res = await apiRequest('/auth/profile', {
      method: 'PATCH',
      body: JSON.stringify({ name }),
    });
    setCurrentUser((prev) => ({ ...prev, ...res.data }));
    return res.data;
  };

  // Загрузка детального профиля дизайнера для модального окна
  const [selectedDesignerData, setSelectedDesignerData] = useState(null);
  const [selectedDesignerError, setSelectedDesignerError] = useState('');
  const loadSelectedDesigner = async (id) => {
    setSelectedDesignerData(null);
    setSelectedDesignerError('');
    try {
      const res = await apiRequest(`/designers/${id}`);
      setSelectedDesignerData(res.data);
    } catch (err) {
      console.error(err);
      setSelectedDesignerError(err.message || 'Не удалось загрузить профиль дизайнера.');
    }
  };

  useEffect(() => {
    if (selectedDesignerId) {
      loadSelectedDesigner(selectedDesignerId);
    } else {
      setSelectedDesignerData(null);
    }
  }, [selectedDesignerId]);

  const scrollToCatalog = () => {
    const el = document.getElementById('catalog');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="app-shell min-h-screen bg-white text-black flex flex-col justify-between selection:bg-black selection:text-white">
      {/* Навигационная панель */}
      <Navbar
        currentUser={currentUser}
        onOpenAuth={(tab) => {
          setAuthTab(tab);
          setIsAuthOpen(true);
        }}
        onLogout={handleLogout}
        onOpenAdmin={() => setIsAdminOpen(true)}
        onOpenProfile={() => {
          if (currentUser?.role === 'DESIGNER') {
            setIsUserProfileOpen(false);
            setSelectedDesignerId(currentUser.id);
          } else {
            setSelectedDesignerId(null);
            setIsUserProfileOpen(true);
          }
        }}
        onScrollToCatalog={scrollToCatalog}
      />

      {/* Главный экран Hero со сменяющимися слоганами по ТЗ и интерактивным курсором */}
      <main className="flex-1">
        <Hero onStartSearch={scrollToCatalog} />

        {/* Каталог дизайнеров с фильтрами и ч/б иконками */}
        <Catalog
          designers={designers}
          tags={tags}
          selectedTagIds={selectedTagIds}
          onToggleTag={handleToggleTag}
          minRating={minRating}
          onMinRatingChange={setMinRating}
          maxBudget={maxBudget}
          onMaxBudgetChange={setMaxBudget}
          onSelectDesigner={(id) => setSelectedDesignerId(id)}
          onOrderProject={(designer) => setOrderingDesigner(designer)}
        />

        {/* Секция объяснения процесса и безопасности 5% */}
        <WorkflowSection onStartSearch={scrollToCatalog} />
      </main>

      {/* Футер */}
      <Footer />

      {/* Сквозной плавающий чат (доступен на любой странице!) */}
      {currentUser?.role !== 'ADMIN' && <FloatingChat
        isOpen={isChatOpen}
        onToggle={() => setIsChatOpen(!isChatOpen)}
        currentUser={currentUser}
        orders={orders}
        activeOrderId={activeOrderId}
        onSelectOrder={(id) => {
          setActiveOrderId(id);
          loadMessages(id);
        }}
        messages={messages}
        onSendMessage={handleSendMessage}
        onRequestPayment={handleRequestPayment}
        onOpenPaymentModal={(order) => {
          setPayingOrder(order);
          setIsChatOpen(false);
        }}
        onUpdateStatus={handleUpdateStatus}
      />}

      {/* Модальное окно просмотра профиля дизайнера в стиле X / Spotify */}
      {selectedDesignerData && (
        <DesignerProfileModal
          designer={selectedDesignerData}
          currentUser={currentUser}
          onClose={() => setSelectedDesignerId(null)}
          onOrder={(designer) => {
            setSelectedDesignerId(null);
            setOrderingDesigner(designer);
          }}
          onEditProfile={() => {
            setSelectedDesignerId(null);
            setIsEditingDesigner(true);
          }}
        />
      )}
      {selectedDesignerError && selectedDesignerId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 text-black">
            <p className="mb-5">{selectedDesignerError}</p>
            <div className="flex justify-end gap-3">
              <button className="rounded-full px-5 py-2 text-neutral-600" onClick={() => { setSelectedDesignerId(null); setSelectedDesignerError(''); }}>Закрыть</button>
              <button className="rounded-full bg-black px-5 py-2 text-white" onClick={() => loadSelectedDesigner(selectedDesignerId)}>Повторить</button>
            </div>
          </div>
        </div>
      )}

      {/* Редактор профиля дизайнера */}
      {isEditingDesigner && (
        <DesignerEditModal
          currentUser={currentUser}
          allTags={tags}
          onClose={() => setIsEditingDesigner(false)}
          onSave={handleSaveDesignerProfile}
        />
      )}

      {/* Модальное окно создания заказа */}
      {orderingDesigner && (
        <CreateOrderModal
          designer={orderingDesigner}
          currentUser={currentUser}
          onClose={() => setOrderingDesigner(null)}
          onSubmitOrder={handleCreateOrder}
        />
      )}

      {/* Окно статуса подключения оплаты */}
      {payingOrder && (
        <PaymentModal
          order={payingOrder}
          onClose={() => {
            setPayingOrder(null);
            setIsChatOpen(true);
          }}
          onSuccessPayment={handleSuccessPayment}
        />
      )}

      {/* Модальное окно 5-звёздочного отзыва */}
      {reviewingOrder && (
        <ReviewModal
          order={reviewingOrder}
          onClose={() => setReviewingOrder(null)}
          onSubmitReview={handleSubmitReview}
        />
      )}

      {/* Административная панель */}
      {isAdminOpen && <AdminViewModal currentUser={currentUser} onClose={() => setIsAdminOpen(false)} />}

      {/* Модальное окно авторизации */}
      {isAuthOpen && (
        <AuthModal
          initialTab={authTab}
          onClose={() => setIsAuthOpen(false)}
          onLogin={handleLogin}
          onRegister={handleRegister}
        />
      )}

      {/* Личный кабинет заказчика */}
      {isUserProfileOpen && currentUser?.role !== 'ADMIN' && (
        <UserProfileModal
          currentUser={currentUser}
          orders={orders}
          onClose={() => setIsUserProfileOpen(false)}
          onUpdateAvatar={handleUpdateUserAvatar}
          onUpdateProfile={handleUpdateUserProfile}
          onOpenChatWithOrder={(orderId) => {
            setActiveOrderId(orderId);
            setIsChatOpen(true);
          }}
        />
      )}
    </div>
  );
}

export default App;
