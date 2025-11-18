// frontend/src/pages/segments/Segments.jsx
import { useEffect, useState } from 'react';
import { Layout } from '../../components/layout/Layout';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Loader } from '../../components/common/Loader';
import { segmentsApi } from '../../api/segments';
import { Target, Users, RefreshCw, Plus, Sparkles } from 'lucide-react';

export const Segments = () => {
  const [segments, setSegments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [syncing, setSyncing] = useState(false);

  useEffect(() => {
    fetchSegments();
  }, []);

  const fetchSegments = async () => {
    try {
      setLoading(true);
      const data = await segmentsApi.getAll();
      setSegments(data.segments || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCreatePredefined = async () => {
    if (!confirm('¿Crear segmentos predefinidos? Esto puede tomar unos segundos.')) {
      return;
    }

    try {
      setSyncing(true);
      await segmentsApi.createPredefined();
      await fetchSegments();
      alert('✅ Segmentos predefinidos creados exitosamente!');
    } catch (err) {
      alert(`Error: ${err.message}`);
    } finally {
      setSyncing(false);
    }
  };

  const handleRecalculate = async (segmentId) => {
    try {
      await segmentsApi.recalculate(segmentId);
      await fetchSegments();
      alert('✅ Segmento recalculado!');
    } catch (err) {
      alert(`Error: ${err.message}`);
    }
  };

  if (loading) {
    return (
      <Layout title="Segmentos">
        <Loader size="lg" text="Cargando segmentos..." />
      </Layout>
    );
  }

  return (
    <Layout title="Segmentos">
      <div className="space-y-6">
        {/* Header Actions */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold">Segmentos de Audiencia</h2>
            <p className="text-gray-600 mt-1">
              {segments.length} segmento{segments.length !== 1 ? 's' : ''} disponible{segments.length !== 1 ? 's' : ''}
            </p>
          </div>
          <div className="flex gap-3">
            <Button
              variant="secondary"
              onClick={handleCreatePredefined}
              loading={syncing}
            >
              <Sparkles size={16} className="mr-2" />
              Crear Segmentos Predefinidos
            </Button>
            <Button onClick={() => alert('Crear segmento personalizado (próximamente)')}>
              <Plus size={16} className="mr-2" />
              Crear Segmento
            </Button>
          </div>
        </div>

        {/* Error State */}
        {error && (
          <Card>
            <p className="text-red-500">Error: {error}</p>
          </Card>
        )}

        {/* Empty State */}
        {!loading && segments.length === 0 && (
          <Card>
            <div className="text-center py-12">
              <Target size={48} className="mx-auto text-gray-400 mb-4" />
              <h3 className="text-xl font-semibold mb-2">No hay segmentos</h3>
              <p className="text-gray-600 mb-6">
                Crea segmentos predefinidos para empezar
              </p>
              <Button onClick={handleCreatePredefined} loading={syncing}>
                <Sparkles size={16} className="mr-2" />
                Crear Segmentos Predefinidos
              </Button>
            </div>
          </Card>
        )}

        {/* Segments Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {segments.map((segment) => (
            <Card key={segment._id} className="hover:shadow-lg transition-shadow">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="bg-primary-100 p-2 rounded-lg">
                    <Target size={20} className="text-primary-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-lg">{segment.name}</h3>
                    {segment.isActive ? (
                      <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full">
                        Activo
                      </span>
                    ) : (
                      <span className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded-full">
                        Inactivo
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {segment.description && (
                <p className="text-sm text-gray-600 mb-4">
                  {segment.description}
                </p>
              )}

              <div className="flex items-center justify-between pt-4 border-t">
                <div className="flex items-center gap-2 text-gray-700">
                  <Users size={16} />
                  <span className="font-semibold">
                    {segment.customerCount?.toLocaleString() || 0}
                  </span>
                  <span className="text-sm text-gray-500">clientes</span>
                </div>

                <button
                  onClick={() => handleRecalculate(segment._id)}
                  className="text-primary-600 hover:text-primary-700 p-2 rounded-lg hover:bg-primary-50 transition-colors"
                  title="Recalcular"
                >
                  <RefreshCw size={16} />
                </button>
              </div>

              {segment.lastCalculated && (
                <p className="text-xs text-gray-500 mt-2">
                  Actualizado: {new Date(segment.lastCalculated).toLocaleDateString('es-ES', {
                    day: 'numeric',
                    month: 'short',
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                </p>
              )}

              <div className="mt-4 flex gap-2">
                <Button
                  variant="secondary"
                  className="flex-1 text-sm py-2"
                  onClick={() => alert('Ver clientes (próximamente)')}
                >
                  Ver Clientes
                </Button>
                <Button
                  className="flex-1 text-sm py-2"
                  onClick={() => alert('Crear campaña para este segmento (próximamente)')}
                >
                  Crear Campaña
                </Button>
              </div>
            </Card>
          ))}
        </div>

        {/* Info Cards */}
        {segments.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card>
              <div className="flex items-center gap-3">
                <div className="bg-blue-100 p-3 rounded-lg">
                  <Users size={24} className="text-blue-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-600">Total Clientes en Segmentos</p>
                  <p className="text-2xl font-bold">
                    {segments.reduce((sum, seg) => sum + (seg.customerCount || 0), 0).toLocaleString()}
                  </p>
                </div>
              </div>
            </Card>

            <Card>
              <div className="flex items-center gap-3">
                <div className="bg-green-100 p-3 rounded-lg">
                  <Target size={24} className="text-green-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-600">Segmentos Activos</p>
                  <p className="text-2xl font-bold">
                    {segments.filter(s => s.isActive).length}
                  </p>
                </div>
              </div>
            </Card>

            <Card>
              <div className="flex items-center gap-3">
                <div className="bg-purple-100 p-3 rounded-lg">
                  <Sparkles size={24} className="text-purple-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-600">Segmento Más Grande</p>
                  <p className="text-2xl font-bold">
                    {Math.max(...segments.map(s => s.customerCount || 0)).toLocaleString()}
                  </p>
                </div>
              </div>
            </Card>
          </div>
        )}
      </div>
    </Layout>
  );
};