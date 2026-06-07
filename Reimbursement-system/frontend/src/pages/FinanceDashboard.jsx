import React, { useEffect, useState } from 'react';
import { Card, Button, Input, Tag, Typography, Space, Empty, Row, Col, Divider, message, Badge, Statistic } from 'antd';
import { CreditCardOutlined, EyeOutlined, UserOutlined, CommentOutlined, DollarOutlined } from '@ant-design/icons';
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
const { TextArea } = Input;

export default function FinanceDashboard() {
  const [bills, setBills] = useState([]);
  const [comments, setComments] = useState({});
  const [loading, setLoading] = useState({});
  const navigate = useNavigate();
  const { user } = useAuth();

  useEffect(() => {
    api.get('/bills/finance').then(r => setBills(r.data));
  }, []);

  const setComment = (id, val) => setComments(c => ({ ...c, [id]: val }));

  const handleClose = async (id) => {
    if (!comments[id]?.trim()) {
      message.warning('A comment is required before closing the bill.');
      return;
    }
    setLoading(l => ({ ...l, [id]: true }));
    try {
      await api.put(`/bills/${id}/close`, { comment: comments[id] });
      setBills(prev => prev.filter(b => b.id !== id));
      message.success('✓ Amount credited and bill closed successfully');
    } catch {
      message.error('Failed to close bill. Please try again.');
    } finally {
      setLoading(l => ({ ...l, [id]: false }));
    }
  };

  const totalAmount = bills.reduce((sum, b) => sum + (b.amount || 0), 0);

  return (
    <Space direction="vertical" size="large" style={{ width: '100%' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 16 }}>
        <div>
          <Space align="center">
            <Title level={4} style={{ margin: 0 }}>
              {greeting()}, {user?.name}! 👋
            </Title>
            {bills.length > 0 && <Badge count={bills.length} style={{ backgroundColor: '#722ed1' }} />}
          </Space>
          <Text type="secondary">Manager-approved bills awaiting payment processing</Text>
        </div>
        {bills.length > 0 && (
          <Card style={{ borderRadius: 10, border: '1px solid #f0f0f0', padding: 0 }}
            styles={{ body: { padding: '12px 20px' } }}>
            <Statistic
              title={<Text style={{ fontSize: 12, color: '#8c8c8c' }}>Total to Disburse</Text>}
              value={totalAmount}
              prefix={<DollarOutlined style={{ color: '#722ed1' }} />}
              valueStyle={{ color: '#722ed1', fontWeight: 700, fontSize: 22 }}
              formatter={v => `₹${Number(v).toLocaleString('en-IN')}`}
            />
          </Card>
        )}
      </div>

      {bills.length === 0 ? (
        <Card style={{ borderRadius: 12, border: 'none', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
          <Empty
            image={Empty.PRESENTED_IMAGE_SIMPLE}
            description={<Text type="secondary">No bills pending credit. Check back later.</Text>}
            style={{ padding: '32px 0' }}
          />
        </Card>
      ) : (
        bills.map(b => (
          <Card
            key={b.id}
            style={{ borderRadius: 12, border: 'none', boxShadow: '0 2px 8px rgba(0,0,0,0.06)', borderLeft: '4px solid #722ed1' }}
            styles={{ body: { padding: '20px 24px' } }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
              <Space align="start">
                <div>
                  <Space align="center" wrap style={{ marginBottom: 6 }}>
                    <Text strong style={{ fontSize: 16 }}>{b.title}</Text>
                    <Tag style={{ borderRadius: 4 }}>{b.billType}</Tag>
                    <Tag color="blue" style={{ borderRadius: 12, fontWeight: 500 }}>Manager Approved</Tag>
                  </Space>
                  <Space>
                    <UserOutlined style={{ color: '#8c8c8c' }} />
                    <Text type="secondary">{b.createdByName}</Text>
                    <Text style={{ color: '#52c41a', fontWeight: 700, fontSize: 20 }}>
                      ₹{Number(b.amount).toLocaleString('en-IN')}
                    </Text>
                  </Space>
                </div>
              </Space>
              <Button
                size="small"
                icon={<EyeOutlined />}
                onClick={() => navigate(`/bills/${b.id}`)}
              >
                View Details
              </Button>
            </div>

            <Divider style={{ margin: '0 0 16px' }} />

            <div style={{ marginBottom: 14 }}>
              <Space style={{ marginBottom: 6 }}>
                <CommentOutlined style={{ color: '#8c8c8c' }} />
                <Text type="secondary" style={{ fontSize: 13 }}>
                  Payment note <Text type="danger">*</Text>
                </Text>
              </Space>
              <TextArea
                placeholder="e.g. 'Amount of ₹X credited to employee bank account on DD/MM/YYYY'..."
                value={comments[b.id] || ''}
                onChange={e => setComment(b.id, e.target.value)}
                rows={2}
                style={{ borderRadius: 8 }}
              />
            </div>

            <Button
              type="primary"
              icon={<CreditCardOutlined />}
              loading={loading[b.id]}
              onClick={() => handleClose(b.id)}
              style={{
                background: 'linear-gradient(90deg, #722ed1, #531dab)',
                borderColor: '#722ed1',
                borderRadius: 8,
                fontWeight: 600,
                height: 40,
                paddingInline: 24,
              }}
            >
              Credit & Close Bill
            </Button>
          </Card>
        ))
      )}
    </Space>
  );
}
