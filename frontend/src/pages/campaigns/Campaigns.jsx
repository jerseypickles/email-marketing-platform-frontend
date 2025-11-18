// frontend/src/pages/campaigns/Campaigns.jsx
import { useEffect, useState } from 'react';
import { Layout } from '../../components/layout/Layout';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Loader } from '../../components/common/Loader';
import { Modal } from '../../components/common/Modal';
import { Input } from '../../components/common/Input';
import { campaignsApi } from '../../api/campaigns';
import { segmentsApi } from '../../api/segments';
import { 
  Mail, 
  Plus, 
  Send, 
  Copy, 
  Trash2,
  Eye,
  BarChart3,
  Clock,
  CheckCircle,
  AlertCircle,
  Sparkles
} from 'lucide-react';

export const Campaigns = () => {
  const [campaigns, setCampaigns] = useState([]);
  const [segments, setSegments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showStatsModal, setShowStatsModal] = useState(false);
  const [selectedCampaign, setSelectedCampaign] = useState(null);
  const [campaignStats, setCampaignStats] = useState(null);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    fetchCampaigns();
    fetchSegments();
  }, []);

  const fetchCampaigns = async () => {
    try {
      setLoading(true);
      const data = await campaignsApi.getAll();
      setCampaigns(data.campaigns || []);
    } catch (err) {
      console.error('Error fetching campaigns:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchSegments = async () => {
    try {
      const data = await segmentsApi.getAll();
      setSegments(data.segments || []);
    } catch (err) {
      console.error('Error fetching segments:', err);
    }
  };

  const handleSend = async (campaignId, testMode = false) => {
    const campaign = campaigns.find(c => c._id === campaignId);
    
    let confirmMessage = testMode
      ? '¿Enviar email de prueba?'
      : `¿Enviar campaña "${campaign.name}" a ${campaign.stats.totalRecipients} clientes?\n\nEsta acción no se puede deshacer.`;

    if (!confirm(confirmMessage)) return;

    let testEmail = null;
    if (testMode) {
      testEmail = prompt('Email de prueba:');
      if (!testEmail) return;
    }

    try {
      setSending(true);
      const result = await campaignsApi.send(campaignId, {
        testMode,
        testEmail
      });

      if (testMode) {
        alert(`✅ Email de prueba enviado a ${testEmail}`);
      } else {
        alert(`✅ Campaña enviada!\n\nEnviados: ${result.results.sent}\nFallidos: ${result.results.failed}`);
        await fetchCampaigns();
      }
    } catch (err) {
      alert(`Error: ${err.response?.data?.error || err.message}`);
    } finally {
      setSending(false);
    }
  };

  const handleDuplicate = async (campaignId) => {
    try {
      await campaignsApi.duplicate(campaignId);
      alert('✅ Campaña duplicada!');
      await fetchCampaigns();
    } catch (err) {
      alert(`Error: ${err.message}`);
    }
  };

  const handleViewStats = async (campaign) => {
    try {
      setSelectedCampaign(campaign);
      const stats = await campaignsApi.getStats(campaign._id);
      setCampaignStats(stats);
      setShowStatsModal(true);
    } catch (err) {
      alert(`Error: ${err.message}`);
    }
  };

  const getStatusBadge = (status) => {
    const badges = {
      draft: { color: 'bg-gray-100 text-gray-700', icon: Clock, label: 'Borrador' },
      scheduled: { color: 'bg-blue-100 text-blue-700', icon: Clock, label: 'Programada' },
      sending: { color: 'bg-yellow-100 text-yellow-700', icon: Send, label: 'Enviando' },
      sent: { color: 'bg-green-100 text-green-700', icon: CheckCircle, label: 'Enviada' },
      failed: { color: 'bg-red-100 text-red-700', icon: AlertCircle, label: 'Fallida' },
    };

    const badge = badges[status] || badges.draft;
    const Icon = badge.icon;

    return (
      <span className={`${badge.color} px-3 py-1 rounded-full text-xs font-medium flex items-center gap-1 w-fit`}>
        <Icon size={12} />
        {badge.label}
      </span>
    );
  };

  if (loading) {
    return (
      <Layout title="Campañas">
        <Loader size="lg" text="Cargando campañas..." />
      </Layout>
    );
  }

  return (
    <Layout title="Campañas de Email">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold">Campañas de Email Marketing</h2>
            <p className="text-gray-600 mt-1">
              {campaigns.length} campaña{campaigns.length !== 1 ? 's' : ''} total{campaigns.length !== 1 ? 'es' : ''}
            </p>
          </div>
          <Button onClick={() => setShowCreateModal(true)}>
            <Plus size={16} className="mr-2" />
            Nueva Campaña
          </Button>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card>
            <p className="text-sm text-gray-600">Total Campañas</p>
            <p className="text-3xl font-bold">{campaigns.length}</p>
          </Card>
          <Card>
            <p className="text-sm text-gray-600">Enviadas</p>
            <p className="text-3xl font-bold text-green-600">
              {campaigns.filter(c => c.status === 'sent').length}
            </p>
          </Card>
          <Card>
            <p className="text-sm text-gray-600">En Borrador</p>
            <p className="text-3xl font-bold text-gray-500">
              {campaigns.filter(c => c.status === 'draft').length}
            </p>
          </Card>
          <Card>
            <p className="text-sm text-gray-600">Emails Enviados</p>
            <p className="text-3xl font-bold text-blue-600">
              {campaigns.reduce((sum, c) => sum + (c.stats?.sent || 0), 0).toLocaleString()}
            </p>
          </Card>
        </div>

        {/* Empty State */}
        {campaigns.length === 0 ? (
          <Card>
            <div className="text-center py-12">
              <Mail size={48} className="mx-auto text-gray-400 mb-4" />
              <h3 className="text-xl font-semibold mb-2">No hay campañas</h3>
              <p className="text-gray-600 mb-6">Crea tu primera campaña de email marketing</p>
              <Button onClick={() => setShowCreateModal(true)}>
                <Plus size={16} className="mr-2" />
                Crear Primera Campaña
              </Button>
            </div>
          </Card>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {campaigns.map((campaign) => (
              <Card key={campaign._id} className="hover:shadow-lg transition-shadow">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="font-semibold text-lg mb-2">{campaign.name}</h3>
                    {getStatusBadge(campaign.status)}
                  </div>
                  <div className="bg-primary-100 p-2 rounded-lg">
                    <Mail size={20} className="text-primary-600" />
                  </div>
                </div>

                <p className="text-sm text-gray-600 mb-4">
                  <strong>Asunto:</strong> {campaign.subject}
                </p>

                {/* Stats */}
                {campaign.status === 'sent' && (
                  <div className="grid grid-cols-4 gap-2 mb-4 p-3 bg-gray-50 rounded-lg">
                    <div className="text-center">
                      <p className="text-xs text-gray-600">Enviados</p>
                      <p className="font-bold text-sm">{campaign.stats.sent}</p>
                    </div>
                    <div className="text-center">
                      <p className="text-xs text-gray-600">Abiertos</p>
                      <p className="font-bold text-sm text-green-600">
                        {campaign.stats.opened}
                      </p>
                      <p className="text-xs text-gray-500">{campaign.stats.openRate.toFixed(1)}%</p>
                    </div>
                    <div className="text-center">
                      <p className="text-xs text-gray-600">Clicks</p>
                      <p className="font-bold text-sm text-blue-600">
                        {campaign.stats.clicked}
                      </p>
                      <p className="text-xs text-gray-500">{campaign.stats.clickRate.toFixed(1)}%</p>
                    </div>
                    <div className="text-center">
                      <p className="text-xs text-gray-600">Rebotes</p>
                      <p className="font-bold text-sm text-red-600">
                        {campaign.stats.bounced}
                      </p>
                    </div>
                  </div>
                )}

                {campaign.status === 'draft' && (
                  <div className="mb-4 p-3 bg-blue-50 rounded-lg">
                    <p className="text-sm text-blue-700">
                      📨 {campaign.stats.totalRecipients} destinatarios listos
                    </p>
                  </div>
                )}

                {/* Dates */}
                <div className="text-xs text-gray-500 space-y-1 mb-4">
                  <p>Creada: {new Date(campaign.createdAt).toLocaleDateString('es-ES')}</p>
                  {campaign.sentAt && (
                    <p>Enviada: {new Date(campaign.sentAt).toLocaleDateString('es-ES')} a las {new Date(campaign.sentAt).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })}</p>
                  )}
                </div>

                {/* Actions */}
                <div className="flex gap-2 pt-4 border-t">
                  {campaign.status === 'draft' && (
                    <>
                      <Button
                        variant="secondary"
                        className="flex-1 text-sm py-2"
                        onClick={() => handleSend(campaign._id, true)}
                        loading={sending}
                      >
                        <Eye size={14} className="mr-1" />
                        Test
                      </Button>
                      <Button
                        className="flex-1 text-sm py-2"
                        onClick={() => handleSend(campaign._id, false)}
                        loading={sending}
                      >
                        <Send size={14} className="mr-1" />
                        Enviar
                      </Button>
                    </>
                  )}

                  {campaign.status === 'sent' && (
                    <Button
                      variant="secondary"
                      className="flex-1 text-sm py-2"
                      onClick={() => handleViewStats(campaign)}
                    >
                      <BarChart3 size={14} className="mr-1" />
                      Ver Stats
                    </Button>
                  )}

                  <Button
                    variant="secondary"
                    className="text-sm py-2 px-3"
                    onClick={() => handleDuplicate(campaign._id)}
                    title="Duplicar"
                  >
                    <Copy size={14} />
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Create Campaign Modal */}
      <CreateCampaignModal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        segments={segments}
        onSuccess={() => {
          setShowCreateModal(false);
          fetchCampaigns();
        }}
      />

      {/* Stats Modal */}
      {showStatsModal && selectedCampaign && campaignStats && (
        <Modal
          isOpen={showStatsModal}
          onClose={() => setShowStatsModal(false)}
          title={`Estadísticas: ${selectedCampaign.name}`}
          size="lg"
        >
          <div className="space-y-6">
            {/* Main Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center p-4 bg-gray-50 rounded-lg">
                <p className="text-sm text-gray-600">Enviados</p>
                <p className="text-2xl font-bold">{campaignStats.campaign.stats.sent}</p>
              </div>
              <div className="text-center p-4 bg-green-50 rounded-lg">
                <p className="text-sm text-gray-600">Abiertos</p>
                <p className="text-2xl font-bold text-green-600">
                  {campaignStats.campaign.stats.opened}
                </p>
                <p className="text-xs text-gray-500">
                  {campaignStats.campaign.stats.openRate.toFixed(1)}%
                </p>
              </div>
              <div className="text-center p-4 bg-blue-50 rounded-lg">
                <p className="text-sm text-gray-600">Clicks</p>
                <p className="text-2xl font-bold text-blue-600">
                  {campaignStats.campaign.stats.clicked}
                </p>
                <p className="text-xs text-gray-500">
                  {campaignStats.campaign.stats.clickRate.toFixed(1)}%
                </p>
              </div>
              <div className="text-center p-4 bg-red-50 rounded-lg">
                <p className="text-sm text-gray-600">Rebotes</p>
                <p className="text-2xl font-bold text-red-600">
                  {campaignStats.campaign.stats.bounced}
                </p>
              </div>
            </div>

            {/* Recent Events */}
            {campaignStats.recentEvents && campaignStats.recentEvents.length > 0 && (
              <div>
                <h4 className="font-semibold mb-3">Últimos Eventos</h4>
                <div className="max-h-64 overflow-y-auto space-y-2">
                  {campaignStats.recentEvents.slice(0, 10).map((event, index) => (
                    <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg text-sm">
                      <div>
                        <p className="font-medium">
                          {event.customer?.firstName} {event.customer?.lastName}
                        </p>
                        <p className="text-gray-600 text-xs">{event.customer?.email}</p>
                      </div>
                      <div className="text-right">
                        <span className={`px-2 py-1 rounded-full text-xs ${
                          event.eventType === 'opened' ? 'bg-green-100 text-green-700' :
                          event.eventType === 'clicked' ? 'bg-blue-100 text-blue-700' :
                          'bg-gray-100 text-gray-700'
                        }`}>
                          {event.eventType === 'opened' ? '📧 Abierto' :
                           event.eventType === 'clicked' ? '🖱️ Click' :
                           event.eventType}
                        </span>
                        <p className="text-xs text-gray-500 mt-1">
                          {new Date(event.eventDate).toLocaleString('es-ES')}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </Modal>
      )}
    </Layout>
  );
};

// Create Campaign Modal Component
const CreateCampaignModal = ({ isOpen, onClose, segments, onSuccess }) => {
  const [formData, setFormData] = useState({
    templateType: 'welcome',
    name: '',
    subject: '',
    segmentId: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const templates = [
    { value: 'welcome', label: '👋 Bienvenida', description: 'Email de bienvenida con descuento' },
    { value: 'promotional', label: '🎉 Promocional', description: 'Promoción u oferta especial' },
    { value: 'abandoned_cart', label: '🛒 Carrito Abandonado', description: 'Recordatorio de carrito' },
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!formData.segmentId) {
      setError('Debes seleccionar un segmento');
      return;
    }

    try {
      setLoading(true);
      await campaignsApi.createFromTemplate({
        ...formData,
        templateData: {
          discountCode: 'BIENVENIDO15',
          title: formData.subject,
          message: 'No te pierdas esta increíble oferta',
          ctaText: 'Ver Productos',
          ctaUrl: 'https://jerseypickles.com',
        },
      });
      alert('✅ Campaña creada exitosamente!');
      onSuccess();
    } catch (err) {
      setError(err.response?.data?.error || err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Crear Nueva Campaña" size="md">
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">
            {error}
          </div>
        )}

        <div>
          <label className="label">Tipo de Template</label>
          <div className="space-y-2">
            {templates.map((template) => (
              <label
                key={template.value}
                className={`flex items-start p-4 border-2 rounded-lg cursor-pointer transition-all ${
                  formData.templateType === template.value
                    ? 'border-primary-500 bg-primary-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <input
                  type="radio"
                  name="templateType"
                  value={template.value}
                  checked={formData.templateType === template.value}
                  onChange={(e) => setFormData({ ...formData, templateType: e.target.value })}
                  className="mt-1"
                />
                <div className="ml-3">
                  <p className="font-medium">{template.label}</p>
                  <p className="text-sm text-gray-600">{template.description}</p>
                </div>
              </label>
            ))}
          </div>
        </div>

        <Input
          label="Nombre de la Campaña"
          required
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          placeholder="Ej: Campaña de Bienvenida Diciembre"
        />

        <Input
          label="Asunto del Email"
          required
          value={formData.subject}
          onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
          placeholder="Ej: ¡Bienvenido a Jersey Pickles! 🥒"
        />

        <div>
          <label className="label">Segmento de Audiencia *</label>
          <select
            required
            value={formData.segmentId}
            onChange={(e) => setFormData({ ...formData, segmentId: e.target.value })}
            className="input"
          >
            <option value="">Selecciona un segmento...</option>
            {segments.map((segment) => (
              <option key={segment._id} value={segment._id}>
                {segment.name} ({segment.customerCount} clientes)
              </option>
            ))}
          </select>
          {segments.length === 0 && (
            <p className="text-sm text-amber-600 mt-2">
              ⚠️ No hay segmentos. Crea segmentos primero.
            </p>
          )}
        </div>

        <div className="flex gap-3 pt-4">
          <Button type="button" variant="secondary" onClick={onClose} className="flex-1">
            Cancelar
          </Button>
          <Button type="submit" loading={loading} className="flex-1" disabled={segments.length === 0}>
            <Sparkles size={16} className="mr-2" />
            Crear Campaña
          </Button>
        </div>
      </form>
    </Modal>
  );
};