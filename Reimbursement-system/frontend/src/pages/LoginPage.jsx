import React, { useState } from 'react';
import { Form, Input, Button, Card, Typography, Alert } from 'antd';
import { UserOutlined, LockOutlined, AuditOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import api from '../api/axiosConfig';
import { useAuth } from '../context/AuthContext';

const { Title, Text } = Typography;

const ROLE_ROUTES = {
  EMPLOYEE: '/dashboard',
  MANAGER: '/manager',
  FINANCE_MANAGER: '/finance',
  ADMIN: '/admin',
};


export default function LoginPage() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [form] = Form.useForm();
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleFinish = async ({ email, password }) => {
    setLoading(true);
    setError('');
    try {
      const res = await api.post('/auth/login', { email, password });
      login(res.data.token, res.data.name, res.data.email, res.data.role, res.data.mustResetPassword);
      navigate(ROLE_ROUTES[res.data.role] || '/login');
    } catch {
      setError('Invalid email or password. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #001529 0%, #003a70 60%, #0050a0 100%)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: 24,
    }}>
      <div style={{ width: '100%', maxWidth: 440 }}>
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div style={{
            width: 72, height: 72, borderRadius: '50%',
            background: 'linear-gradient(135deg, #1890ff, #0050c8)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            margin: '0 auto 16px',
            boxShadow: '0 8px 32px rgba(24,144,255,0.4)',
          }}>
            <AuditOutlined style={{ fontSize: 32, color: '#fff' }} />
          </div>
          <Title level={3} style={{ color: '#fff', margin: 0 }}>Reimbursement System</Title>
          <Text style={{ color: 'rgba(255,255,255,0.65)', fontSize: 14 }}>Sign in to continue</Text>
        </div>

        <Card style={{ borderRadius: 12, boxShadow: '0 20px 60px rgba(0,0,0,0.4)', border: 'none' }}
          styles={{ body: { padding: '32px 36px' } }}>
          {error && <Alert message={error} type="error" showIcon style={{ marginBottom: 20, borderRadius: 8 }} />}

          <Form form={form} layout="vertical" onFinish={handleFinish} size="large" requiredMark={false}>
            <Form.Item name="email" label={<Text strong>Email Address</Text>}
              rules={[{ required: true, type: 'email', message: 'Enter a valid email address' }]}>
              <Input autoComplete="username" prefix={<UserOutlined style={{ color: '#bfbfbf' }} />} placeholder="you@company.com" />
            </Form.Item>
            <Form.Item name="password" label={<Text strong>Password</Text>}
              rules={[{ required: true, message: 'Password is required' }]}>
              <Input.Password autoComplete="current-password" prefix={<LockOutlined style={{ color: '#bfbfbf' }} />} placeholder="Your password" />
            </Form.Item>
            <Form.Item style={{ marginBottom: 8, marginTop: 4 }}>
              <Button type="primary" htmlType="submit" block loading={loading}
                style={{ height: 44, fontSize: 15, fontWeight: 600 }}>
                Sign In
              </Button>
            </Form.Item>
          </Form>
        </Card>
      </div>
    </div>
  );
}
