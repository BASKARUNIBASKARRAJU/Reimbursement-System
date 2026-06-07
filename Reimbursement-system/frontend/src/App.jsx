import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, useNavigate, useLocation } from 'react-router-dom';
import { Layout, Menu, Avatar, Dropdown, Typography, Space, ConfigProvider, Modal, Form, Input, message } from 'antd';
import {
  DashboardOutlined, PlusCircleOutlined, TeamOutlined,
  BankOutlined, UserOutlined, LogoutOutlined, AuditOutlined,
  CreditCardOutlined, SettingOutlined, LockOutlined,
} from '@ant-design/icons';
import { AuthProvider, useAuth } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import LoginPage from './pages/LoginPage';
import Dashboard from './pages/Dashboard';
import CreateBillPage from './pages/CreateBillPage';
import BillDetailPage from './pages/BillDetailPage';
import ManagerDashboard from './pages/ManagerDashboard';
import FinanceDashboard from './pages/FinanceDashboard';
import AdminDashboard from './pages/AdminDashboard';
import api from './api/axiosConfig';

const { Sider, Header, Content } = Layout;
const { Text } = Typography;

const NAV_ITEMS = {
  EMPLOYEE: [
    { key: '/dashboard', icon: <DashboardOutlined />, label: 'My Requests' },
    { key: '/bills/new', icon: <PlusCircleOutlined />, label: 'New Bill' },
  ],
  MANAGER: [
    { key: '/manager', icon: <TeamOutlined />, label: 'Team Approvals' },
  ],
  FINANCE_MANAGER: [
    { key: '/finance', icon: <CreditCardOutlined />, label: 'Finance Queue' },
  ],
  ADMIN: [
    { key: '/admin', icon: <SettingOutlined />, label: 'User Management' },
  ],
};

const PORTAL_LABEL = {
  EMPLOYEE: 'Employee Portal',
  MANAGER: 'Manager Portal',
  FINANCE_MANAGER: 'Finance Portal',
  ADMIN: 'Admin Portal',
};

const ROLE_HOME = {
  EMPLOYEE: '/dashboard',
  MANAGER: '/manager',
  FINANCE_MANAGER: '/finance',
  ADMIN: '/admin',
};

const AVATAR_BG = {
  EMPLOYEE: '#1890ff',
  MANAGER: '#fa8c16',
  FINANCE_MANAGER: '#722ed1',
  ADMIN: '#f5222d',
};

function ForceResetModal() {
  const { user, clearResetFlag } = useAuth();
  const [form] = Form.useForm();
  const [loading, setLoading] = React.useState(false);

  const handleSubmit = async () => {
    try {
      const { newPassword, confirmPassword } = await form.validateFields();
      if (newPassword !== confirmPassword) {
        form.setFields([{ name: 'confirmPassword', errors: ['Passwords do not match'] }]);
        return;
      }
      setLoading(true);
      await api.put('/auth/reset-password', { newPassword });
      message.success('Password updated successfully. Welcome!');
      clearResetFlag();
    } catch (err) {
      if (!err.errorFields) {
        message.error(err.response?.data?.message || 'Failed to reset password. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      open
      closable={false}
      maskClosable={false}
      keyboard={false}
      title={
        <Space>
          <LockOutlined style={{ color: '#1890ff', fontSize: 18 }} />
          <span>Set Your Password</span>
        </Space>
      }
      okText="Set Password"
      cancelButtonProps={{ style: { display: 'none' } }}
      onOk={handleSubmit}
      confirmLoading={loading}
      width={420}
    >
      <div style={{ marginBottom: 16, padding: '12px 16px', background: '#fff7e6', borderRadius: 8, border: '1px solid #ffe58f' }}>
        <Text style={{ fontSize: 13 }}>
          Welcome, <b>{user?.name}</b>! For security, please set a personal password before continuing.
          Your temporary password will no longer work after this.
        </Text>
      </div>
      <Form form={form} layout="vertical" requiredMark={false}>
        <Form.Item
          label="New Password"
          name="newPassword"
          rules={[
            { required: true, message: 'Please enter a new password' },
            { min: 6, message: 'Password must be at least 6 characters' },
          ]}
        >
          <Input.Password prefix={<LockOutlined style={{ color: '#bfbfbf' }} />} placeholder="Minimum 6 characters" size="large" />
        </Form.Item>
        <Form.Item
          label="Confirm Password"
          name="confirmPassword"
          rules={[{ required: true, message: 'Please confirm your password' }]}
        >
          <Input.Password prefix={<LockOutlined style={{ color: '#bfbfbf' }} />} placeholder="Re-enter your password" size="large" />
        </Form.Item>
      </Form>
    </Modal>
  );
}

function AppLayout() {
  const { user, logout, mustResetPassword } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [collapsed, setCollapsed] = React.useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  if (!user) return null;

  const dropdownItems = {
    items: [
      {
        key: 'user-info',
        label: (
          <div style={{ padding: '4px 0', minWidth: 160 }}>
            <div style={{ fontWeight: 600 }}>{user.name}</div>
            <div style={{ fontSize: 12, color: '#888' }}>{user.email}</div>
          </div>
        ),
        disabled: true,
      },
      { type: 'divider' },
      { key: 'logout', icon: <LogoutOutlined />, label: 'Sign Out', danger: true, onClick: handleLogout },
    ],
  };

  return (
    <Layout style={{ minHeight: '100vh' }}>
      {mustResetPassword && <ForceResetModal />}

      <Sider
        collapsible
        collapsed={collapsed}
        onCollapse={setCollapsed}
        style={{ background: '#001529', boxShadow: '2px 0 8px rgba(0,0,0,0.15)' }}
      >
        <div style={{
          height: 64,
          display: 'flex',
          alignItems: 'center',
          justifyContent: collapsed ? 'center' : 'flex-start',
          padding: collapsed ? 0 : '0 24px',
          background: '#002140',
          borderBottom: '1px solid #003560',
          gap: 10,
        }}>
          <AuditOutlined style={{ color: '#1890ff', fontSize: 22, flexShrink: 0 }} />
          {!collapsed && (
            <Text style={{ color: '#fff', fontWeight: 700, fontSize: 15, whiteSpace: 'nowrap' }}>
              ReimburseApp
            </Text>
          )}
        </div>
        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={[location.pathname]}
          items={NAV_ITEMS[user.role] || []}
          onClick={({ key }) => navigate(key)}
          style={{ background: '#001529', borderRight: 0, marginTop: 8 }}
        />
      </Sider>

      <Layout>
        <Header style={{
          background: '#fff',
          padding: '0 24px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          boxShadow: '0 1px 4px rgba(0,21,41,0.08)',
          position: 'sticky',
          top: 0,
          zIndex: 99,
          height: 64,
        }}>
          <Text strong style={{ fontSize: 16, color: '#001529' }}>
            {PORTAL_LABEL[user.role]}
          </Text>

          <Dropdown menu={dropdownItems} placement="bottomRight" trigger={['click']}>
            <Space style={{ cursor: 'pointer', padding: '4px 8px', borderRadius: 8 }}>
              <Avatar
                style={{ backgroundColor: AVATAR_BG[user.role] || '#1890ff', fontWeight: 600 }}
                size={36}
              >
                {user.name?.charAt(0)?.toUpperCase()}
              </Avatar>
              <div style={{ lineHeight: 1.3 }}>
                <div style={{ fontSize: 13, fontWeight: 600, color: '#001529' }}>{user.name}</div>
                <div style={{ fontSize: 11, color: '#8c8c8c' }}>{user.role}</div>
              </div>
            </Space>
          </Dropdown>
        </Header>

        <Content style={{ margin: 24, minHeight: 'calc(100vh - 112px)' }}>
          <Routes>
            <Route path="/dashboard" element={<ProtectedRoute roles={['EMPLOYEE']}><Dashboard /></ProtectedRoute>} />
            <Route path="/bills/new" element={<ProtectedRoute roles={['EMPLOYEE']}><CreateBillPage /></ProtectedRoute>} />
            <Route path="/bills/:id" element={<ProtectedRoute><BillDetailPage /></ProtectedRoute>} />
            <Route path="/manager" element={<ProtectedRoute roles={['MANAGER']}><ManagerDashboard /></ProtectedRoute>} />
            <Route path="/finance" element={<ProtectedRoute roles={['FINANCE_MANAGER']}><FinanceDashboard /></ProtectedRoute>} />
            <Route path="/admin" element={<ProtectedRoute roles={['ADMIN']}><AdminDashboard /></ProtectedRoute>} />
            <Route path="*" element={<Navigate to={ROLE_HOME[user.role] || '/login'} replace />} />
          </Routes>
        </Content>
      </Layout>
    </Layout>
  );
}

export default function App() {
  return (
    <ConfigProvider theme={{ token: { colorPrimary: '#1890ff', borderRadius: 8 } }}>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/*" element={<ProtectedRoute><AppLayout /></ProtectedRoute>} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ConfigProvider>
  );
}
