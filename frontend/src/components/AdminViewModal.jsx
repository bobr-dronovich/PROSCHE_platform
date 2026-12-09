import React, { useState, useEffect } from 'react';
import { X, Shield, Activity, Users, DollarSign, Trash2, CheckCircle, AlertTriangle } from 'lucide-react';
import { apiRequest } from '../api/client.js';

export const AdminViewModal = ({ onClose, currentUser }) => {
  const [activeTab, setActiveTab] = useState('logs'); // logs | stats | users
  const [stats, setStats] = useState(null);
  const [logs, setLogs] = useState([]);
  const [users, setUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [deletingUserId, setDeletingUserId] = useState(null);
  const [userActionError, setUserActionError] = useState('');

  useEffect(() => {
    loadAdminData();
  }, []);

  const loadAdminData = async () => {
    setIsLoading(true);
    try {
      const [statsRes, logsRes, usersRes] = await Promise.all([
        apiRequest('/admin/stats'),
        apiRequest('/admin/audit-logs?limit=50'),
        apiRequest('/admin/users'),
      ]);

      setStats(statsRes.data);
      setLogs(logsRes.data.logs || []);
      setUsers(usersRes.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteUser = async (user) => {
    const confirmed = window.confirm(
      `Удалить аккаунт «${user.name}»? Связанные проекты, сообщения и отзывы тоже будут удалены. Это действие нельзя отменить.`
    );
    if (!confirmed) return;
    setDeletingUserId(user.id);
    setUserActionError('');
    try {
      await apiRequest(`/admin/users/${user.id}`, { method: 'DELETE' });
      await loadAdminData();
    } catch (error) {
      setUserActionError(error.message || 'Не удалось удалить аккаунт');
    } finally {
      setDeletingUserId(null);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
      <div className="relative w-full max-w-4xl bg-neutral-950 border border-neutral-800 rounded-3xl overflow-hidden shadow-2xl flex flex-col max-h-[85vh]">
        {/* Шапка админ панели */}
        <div className="p-6 border-b border-neutral-800 flex items-center justify-between bg-neutral-900/60">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-amber-500/10 border border-amber-500/30 rounded-xl text-amber-400">
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] font-mono uppercase text-amber-400 tracking-wider">
                Административная панель
              </span>
              <h3 className="text-lg font-bold text-white uppercase tracking-tight">
                Управление платформой ПРОЩЕ
              </h3>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 text-neutral-400 hover:text-white rounded-full transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Навигация по вкладкам */}
        <div className="flex border-b border-neutral-800 bg-neutral-950 px-6 gap-6 text-xs font-mono">
          <button
            onClick={() => setActiveTab('logs')}
            className={`py-3 border-b-2 transition-colors cursor-pointer ${
              activeTab === 'logs'
                ? 'border-white text-white font-bold'
                : 'border-transparent text-neutral-400 hover:text-neutral-200'
            }`}
          >
            Журнал действий (Audit Logs)
          </button>
          <button
            onClick={() => setActiveTab('stats')}
            className={`py-3 border-b-2 transition-colors cursor-pointer ${
              activeTab === 'stats'
                ? 'border-white text-white font-bold'
                : 'border-transparent text-neutral-400 hover:text-neutral-200'
            }`}
          >
            Метрики и комиссия 5%
          </button>
          <button
            onClick={() => setActiveTab('users')}
            className={`py-3 border-b-2 transition-colors cursor-pointer ${
              activeTab === 'users'
                ? 'border-white text-white font-bold'
                : 'border-transparent text-neutral-400 hover:text-neutral-200'
            }`}
          >
            Пользователи ({users.length})
          </button>
        </div>

        {/* Контент вкладок */}
        <div className="p-6 flex-1 overflow-y-auto">
          {isLoading ? (
            <div className="text-center py-12 text-xs font-mono text-neutral-400">
              Загрузка данных администратора...
            </div>
          ) : activeTab === 'logs' ? (
            <div className="space-y-2">
              <div className="text-xs text-neutral-400 font-mono mb-4">
                Сквозное логирование всех регистраций, заказов, оплат и отзывов на платформе:
              </div>
              <div className="space-y-2 font-mono text-xs">
                {logs.map((log) => (
                  <div
                    key={log.id}
                    className="p-3 bg-neutral-900/60 border border-neutral-800/80 rounded-xl flex items-start justify-between gap-4"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="px-1.5 py-0.5 rounded bg-neutral-800 text-[10px] text-neutral-300 font-bold">
                          {log.action}
                        </span>
                        <span className="text-[11px] text-neutral-400">
                          {log.user ? `${log.user.name} (${log.user.role})` : 'Система'}
                        </span>
                      </div>
                      <p className="text-white text-xs mt-1 font-sans">{log.details}</p>
                    </div>
                    <div className="text-[10px] text-neutral-500 whitespace-nowrap text-right">
                      <div>{new Date(log.createdAt).toLocaleTimeString()}</div>
                      <div>{new Date(log.createdAt).toLocaleDateString()}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : activeTab === 'stats' ? (
            <div className="space-y-6">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div className="p-4 bg-neutral-900 border border-neutral-800 rounded-2xl">
                  <div className="text-[11px] font-mono text-neutral-500 uppercase">Оборот платформы</div>
                  <div className="text-xl font-bold text-white mt-1">
                    {(stats?.totalTurnover || 0).toLocaleString()} ₸
                  </div>
                </div>
                <div className="p-4 bg-neutral-900 border border-neutral-800 rounded-2xl">
                  <div className="text-[11px] font-mono text-neutral-500 uppercase">Доход платформы (5%)</div>
                  <div className="text-xl font-bold text-emerald-400 mt-1">
                    +{(stats?.totalPlatformRevenue || 0).toLocaleString()} ₸
                  </div>
                </div>
                <div className="p-4 bg-neutral-900 border border-neutral-800 rounded-2xl">
                  <div className="text-[11px] font-mono text-neutral-500 uppercase">Всего заказов</div>
                  <div className="text-xl font-bold text-white mt-1">{stats?.ordersCount || 0}</div>
                </div>
                <div className="p-4 bg-neutral-900 border border-neutral-800 rounded-2xl">
                  <div className="text-[11px] font-mono text-neutral-500 uppercase">Оплачено заказов</div>
                  <div className="text-xl font-bold text-emerald-400 mt-1">
                    {stats?.completedOrdersCount || 0}
                  </div>
                </div>
              </div>

              <div className="p-4 bg-neutral-900/40 border border-neutral-800 rounded-2xl">
                <h4 className="text-xs font-mono uppercase text-neutral-300 font-bold mb-2">
                  Финансовая модель платформы ПРОЩЕ:
                </h4>
                <p className="text-xs text-neutral-400 leading-relaxed">
                  Платформа взимает фиксированную комиссию 5% с каждого успешно проведённого платежа.
                  Средства холдируются на эскроу-счёте до момента отправки исходников и согласования
                  макетов клиентом, после чего файлы разблокируются, а средства зачисляются дизайнеру.
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="text-xs text-neutral-400 font-mono mb-2">
                Зарегистрированные пользователи:
              </div>
              {userActionError && <p role="alert" className="rounded-xl bg-red-950/50 px-3 py-2 text-xs text-red-300">{userActionError}</p>}
              <div className="divide-y divide-neutral-900 border border-neutral-800 rounded-2xl overflow-hidden bg-neutral-900/30">
                {users.map((u) => (
                  <div key={u.id} className="p-3.5 flex items-center justify-between text-xs">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-neutral-800 flex items-center justify-center font-bold text-white">
                        {u.name[0]}
                      </div>
                      <div>
                        <div className="font-bold text-white">{u.name}</div>
                        <div className="text-[11px] text-neutral-400 font-mono">{u.email}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-[10px] font-mono text-neutral-500">
                        Заказов: {u._count?.clientOrders || 0} / Проектов: {u._count?.designerOrders || 0}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-mono ${
                          u.role === 'ADMIN'
                            ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                            : u.role === 'DESIGNER'
                            ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                            : 'bg-blue-500/20 text-blue-300 border border-blue-500/30'
                        }`}
                      >
                        {u.role}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleDeleteUser(u)}
                        disabled={u.id === currentUser?.id || deletingUserId === u.id}
                        title={u.id === currentUser?.id ? 'Нельзя удалить свой аккаунт' : 'Удалить аккаунт'}
                        aria-label={`Удалить аккаунт ${u.name}`}
                        className="rounded-xl p-2 text-neutral-500 transition-colors hover:bg-red-950 hover:text-red-300 disabled:cursor-not-allowed disabled:opacity-30"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
