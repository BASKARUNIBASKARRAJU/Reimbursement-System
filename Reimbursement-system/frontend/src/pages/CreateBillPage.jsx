import React, { useState, useRef } from 'react';
import { Form, Input, InputNumber, Select, Button, Card, Typography, Space, Alert, Row, Col, message } from 'antd';
import { ArrowLeftOutlined, SendOutlined, PaperClipOutlined, CloseCircleOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import api from '../api/axiosConfig';

const { Title, Text } = Typography;
const { TextArea } = Input;

const BILL_TYPES = [
  { value: 'TRAVEL',        label: '✈️  Travel' },
  { value: 'FOOD',          label: '🍽️  Food & Dining' },
  { value: 'ACCOMMODATION', label: '🏨  Accommodation' },
  { value: 'MEDICAL',       label: '🏥  Medical' },
  { value: 'EQUIPMENT',     label: '💻  Equipment' },
];

export default function CreateBillPage() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [form] = Form.useForm();
  const fileInputRef = useRef(null);
  const navigate = useNavigate();

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const allowed = ['application/pdf', 'image/jpeg', 'image/png', 'image/jpg'];
    if (!allowed.includes(file.type) && !file.name.match(/\.(pdf|jpg|jpeg|png)$/i)) {
      setError('Only PDF, JPG, and PNG files are allowed.');
      e.target.value = '';
      return;
    }
    if (file.size / 1024 / 1024 > 10) {
      setError('File must be smaller than 10 MB.');
      e.target.value = '';
      return;
    }
    setError('');
    setSelectedFile(file);
  };

  const handleFinish = async (values) => {
    setLoading(true);
    setError('');
    try {
      const res = await api.post('/bills', values);
      const billId = res.data.id;
      if (selectedFile) {
        const formData = new FormData();
        formData.append('file', selectedFile);
        await api.post(`/bills/${billId}/receipt`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
      }
      message.success('Bill submitted successfully!');
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit bill. Make sure you have a manager assigned.');
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: 720, margin: '0 auto' }}>
      <div style={{ marginBottom: 24, display: 'flex', alignItems: 'center', gap: 12 }}>
        <Button icon={<ArrowLeftOutlined />} onClick={() => navigate('/dashboard')}>
          Back
        </Button>
        <div>
          <Title level={4} style={{ margin: 0 }}>Submit New Reimbursement Bill</Title>
          <Text type="secondary">Fill in the details of your expense</Text>
        </div>
      </div>

      <Card style={{ borderRadius: 12, border: 'none', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}
        styles={{ body: { padding: '32px 36px' } }}>
        {error && <Alert message={error} type="error" showIcon style={{ marginBottom: 24, borderRadius: 8 }} />}

        <Form form={form} layout="vertical" onFinish={handleFinish} size="large" requiredMark="optional">
          <Form.Item
            label={<Text strong>Bill Title</Text>}
            name="title"
            rules={[{ required: true, message: 'Please enter a title for this bill' }]}
          >
            <Input placeholder="e.g. Team offsite travel, Client dinner, Medical checkup..." />
          </Form.Item>

          <Row gutter={20}>
            <Col span={12}>
              <Form.Item
                label={<Text strong>Amount (₹)</Text>}
                name="amount"
                rules={[
                  { required: true, message: 'Amount is required' },
                  { type: 'number', min: 1, message: 'Amount must be greater than 0' },
                  { type: 'number', max: 1000000, message: 'Amount cannot exceed ₹10,00,000' },
                ]}
              >
                <InputNumber
                  prefix="₹"
                  min={1}
                  precision={2}
                  style={{ width: '100%' }}
                  placeholder="0.00"
                  formatter={v => `${v}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                  parser={v => v.replace(/,/g, '')}
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                label={<Text strong>Bill Type</Text>}
                name="billType"
                initialValue="TRAVEL"
                rules={[{ required: true }]}
              >
                <Select>
                  {BILL_TYPES.map(t => (
                    <Select.Option key={t.value} value={t.value}>{t.label}</Select.Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <Form.Item label={<Text strong>Description</Text>} name="description">
            <TextArea
              rows={4}
              placeholder="Provide additional details about this expense — purpose, vendor, dates, etc."
              style={{ resize: 'vertical' }}
            />
          </Form.Item>

          {/* Receipt Upload */}
          <Form.Item label={<Text strong>Receipt Document <Text type="secondary" style={{ fontSize: 12, fontWeight: 400 }}>(Optional — PDF, JPG, PNG, max 10 MB)</Text></Text>}>
            <input
              type="file"
              ref={fileInputRef}
              accept=".pdf,.jpg,.jpeg,.png"
              onChange={handleFileChange}
              style={{ display: 'none' }}
            />
            {!selectedFile ? (
              <div
                onClick={() => fileInputRef.current.click()}
                style={{
                  border: '2px dashed #d9d9d9', borderRadius: 8, padding: '20px 24px',
                  textAlign: 'center', cursor: 'pointer', background: '#fafafa',
                  transition: 'border-color 0.2s',
                }}
                onMouseEnter={e => e.currentTarget.style.borderColor = '#1890ff'}
                onMouseLeave={e => e.currentTarget.style.borderColor = '#d9d9d9'}
              >
                <PaperClipOutlined style={{ fontSize: 24, color: '#8c8c8c', display: 'block', marginBottom: 8 }} />
                <Text style={{ color: '#595959' }}>Click to attach receipt</Text>
                <br />
                <Text type="secondary" style={{ fontSize: 12 }}>PDF, JPG or PNG up to 10 MB</Text>
              </div>
            ) : (
              <div style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                border: '1px solid #b7eb8f', borderRadius: 8, padding: '12px 16px',
                background: '#f6ffed',
              }}>
                <Space>
                  <PaperClipOutlined style={{ color: '#52c41a', fontSize: 16 }} />
                  <Text style={{ color: '#389e0d', fontWeight: 500 }}>{selectedFile.name}</Text>
                  <Text type="secondary" style={{ fontSize: 12 }}>
                    ({(selectedFile.size / 1024).toFixed(1)} KB)
                  </Text>
                </Space>
                <Button
                  type="text"
                  icon={<CloseCircleOutlined style={{ color: '#ff4d4f' }} />}
                  onClick={() => { setSelectedFile(null); fileInputRef.current.value = ''; }}
                  size="small"
                />
              </div>
            )}
          </Form.Item>

          <div style={{ borderTop: '1px solid #f0f0f0', paddingTop: 24, marginTop: 8 }}>
            <Space>
              <Button type="primary" htmlType="submit" loading={loading} icon={<SendOutlined />} size="large">
                Submit Bill
              </Button>
              <Button size="large" onClick={() => navigate('/dashboard')}>
                Cancel
              </Button>
            </Space>
          </div>
        </Form>
      </Card>
    </div>
  );
}
