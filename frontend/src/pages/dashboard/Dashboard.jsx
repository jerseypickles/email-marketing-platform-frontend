// frontend/src/pages/dashboard/Dashboard.jsx
import { useEffect, useState } from 'react';
import { Layout } from '../../components/layout/Layout';
import { Card } from '../../components/common/Card';
import { Loader } from '../../components/common/Loader';
import { analyticsApi } from '../../api/analytics';
import { Users, Mail, Target, DollarSign, TrendingUp, ShoppingCart } from 'lucide-react';

export const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const data = await analyticsApi.getDashboard();
      setStats(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Layout title="Dashboard">
        <Loader size="lg" text="Cargando estadísticas..." />
      </Layout>
    );
  }

  if (error) {
    return (
      <Layout title="Dashboard">
        <Card>
          <p className="text-red-500">Error: {error}</p>
        </Card>
      </Layout>
    );
  }

  const statCards = [
    {
      title: 'Total Clientes',
      value: stats.customers.total.toLocaleString(),
      subtitle: `${stats.customers.marketingAccepted.toLocaleString()} aceptan marketing`,
      icon: Users,
      color: 'bg-blue-500',
      percentage: stats.customers.acceptanceRate,
    },
    {
      title: 'Campañas Enviadas',
      value: stats.campaigns.sent,
      subtitle: `${stats.campaigns.draft} en borrador`,
      icon: Mail,
      color: 'bg-green-500',
    },
    {
      title: 'Total Órdenes',
      value: stats.orders.total.toLocaleString(),
      subtitle: `$${parseFloat(stats.orders.revenue).toLocaleString()} en revenue`,
      icon: ShoppingCart,
      color: 'bg-purple-500',
    },
    {
      title: 'Emails Enviados',
      value: stats.emails.sent.toLocaleString(),
      subtitle: `${stats.emails.openRate} open rate`,
      icon: Target,
      color: 'bg-orange-500',
      percentage: stats.emails.openRate,
    },
  ];

  return (
    <Layout title="Dashboard">
      <div className="space-y-6">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {statCards.map((stat, index) => (
            <Card key={index} className="relative overflow-hidden">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                  <p className="text-3xl font-bold mt-2">{stat.value}</p>
                  <p className="text-sm text-gray-500 mt-1">{stat.subtitle}</p>
                  {stat.percentage && (
                    <div className="flex items-center gap-1 mt-2">
                      <TrendingUp size={16} className="text-green-500" />
                      <span className="text-sm font-medium text-green-500">
                        {stat.percentage}
                      </span>
                    </div>
                  )}
                </div>
                <div className={`${stat.color} p-3 rounded-lg`}>
                  <stat.icon size={24} className="text-white" />
                </div>
              </div>
            </Card>
          ))}
        </div>

        {/* Email Performance */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card title="Rendimiento de Emails">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-gray-600">Enviados</span>
                <span className="font-bold">{stats.emails.sent.toLocaleString()}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-600">Abiertos</span>
                <span className="font-bold text-green-600">
                  {stats.emails.opened.toLocaleString()} ({stats.emails.openRate})
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-600">Clicks</span>
                <span className="font-bold text-blue-600">
                  {stats.emails.clicked.toLocaleString()} ({stats.emails.clickRate})
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-600">Rebotados</span>
                <span className="font-bold text-red-600">
                  {stats.emails.bounced.toLocaleString()} ({stats.emails.bounceRate})
                </span>
              </div>
            </div>
          </Card>

          <Card title="Resumen de Campañas">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-gray-600">Total Campañas</span>
                <span className="font-bold">{stats.campaigns.total}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-600">Enviadas</span>
                <span className="font-bold text-green-600">{stats.campaigns.sent}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-600">En Borrador</span>
                <span className="font-bold text-gray-500">{stats.campaigns.draft}</span>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </Layout>
  );
};