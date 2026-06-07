import React, { useEffect, useState } from 'react';
import {
  Card, Button, Input, Tag, Typography, Space, Empty, Row, Col,
  Divider, message, Badge, Modal, Descriptions, Timeline, Spin,
} from 'antd';
import {
  CheckOutlined, CloseOutlined, EyeOutlined, UserOutlined,
  CommentOutlined, PaperClipOutlined, FilePdfOutlined,
  FileImageOutlined, FileOutlined, CheckCircleFilled,
  CloseCircleFilled, CreditCardFilled, ClockCircleFilled,
} from '@ant-design/icons';
import api from '../api/axiosConfig';
import { useAuth } from '../context/AuthContext';

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

const { Title, Text } = Typography;
const { TextArea } = Input;

const ACTION_CONFIG = {
  APPROVED: { icon: <CheckCircleFilled style={{ color: '#52c41a' }} />, tagColor: 'green' },
  CREDITED: { icon: <CreditCardFilled  style={{ color: '#52c41a' }} />, tagColor: 'green' },
  REJECTED: { icon: <CloseCircleFilled style={{ color: '#f5222d' }} />, tagColor: 'red'   },
};

function isPdf(name) { return name?.toLowerCase().endsWith('.pdf'); }
function isImage(name) { return /\.(jpg|jpeg|png)$/i.test(name || ''); }

function receiptIcon(fileName) {
  if (!fileName) return <FileOutlined />;
  if (isPdf(fileName)) return <FilePdfOutlined style={{ color: '#f5222d' }} />;
  if (isImage(fileName)) return <FileImageOutlined style={{ color: '#1890ff' }} />;
  return <FileOutlined />;
}

export default function ManagerDashboard() {
  const [bills, setBills] = useState([]);
  const [comments, setComments] = useState({});
  const [loading, setLoading] = useState({});
  const { user } = useAuth();

  const [detailModal, setDetailModal] = useState({ open: false, bill: null, fetching: false });
  const [receiptModal, setReceiptModal] = useState({ open: false, url: null, name: null, fetching: false });

  useEffect(() => {
    api.get('/bills/team').then(r => setBills(r.data));
  }, []);

  const setComment = (id, val) => setComments(c => ({ ...c, [id]: val }));

  const handleAction = async (id, action) => {
    if (!comments[id]?.trim()) {
      message.warning('A comment is required before approving or rejecting.');
      return;
    }
    setLoading(l => ({ ...l, [id]: action }));
    try {
      await api.put(`/bills/${id}/${action}`, { comment: comments[id] });
      setBills(prev => prev.filter(b => b.id !== id));
      message.success(action === 'approve' ? '✓ Bill approved and forwarded to Finance' : 'Bill rejected and employee notified');
    } catch {
      message.error('Action failed. Please try again.');
    } finally {
      setLoading(l => ({ ...l, [id]: false }));
    }
  };

  const openDetail = async (billId) => {
    setDetailModal({ open: true, bill: null, fetching: true });
    try {
      const res = await api.get(`/bills/${billId}`);
      setDetailModal({ open: true, bill: res.data, fetching: false });
    } catch {
      message.error('Could not load bill details.');
      setDetailModal({ open: false, bill: null, fetching: false });
    }
  };

  const closeDetail = () => setDetailModal({ open: false, bill: null, fetching: false });

  const openReceipt = async (billId, fileName) => {
    setReceiptModal({ open: true, url: null, name: fileName, fetching: true });
    try {
      const res = await api.get(`/bills/${billId}/receipt`, { responseType: 'blob' });
      const url = URL.createObjectURL(res.data);
      setReceiptModal({ open: true, url, name: fileName, fetching: false });
    } catch {
      message.error('Could not load receipt document.');
      setReceiptModal({ open: false, url: null, name: null, fetching: false });
    }
  };

  const closeReceipt = () => {
    if (receiptModal.url) URL.revokeObjectURL(receiptModal.url);
    setReceiptModal({ open: false, url: null, name: null, fetching: false });
  };

  const { bill: detailBill } = detailModal;

  return (
    <Space direction="vertical" size="large" style={{ width: '100%' }}>
      <div>
        <Space align="center">
          <Title level={4} style={{ margin: 0 }}>
            {greeting()}, {user?.name}! 👋
          </Title>
          {bills.length > 0 && <Badge count={bills.length} style={{ backgroundColor: '#1890ff' }} />}
        </Space>
        <Text type="secondary">Review and act on your team's reimbursement requests</Text>
      </div>

      {bills.length === 0 ? (
        <Card style={{ borderRadius: 12, border: 'none', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
          <Empty
            image={Empty.PRESENTED_IMAGE_SIMPLE}
            description={<Text type="secondary">All caught up! No bills pending your approval.</Text>}
            style={{ padding: '32px 0' }}
          />
        </Card>
      ) : (
        bills.map(b => (
          <Card
            key={b.id}
            style={{ borderRadius: 12, border: 'none', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}
            styles={{ body: { padding: '20px 24px' } }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
              <Space align="start">
                <div>
                  <Space align="center" wrap style={{ marginBottom: 6 }}>
                    <Text strong style={{ fontSize: 16 }}>{b.title}</Text>
                    <Tag style={{ borderRadius: 4 }}>{b.billType}</Tag>
                    <Tag color="gold" style={{ borderRadius: 12, fontWeight: 500 }}>Submitted</Tag>
                  </Space>
                  <Space>
                    <UserOutlined style={{ color: '#8c8c8c' }} />
                    <Text type="secondary">{b.createdByName}</Text>
                    <Text style={{ color: '#1890ff', fontWeight: 700, fontSize: 18 }}>
                      ₹{Number(b.amount).toLocaleString('en-IN')}
                    </Text>
                  </Space>
                </div>
              </Space>
              <Space>
                {b.receiptFileName ? (
                  <Button
                    size="small"
                    icon={receiptIcon(b.receiptFileName)}
                    onClick={() => openReceipt(b.id, b.receiptFileName)}
                    style={{ color: '#1890ff', borderColor: '#1890ff' }}
                  >
                    View Receipt
                  </Button>
                ) : (
                  <Tag color="default" style={{ borderRadius: 8, fontSize: 11 }}>No Receipt</Tag>
                )}
                <Button
                  size="small"
                  icon={<EyeOutlined />}
                  onClick={() => openDetail(b.id)}
                >
                  View Details
                </Button>
              </Space>
            </div>

            {b.receiptFileName && (
              <div style={{
                background: '#f6ffed', border: '1px solid #b7eb8f', borderRadius: 6,
                padding: '6px 12px', marginBottom: 12, display: 'inline-flex', alignItems: 'center', gap: 8,
              }}>
                <PaperClipOutlined style={{ color: '#52c41a' }} />
                <Text style={{ fontSize: 13, color: '#389e0d' }}>{b.receiptFileName}</Text>
              </div>
            )}

            <Divider style={{ margin: '0 0 16px' }} />

            <div style={{ marginBottom: 14 }}>
              <Space style={{ marginBottom: 6 }}>
                <CommentOutlined style={{ color: '#8c8c8c' }} />
                <Text type="secondary" style={{ fontSize: 13 }}>
                  Add your comment <Text type="danger">*</Text>
                </Text>
              </Space>
              <TextArea
                placeholder="Explain your decision — e.g. 'Approved, expense is business-justified' or 'Rejected, receipt not provided'..."
                value={comments[b.id] || ''}
                onChange={e => setComment(b.id, e.target.value)}
                rows={2}
                style={{ borderRadius: 8 }}
              />
            </div>

            <Row gutter={10}>
              <Col>
                <Button
                  type="primary"
                  icon={<CheckOutlined />}
                  loading={loading[b.id] === 'approve'}
                  disabled={!!loading[b.id]}
                  onClick={() => handleAction(b.id, 'approve')}
                  style={{ background: '#52c41a', borderColor: '#52c41a', borderRadius: 8, fontWeight: 600 }}
                >
                  Approve
                </Button>
              </Col>
              <Col>
                <Button
                  danger
                  icon={<CloseOutlined />}
                  loading={loading[b.id] === 'reject'}
                  disabled={!!loading[b.id]}
                  onClick={() => handleAction(b.id, 'reject')}
                  style={{ borderRadius: 8, fontWeight: 600 }}
                >
                  Reject
                </Button>
              </Col>
            </Row>
          </Card>
        ))
      )}

      {/* ── Bill Detail Modal ── */}
      <Modal
        open={detailModal.open}
        title={detailBill ? <Text strong style={{ fontSize: 16 }}>{detailBill.title}</Text> : 'Bill Details'}
        onCancel={closeDetail}
        footer={null}
        width="70%"
        style={{ top: 24 }}
        styles={{ body: { padding: '24px', maxHeight: '78vh', overflowY: 'auto' } }}
        destroyOnClose
      >
        {detailModal.fetching ? (
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 300 }}>
            <Spin size="large" tip="Loading bill details..." />
          </div>
        ) : detailBill ? (
          <Space direction="vertical" size="middle" style={{ width: '100%' }}>
            <Descriptions column={2} size="small" bordered>
              <Descriptions.Item label="Bill Type">
                <Tag style={{ borderRadius: 4 }}>{detailBill.billType}</Tag>
              </Descriptions.Item>
              <Descriptions.Item label="Amount">
                <Text strong style={{ fontSize: 18, color: '#1890ff' }}>
                  ₹{Number(detailBill.amount).toLocaleString('en-IN')}
                </Text>
              </Descriptions.Item>
              <Descriptions.Item label="Submitted By">
                <Text strong>{detailBill.createdByName}</Text>
              </Descriptions.Item>
              <Descriptions.Item label="Submitted On">
                {detailBill.createdAt ? new Date(detailBill.createdAt).toLocaleString('en-IN') : '—'}
              </Descriptions.Item>
            </Descriptions>

            {detailBill.description && (
              <div style={{ background: '#fafafa', padding: '12px 16px', borderRadius: 8, border: '1px solid #f0f0f0' }}>
                <Text type="secondary" style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: 0.5 }}>Description</Text>
                <p style={{ margin: '6px 0 0', lineHeight: 1.7, color: '#333' }}>{detailBill.description}</p>
              </div>
            )}

            <div>
              <Text type="secondary" style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: 0.5 }}>Receipt Document</Text>
              <div style={{ marginTop: 8 }}>
                {detailBill.receiptFileName ? (
                  <Button
                    icon={receiptIcon(detailBill.receiptFileName)}
                    onClick={() => openReceipt(detailBill.id, detailBill.receiptFileName)}
                    style={{ borderColor: '#1890ff', color: '#1890ff', borderRadius: 8 }}
                  >
                    {detailBill.receiptFileName}
                    <Text type="secondary" style={{ fontSize: 11, marginLeft: 6 }}>Click to view</Text>
                  </Button>
                ) : (
                  <Text type="secondary">No receipt attached</Text>
                )}
              </div>
            </div>

            {detailBill.comments?.length > 0 && (
              <>
                <Divider style={{ margin: '4px 0' }} />
                <div>
                  <Text strong style={{ fontSize: 13 }}>Activity Timeline</Text>
                  <div style={{ marginTop: 12 }}>
                    <Timeline
                      items={detailBill.comments.map(c => {
                        const cfg = ACTION_CONFIG[c.action] || {};
                        return {
                          dot: cfg.icon,
                          children: (
                            <div>
                              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                                <Text strong style={{ fontSize: 13 }}>{c.commentedByName}</Text>
                                <Text type="secondary" style={{ fontSize: 11 }}>
                                  {new Date(c.createdAt).toLocaleString('en-IN')}
                                </Text>
                              </div>
                              <Tag color={cfg.tagColor} style={{ marginBottom: 6, borderRadius: 10 }}>{c.action}</Tag>
                              <div style={{
                                background: '#fafafa', padding: '8px 12px',
                                borderRadius: 8, border: '1px solid #f0f0f0', fontSize: 13, color: '#333',
                              }}>
                                {c.comment}
                              </div>
                            </div>
                          ),
                        };
                      })}
                    />
                  </div>
                </div>
              </>
            )}

            {!detailBill.comments?.length && (
              <div style={{ textAlign: 'center', padding: '12px 0', color: '#bfbfbf' }}>
                <ClockCircleFilled style={{ fontSize: 24, display: 'block', marginBottom: 6 }} />
                <Text type="secondary">No activity yet</Text>
              </div>
            )}
          </Space>
        ) : null}
      </Modal>

      {/* ── Receipt Preview Modal ── */}
      <Modal
        open={receiptModal.open}
        title={
          <Space>
            {receiptIcon(receiptModal.name)}
            <Text strong>{receiptModal.name}</Text>
          </Space>
        }
        onCancel={closeReceipt}
        footer={null}
        width="80%"
        style={{ top: 20 }}
        styles={{ body: { padding: 0, minHeight: 400 } }}
        destroyOnClose
      >
        {receiptModal.fetching ? (
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 400 }}>
            <Spin size="large" tip="Loading document..." />
          </div>
        ) : receiptModal.url && isPdf(receiptModal.name) ? (
          <iframe
            src={receiptModal.url}
            title={receiptModal.name}
            style={{ width: '100%', height: '75vh', border: 'none' }}
          />
        ) : receiptModal.url && isImage(receiptModal.name) ? (
          <div style={{ textAlign: 'center', padding: 16, background: '#f5f5f5' }}>
            <img
              src={receiptModal.url}
              alt={receiptModal.name}
              style={{ maxWidth: '100%', maxHeight: '75vh', objectFit: 'contain', borderRadius: 8 }}
            />
          </div>
        ) : null}
      </Modal>
    </Space>
  );
}
