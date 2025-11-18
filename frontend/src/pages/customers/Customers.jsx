// frontend/src/pages/customers/Customers.jsx
import { useEffect, useState } from 'react';
import { Layout } from '../../components/layout/Layout';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Loader } from '../../components/common/Loader';
import { customersApi } from '../../api/customers';
import { Users, RefreshCw, Download, Search } from 'lucide-react';

export const Customers = () => {
  const [customers, setCustomers] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    fetchCustomers();
    fetchStats();
  }, [page]);

  const fetchCustomers = async () => {
    try {
      setLoading(true);
      const data = await customersApi.getAll({ page, limit: 20, search: searchTerm });
      setCustomers(data.customers || []);
      setTotalPages(data.pages || 1);
    } catch (err) {
      console.error('Error fetching customers:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const data = await customersApi.stats();
      setStats(data);
    } catch (err) {
      console.error('Error fetching stats:', err);
    }
  };

  const handleSync = async () => {
    if (!confirm('¿Sincronizar clientes desde Shopify? Esto puede tomar varios minutos.')) {
      return;
    }

    try {
      setSyncing(true);
      const result = await customersApi.sync();
      alert(`✅ Sincronización completa!\n\nTotal: ${result.total}\nNuevos: ${result.created}\nActualizados: ${result.updated}`);
      await fetchCustomers();
      await fetchStats();
    } catch (err) {
      alert(`Error: ${err.message}`);
    } finally {
      setSyncing(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    setPage(1);
    fetchCustomers();
  };

  return (
    <Layout title="Clientes">
      <div className="space-y-6">
        {/* Stats Cards */}
        {stats && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <Card>
              <p className="text-sm text-gray-600">Total Clientes</p>
              <p className="text-3xl font-bold">{stats.total?.toLocaleString()}</p>
            </Card>
            <Card>
              <p className="text-sm text-gray-600">Aceptan Marketing</p>
              <p className="text-3xl font-bold text-green-600">{stats.acceptsMarketing?.toLocaleString()}</p>
              <p className="text-sm text-gray-500">{stats.acceptanceRate}</p>
            </Card>
            <Card>
              <p className="text-sm text-gray-600">Alto Valor</p>
              <p className="text-3xl font-bold text-purple-600">{stats.highValue?.toLocaleString()}</p>
              <p className="text-sm text-gray-500">+$500 gastados</p>
            </Card>
            <Card>
              <p className="text-sm text-gray-600">AOV Promedio</p>
              <p className="text-3xl font-bold">${stats.averageOrderValue?.toFixed(2)}</p>
            </Card>
          </div>
        )}

        {/* Actions */}
        <Card>
          <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
            <form onSubmit={handleSearch} className="flex-1 flex gap-2">
              <div className="relative flex-1">
                <Search size={20} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="Buscar por email o nombre..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="input pl-10"
                />
              </div>
              <Button type="submit">Buscar</Button>
            </form>

            <div className="flex gap-2">
              <Button variant="secondary" onClick={handleSync} loading={syncing}>
                <RefreshCw size={16} className="mr-2" />
                Sincronizar Shopify
              </Button>
              <Button variant="secondary" onClick={() => alert('Exportar (próximamente)')}>
                <Download size={16} className="mr-2" />
                Exportar
              </Button>
            </div>
          </div>
        </Card>

        {/* Customers Table */}
        <Card>
          {loading ? (
            <Loader text="Cargando clientes..." />
          ) : customers.length === 0 ? (
            <div className="text-center py-12">
              <Users size={48} className="mx-auto text-gray-400 mb-4" />
              <h3 className="text-xl font-semibold mb-2">No hay clientes</h3>
              <p className="text-gray-600 mb-6">Sincroniza desde Shopify para empezar</p>
              <Button onClick={handleSync} loading={syncing}>
                <RefreshCw size={16} className="mr-2" />
                Sincronizar desde Shopify
              </Button>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-3 px-4 font-semibold">Cliente</th>
                      <th className="text-left py-3 px-4 font-semibold">Email</th>
                      <th className="text-right py-3 px-4 font-semibold">Órdenes</th>
                      <th className="text-right py-3 px-4 font-semibold">Total Gastado</th>
                      <th className="text-center py-3 px-4 font-semibold">Marketing</th>
                      <th className="text-center py-3 px-4 font-semibold">Stats</th>
                    </tr>
                  </thead>
                  <tbody>
                    {customers.map((customer) => (
                      <tr key={customer._id} className="border-b hover:bg-gray-50">
                        <td className="py-3 px-4">
                          <p className="font-medium">
                            {customer.firstName} {customer.lastName}
                          </p>
                          {customer.address?.city && (
                            <p className="text-sm text-gray-500">
                              {customer.address.city}, {customer.address.province}
                            </p>
                          )}
                        </td>
                        <td className="py-3 px-4 text-gray-600">{customer.email}</td>
                        <td className="py-3 px-4 text-right font-semibold">
                          {customer.ordersCount || 0}
                        </td>
                        <td className="py-3 px-4 text-right font-semibold text-green-600">
                          ${parseFloat(customer.totalSpent || 0).toFixed(2)}
                        </td>
                        <td className="py-3 px-4 text-center">
                          {customer.acceptsMarketing ? (
                            <span className="bg-green-100 text-green-700 px-2 py-1 rounded-full text-xs">
                              ✓ Sí
                            </span>
                          ) : (
                            <span className="bg-gray-100 text-gray-600 px-2 py-1 rounded-full text-xs">
                              No
                            </span>
                          )}
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex items-center justify-center gap-2 text-xs">
                            <span title="Emails abiertos">📧 {customer.emailStats?.opened || 0}</span>
                            <span title="Links clickeados">🖱️ {customer.emailStats?.clicked || 0}</span>
                          </div>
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
      </div>
    </Layout>
  );
};