import React from 'react';
import { Pencil, X, ArrowUpDown, ArrowUp, ArrowDown } from 'lucide-react';
import { resolveAssetUrl } from '../../services/api';

export default function ProductTable({
  products,
  loading,
  pagination,
  search,
  sortBy,
  sortOrder,
  onSearchChange,
  onLimitChange,
  onPageChange,
  onSortChange,
  onEdit,
  onDelete,
  onMoveRow,
  onSaveOrder,
  onReadMore,
}) {
  const handleSort = (field) => {
    if (sortBy === field) {
      onSortChange(field, sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      onSortChange(field, 'asc');
    }
  };

  const startIdx = pagination.total === 0 ? 0 : (pagination.page - 1) * pagination.limit + 1;
  const endIdx = Math.min(pagination.total, pagination.page * pagination.limit);

  const pageNumbers = Array.from({ length: pagination.totalPages }, (_, i) => i + 1);

  return (
    <div className="table-card">
      <div className="table-toolbar">
        <div>
          Show
          <select
            value={pagination.limit}
            onChange={(e) => onLimitChange(Number(e.target.value))}
          >
            <option value={10}>10</option>
            <option value={25}>25</option>
            <option value={50}>50</option>
          </select>
          entries
        </div>

        <div>
          Search:
          <input
            type="text"
            value={search}
            placeholder="Search products or SKU..."
            onChange={(e) => onSearchChange(e.target.value)}
          />
        </div>
      </div>

      <div className="data-table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th onClick={() => handleSort('displayOrder')}>
                <div className="th-inner">
                  <span>SNo</span>
                  <ArrowUpDown size={12} />
                </div>
              </th>
              <th onClick={() => handleSort('productName')}>
                <div className="th-inner">
                  <span>Product Name</span>
                  <ArrowUpDown size={12} />
                </div>
              </th>
              <th onClick={() => handleSort('mainCategory')}>
                <div className="th-inner">
                  <span>Main Category</span>
                  <ArrowUpDown size={12} />
                </div>
              </th>
              <th onClick={() => handleSort('category')}>
                <div className="th-inner">
                  <span>Category</span>
                  <ArrowUpDown size={12} />
                </div>
              </th>
              <th onClick={() => handleSort('subCategory')}>
                <div className="th-inner">
                  <span>Sub Category</span>
                  <ArrowUpDown size={12} />
                </div>
              </th>
              <th>Description</th>
              <th>Product Image</th>
              <th onClick={() => handleSort('status')}>
                <div className="th-inner">
                  <span>Status</span>
                  <ArrowUpDown size={12} />
                </div>
              </th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={9} style={{ textAlign: 'center', padding: 24 }}>
                  Loading products...
                </td>
              </tr>
            ) : products.length === 0 ? (
              <tr>
                <td colSpan={9} style={{ textAlign: 'center', padding: 24, color: '#6b7280' }}>
                  No products found.
                </td>
              </tr>
            ) : (
              products.map((item, idx) => {
                const sno = (pagination.page - 1) * pagination.limit + idx + 1;
                const thumb = item.variants?.[0]?.images?.[0];
                const finalPrice = item.variants?.[0]?.finalPrice;
                const desc = item.description || '';
                const shortDesc = desc.length > 42 ? `${desc.slice(0, 42)}...` : desc;

                return (
                  <tr key={item._id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                        <span>{sno}</span>
                        <button
                          type="button"
                          className="order-arrow-btn"
                          title="Move up"
                          disabled={idx === 0}
                          onClick={() => onMoveRow(idx, -1)}
                        >
                          <ArrowUp size={10} />
                        </button>
                        <button
                          type="button"
                          className="order-arrow-btn"
                          title="Move down"
                          disabled={idx === products.length - 1}
                          onClick={() => onMoveRow(idx, 1)}
                        >
                          <ArrowDown size={10} />
                        </button>
                      </div>
                    </td>
                    <td>
                      <div style={{ fontWeight: 500 }}>{item.productName}</div>
                      {finalPrice !== undefined && (
                        <div style={{ fontSize: 11, color: '#8b6a15', fontWeight: 600 }}>
                          ₹{Number(finalPrice).toFixed(2)}
                        </div>
                      )}
                    </td>
                    <td>{item.mainCategory}</td>
                    <td>{item.category}</td>
                    <td>{item.subCategory}</td>
                    <td style={{ maxWidth: 145 }}>
                      <div>{shortDesc || '—'}</div>
                      {desc.length > 42 && (
                        <button
                          type="button"
                          className="read-more-link"
                          onClick={() => onReadMore(item)}
                        >
                          Read More
                        </button>
                      )}
                    </td>
                    <td>
                      {thumb ? (
                        <img
                          src={resolveAssetUrl(thumb)}
                          alt={item.productName}
                          className="product-thumb"
                        />
                      ) : (
                        <span style={{ color: '#9ca3af', fontSize: 11 }}>No Image</span>
                      )}
                    </td>
                    <td>
                      <span
                        style={{
                          fontWeight: 500,
                          color: item.status === 'Active' ? '#16a34a' : '#dc2626',
                        }}
                      >
                        {item.status}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 4, alignItems: 'center' }}>
                        <button
                          type="button"
                          className="action-circle-btn action-edit"
                          title="Edit product"
                          onClick={() => onEdit(item)}
                        >
                          <Pencil size={12} />
                        </button>
                        <button
                          type="button"
                          className="action-circle-btn action-delete"
                          title="Delete product"
                          onClick={() => onDelete(item._id)}
                        >
                          <X size={13} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      <div className="table-footer">
        <div>
          Showing {startIdx} to {endIdx} of {pagination.total} entries
        </div>

        <div className="pagination-controls">
          <button
            type="button"
            className="page-btn"
            disabled={pagination.page <= 1}
            onClick={() => onPageChange(pagination.page - 1)}
          >
            Previous
          </button>
          {pageNumbers.map((num) => (
            <button
              key={num}
              type="button"
              className={`page-btn ${pagination.page === num ? 'active' : ''}`}
              onClick={() => onPageChange(num)}
            >
              {num}
            </button>
          ))}
          <button
            type="button"
            className="page-btn"
            disabled={pagination.page >= pagination.totalPages}
            onClick={() => onPageChange(pagination.page + 1)}
          >
            Next
          </button>
        </div>
      </div>

      <button type="button" className="btn-save-order" onClick={onSaveOrder}>
        Save Order
      </button>
    </div>
  );
}
