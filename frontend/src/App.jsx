import React, { useState, useEffect } from 'react';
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
  const [searchQuery, setSearchQuery] = useState('');
  const [minRating, setMinRating] = useState(0);
  const [maxBudget, setMaxBudget] = useState(150000);

  // Модальные окна
  const [selectedDesignerId, setSelectedDesignerId] = useState(null);
  const [isEditingDesigner, setIsEditingDesigner] = useState(false);
  const [orderingDesigner, setOrderingDesigner] = useState(null);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [activeOrderId, setActiveOrderId] = useState(null);
  const [payingOrder, setPayingOrder] = useState(null);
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
  }, [selectedTagIds, searchQuery, minRating, maxBudget]);

  // 3. Загрузка заказов пользователя
  useEffect(() => {
    if (currentUser) {
      loadOrders();
    } else {
      setOrders([]);
    }
  }, [currentUser]);

  // 4. Загрузка сообщений чата при выборе активного заказа
  useEffect(() => {
    if (activeOrderId && currentUser) {
      loadMessages(activeOrderId);
    }
  }, [activeOrderId, currentUser]);

  const checkCurrentUser = async () => {
    const token = localStorage.getItem('proshche_token');
    if (!token) {
      // По умолчанию входим как клиент для комфортного ознакомления
      handleSwitchUser('client');
      return;
    }
    try {
      const res = await apiRequest('/auth/me');
      setCurrentUser(res.data);
    } catch (err) {
      localStorage.removeItem('proshche_token');
      handleSwitchUser('client');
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
    try {
      const params = new URLSearchParams();
      if (searchQuery) params.append('search', searchQuery);
      if (selectedTagIds.length > 0) params.append('tagIds', selectedTagIds.join(','));
      if (minRating > 0) params.append('minRating', minRating);
      if (maxBudget < 150000) params.append('maxBudget', maxBudget);

      const res = await apiRequest(`/designers?${params.toString()}`);
      setDesigners(res.data?.designers || []);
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

  // Быстрый вход по демо-ролям
  const handleSwitchUser = async (roleType) => {
    let email = 'erzhan@proshe.club';
    let password = 'password123';

    if (roleType === 'designer') {
      email = 'sofia@proshe.club';
      password = 'password123';
    } else if (roleType === 'admin') {
      email = 'admin@proshe.club';
      password = 'admin123';
    }

    try {
      const res = await apiRequest('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      localStorage.setItem('proshche_token', res.data.token);
      setCurrentUser(res.data.user);
    } catch (err) {
      console.error(err);
    }
  };

  const handleLogin = async ({ email, password }) => {
    const res = await apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    localStorage.setItem('proshche_token', res.data.token);
    setCurrentUser(res.data.user);
  };

  const handleRegister = async ({ email, password, name, role }) => {
    const res = await apiRequest('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ email, password, name, role }),
    });
    localStorage.setItem('proshche_token', res.data.token);
    setCurrentUser(res.data.user);
  };

  const handleLogout = () => {
    localStorage.removeItem('proshche_token');
    setCurrentUser(null);
    setOrders([]);
    setMessages([]);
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
  const handleSendMessage = async (orderId, content) => {
    try {
      const res = await apiRequest(`/chat/${orderId}/messages`, {
        method: 'POST',
        body: JSON.stringify({ content }),
      });
      setMessages((prev) => [...prev, res.data]);
    } catch (err) {
      console.error('Ошибка отправки:', err);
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
      loadOrders();
      loadMessages(orderId);
    } catch (err) {
      console.error('Ошибка выставления счёта:', err);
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
      await apiRequest(`/payments/orders/${orderId}/pay`, {
        method: 'POST',
        body: JSON.stringify(cardData),
      });

      await loadOrders();
      await loadMessages(orderId);
      await loadDesigners();

      const finishedOrder = orders.find((o) => o.id === orderId) || payingOrder;
      setPayingOrder(null);

      // Сразу открываем модалку отзыва по 5-звёздочной системе!
      setTimeout(() => {
        setReviewingOrder(finishedOrder);
      }, 500);
    } catch (err) {
      console.error('Ошибка оплаты:', err);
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
  const handleSaveDesignerProfile = async (formData) => {
    try {
      const res = await apiRequest('/designers/profile', {
        method: 'PATCH',
        body: JSON.stringify(formData),
      });
      setCurrentUser((prev) => ({
        ...prev,
        name: formData.name,
        avatarUrl: formData.avatarUrl,
        designerProfile: res.data,
      }));
      loadDesigners();
    } catch (err) {
      console.error('Ошибка сохранения профиля:', err);
    }
  };

  // Загрузка детального профиля дизайнера для модального окна
  const [selectedDesignerData, setSelectedDesignerData] = useState(null);
  const loadSelectedDesigner = async (id) => {
    try {
      const res = await apiRequest(`/designers/${id}`);
      setSelectedDesignerData(res.data);
    } catch (err) {
      console.error(err);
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
    <div className="min-h-screen bg-[#0c0c0c] text-white flex flex-col justify-between selection:bg-white selection:text-black">
      {/* Навигационная панель */}
      <Navbar
        currentUser={currentUser}
        onOpenAuth={(tab) => {
          setAuthTab(tab);
          setIsAuthOpen(true);
        }}
        onLogout={handleLogout}
        onSwitchUser={handleSwitchUser}
        onOpenAdmin={() => setIsAdminOpen(true)}
        onOpenProfile={() => {
          if (currentUser?.role === 'DESIGNER') {
            setSelectedDesignerId(currentUser.id);
          } else {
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
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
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
      <FloatingChat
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
        onOpenPaymentModal={(order) => setPayingOrder(order)}
        onUpdateStatus={handleUpdateStatus}
      />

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

      {/* Модальное окно безопасной оплаты с тестовыми реквизитами карты */}
      {payingOrder && (
        <PaymentModal
          order={payingOrder}
          onClose={() => setPayingOrder(null)}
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
      {isAdminOpen && <AdminViewModal onClose={() => setIsAdminOpen(false)} />}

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
      {isUserProfileOpen && (
        <UserProfileModal
          currentUser={currentUser}
          orders={orders}
          onClose={() => setIsUserProfileOpen(false)}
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
