import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import { 
  Shield, 
  Users, 
  FileText, 
  Activity,
  Search,
  LogOut,
  Edit,
  Trash2,
  UserPlus,
  Eye,
  Heart,
  Loader2,
} from "lucide-react";
import { useAdminAuth } from "@/hooks/useAdminAuth";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface UserProfile {
  id: string;
  full_name: string | null;
  email: string | null;
  avatar_url: string | null;
  date_of_birth: string | null;
  gender: string | null;
  blood_type: string | null;
  height_cm: number | null;
  weight_kg: number | null;
  created_at: string;
}

interface UserWithCounts extends UserProfile {
  healthHistoryCount: number;
  clinicalReportsCount: number;
  surgeryHistoryCount: number;
}

const AdminDashboard = () => {
  const { isAdmin, loading } = useAdminAuth();
  const { signOut } = useAuth();
  const navigate = useNavigate();
  const [users, setUsers] = useState<UserWithCounts[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [loadingUsers, setLoadingUsers] = useState(true);
  const [selectedUser, setSelectedUser] = useState<UserWithCounts | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [userToDelete, setUserToDelete] = useState<UserWithCounts | null>(null);

  useEffect(() => {
    if (!loading && !isAdmin) {
      toast.error("Access denied. Admin privileges required.");
      navigate('/admin/auth');
    }
  }, [isAdmin, loading, navigate]);

  useEffect(() => {
    const fetchUsers = async () => {
      if (!isAdmin) return;

      try {
        const { data: profiles, error } = await supabase
          .from('profiles')
          .select('*')
          .order('created_at', { ascending: false });

        // Handle RLS denial gracefully - server-side security is the real protection
        if (error) {
          if (error.code === '42501' || error.message?.includes('row-level security')) {
            toast.error('Access denied by server security policy. Admin role may not be properly configured.');
            navigate('/admin/auth');
            return;
          }
          throw error;
        }

        // Fetch counts for each user
        const usersWithCounts = await Promise.all(
          (profiles || []).map(async (profile) => {
            const [healthRes, clinicalRes, surgeryRes] = await Promise.all([
              supabase.from('health_history').select('id', { count: 'exact', head: true }).eq('user_id', profile.id),
              supabase.from('clinical_reports').select('id', { count: 'exact', head: true }).eq('user_id', profile.id),
              supabase.from('surgery_history').select('id', { count: 'exact', head: true }).eq('user_id', profile.id),
            ]);

            return {
              ...profile,
              healthHistoryCount: healthRes.count || 0,
              clinicalReportsCount: clinicalRes.count || 0,
              surgeryHistoryCount: surgeryRes.count || 0,
            };
          })
        );

        setUsers(usersWithCounts);
      } catch (error: any) {
        console.error('Error fetching users:', error);
        // Handle RLS errors specifically
        if (error?.code === '42501' || error?.message?.includes('row-level security')) {
          toast.error('Server denied access. Please verify your admin role.');
          navigate('/admin/auth');
        } else {
          toast.error('Failed to load users');
        }
      } finally {
        setLoadingUsers(false);
      }
    };

    if (isAdmin) {
      fetchUsers();
    }
  }, [isAdmin, navigate]);

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  const handleDeleteUser = async () => {
    if (!userToDelete) return;

    try {
      const { error } = await supabase
        .from('profiles')
        .delete()
        .eq('id', userToDelete.id);

      // Handle RLS denial - server-side security is the real protection
      if (error) {
        if (error.code === '42501' || error.message?.includes('row-level security')) {
          toast.error('Server denied this action. Admin privileges not verified.');
          return;
        }
        throw error;
      }

      setUsers(users.filter(u => u.id !== userToDelete.id));
      toast.success('User deleted successfully');
      setDeleteDialogOpen(false);
      setUserToDelete(null);
    } catch (error: any) {
      console.error('Error deleting user:', error);
      if (error?.code === '42501' || error?.message?.includes('row-level security')) {
        toast.error('Server denied this action. Verify your admin role.');
      } else {
        toast.error('Failed to delete user');
      }
    }
  };

  const filteredUsers = users.filter(user => 
    user.full_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    user.email?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const totalRecords = users.reduce((acc, user) => 
    acc + user.healthHistoryCount + user.clinicalReportsCount + user.surgeryHistoryCount, 0
  );

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!isAdmin) return null;

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="bg-slate-900 text-white">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center">
                <Shield className="w-5 h-5 text-primary" />
              </div>
              <div>
                <h1 className="font-display font-bold text-xl">BodyClone Admin</h1>
                <p className="text-xs text-slate-400">Control Panel</p>
              </div>
            </div>
            <Button 
              variant="ghost" 
              className="text-white hover:bg-slate-800"
              onClick={handleSignOut}
            >
              <LogOut className="w-4 h-4 mr-2" />
              Logout
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {/* Welcome Message */}
        <div className="mb-8">
          <h2 className="text-2xl font-display font-bold text-foreground">Welcome, Admin 👋</h2>
          <p className="text-muted-foreground">Manage users and view health records</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-blue-500/10 flex items-center justify-center">
                  <Users className="w-6 h-6 text-blue-500" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Total Users</p>
                  <p className="text-2xl font-bold">{users.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-rose-500/10 flex items-center justify-center">
                  <Heart className="w-6 h-6 text-rose-500" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Health Records</p>
                  <p className="text-2xl font-bold">{users.reduce((a, u) => a + u.healthHistoryCount, 0)}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-emerald-500/10 flex items-center justify-center">
                  <FileText className="w-6 h-6 text-emerald-500" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Clinical Reports</p>
                  <p className="text-2xl font-bold">{users.reduce((a, u) => a + u.clinicalReportsCount, 0)}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-amber-500/10 flex items-center justify-center">
                  <Activity className="w-6 h-6 text-amber-500" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Total Records</p>
                  <p className="text-2xl font-bold">{totalRecords}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Users Table */}
        <Card>
          <CardHeader>
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <CardTitle className="flex items-center gap-2">
                <Users className="w-5 h-5" />
                Existing Users
              </CardTitle>
              <div className="relative w-full sm:w-72">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Search users..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {loadingUsers ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
              </div>
            ) : filteredUsers.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">
                {searchQuery ? "No users found matching your search" : "No users registered yet"}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>User</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>DOB</TableHead>
                      <TableHead>Blood Type</TableHead>
                      <TableHead className="text-center">Records</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredUsers.map((user) => {
                      const initials = user.full_name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || 'U';
                      const totalUserRecords = user.healthHistoryCount + user.clinicalReportsCount + user.surgeryHistoryCount;
                      
                      return (
                        <TableRow key={user.id}>
                          <TableCell>
                            <div className="flex items-center gap-3">
                              <Avatar className="w-8 h-8">
                                <AvatarImage src={user.avatar_url || ""} />
                                <AvatarFallback className="bg-primary/10 text-primary text-xs">
                                  {initials}
                                </AvatarFallback>
                              </Avatar>
                              <span className="font-medium">{user.full_name || 'Unknown'}</span>
                            </div>
                          </TableCell>
                          <TableCell className="text-muted-foreground">{user.email || '-'}</TableCell>
                          <TableCell>{user.date_of_birth || '-'}</TableCell>
                          <TableCell>
                            {user.blood_type ? (
                              <Badge variant="outline">{user.blood_type}</Badge>
                            ) : '-'}
                          </TableCell>
                          <TableCell className="text-center">
                            <Badge variant="secondary">{totalUserRecords}</Badge>
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex items-center justify-end gap-2">
                              <Dialog>
                                <DialogTrigger asChild>
                                  <Button 
                                    variant="ghost" 
                                    size="icon"
                                    onClick={() => setSelectedUser(user)}
                                  >
                                    <Eye className="w-4 h-4" />
                                  </Button>
                                </DialogTrigger>
                                <DialogContent>
                                  <DialogHeader>
                                    <DialogTitle>User Details</DialogTitle>
                                    <DialogDescription>
                                      View complete user profile information
                                    </DialogDescription>
                                  </DialogHeader>
                                  {selectedUser && (
                                    <div className="space-y-4">
                                      <div className="flex items-center gap-4">
                                        <Avatar className="w-16 h-16">
                                          <AvatarImage src={selectedUser.avatar_url || ""} />
                                          <AvatarFallback className="bg-primary/10 text-primary text-xl">
                                            {selectedUser.full_name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || 'U'}
                                          </AvatarFallback>
                                        </Avatar>
                                        <div>
                                          <h3 className="font-semibold text-lg">{selectedUser.full_name || 'Unknown'}</h3>
                                          <p className="text-muted-foreground">{selectedUser.email}</p>
                                        </div>
                                      </div>
                                      <div className="grid grid-cols-2 gap-4">
                                        <div>
                                          <p className="text-sm text-muted-foreground">Date of Birth</p>
                                          <p className="font-medium">{selectedUser.date_of_birth || '-'}</p>
                                        </div>
                                        <div>
                                          <p className="text-sm text-muted-foreground">Gender</p>
                                          <p className="font-medium">{selectedUser.gender || '-'}</p>
                                        </div>
                                        <div>
                                          <p className="text-sm text-muted-foreground">Blood Type</p>
                                          <p className="font-medium">{selectedUser.blood_type || '-'}</p>
                                        </div>
                                        <div>
                                          <p className="text-sm text-muted-foreground">Height</p>
                                          <p className="font-medium">{selectedUser.height_cm ? `${selectedUser.height_cm} cm` : '-'}</p>
                                        </div>
                                        <div>
                                          <p className="text-sm text-muted-foreground">Weight</p>
                                          <p className="font-medium">{selectedUser.weight_kg ? `${selectedUser.weight_kg} kg` : '-'}</p>
                                        </div>
                                        <div>
                                          <p className="text-sm text-muted-foreground">Registered</p>
                                          <p className="font-medium">{new Date(selectedUser.created_at).toLocaleDateString()}</p>
                                        </div>
                                      </div>
                                      <div className="border-t pt-4">
                                        <h4 className="font-semibold mb-2">Records Summary</h4>
                                        <div className="grid grid-cols-3 gap-2">
                                          <div className="text-center p-2 bg-rose-50 rounded-lg">
                                            <p className="text-lg font-bold text-rose-600">{selectedUser.healthHistoryCount}</p>
                                            <p className="text-xs text-muted-foreground">Health</p>
                                          </div>
                                          <div className="text-center p-2 bg-blue-50 rounded-lg">
                                            <p className="text-lg font-bold text-blue-600">{selectedUser.clinicalReportsCount}</p>
                                            <p className="text-xs text-muted-foreground">Clinical</p>
                                          </div>
                                          <div className="text-center p-2 bg-emerald-50 rounded-lg">
                                            <p className="text-lg font-bold text-emerald-600">{selectedUser.surgeryHistoryCount}</p>
                                            <p className="text-xs text-muted-foreground">Surgery</p>
                                          </div>
                                        </div>
                                      </div>
                                    </div>
                                  )}
                                </DialogContent>
                              </Dialog>
                              
                              <Button 
                                variant="ghost" 
                                size="icon"
                                className="text-destructive hover:text-destructive"
                                onClick={() => {
                                  setUserToDelete(user);
                                  setDeleteDialogOpen(true);
                                }}
                              >
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      </main>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete User</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete {userToDelete?.full_name || 'this user'}? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteDialogOpen(false)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleDeleteUser}>
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminDashboard;
