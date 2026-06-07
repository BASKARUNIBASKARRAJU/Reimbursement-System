import React, { useEffect, useState } from 'react';
import {
  Table, Button, Modal, Form, Input, Select, Space,
  Tag, Popconfirm, Typography, message, Card, Avatar, Row, Col, Alert,
} from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, UserOutlined, MailOutlined } from '@ant-design/icons';
import api from '../api/axiosConfig';
import { useAuth } from '../context/AuthContext';

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

const { Title, Text } = Typography;

const ROLES = ['EMPLOYEE', 'MANAGER', 'FINANCE_MANAGER', 'ADMIN'];

const ROLE_COLOR   = { EMPLOYEE: 'blue', MANAGER: 'orange', FINANCE_MANAGER: 'purple', ADMIN: 'red' };
const AVATAR_COLOR = { EMPLOYEE: '#1890ff', MANAGER: '#fa8c16', FINANCE_MANAGER: '#722ed1', ADMIN: '#f5222d' };

export default function AdminDashboard() {
  const [users, setUsers] = useState([]);
  const [managers, setManagers] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [confirmLoading, setConfirmLoading] = useState(false);
  const [editId, setEditId] = useState(null);
  const [selectedRole, setSelectedRole] = useState('EMPLOYEE');
  const [form] = Form.useForm();
  const { user } = useAuth();

  const fetchAll = () => {
    api.get('/admin/users').then(r => setUsers(r.data));
    api.get('/admin/users/managers').then(r => setManagers(r.data));
  };

  useEffect(() => { fetchAll(); }, []);

  const openCreate = () => {
    form.resetFields();
    form.setFieldValue('role', 'EMPLOYEE');
    setSelectedRole('EMPLOYEE');
    setEditId(null);
    setModalOpen(true);
  };

  const openEdit = (u) => {
    form.setFieldsValue({
      name: u.name,
      email: u.email,
      department: u.department || '',
      role: u.role,
      managerId: u.managerId || null,
    });
    setSelectedRole(u.role);
    setEditId(u.id);
    setModalOpen(true);
  };

  const handleOk = async () => {
    try {
      const values = await form.validateFields();
      setConfirmLoading(true);
      const payload = { ...values, managerId: values.managerId ? parseInt(values.managerId) : null };
      if (editId) await api.put(`/admin/users/${editId}`, payload);
      else await api.post('/admin/users', payload);
      setModalOpen(false);
      fetchAll();
      message.success(editId ? 'User updated successfully' : 'User created successfully');
    } catch (err) {
      if (!err.errorFields) {
        message.error(err.response?.data?.message || 'Failed to save user');
      }
    } finally {
      setConfirmLoading(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/admin/users/${id}`);
      fetchAll();
      message.success('User deleted');
    } catch (err) {
      message.error(err.response?.data?.message || 'Failed to delete user');
    }
  };

  const columns = [
    {
      title: 'User',
      key: 'user',
      render: (_, u) => (
        <Space>
          <Avatar
            style={{ backgroundColor: AVATAR_COLOR[u.role] || '#1890ff', fontWeight: 600 }}
            size={36}
          >
            {u.name?.charAt(0)?.toUpperCase()}
          </Avatar>
          <div>
            <div style={{ fontWeight: 600, lineHeight: 1.3 }}>{u.name}</div>
            <div style={{ fontSize: 12, color: '#8c8c8c' }}>{u.email}</div>
          </div>
        </Space>
      ),
    },
    {
      title: 'Department',
      dataIndex: 'department',
      key: 'department',
      render: v => v || <Text type="secondary">—</Text>,
    },
    {
      title: 'Role',
      dataIndex: 'role',
      key: 'role',
      render: v => (
        <Tag color={ROLE_COLOR[v]} style={{ borderRadius: 12, fontWeight: 600, padding: '1px 10px' }}>
          {v}
        </Tag>
      ),
    },
    {
      title: 'Manager',
      dataIndex: 'managerName',
      key: 'managerName',
      render: v => v || <Text type="secondary">—</Text>,
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_, u) => (
        <Space>
          <Button
            size="small"
            icon={<EditOutlined />}
            onClick={() => openEdit(u)}
          >
            Edit
          </Button>
          <Popconfirm
            title="Delete user"
            description={`Are you sure you want to delete ${u.name}?`}
            onConfirm={() => handleDelete(u.id)}
            okText="Delete"
            okButtonProps={{ danger: true }}
            cancelText="Cancel"
          >
            <Button size="small" danger icon={<DeleteOutlined />}>Delete</Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <Space direction="vertical" size="large" style={{ width: '100%' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <Title level={4} style={{ margin: 0 }}>
            {greeting()}, {user?.name}! 👋
          </Title>
          <Text type="secondary">Create and manage user accounts and role assignments</Text>
        </div>
        <Button type="primary" icon={<PlusOutlined />} size="large" onClick={openCreate}>
          Create User
        </Button>
      </div>

      <Card style={{ borderRadius: 12, border: 'none', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}
        styles={{ body: { padding: 0 } }}>
        <Table
          columns={columns}
          dataSource={users}
          rowKey="id"
          pagination={{ hideOnSinglePage: true, style: { padding: '12px 24px' } }}
          style={{ borderRadius: 12 }}
        />
      </Card>

      <Modal
        title={
          <Space>
            <UserOutlined />
            <span>{editId ? 'Edit User' : 'Create New User'}</span>
          </Space>
        }
        open={modalOpen}
        onOk={handleOk}
        onCancel={() => setModalOpen(false)}
        confirmLoading={confirmLoading}
        okText={editId ? 'Update User' : 'Create User'}
        width={560}
        destroyOnClose
      >
        <Form form={form} layout="vertical" style={{ marginTop: 16 }} requiredMark="optional">
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item label="Full Name" name="name" rules={[{ required: true, message: 'Name is required' }]}>
                <Input placeholder="John Doe" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item label="Email" name="email"
                rules={[{ required: true, type: 'email', message: 'Valid email required' }]}>
                <Input placeholder="john@company.com" />
              </Form.Item>
            </Col>
            {!editId && (
              <Col span={24}>
                <Alert
                  type="info"
                  showIcon
                  icon={<MailOutlined />}
                  message="A secure password will be auto-generated and emailed to the user."
                  style={{ marginBottom: 16, borderRadius: 8 }}
                />
              </Col>
            )}
            <Col span={12}>
              <Form.Item label="Department" name="department">
                <Input placeholder="e.g. Engineering, Finance..." />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item label="Role" name="role" initialValue="EMPLOYEE" rules={[{ required: true }]}>
                <Select onChange={v => setSelectedRole(v)}>
                  {ROLES.map(r => (
                    <Select.Option key={r} value={r}>
                      <Tag color={ROLE_COLOR[r]} style={{ borderRadius: 8 }}>{r}</Tag>
                    </Select.Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
            {selectedRole === 'EMPLOYEE' && (
              <Col span={12}>
                <Form.Item label="Assign Manager" name="managerId">
                  <Select allowClear placeholder="Select a manager...">
                    {managers.map(m => (
                      <Select.Option key={m.id} value={m.id}>
                        {m.name} {m.department ? `(${m.department})` : ''}
                      </Select.Option>
                    ))}
                  </Select>
                </Form.Item>
              </Col>
            )}
          </Row>
        </Form>
      </Modal>
    </Space>
  );
}
