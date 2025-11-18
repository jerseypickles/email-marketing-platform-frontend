// frontend/src/pages/orders/Orders.jsx
import { useEffect, useState } from 'react';
import { Layout } from '../../components/layout/Layout';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Loader } from '../../components/common/Loader';
import { ordersApi } from '../../api/orders';
import { ShoppingCart, RefreshCw, DollarSign, Package, TrendingUp } from 'lucide-react';

export const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    fetchOrders();
    fetchStats();
  }, [page]);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const data = await ordersApi.getAll({ page, limit: 20 });
      setOrders(data.orders || []);
      setTotalPages(data.pages || 1);
    } catch (err) {
      console.error('Error fetching orders:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const data = await ordersApi.stats();
      setStats(data);
    } catch (err) {
      console.error('Error fetching stats:', err);
    }
  };

  const handleSync = async () => {
    if (!confirm('¿Sincronizar órdenes desde Shopify? Esto puede tomar varios minutos.')) {
      return;
    }

    try {
      setSyncing(true);
      const result = await ordersApi.sync();
      alert(`✅ Sincronización completa!\n\nTotal: ${result.total}\nNuevas: ${result.created}\nActualizadas: ${result.updated}`);
      await fetchOrders();
      await fetchStats();
    } catch (err) {
      alert(`Error: ${err.message}`);
    } finally {
      setSyncing(false);
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      paid: 'bg-green-100 text-green-700',
      pending: 'bg-yellow-100 text-yellow-700',
      refunded: 'bg-red-100 text-red-700',
      partially_refunded: 'bg-orange-100 text-orange-700',
    };
    return colors[status] || 'bg-gray-100 text-gray-700';
  };

  return (
    <Layout title="Órdenes">
      <div className="space-y-6">
        {/* Stats Cards */}
        {stats && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <Card>
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm text-gray-600">Total Órdenes</p>
                  <p className="text-3xl font-bold">{stats.totalOrders?.toLocaleString()}</p>
                </div>
                <div className="bg-blue-100 p-3 rounded-lg">
                  <ShoppingCart size={24} className="text-blue-600" />
                </div>
              </div>
            </Card>

            <Card>
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm text-gray-600">Revenue Total</p>
                  <p className="text-3xl font-bold text-green-600">
                    ${parseFloat(stats.totalRevenue || 0).toLocaleString()}
                  </p>
                </div>
                <div className="bg-green-100 p-3 rounded-lg">
                  <DollarSign size={24} className="text-green-600" />
                </div>
              </div>
            </Card>

            <Card>
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm text-gray-600">AOV</p>
                  <p className="text-3xl font-bold text-purple-600">
                    ${parseFloat(stats.averageOrderValue || 0).toFixed(2)}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">Valor promedio</p>
                </div>
                <div className="bg-purple-100 p-3 rounded-lg">
                  <TrendingUp size={24} className="text-purple-600" />
                </div>
              </div>
            </Card>

            <Card>
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm text-gray-600">Top Producto</p>
                  {stats.topProducts && stats.topProducts[0] ? (
                    <>
                      <p className="text-lg font-bold line-clamp-2">
                        {stats.topProducts[0]._id}
                      </p>
                      <p className="text-sm text-gray-500">
                        {stats.topProducts[0].quantity} vendidos
                      </p>
                    </>
                  ) : (
                    <p className="text-sm text-gray-500">No hay datos</p>
                  )}
                </div>
                <div className="bg-orange-100 p-3 rounded-lg">
                  <Package size={24} className="text-orange-600" />
                </div>
              </div>
            </Card>
          </div>
        )}

        {/* Actions */}
        <Card>
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-semibold text-lg">Órdenes de Shopify</h3>
              <p className="text-sm text-gray-600">
                {orders.length > 0 ? `Mostrando ${orders.length} órdenes` : 'No hay órdenes sincronizadas'}
              </p>
            </div>
            <Button onClick={handleSync} loading={syncing}>
              <RefreshCw size={16} className="mr-2" />
              Sincronizar desde Shopify
            </Button>
          </div>
        </Card>

        {/* Orders Table */}
        <Card>
          {loading ? (
            <Loader text="Cargando órdenes..." />
          ) : orders.length === 0 ? (
            <div className="text-center py-12">
              <ShoppingCart size={48} className="mx-auto text-gray-400 mb-4" />
              <h3 className="text-xl font-semibold mb-2">No hay órdenes</h3>
              <p className="text-gray-600 mb-6">Sincroniza desde Shopify para ver las órdenes</p>
              <Button onClick={handleSync} loading={syncing}>
                <RefreshCw size={16} className="mr-2" />
                Sincronizar Órdenes
              </Button>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-3 px-4 font-semibold">Orden #</th>
                      <th className="text-left py-3 px-4 font-semibold">Cliente</th>
                      <th className="text-left py-3 px-4 font-semibold">Productos</th>
                      <th className="text-right py-3 px-4 font-semibold">Total</th>
                      <th className="text-center py-3 px-4 font-semibold">Estado</th>
                      <th className="text-left py-3 px-4 font-semibold">Fecha</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orders.map((order) => (
                      <tr key={order._id} className="border-b hover:bg-gray-50">
                        <td className="py-3 px-4">
                          <p className="font-mono font-semibold">#{order.orderNumber}</p>
                        </td>
                        <td className="py-3 px-4">
                          {order.customer ? (
                            <>
                              <p className="font-medium">
                                {order.customer.firstName} {order.customer.lastName}
                              </p>
                              <p className="text-sm text-gray-500">{order.customer.email}</p>
                            </>
                          ) : (
                            <p className="text-gray-400">Sin cliente</p>
                          )}
                        </td>
                        <td className="py-3 px-4">
                          <div className="max-w-xs">
                            {order.lineItems?.slice(0, 2).map((item, idx) => (
                              <p key={idx} className="text-sm truncate">
                                {item.quantity}x {item.title}
                              </p>
                            ))}
                            {order.lineItems?.length > 2 && (
                              <p className="text-xs text-gray-500">
                                +{order.lineItems.length - 2} más
                              </p>
                            )}
                          </div>
                        </td>
                        <td className="py-3 px-4 text-right">
                          <p className="font-bold text-green-600">
                            ${parseFloat(order.totalPrice).toFixed(2)}
                          </p>
                          <p className="text-xs text-gray-500">{order.currency}</p>
                        </td>
                        <td className="py-3 px-4 text-center">
                          <span className={`${getStatusColor(order.financialStatus)} px-2 py-1 rounded-full text-xs font-medium`}>
                            {order.financialStatus}
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          <p className="text-sm">
                            {new Date(order.orderDate).toLocaleDateString('es-ES', {
                              day: 'numeric',
                              month: 'short',
                              year: 'numeric'
                            })}
                          </p>
                          <p className="text-xs text-gray-500">
                            {new Date(order.orderDate).toLocaleTimeString('es-ES', {
                              hour: '2-digit',
                              minute: '2-digit'
                            })}
                          </p>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex items-center justify-between mt-6 pt-4 border-t">
                  <p className="text-sm text-gray-600">
                    Página {page} de {totalPages}
                  </p>
                  <div className="flex gap-2">
                    <Button
                      variant="secondary"
                      disabled={page === 1}
                      onClick={() => setPage(page - 1)}
                    >
                      Anterior
                    </Button>
                    <Button
                      variant="secondary"
                      disabled={page === totalPages}
                      onClick={() => setPage(page + 1)}
                    >
                      Siguiente
                    </Button>
                  </div>
                </div>
              )}
            </>
          )}
        </Card>

        {/* Order Status Breakdown */}
        {stats?.ordersByStatus && stats.ordersByStatus.length > 0 && (
          <Card title="Órdenes por Estado">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {stats.ordersByStatus.map((statusData) => (
                <div key={statusData._id} className="text-center p-4 bg-gray-50 rounded-lg">
                  <p className="text-sm text-gray-600 capitalize">{statusData._id || 'Sin estado'}</p>
                  <p className="text-2xl font-bold">{statusData.count}</p>
                </div>
              ))}
            </div>
          </Card>
        )}

        {/* Top Products */}
        {stats?.topProducts && stats.topProducts.length > 0 && (
          <Card title="Productos Más Vendidos">
            <div className="space-y-3">
              {stats.topProducts.slice(0, 5).map((product, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <span className="font-bold text-lg text-gray-400">#{index + 1}</span>
                    <div>
                      <p className="font-medium">{product._id}</p>
                      <p className="text-sm text-gray-600">{product.quantity} unidades vendidas</p>
                    </div>
                  </div>
                  <p className="font-bold text-green-600">
                    ${parseFloat(product.revenue).toFixed(2)}
                  </p>
                </div>
              ))}
            </div>
          </Card>
        )}
      </div>
    </Layout>
  );
};