import React, { useState, useEffect } from 'react';
import { Lock, LogOut, CalendarDays, ShoppingBag, TrendingUp, Clock, CheckCircle, XCircle, Trash2, RefreshCw } from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { toast } from 'sonner';
import axios from 'axios';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const AdminDashboard = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [password, setPassword] = useState('');
  const [reservations, setReservations] = useState([]);
  const [orders, setOrders] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.post(`${API}/admin/login`, { password });
      if (response.data.success) {
        setIsAuthenticated(true);
        toast.success('Login successful');
        fetchData();
      }
    } catch (error) {
      toast.error('Invalid password');
    }
  };

  const fetchData = async () => {
    setLoading(true);
    try {
      const [resRes, ordRes, statsRes] = await Promise.all([
        axios.get(`${API}/admin/reservations`),
        axios.get(`${API}/admin/orders`),
        axios.get(`${API}/admin/stats`)
      ]);
      setReservations(resRes.data.reservations || []);
      setOrders(ordRes.data.orders || []);
      setStats(statsRes.data);
    } catch (error) {
      console.error('Error fetching data:', error);
      toast.error('Failed to fetch data');
    } finally {
      setLoading(false);
    }
  };

  const updateReservationStatus = async (id, status) => {
    try {
      await axios.put(`${API}/admin/reservations/${id}/status`, { status });
      toast.success('Status updated');
      fetchData();
    } catch (error) {
      toast.error('Failed to update status');
    }
  };

  const deleteReservation = async (id) => {
    if (!window.confirm('Are you sure you want to delete this reservation?')) return;
    try {
      await axios.delete(`${API}/admin/reservations/${id}`);
      toast.success('Reservation deleted');
      fetchData();
    } catch (error) {
      toast.error('Failed to delete reservation');
    }
  };

  const updateOrderStatus = async (id, status) => {
    try {
      await axios.put(`${API}/admin/orders/${id}/status`, { status });
      toast.success('Status updated');
      fetchData();
    } catch (error) {
      toast.error('Failed to update status');
    }
  };

  const getStatusBadge = (status) => {
    const colors = {
      pending: 'bg-yellow-100 text-yellow-800',
      confirmed: 'bg-green-100 text-green-800',
      cancelled: 'bg-red-100 text-red-800',
      completed: 'bg-blue-100 text-blue-800',
      preparing: 'bg-purple-100 text-purple-800',
      delivered: 'bg-green-100 text-green-800'
    };
    return (
      <span className={`px-2 py-1 text-xs font-medium ${colors[status] || 'bg-gray-100 text-gray-800'}`}>
        {status}
      </span>
    );
  };

  const getPaymentBadge = (status) => {
    return status === 'paid' ? (
      <span className="px-2 py-1 text-xs font-medium bg-green-100 text-green-800">Paid</span>
    ) : (
      <span className="px-2 py-1 text-xs font-medium bg-red-100 text-red-800">Unpaid</span>
    );
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#F9F9F8] flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          <div className="bg-white border border-[#E5E5E5] p-8">
            <div className="text-center mb-8">
              <div className="w-16 h-16 bg-[#E63946]/10 flex items-center justify-center mx-auto mb-4">
                <Lock className="w-8 h-8 text-[#E63946]" />
              </div>
              <h1 className="font-heading text-2xl font-medium text-[#0F0F0F]">Admin Dashboard</h1>
              <p className="text-[#666666] mt-2">Enter password to access</p>
            </div>
            <form onSubmit={handleLogin}>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="password">Password</Label>
                  <Input
                    id="password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter admin password"
                    data-testid="admin-password"
                    className="mt-1"
                  />
                </div>
                <Button
                  type="submit"
                  data-testid="admin-login-btn"
                  className="w-full bg-[#E63946] hover:bg-[#D62828] text-white"
                >
                  Login
                </Button>
              </div>
            </form>
            <p className="text-center text-sm text-[#666666] mt-6">
              <a href="/" className="text-[#E63946] hover:underline">← Back to website</a>
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F9F9F8]">
      {/* Header */}
      <header className="bg-[#1A1A1A] text-white">
        <div className="container-custom py-4 flex items-center justify-between">
          <div>
            <h1 className="font-heading text-2xl">Umimatsu Admin</h1>
            <p className="text-white/60 text-sm">Manage reservations & orders</p>
          </div>
          <div className="flex items-center gap-4">
            <Button
              onClick={fetchData}
              variant="outline"
              size="sm"
              className="border-white/20 text-white hover:bg-white/10"
              data-testid="refresh-btn"
            >
              <RefreshCw className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
            <Button
              onClick={() => setIsAuthenticated(false)}
              variant="outline"
              size="sm"
              className="border-white/20 text-white hover:bg-white/10"
              data-testid="logout-btn"
            >
              <LogOut className="w-4 h-4 mr-2" />
              Logout
            </Button>
          </div>
        </div>
      </header>

      <main className="container-custom py-8">
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="bg-white border border-[#E5E5E5] mb-8">
            <TabsTrigger value="overview" data-testid="tab-overview">Overview</TabsTrigger>
            <TabsTrigger value="reservations" data-testid="tab-reservations">Reservations</TabsTrigger>
            <TabsTrigger value="orders" data-testid="tab-orders">Orders</TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-[#666666]">Total Reservations</CardTitle>
                  <CalendarDays className="w-5 h-5 text-[#E63946]" />
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-heading font-medium">{stats?.reservations?.total || 0}</div>
                  <p className="text-sm text-[#666666]">{stats?.reservations?.pending || 0} pending</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-[#666666]">Total Orders</CardTitle>
                  <ShoppingBag className="w-5 h-5 text-[#E63946]" />
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-heading font-medium">{stats?.orders?.total || 0}</div>
                  <p className="text-sm text-[#666666]">{stats?.orders?.pending || 0} pending</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-[#666666]">Paid Orders</CardTitle>
                  <CheckCircle className="w-5 h-5 text-green-500" />
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-heading font-medium">{stats?.orders?.paid || 0}</div>
                  <p className="text-sm text-[#666666]">Completed payments</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-[#666666]">Revenue</CardTitle>
                  <TrendingUp className="w-5 h-5 text-[#E63946]" />
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-heading font-medium">₱{(stats?.orders?.revenue || 0).toLocaleString()}</div>
                  <p className="text-sm text-[#666666]">Total revenue</p>
                </CardContent>
              </Card>
            </div>

            {/* Recent Activity */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Recent Reservations</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {reservations.slice(0, 5).map((res) => (
                      <div key={res.id} className="flex items-center justify-between p-3 bg-[#F9F9F8] border border-[#E5E5E5]">
                        <div>
                          <p className="font-medium text-[#0F0F0F]">{res.name}</p>
                          <p className="text-sm text-[#666666]">{res.date} at {res.time} • Party of {res.party_size}</p>
                        </div>
                        {getStatusBadge(res.status)}
                      </div>
                    ))}
                    {reservations.length === 0 && (
                      <p className="text-[#666666] text-center py-4">No reservations yet</p>
                    )}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Recent Orders</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {orders.slice(0, 5).map((order) => (
                      <div key={order.id} className="flex items-center justify-between p-3 bg-[#F9F9F8] border border-[#E5E5E5]">
                        <div>
                          <p className="font-medium text-[#0F0F0F]">{order.name}</p>
                          <p className="text-sm text-[#666666]">₱{order.total?.toLocaleString()} • {order.order_type}</p>
                        </div>
                        <div className="flex gap-2">
                          {getPaymentBadge(order.payment_status)}
                          {getStatusBadge(order.status)}
                        </div>
                      </div>
                    ))}
                    {orders.length === 0 && (
                      <p className="text-[#666666] text-center py-4">No orders yet</p>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Reservations Tab */}
          <TabsContent value="reservations">
            <Card>
              <CardHeader>
                <CardTitle>All Reservations</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-[#E5E5E5]">
                        <th className="text-left p-3 text-sm font-medium text-[#666666]">Name</th>
                        <th className="text-left p-3 text-sm font-medium text-[#666666]">Contact</th>
                        <th className="text-left p-3 text-sm font-medium text-[#666666]">Date & Time</th>
                        <th className="text-left p-3 text-sm font-medium text-[#666666]">Party</th>
                        <th className="text-left p-3 text-sm font-medium text-[#666666]">Status</th>
                        <th className="text-left p-3 text-sm font-medium text-[#666666]">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {reservations.map((res) => (
                        <tr key={res.id} className="border-b border-[#E5E5E5] hover:bg-[#F9F9F8]">
                          <td className="p-3">
                            <p className="font-medium text-[#0F0F0F]">{res.name}</p>
                            {res.special_requests && (
                              <p className="text-xs text-[#666666] mt-1">Note: {res.special_requests}</p>
                            )}
                          </td>
                          <td className="p-3">
                            <p className="text-sm">{res.email}</p>
                            <p className="text-sm text-[#666666]">{res.phone}</p>
                          </td>
                          <td className="p-3">
                            <p className="text-sm">{res.date}</p>
                            <p className="text-sm text-[#666666]">{res.time}</p>
                          </td>
                          <td className="p-3 text-sm">{res.party_size}</td>
                          <td className="p-3">{getStatusBadge(res.status)}</td>
                          <td className="p-3">
                            <div className="flex items-center gap-2">
                              <Select
                                value={res.status}
                                onValueChange={(value) => updateReservationStatus(res.id, value)}
                              >
                                <SelectTrigger className="w-32 h-8 text-xs">
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="pending">Pending</SelectItem>
                                  <SelectItem value="confirmed">Confirmed</SelectItem>
                                  <SelectItem value="cancelled">Cancelled</SelectItem>
                                  <SelectItem value="completed">Completed</SelectItem>
                                </SelectContent>
                              </Select>
                              <Button
                                onClick={() => deleteReservation(res.id)}
                                variant="ghost"
                                size="sm"
                                className="text-red-500 hover:text-red-700 hover:bg-red-50"
                              >
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {reservations.length === 0 && (
                    <p className="text-[#666666] text-center py-8">No reservations yet</p>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Orders Tab */}
          <TabsContent value="orders">
            <Card>
              <CardHeader>
                <CardTitle>All Orders</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-[#E5E5E5]">
                        <th className="text-left p-3 text-sm font-medium text-[#666666]">Customer</th>
                        <th className="text-left p-3 text-sm font-medium text-[#666666]">Items</th>
                        <th className="text-left p-3 text-sm font-medium text-[#666666]">Type</th>
                        <th className="text-left p-3 text-sm font-medium text-[#666666]">Total</th>
                        <th className="text-left p-3 text-sm font-medium text-[#666666]">Payment</th>
                        <th className="text-left p-3 text-sm font-medium text-[#666666]">Status</th>
                        <th className="text-left p-3 text-sm font-medium text-[#666666]">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {orders.map((order) => (
                        <tr key={order.id} className="border-b border-[#E5E5E5] hover:bg-[#F9F9F8]">
                          <td className="p-3">
                            <p className="font-medium text-[#0F0F0F]">{order.name}</p>
                            <p className="text-xs text-[#666666]">{order.phone}</p>
                          </td>
                          <td className="p-3">
                            <div className="text-sm">
                              {order.items?.map((item, i) => (
                                <span key={i}>{item.name} x{item.quantity}{i < order.items.length - 1 ? ', ' : ''}</span>
                              ))}
                            </div>
                          </td>
                          <td className="p-3 text-sm capitalize">{order.order_type}</td>
                          <td className="p-3 text-sm font-medium">₱{order.total?.toLocaleString()}</td>
                          <td className="p-3">
                            <div className="flex flex-col gap-1">
                              {getPaymentBadge(order.payment_status)}
                              {order.payment_method && (
                                <span className="text-xs text-[#666666] capitalize">{order.payment_method}</span>
                              )}
                            </div>
                          </td>
                          <td className="p-3">{getStatusBadge(order.status)}</td>
                          <td className="p-3">
                            <Select
                              value={order.status}
                              onValueChange={(value) => updateOrderStatus(order.id, value)}
                            >
                              <SelectTrigger className="w-32 h-8 text-xs">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="pending">Pending</SelectItem>
                                <SelectItem value="confirmed">Confirmed</SelectItem>
                                <SelectItem value="preparing">Preparing</SelectItem>
                                <SelectItem value="delivered">Delivered</SelectItem>
                                <SelectItem value="cancelled">Cancelled</SelectItem>
                              </SelectContent>
                            </Select>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {orders.length === 0 && (
                    <p className="text-[#666666] text-center py-8">No orders yet</p>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
};

export default AdminDashboard;
