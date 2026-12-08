import React, { useState } from 'react';
import { ChevronUp, ChevronDown } from 'lucide-react';
import { useProductController } from '../../controllers/useProductController';
import Sidebar from '../layout/Sidebar';
import TopHeader from '../layout/TopHeader';
import BasicDetailsTab from '../components/BasicDetailsTab';
import ProductDetailsTab from '../components/ProductDetailsTab';
import ProductTable from '../components/ProductTable';
import SettingsModal from '../components/SettingsModal';
import DescriptionModal from '../components/DescriptionModal';

export default function ProductManagementPage() {
  const [activeMenu, setActiveMenu] = useState('products');
  const ctrl = useProductController();

  const hasBasicErr = Object.keys(ctrl.errors.basic || {}).length > 0;
  const hasVariantErr = (ctrl.errors.variants || []).some(
    (e) => e && Object.keys(e).length > 0
  );

  const handleSelectMenu = (menuId) => {
    if (menuId === 'settings') {
      ctrl.setSettingsModalOpen(true);
      return;
    }
    setActiveMenu(menuId);
  };

  return (
    <div className="app-shell">
      <Sidebar activeMenu={activeMenu} onSelectMenu={handleSelectMenu} />

      <div className="main-area">
        <TopHeader onOpenSettings={() => ctrl.setSettingsModalOpen(true)} />

        {ctrl.toast && (
          <div className={`toast-banner ${ctrl.toast.type}`}>
            {ctrl.toast.message}
          </div>
        )}

        <main className="page-content">
          <div className="page-banner">Product</div>

          <div className="action-bar-top">
            <button
              type="button"
              className="btn-add-product-toggle"
              onClick={() => ctrl.setFormOpen((o) => !o)}
            >
              {ctrl.formOpen ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
              {ctrl.editingId ? 'Edit Product' : 'Add Product'}
            </button>
          </div>

          {ctrl.formOpen && (
            <section className="product-form-card">
              <div className="tabs-header">
                <button
                  type="button"
                  className={`tab-btn ${ctrl.activeTab === 'basic' ? 'active' : ''}`}
                  onClick={() => ctrl.setActiveTab('basic')}
                >
                  Basic Details
                  {hasBasicErr && <span className="tab-badge-err" />}
                </button>
                <button
                  type="button"
                  className={`tab-btn ${ctrl.activeTab === 'product' ? 'active' : ''}`}
                  onClick={() => ctrl.setActiveTab('product')}
                >
                  Product Details
                  {hasVariantErr && <span className="tab-badge-err" />}
                </button>
              </div>

              {ctrl.activeTab === 'basic' ? (
                <BasicDetailsTab
                  form={ctrl.form}
                  errors={ctrl.errors.basic || {}}
                  onChangeField={ctrl.updateBasicField}
                  onNextTab={() => ctrl.setActiveTab('product')}
                />
              ) : (
                <ProductDetailsTab
                  variants={ctrl.form.variants}
                  variantErrors={ctrl.errors.variants || []}
                  editingId={ctrl.editingId}
                  submitting={ctrl.submitting}
                  onChangeVariantField={ctrl.updateVariantField}
                  onChangeMetalField={ctrl.updateMetalDetailsField}
                  onChangeCharge={ctrl.updateChargeField}
                  onChangeFinalMrp={ctrl.updateFinalMrpDiscount}
                  onChangeGst={ctrl.updateGstField}
                  onUploadImage={ctrl.uploadVariantImages}
                  onRemoveImage={ctrl.removeVariantImage}
                  onAddVariant={ctrl.addVariant}
                  onDeleteVariant={ctrl.removeVariant}
                  onSubmit={ctrl.handleSubmit}
                  onClear={ctrl.clearForm}
                />
              )}
            </section>
          )}

          <ProductTable
            products={ctrl.products}
            loading={ctrl.tableLoading}
            pagination={ctrl.pagination}
            search={ctrl.search}
            sortBy={ctrl.sortBy}
            sortOrder={ctrl.sortOrder}
            onSearchChange={(val) => {
              ctrl.setSearch(val);
              ctrl.setPagination((p) => ({ ...p, page: 1 }));
            }}
            onLimitChange={(limit) =>
              ctrl.setPagination((p) => ({ ...p, limit, page: 1 }))
            }
            onPageChange={(page) => ctrl.setPagination((p) => ({ ...p, page }))}
            onSortChange={(field, order) => {
              ctrl.setSortBy(field);
              ctrl.setSortOrder(order);
            }}
            onEdit={ctrl.handleEditProduct}
            onDelete={ctrl.handleDeleteProduct}
            onMoveRow={ctrl.moveRow}
            onSaveOrder={ctrl.handleSaveOrder}
            onReadMore={(product) => ctrl.setDescriptionModal(product)}
          />
        </main>
      </div>

      <SettingsModal
        open={ctrl.settingsModalOpen}
        settings={ctrl.settings}
        onClose={() => ctrl.setSettingsModalOpen(false)}
        onSave={ctrl.handleSaveSettings}
      />

      <DescriptionModal
        product={ctrl.descriptionModal}
        onClose={() => ctrl.setDescriptionModal(null)}
      />
    </div>
  );
}
