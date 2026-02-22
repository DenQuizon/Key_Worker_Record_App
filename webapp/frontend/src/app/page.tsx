'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Label } from '@/components/ui/label';

export default function DashboardPage() {
  const { user, loading, logout } = useAuth();
  const router = useRouter();
  const [serviceUsers, setServiceUsers] = useState<any[]>([]);
  const [selectedUser, setSelectedUser] = useState<string>('');
  const [selectedMonth, setSelectedMonth] = useState<string>('');
  const [selectedYear, setSelectedYear] = useState<string>('');

  const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 10 }, (_, i) => (currentYear + 1 - i).toString());

  useEffect(() => {
    if (!loading && !user) return;

    // Set defaults
    const now = new Date();
    setSelectedMonth(months[now.getMonth()]);
    setSelectedYear(now.getFullYear().toString());

    // Fetch users
    api.get('/service-users')
      .then(res => {
        setServiceUsers(res.data);
        if (res.data.length > 0) setSelectedUser(res.data[0].id.toString());
      })
      .catch(err => console.error(err));
  }, [loading, user]);

  const handleStart = () => {
    if (!selectedUser || !selectedMonth || !selectedYear) return;
    router.push(`/forms/${selectedUser}/${selectedMonth}/${selectedYear}`);
  };

  const handleManageUsers = () => {
    // TODO: Implement user management
    alert("User Management is not yet implemented in this web version.");
  };

  if (loading || !user) {
    return <div className="flex h-screen items-center justify-center">Loading...</div>;
  }

  return (
    <div className="container mx-auto py-10">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">Alyson House Records</h1>
        <div className="flex gap-4">
          <span className="text-slate-600 self-center">Welcome, {user.username}</span>
          <Button variant="outline" onClick={() => void logout()}>Logout</Button>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <Card className="col-span-2">
          <CardHeader>
            <CardTitle>View / Create Monthly Form</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label>Select Service User</Label>
              <select
                className="flex h-10 w-full rounded-md border border-slate-300 bg-transparent px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-400"
                value={selectedUser}
                onChange={(e) => setSelectedUser(e.target.value)}
              >
                {serviceUsers.length === 0 && <option>No users found</option>}
                {serviceUsers.map(u => (
                  <option key={u.id} value={u.id}>{u.name}</option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Select Month</Label>
                <select
                  className="flex h-10 w-full rounded-md border border-slate-300 bg-transparent px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-400"
                  value={selectedMonth}
                  onChange={(e) => setSelectedMonth(e.target.value)}
                >
                  {months.map(m => <option key={m} value={m}>{m}</option>)}
                </select>
              </div>
              <div className="space-y-2">
                <Label>Select Year</Label>
                <select
                  className="flex h-10 w-full rounded-md border border-slate-300 bg-transparent px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-400"
                  value={selectedYear}
                  onChange={(e) => setSelectedYear(e.target.value)}
                >
                  {years.map(y => <option key={y} value={y}>{y}</option>)}
                </select>
              </div>
            </div>

            <Button className="w-full" size="lg" onClick={handleStart}>
              View / Create Form
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Actions</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <Button variant="outline" className="w-full" onClick={handleManageUsers}>Manage Service Users</Button>
            {user.role === 'supervisor' && (
              <>
                <Button variant="outline" className="w-full">Manage App Users</Button>
                <Button variant="outline" className="w-full">View Activity Log</Button>
              </>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
