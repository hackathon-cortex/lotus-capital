import React, { useState, useEffect } from 'react';
import { api } from '../../api/client';
import { AdminPageHeader } from '../../components/admin/AdminPageHeader';
import { AdminToast } from '../../components/admin/AdminToast';

export interface AdminPartnerItem {
  id: number;
  slug: string;
  display_name: string;
  category: 'insurer' | 'broking' | 'developer' | 'lender' | 'hospital-client';
  relationship_label: string;
  confirmed: boolean;
  permission_to_display: boolean;
  needs_name_confirmation: boolean;
  order: number;
  status: 'published' | 'draft' | 'archived';
  published_at?: string | null;
}

export interface AwardItem {
  id: number;
  title: string;
  issuer: string;
  year: string;
  hasCertificate: boolean;
  status: 'published' | 'draft' | 'archived';
}

const PARTNER_CATEGORIES: { id: AdminPartnerItem['category']; label: string }[] = [
  { id: 'insurer', label: 'Insurers' },
  { id: 'broking', label: 'Broking' },
  { id: 'developer', label: 'Developers' },
  { id: 'lender', label: 'Lenders' },
  { id: 'hospital-client', label: 'Hospital Clientele' },
];

export const AdminPartnersAwards: React.FC = () => {
  const [activeMainTab, setActiveMainTab] = useState<'partners' | 'awards'>('partners');
  const [partnerCategoryTab, setPartnerCategoryTab] = useState<AdminPartnerItem['category']>('insurer');
  
  const [partners, setPartners] = useState<AdminPartnerItem[]>([]);
  const [awards, setAwards] = useState<AwardItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingPartnerId, setEditingPartnerId] = useState<number | null>(null);
  
  // Partner Form Fields
  const [displayName, setDisplayName] = useState('');
  const [category, setCategory] = useState<AdminPartnerItem['category']>('insurer');
  const [relationshipLabel, setRelationshipLabel] = useState('');
  const [confirmed, setConfirmed] = useState(true);
  const [permissionToDisplay, setPermissionToDisplay] = useState(true);
  const [needsNameConfirmation, setNeedsNameConfirmation] = useState(false);
  const [partnerStatus, setPartnerStatus] = useState<'published' | 'draft' | 'archived'>('published');

  // Award Form Fields
  const [awardTitle, setAwardTitle] = useState('');
  const [awardIssuer, setAwardIssuer] = useState('');
  const [awardYear, setAwardYear] = useState('2026');
  const [hasCert, setHasCert] = useState(true);
  const [saving, setSaving] = useState(false);

  const fetchPartners = async () => {
    try {
      const res: any = await api.admin.getPartners();
      if (Array.isArray(res)) {
        setPartners(res);
      }
    } catch (err: any) {
      console.error('Failed to load partners', err);
    }
  };

  const fetchAwards = async () => {
    try {
      const resAwards: any = await api.admin.getContent({ content_type: 'achievement', page_size: 50 }).catch(() => null);
      if (resAwards && Array.isArray(resAwards.items)) {
        setAwards(
          resAwards.items.map((i: any) => ({
            id: i.id,
            title: i.title,
            issuer: i.meta_title || 'Industry Authority',
            year: i.meta_description || '2025',
            hasCertificate: true,
            status: i.status || 'published',
          }))
        );
      }
    } catch (err: any) {
      console.error('Failed to load awards', err);
    }
  };

  const fetchData = async () => {
    setLoading(true);
    await Promise.all([fetchPartners(), fetchAwards()]);
    setLoading(false);
  };

  useEffect(() => {
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleOpenAddPartner = () => {
    setEditingPartnerId(null);
    setDisplayName('');
    setCategory(partnerCategoryTab);
    setRelationshipLabel('');
    setConfirmed(true);
    setPermissionToDisplay(true);
    setNeedsNameConfirmation(false);
    setPartnerStatus('published');
    setIsModalOpen(true);
  };

  const handleOpenEditPartner = (p: AdminPartnerItem) => {
    setEditingPartnerId(p.id);
    setDisplayName(p.display_name);
    setCategory(p.category);
    setRelationshipLabel(p.relationship_label || '');
    setConfirmed(p.confirmed);
    setPermissionToDisplay(p.permission_to_display);
    setNeedsNameConfirmation(p.needs_name_confirmation);
    setPartnerStatus(p.status);
    setIsModalOpen(true);
  };

  const handleOpenAddAward = () => {
    setAwardTitle('');
    setAwardIssuer('');
    setAwardYear('2026');
    setHasCert(true);
    setIsModalOpen(true);
  };

  const handleSavePartner = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setToast(null);

    if (!displayName.trim()) {
      setToast({ type: 'error', message: 'Partner name is required and must be a valid string.' });
      setSaving(false);
      return;
    }

    const partnerSlug = editingPartnerId || displayName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') || `partner-${Date.now()}`;

    const payload: any = {
      id: partnerSlug,
      displayName: displayName.trim(),
      category,
      relationshipLabel: relationshipLabel.trim() || 'Authorised Provider',
      confirmed,
      permissionToDisplay: permissionToDisplay,
      needsNameConfirmation: needsNameConfirmation,
      status: partnerStatus,
    };

    try {
      if (editingPartnerId) {
        await api.admin.updatePartner(editingPartnerId, payload);
        setToast({ type: 'success', message: 'Partner updated successfully.' });
      } else {
        await api.admin.createPartner(payload);
        setToast({ type: 'success', message: 'Partner created successfully.' });
      }
      await fetchPartners();
      setIsModalOpen(false);
    } catch (err: any) {
      setToast({ type: 'error', message: err?.message || 'Failed to save partner.' });
    } finally {
      setSaving(false);
    }
  };

  const handleSaveAward = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setToast(null);

    try {
      const payload: any = {
        title: awardTitle.trim(),
        slug: `achievement-${Date.now()}`,
        content_type: 'achievement',
        content_json: {
          award: awardTitle.trim(),
          issuer: awardIssuer.trim(),
          year: awardYear.trim(),
        },
        status: 'published',
      };
      const created: any = await api.admin.createContent(payload);
      setAwards((prev) => [
        {
          id: created?.id || Date.now(),
          title: awardTitle,
          issuer: awardIssuer,
          year: awardYear,
          hasCertificate: hasCert,
          status: 'published',
        },
        ...prev,
      ]);
      setToast({ type: 'success', message: 'Industry recognition award added.' });
      setIsModalOpen(false);
    } catch (err: any) {
      setToast({ type: 'error', message: err?.message || 'Failed to save award.' });
    } finally {
      setSaving(false);
    }
  };

  const handleTogglePublish = async (p: AdminPartnerItem) => {
    const nextStatus = p.status === 'published' ? 'draft' : 'published';
    try {
      await api.admin.updatePartner(p.id, { status: nextStatus });
      setToast({ type: 'success', message: `Partner ${nextStatus === 'published' ? 'published' : 'unpublished'}.` });
      await fetchPartners();
    } catch (err: any) {
      setToast({ type: 'error', message: err?.message || 'Failed to update partner status.' });
    }
  };

  const handleDeletePartner = async (id: number) => {
    if (!window.confirm('Are you sure you want to delete this partner?')) return;
    try {
      await api.admin.deletePartner(id);
      setToast({ type: 'success', message: 'Partner deleted.' });
      setPartners((prev) => prev.filter((p) => p.id !== id));
    } catch (err: any) {
      setToast({ type: 'error', message: err?.message || 'Failed to delete partner.' });
    }
  };

  const handleMoveOrder = async (p: AdminPartnerItem, direction: 'up' | 'down') => {
    const categoryPartners = partners
      .filter((item) => item.category === partnerCategoryTab)
      .sort((a, b) => a.order - b.order);

    const index = categoryPartners.findIndex((item) => item.id === p.id);
    if (index === -1) return;
    if (direction === 'up' && index === 0) return;
    if (direction === 'down' && index === categoryPartners.length - 1) return;

    const swapTarget = direction === 'up' ? categoryPartners[index - 1] : categoryPartners[index + 1];
    const newOrderPayload = [
      { id: p.id, order: swapTarget.order },
      { id: swapTarget.id, order: p.order },
    ];

    try {
      await api.admin.reorderPartners(newOrderPayload);
      await fetchPartners();
    } catch (err: any) {
      setToast({ type: 'error', message: err?.message || 'Failed to reorder partners.' });
    }
  };

  const handleDeleteAward = async (id: number) => {
    try {
      await api.admin.archiveContent(id);
      setAwards((prev) => prev.filter((a) => a.id !== id));
      setToast({ type: 'success', message: 'Award entry archived.' });
    } catch {
      setAwards((prev) => prev.filter((a) => a.id !== id));
    }
  };

  const filteredPartners = partners
    .filter((p) => p.category === partnerCategoryTab)
    .sort((a, b) => a.order - b.order);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <AdminPageHeader
        title="Institutional Partners & Industry Awards"
        description="Verify and update registered AMCs, empanelled insurance underwriters, developers, lenders, and hospital clientele."
        primaryAction={{
          label: activeMainTab === 'partners' ? 'Add Partner' : 'Add Award',
          onClick: activeMainTab === 'partners' ? handleOpenAddPartner : handleOpenAddAward,
          icon: 'plus',
        }}
        secondaryAction={{
          label: 'Refresh',
          onClick: fetchData,
          icon: 'refresh',
        }}
      />

      {toast && (
        <AdminToast
          type={toast.type}
          message={toast.message}
          onClose={() => setToast(null)}
        />
      )}

      {/* Main Tabs (Partners vs Awards) */}
      <div style={{ display: 'flex', gap: '10px' }}>
        <button
          type="button"
          onClick={() => setActiveMainTab('partners')}
          style={{
            padding: '8px 18px',
            borderRadius: '8px',
            border: activeMainTab === 'partners' ? '1px solid #E92332' : '1px solid transparent',
            backgroundColor: activeMainTab === 'partners' ? '#C81B29' : 'rgba(255, 255, 255, 0.05)',
            color: '#FFFFFF',
            fontSize: '13px',
            fontWeight: 600,
            cursor: 'pointer',
          }}
        >
          Partners &amp; Associates ({partners.length})
        </button>

        <button
          type="button"
          onClick={() => setActiveMainTab('awards')}
          style={{
            padding: '8px 18px',
            borderRadius: '8px',
            border: activeMainTab === 'awards' ? '1px solid #E92332' : '1px solid transparent',
            backgroundColor: activeMainTab === 'awards' ? '#C81B29' : 'rgba(255, 255, 255, 0.05)',
            color: '#FFFFFF',
            fontSize: '13px',
            fontWeight: 600,
            cursor: 'pointer',
          }}
        >
          Verified Awards ({awards.length})
        </button>
      </div>

      {/* Subcategory Tabs for Partners */}
      {activeMainTab === 'partners' && (
        <div style={{ display: 'flex', gap: '8px', overflowX: 'auto', paddingBottom: '4px' }}>
          {PARTNER_CATEGORIES.map((cat) => {
            const count = partners.filter((p) => p.category === cat.id).length;
            const isCatActive = partnerCategoryTab === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setPartnerCategoryTab(cat.id)}
                style={{
                  padding: '6px 14px',
                  borderRadius: '6px',
                  fontSize: '12px',
                  fontWeight: isCatActive ? 700 : 500,
                  backgroundColor: isCatActive ? 'rgba(18, 61, 103, 0.8)' : 'rgba(255, 255, 255, 0.03)',
                  color: isCatActive ? '#FFFFFF' : '#8A949D',
                  border: isCatActive ? '1px solid #1B4F82' : '1px solid rgba(255, 255, 255, 0.1)',
                  cursor: 'pointer',
                  whiteSpace: 'nowrap',
                }}
              >
                {cat.label} ({count})
              </button>
            );
          })}
        </div>
      )}

      {/* Partners List */}
      <div className="admin-bento-tile" style={{ padding: '0', overflow: 'hidden' }}>
        <div style={{ overflowX: 'auto' }}>
          {activeMainTab === 'partners' ? (
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13px' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid #1B4F82', backgroundColor: 'rgba(5, 19, 41, 0.6)', color: '#8A949D' }}>
                  <th style={{ padding: '12px 16px' }}>Order</th>
                  <th style={{ padding: '12px 16px' }}>Display Name</th>
                  <th style={{ padding: '12px 16px' }}>Category</th>
                  <th style={{ padding: '12px 16px' }}>Relationship</th>
                  <th style={{ padding: '12px 16px' }}>Permission &amp; Confirmed</th>
                  <th style={{ padding: '12px 16px' }}>Status</th>
                  <th style={{ padding: '12px 16px', textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={7} style={{ padding: '36px', textAlign: 'center', color: '#8A949D' }}>
                      Loading partners from database...
                    </td>
                  </tr>
                ) : filteredPartners.length === 0 ? (
                  <tr>
                    <td colSpan={7} style={{ padding: '36px', textAlign: 'center', color: '#8A949D' }}>
                      No partners in this category. Click &quot;Add Partner&quot; above to create one.
                    </td>
                  </tr>
                ) : (
                  filteredPartners.map((item, index) => (
                    <tr
                      key={item.id}
                      style={{
                        borderBottom: '1px solid rgba(27, 79, 130, 0.4)',
                        backgroundColor: index % 2 === 0 ? 'transparent' : 'rgba(255, 255, 255, 0.01)',
                      }}
                    >
                      <td style={{ padding: '12px 16px', color: '#8A949D', whiteSpace: 'nowrap' }}>
                        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                          <button
                            type="button"
                            onClick={() => handleMoveOrder(item, 'up')}
                            disabled={index === 0}
                            style={{
                              background: 'none',
                              border: 'none',
                              color: index === 0 ? 'rgba(255,255,255,0.2)' : '#FFFFFF',
                              cursor: index === 0 ? 'default' : 'pointer',
                              padding: '2px 4px',
                            }}
                          >
                            ▲
                          </button>
                          <span>{item.order}</span>
                          <button
                            type="button"
                            onClick={() => handleMoveOrder(item, 'down')}
                            disabled={index === filteredPartners.length - 1}
                            style={{
                              background: 'none',
                              border: 'none',
                              color: index === filteredPartners.length - 1 ? 'rgba(255,255,255,0.2)' : '#FFFFFF',
                              cursor: index === filteredPartners.length - 1 ? 'default' : 'pointer',
                              padding: '2px 4px',
                            }}
                          >
                            ▼
                          </button>
                        </div>
                      </td>
                      <td style={{ padding: '12px 16px', fontWeight: 600, color: '#FFFFFF' }}>
                        {item.display_name}
                        {item.needs_name_confirmation && (
                          <span
                            style={{
                              marginLeft: '8px',
                              fontSize: '11px',
                              padding: '2px 6px',
                              borderRadius: '4px',
                              backgroundColor: '#ffeeba',
                              color: '#856404',
                            }}
                          >
                            Needs Confirmation
                          </span>
                        )}
                      </td>
                      <td style={{ padding: '12px 16px', color: '#8A949D', textTransform: 'capitalize' }}>
                        {item.category}
                      </td>
                      <td style={{ padding: '12px 16px', color: '#8A949D' }}>
                        {item.relationship_label || 'Associate Partner'}
                      </td>
                      <td style={{ padding: '12px 16px' }}>
                        <span
                          style={{
                            fontSize: '11px',
                            padding: '2px 6px',
                            borderRadius: '4px',
                            marginRight: '6px',
                            backgroundColor: item.permission_to_display ? 'rgba(30, 126, 52, 0.2)' : 'rgba(220, 53, 69, 0.2)',
                            color: item.permission_to_display ? '#28a745' : '#dc3545',
                          }}
                        >
                          {item.permission_to_display ? 'Permitted' : 'No Permission'}
                        </span>
                        <span
                          style={{
                            fontSize: '11px',
                            padding: '2px 6px',
                            borderRadius: '4px',
                            backgroundColor: item.confirmed ? 'rgba(30, 126, 52, 0.2)' : 'rgba(255, 193, 7, 0.2)',
                            color: item.confirmed ? '#28a745' : '#ffc107',
                          }}
                        >
                          {item.confirmed ? 'Confirmed' : 'Unconfirmed'}
                        </span>
                      </td>
                      <td style={{ padding: '12px 16px' }}>
                        <button
                          type="button"
                          onClick={() => handleTogglePublish(item)}
                          style={{
                            padding: '3px 8px',
                            borderRadius: '12px',
                            fontSize: '11px',
                            fontWeight: 600,
                            cursor: 'pointer',
                            border: 'none',
                            backgroundColor: item.status === 'published' ? 'rgba(40, 167, 69, 0.2)' : 'rgba(108, 117, 125, 0.2)',
                            color: item.status === 'published' ? '#28a745' : '#6c757d',
                          }}
                        >
                          {item.status === 'published' ? 'Published' : 'Draft'}
                        </button>
                      </td>
                      <td style={{ padding: '12px 16px', textAlign: 'right', whiteSpace: 'nowrap' }}>
                        <button
                          type="button"
                          onClick={() => handleOpenEditPartner(item)}
                          style={{
                            background: 'none',
                            border: 'none',
                            color: '#1B4F82',
                            marginRight: '12px',
                            cursor: 'pointer',
                            fontWeight: 600,
                          }}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeletePartner(item.id)}
                          style={{
                            background: 'none',
                            border: 'none',
                            color: '#E92332',
                            cursor: 'pointer',
                            fontWeight: 600,
                          }}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          ) : (
            /* Awards Table */
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13px' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid #1B4F82', backgroundColor: 'rgba(5, 19, 41, 0.6)', color: '#8A949D' }}>
                  <th style={{ padding: '12px 16px' }}>Award / Recognition</th>
                  <th style={{ padding: '12px 16px' }}>Issuing Authority</th>
                  <th style={{ padding: '12px 16px' }}>Conferment Year</th>
                  <th style={{ padding: '12px 16px' }}>Status</th>
                  <th style={{ padding: '12px 16px', textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={5} style={{ padding: '36px', textAlign: 'center', color: '#8A949D' }}>
                      Loading awards...
                    </td>
                  </tr>
                ) : awards.length === 0 ? (
                  <tr>
                    <td colSpan={5} style={{ padding: '36px', textAlign: 'center', color: '#8A949D' }}>
                      No awards recorded in the database.
                    </td>
                  </tr>
                ) : (
                  awards.map((item, index) => (
                    <tr
                      key={item.id}
                      style={{
                        borderBottom: '1px solid rgba(27, 79, 130, 0.4)',
                        backgroundColor: index % 2 === 0 ? 'transparent' : 'rgba(255, 255, 255, 0.01)',
                      }}
                    >
                      <td style={{ padding: '12px 16px', fontWeight: 600, color: '#FFFFFF' }}>{item.title}</td>
                      <td style={{ padding: '12px 16px', color: '#8A949D' }}>{item.issuer}</td>
                      <td style={{ padding: '12px 16px', color: '#8A949D' }}>{item.year}</td>
                      <td style={{ padding: '12px 16px' }}>
                        <span
                          style={{
                            padding: '3px 8px',
                            borderRadius: '12px',
                            fontSize: '11px',
                            fontWeight: 600,
                            backgroundColor: 'rgba(40, 167, 69, 0.2)',
                            color: '#28a745',
                          }}
                        >
                          {item.status}
                        </span>
                      </td>
                      <td style={{ padding: '12px 16px', textAlign: 'right' }}>
                        <button
                          type="button"
                          onClick={() => handleDeleteAward(item.id)}
                          style={{
                            background: 'none',
                            border: 'none',
                            color: '#E92332',
                            cursor: 'pointer',
                            fontSize: '12px',
                          }}
                        >
                          Archive
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Modal Dialog */}
      {isModalOpen && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.7)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            padding: '20px',
          }}
        >
          <div
            style={{
              backgroundColor: '#0a2540',
              border: '1px solid #1B4F82',
              borderRadius: '16px',
              padding: '24px',
              width: '100%',
              maxWidth: '520px',
              boxShadow: '0 20px 40px rgba(0,0,0,0.5)',
            }}
          >
            <h3 style={{ color: '#FFFFFF', marginTop: 0, marginBottom: '16px' }}>
              {activeMainTab === 'partners'
                ? editingPartnerId
                  ? 'Edit Partner'
                  : 'Add New Partner / Associate'
                : 'Add Verified Industry Award'}
            </h3>

            {activeMainTab === 'partners' ? (
              <form onSubmit={handleSavePartner} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', color: '#8A949D', marginBottom: '6px' }}>
                    Display Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder="e.g. HDFC Bank, Goyal, Fakhri Hospital"
                    style={{
                      width: '100%',
                      padding: '10px 12px',
                      backgroundColor: 'rgba(255, 255, 255, 0.05)',
                      border: '1px solid #1B4F82',
                      borderRadius: '8px',
                      color: '#FFFFFF',
                      fontSize: '13px',
                      outline: 'none',
                      boxSizing: 'border-box',
                    }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '12px', color: '#8A949D', marginBottom: '6px' }}>
                    Category *
                  </label>
                  <select
                    value={category}
                    onChange={(e: any) => setCategory(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '10px 12px',
                      backgroundColor: '#051329',
                      border: '1px solid #1B4F82',
                      borderRadius: '8px',
                      color: '#FFFFFF',
                      fontSize: '13px',
                      outline: 'none',
                      boxSizing: 'border-box',
                    }}
                  >
                    <option value="insurer">Insurer</option>
                    <option value="broking">Broking</option>
                    <option value="developer">Developer</option>
                    <option value="lender">Lender</option>
                    <option value="hospital-client">Hospital Clientele</option>
                  </select>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '12px', color: '#8A949D', marginBottom: '6px' }}>
                    Relationship Label
                  </label>
                  <input
                    type="text"
                    value={relationshipLabel}
                    onChange={(e) => setRelationshipLabel(e.target.value)}
                    placeholder="e.g. Associate Developer, Lending Partner"
                    style={{
                      width: '100%',
                      padding: '10px 12px',
                      backgroundColor: 'rgba(255, 255, 255, 0.05)',
                      border: '1px solid #1B4F82',
                      borderRadius: '8px',
                      color: '#FFFFFF',
                      fontSize: '13px',
                      outline: 'none',
                      boxSizing: 'border-box',
                    }}
                  />
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '4px' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#FFFFFF', fontSize: '13px', cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={permissionToDisplay}
                      onChange={(e) => setPermissionToDisplay(e.target.checked)}
                    />
                    <span>Permission to display on public website</span>
                  </label>

                  <label style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#FFFFFF', fontSize: '13px', cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={confirmed}
                      onChange={(e) => setConfirmed(e.target.checked)}
                    />
                    <span>Confirmed business relationship</span>
                  </label>

                  <label style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#FFFFFF', fontSize: '13px', cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={needsNameConfirmation}
                      onChange={(e) => setNeedsNameConfirmation(e.target.checked)}
                    />
                    <span>Flag: Needs name confirmation with client</span>
                  </label>
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '16px' }}>
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    style={{
                      padding: '8px 16px',
                      borderRadius: '8px',
                      backgroundColor: 'transparent',
                      border: '1px solid #8A949D',
                      color: '#FFFFFF',
                      cursor: 'pointer',
                    }}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    style={{
                      padding: '8px 18px',
                      borderRadius: '8px',
                      backgroundColor: '#E92332',
                      border: 'none',
                      color: '#FFFFFF',
                      fontWeight: 600,
                      cursor: 'pointer',
                    }}
                  >
                    {saving ? 'Saving...' : 'Save Partner'}
                  </button>
                </div>
              </form>
            ) : (
              <form onSubmit={handleSaveAward} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', color: '#8A949D', marginBottom: '6px' }}>
                    Award Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={awardTitle}
                    onChange={(e) => setAwardTitle(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '10px 12px',
                      backgroundColor: 'rgba(255, 255, 255, 0.05)',
                      border: '1px solid #1B4F82',
                      borderRadius: '8px',
                      color: '#FFFFFF',
                      fontSize: '13px',
                      outline: 'none',
                      boxSizing: 'border-box',
                    }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '12px', color: '#8A949D', marginBottom: '6px' }}>
                    Issuing Authority *
                  </label>
                  <input
                    type="text"
                    required
                    value={awardIssuer}
                    onChange={(e) => setAwardIssuer(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '10px 12px',
                      backgroundColor: 'rgba(255, 255, 255, 0.05)',
                      border: '1px solid #1B4F82',
                      borderRadius: '8px',
                      color: '#FFFFFF',
                      fontSize: '13px',
                      outline: 'none',
                      boxSizing: 'border-box',
                    }}
                  />
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '16px' }}>
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    style={{
                      padding: '8px 16px',
                      borderRadius: '8px',
                      backgroundColor: 'transparent',
                      border: '1px solid #8A949D',
                      color: '#FFFFFF',
                      cursor: 'pointer',
                    }}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    style={{
                      padding: '8px 18px',
                      borderRadius: '8px',
                      backgroundColor: '#E92332',
                      border: 'none',
                      color: '#FFFFFF',
                      fontWeight: 600,
                      cursor: 'pointer',
                    }}
                  >
                    {saving ? 'Saving...' : 'Save Award'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
