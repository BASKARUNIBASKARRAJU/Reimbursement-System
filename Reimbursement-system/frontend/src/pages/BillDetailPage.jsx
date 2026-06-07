import React, { useEffect, useState } from 'react';
import {
  Card, Descriptions, Tag, Timeline, Typography, Button,
  Spin, Space, Row, Col, Divider, Badge, message, Modal, Popconfirm,
} from 'antd';
import {
  ArrowLeftOutlined, CheckCircleFilled,
  CloseCircleFilled, CreditCardFilled, ClockCircleFilled,
  FilePdfOutlined, FileImageOutlined, FileOutlined, ReloadOutlined,
} from '@ant-design/icons';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/axiosConfig';
import { useAuth } from '../context/AuthContext';

const { Title, Text } = Typography;

const STATUS_CONFIG = {
  SUBMITTED:        { color: 'gold',   label: 'Submitted',         badge: 'warning' },
  MANAGER_APPROVED: { color: 'blue',   label: 'Manager Approved',  badge: 'processing' },
  REJECTED:         { color: 'red',    label: 'Rejected',          badge: 'error' },
  CLOSED:           { color: 'green',  label: 'Closed & Credited', badge: 'success' },
};

const ACTION_CONFIG = {
  APPROVED:    { color: 'success', icon: <CheckCircleFilled style={{ color: '#52c41a' }} />, tagColor: 'green'  },
  CREDITED:    { color: 'success', icon: <CreditCardFilled  style={{ color: '#52c41a' }} />, tagColor: 'green'  },
  REJECTED:    { color: 'error',   icon: <CloseCircleFilled style={{ color: '#f5222d' }} />, tagColor: 'red'    },
  RESUBMITTED: { color: 'warning', icon: <ReloadOutlined    style={{ color: '#fa8c16' }} />, tagColor: 'orange' },
};

function isPdf(name) { return name?.toLowerCase().endsWith('.pdf'); }
function isImage(name) { return /\.(jpg|jpeg|png)$/i.test(name || ''); }

function receiptIcon(fileName) {
  if (!fileName) return <FileOutlined />;
  if (isPdf(fileName)) return <FilePdfOutlined style={{ color: '#f5222d' }} />;
  if (isImage(fileName)) return <FileImageOutlined style={{ color: '#1890ff' }} />;
  return <FileOutlined />;
}

export default function BillDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [bill, setBill] = useState(null);
  const [previewModal, setPreviewModal] = useState({ open: false, url: null, fetching: false });
  const [resubmitting, setResubmitting] = useState(false);

  useEffect(() => {
    api.get(`/bills/${id}`).then(r => setBill(r.data));
  }, [id]);

  const openReceiptPreview = async () => {
    setPreviewModal({ open: true, url: null, fetching: true });
    try {
      const response = await api.get(`/bills/${id}/receipt`, { responseType: 'blob' });
      const url = URL.createObjectURL(response.data);
      setPreviewModal({ open: true, url, fetching: false });
    } catch {
      message.error('Could not load receipt document.');
      setPreviewModal({ open: false, url: null, fetching: false });
    }
  };

  const closePreview = () => {
    if (previewModal.url) URL.revokeObjectURL(previewModal.url);
    setPreviewModal({ open: false, url: null, fetching: false });
  };

  const handleResubmit = async () => {
    setResubmitting(true);
    try {
      const res = await api.put(`/bills/${id}/resubmit`);
      setBill(res.data);
      message.success('Bill resubmitted successfully. Your manager has been notified.');
    } catch (err) {
      message.error(err.response?.data?.message || 'Failed to resubmit bill.');
    } finally {
      setResubmitting(false);
    }
  };

  if (!bill) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}>
        <Spin size="large" tip="Loading bill details..." />
      </div>
    );
  }

  const statusCfg = STATUS_CONFIG[bill.status] || { color: 'default', label: bill.status };

  return (
    <Space direction="vertical" size="large" style={{ width: '100%' }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 16 }}>
        <Button icon={<ArrowLeftOutlined />} onClick={() => navigate(-1)}>Back</Button>
        <div style={{ flex: 1 }}>
          <Space align="center" wrap>
            <Title level={4} style={{ margin: 0 }}>{bill.title}</Title>
            <Tag
              color={statusCfg.color}
              style={{ borderRadius: 12, padding: '2px 14px', fontWeight: 600, fontSize: 13 }}
            >
              <Badge status={statusCfg.badge} style={{ marginRight: 6 }} />
              {statusCfg.label}
            </Tag>
          </Space>
          <Text type="secondary">Bill #{bill.id} · Submitted by {bill.createdByName}</Text>
        </div>
        {bill.status === 'REJECTED' && user?.role === 'EMPLOYEE' && (
          <Popconfirm
            title="Resubmit this bill?"
            description="This will send the bill back to your manager for review."
            onConfirm={handleResubmit}
            okText="Resubmit"
            cancelText="Cancel"
          >
            <Button
              type="primary"
              icon={<ReloadOutlined />}
              loading={resubmitting}
              style={{ background: '#fa8c16', borderColor: '#fa8c16' }}
            >
              Resubmit
            </Button>
          </Popconfirm>
        )}
      </div>

      <Row gutter={20}>
        <Col xs={24} lg={14}>
          <Card
            title={<Text strong>Bill Details</Text>}
            style={{ borderRadius: 12, border: 'none', boxShadow: '0 2px 8px rgba(0,0,0,0.06)', height: '100%' }}
          >
            <Descriptions column={2} size="small">
              <Descriptions.Item label="Bill Type">
                <Tag style={{ borderRadius: 4 }}>{bill.billType}</Tag>
              </Descriptions.Item>
              <Descriptions.Item label="Amount">
                <Text strong style={{ fontSize: 20, color: '#1890ff' }}>
                  ₹{Number(bill.amount).toLocaleString('en-IN')}
                </Text>
              </Descriptions.Item>
              <Descriptions.Item label="Submitted By">
                <Text strong>{bill.createdByName}</Text>
              </Descriptions.Item>
              <Descriptions.Item label="Assigned Manager">
                {bill.assignedToName || <Text type="secondary">—</Text>}
              </Descriptions.Item>
              <Descriptions.Item label="Submitted On">
                {bill.createdAt ? new Date(bill.createdAt).toLocaleString('en-IN') : '—'}
              </Descriptions.Item>
              <Descriptions.Item label="Last Updated">
                {bill.updatedAt ? new Date(bill.updatedAt).toLocaleString('en-IN') : '—'}
              </Descriptions.Item>
            </Descriptions>

            {bill.description && (
              <>
                <Divider style={{ margin: '16px 0' }} />
                <div>
                  <Text type="secondary" style={{ fontSize: 12, textTransform: 'uppercase', letterSpacing: 0.5 }}>
                    Description
                  </Text>
                  <p style={{ margin: '8px 0 0', lineHeight: 1.7, color: '#333' }}>{bill.description}</p>
                </div>
              </>
            )}

            <Divider style={{ margin: '16px 0' }} />
            <div>
              <Text type="secondary" style={{ fontSize: 12, textTransform: 'uppercase', letterSpacing: 0.5 }}>
                Receipt Document
              </Text>
              <div style={{ marginTop: 10 }}>
                {bill.receiptFileName ? (
                  <Button
                    icon={receiptIcon(bill.receiptFileName)}
                    onClick={openReceiptPreview}
                    style={{
                      display: 'inline-flex', alignItems: 'center', gap: 8,
                      borderColor: '#1890ff', color: '#1890ff', borderRadius: 8,
                      padding: '6px 16px', height: 'auto',
                    }}
                  >
                    <span style={{ fontSize: 13 }}>{bill.receiptFileName}</span>
                    <Text type="secondary" style={{ fontSize: 11 }}>Click to view</Text>
                  </Button>
                ) : (
                  <Text type="secondary" style={{ fontSize: 13 }}>No receipt attached</Text>
                )}
              </div>
            </div>
          </Card>
        </Col>

        <Col xs={24} lg={10}>
          <Card
            title={<Text strong>Activity Timeline</Text>}
            style={{ borderRadius: 12, border: 'none', boxShadow: '0 2px 8px rgba(0,0,0,0.06)', height: '100%' }}
          >
            {!bill.comments?.length ? (
              <div style={{ textAlign: 'center', padding: '24px 0', color: '#bfbfbf' }}>
                <ClockCircleFilled style={{ fontSize: 32, display: 'block', marginBottom: 8 }} />
                <Text type="secondary">No activity yet</Text>
              </div>
            ) : (
              <Timeline
                items={bill.comments.map(c => {
                  const cfg = ACTION_CONFIG[c.action] || {};
                  return {
                    dot: cfg.icon,
                    color: cfg.color || 'blue',
                    children: (
                      <div style={{ paddingBottom: 8 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 4, marginBottom: 6 }}>
                          <Text strong style={{ fontSize: 13 }}>{c.commentedByName}</Text>
                          <Text type="secondary" style={{ fontSize: 11 }}>
                            {new Date(c.createdAt).toLocaleString('en-IN')}
                          </Text>
                        </div>
                        <Tag color={cfg.tagColor} style={{ marginBottom: 8, borderRadius: 10 }}>{c.action}</Tag>
                        <div style={{
                          background: '#fafafa', padding: '10px 14px',
                          borderRadius: 8, border: '1px solid #f0f0f0',
                          fontSize: 13, color: '#333', lineHeight: 1.6,
                        }}>
                          {c.comment}
                        </div>
                      </div>
                    ),
                  };
                })}
              />
            )}
          </Card>
        </Col>
      </Row>

      <Modal
        open={previewModal.open}
        title={
          <Space>
            {receiptIcon(bill.receiptFileName)}
            <Text strong>{bill.receiptFileName}</Text>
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
        ) : previewModal.url && isPdf(bill.receiptFileName) ? (
          <iframe
            src={previewModal.url}
            title={bill.receiptFileName}
            style={{ width: '100%', height: '75vh', border: 'none' }}
          />
        ) : previewModal.url && isImage(bill.receiptFileName) ? (
          <div style={{ textAlign: 'center', padding: 16, background: '#f5f5f5' }}>
            <img
              src={previewModal.url}
              alt={bill.receiptFileName}
              style={{ maxWidth: '100%', maxHeight: '75vh', objectFit: 'contain', borderRadius: 8 }}
            />
          </div>
        ) : null}
      </Modal>
    </Space>
  );
}
