import React, { useEffect, useState } from 'react';
import { Table, Tag, Button, Card, Row, Col, Statistic, Space, Typography, Empty, message, Tooltip, Modal, Spin } from 'antd';
import {
  PlusOutlined, EyeOutlined,
  FileTextOutlined, ClockCircleOutlined,
  CheckCircleOutlined, CloseCircleOutlined,
  FilePdfOutlined, FileImageOutlined,
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import api from '../api/axiosConfig';
import { useAuth } from '../context/AuthContext';

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

const { Title, Text } = Typography;

const STATUS_TAG = {
  SUBMITTED:        { color: 'gold',    label: 'Submitted' },
  MANAGER_APPROVED: { color: 'blue',    label: 'Approved' },
  REJECTED:         { color: 'red',     label: 'Rejected' },
  CLOSED:           { color: 'green',   label: 'Closed' },
};

function isPdf(name) { return name?.toLowerCase().endsWith('.pdf'); }
function isImage(name) { return /\.(jpg|jpeg|png)$/i.test(name || ''); }

export default function Dashboard() {
  const [bills, setBills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [previewModal, setPreviewModal] = useState({ open: false, url: null, name: null, fetching: false });
  const navigate = useNavigate();
  const { user } = useAuth();

  useEffect(() => {
    api.get('/bills/my').then(r => setBills(r.data)).finally(() => setLoading(false));
  }, []);

  const openReceiptPreview = async (e, billId, fileName) => {
    e.stopPropagation();
    setPreviewModal({ open: true, url: null, name: fileName, fetching: true });
    try {
      const res = await api.get(`/bills/${billId}/receipt`, { responseType: 'blob' });
      const url = URL.createObjectURL(res.data);
      setPreviewModal({ open: true, url, name: fileName, fetching: false });
    } catch {
      message.error('Could not load receipt document.');
      setPreviewModal({ open: false, url: null, name: null, fetching: false });
    }
  };

  const closePreview = () => {
    if (previewModal.url) URL.revokeObjectURL(previewModal.url);
    setPreviewModal({ open: false, url: null, name: null, fetching: false });
  };

  const stats = {
    total:    bills.length,
    pending:  bills.filter(b => b.status === 'SUBMITTED').length,
    approved: bills.filter(b => b.status === 'MANAGER_APPROVED' || b.status === 'CLOSED').length,
    rejected: bills.filter(b => b.status === 'REJECTED').length,
  };

  const STAT_CARDS = [
    { title: 'Total Bills',  value: stats.total,    icon: <FileTextOutlined />,    color: '#1890ff', bg: '#e6f7ff' },
    { title: 'Pending',      value: stats.pending,  icon: <ClockCircleOutlined />, color: '#fa8c16', bg: '#fff7e6' },
    { title: 'Processed',    value: stats.approved, icon: <CheckCircleOutlined />, color: '#52c41a', bg: '#f6ffed' },
    { title: 'Rejected',     value: stats.rejected, icon: <CloseCircleOutlined />, color: '#f5222d', bg: '#fff1f0' },
  ];

  const columns = [
    {
      title: 'Bill Title',
      dataIndex: 'title',
      key: 'title',
      render: (v, r) => (
        <span
          onClick={() => navigate(`/bills/${r.id}`)}
          style={{ fontWeight: 600, color: '#1890ff', cursor: 'pointer' }}
        >
          {v}
        </span>
      ),
    },
    {
      title: 'Type',
      dataIndex: 'billType',
      key: 'billType',
      render: v => <Tag style={{ borderRadius: 4 }}>{v}</Tag>,
    },
    {
      title: 'Amount',
      dataIndex: 'amount',
      key: 'amount',
      render: v => <Text strong>₹{Number(v).toLocaleString('en-IN')}</Text>,
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: v => (
        <Tag color={STATUS_TAG[v]?.color} style={{ borderRadius: 12, padding: '0 10px', fontWeight: 500 }}>
          {STATUS_TAG[v]?.label || v}
        </Tag>
      ),
    },
    {
      title: 'Submitted On',
      dataIndex: 'createdAt',
      key: 'createdAt',
      render: v => v ? new Date(v).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—',
    },
    {
      title: 'Receipt',
      key: 'receipt',
      render: (_, r) =>
        r.receiptFileName ? (
          <Tooltip title={r.receiptFileName}>
            <Button
              size="small"
              icon={isPdf(r.receiptFileName) ? <FilePdfOutlined /> : <FileImageOutlined />}
              onClick={(e) => openReceiptPreview(e, r.id, r.receiptFileName)}
              style={{ borderColor: '#1890ff', color: '#1890ff' }}
            >
              View
            </Button>
          </Tooltip>
        ) : (
          <Text type="secondary" style={{ fontSize: 12 }}>—</Text>
        ),
    },
    {
      title: '',
      key: 'action',
      render: (_, r) => (
        <Button size="small" icon={<EyeOutlined />} onClick={() => navigate(`/bills/${r.id}`)}>
          Details
        </Button>
      ),
    },
  ];

  return (
    <Space direction="vertical" size="large" style={{ width: '100%' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <Title level={4} style={{ margin: 0 }}>
            {greeting()}, {user?.name}! 👋
          </Title>
          <Text type="secondary">Track and manage your expense submissions</Text>
        </div>
        <Button type="primary" icon={<PlusOutlined />} size="large" onClick={() => navigate('/bills/new')}>
          New Bill
        </Button>
      </div>

      <Row gutter={16}>
        {STAT_CARDS.map(s => (
          <Col span={6} key={s.title}>
            <Card
              style={{ borderRadius: 12, border: 'none', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}
              styles={{ body: { padding: '20px 24px' } }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div style={{
                  width: 44, height: 44, borderRadius: 10,
                  background: s.bg, display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 20, color: s.color,
                }}>
                  {s.icon}
                </div>
                <Statistic
                  title={<Text style={{ fontSize: 12, color: '#8c8c8c' }}>{s.title}</Text>}
                  value={s.value}
                  valueStyle={{ color: s.color, fontSize: 26, fontWeight: 700 }}
                />
              </div>
            </Card>
          </Col>
        ))}
      </Row>

      <Card style={{ borderRadius: 12, border: 'none', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}
        styles={{ body: { padding: 0 } }}>
        <Table
          columns={columns}
          dataSource={bills}
          rowKey="id"
          loading={loading}
          locale={{
            emptyText: (
              <Empty
                image={Empty.PRESENTED_IMAGE_SIMPLE}
                description={
                  <span>No bills yet. <a onClick={() => navigate('/bills/new')}>Submit your first bill →</a></span>
                }
              />
            ),
          }}
          pagination={{ pageSize: 10, hideOnSinglePage: true, style: { padding: '12px 24px' } }}
          style={{ borderRadius: 12 }}
          onRow={r => ({ style: { cursor: 'pointer' }, onClick: () => navigate(`/bills/${r.id}`) })}
        />
      </Card>

      <Modal
        open={previewModal.open}
        title={
          <Space>
            {isPdf(previewModal.name) ? <FilePdfOutlined style={{ color: '#f5222d' }} /> : <FileImageOutlined style={{ color: '#1890ff' }} />}
            <Text strong>{previewModal.name}</Text>
          </Space>
        }
        onCancel={closePreview}
        footer={null}
        width="80%"
        style={{ top: 20 }}
        styles={{ body: { padding: 0, minHeight: 400 } }}
        destroyOnClose
      >
        {previewModal.fetching ? (
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 400 }}>
            <Spin size="large" tip="Loading document..." />
          </div>
        ) : previewModal.url && isPdf(previewModal.name) ? (
          <iframe
            src={previewModal.url}
            title={previewModal.name}
            style={{ width: '100%', height: '75vh', border: 'none' }}
          />
        ) : previewModal.url && isImage(previewModal.name) ? (
          <div style={{ textAlign: 'center', padding: 16, background: '#f5f5f5' }}>
            <img
              src={previewModal.url}
              alt={previewModal.name}
              style={{ maxWidth: '100%', maxHeight: '75vh', objectFit: 'contain', borderRadius: 8 }}
            />
          </div>
        ) : null}
      </Modal>
    </Space>
  );
}
