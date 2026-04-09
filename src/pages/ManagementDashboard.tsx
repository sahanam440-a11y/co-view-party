import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle, XCircle, Clock, LogOut, Users, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { MoonlightBackground } from '@/components/MoonlightBackground';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

interface AccessRequest {
  id: string;
  name: string;
  session_id: string;
  status: string;
  created_at: string;
  reviewed_at: string | null;
}

const ManagementDashboard = () => {
  const navigate = useNavigate();
  const [requests, setRequests] = useState<AccessRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  useEffect(() => {
    if (sessionStorage.getItem('mgmt_auth') !== 'true') {
      navigate('/management');
      return;
    }
    fetchRequests();

    const channel = supabase
      .channel('access-requests-mgmt')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'access_requests' }, () => {
        fetchRequests();
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [navigate]);

  const fetchRequests = async () => {
    const { data, error } = await supabase
      .from('access_requests')
      .select('*')
      .order('created_at', { ascending: false });

    if (!error && data) setRequests(data as AccessRequest[]);
    setLoading(false);
  };

  const handleAction = async (id: string, status: 'approved' | 'denied') => {
    setActionLoading(id);
    const { error } = await supabase
      .from('access_requests')
      .update({ status, reviewed_at: new Date().toISOString() })
      .eq('id', id);

    if (error) {
      toast.error('Failed to update request');
    } else {
      toast.success(`Request ${status}`);
      fetchRequests();
    }
    setActionLoading(null);
  };

  const handleLogout = () => {
    sessionStorage.removeItem('mgmt_auth');
    navigate('/management');
  };

  const pending = requests.filter(r => r.status === 'pending');
  const approved = requests.filter(r => r.status === 'approved');
  const denied = requests.filter(r => r.status === 'denied');

  return (
    <div className="min-h-screen relative overflow-hidden">
      <MoonlightBackground />
      <div className="relative z-10 container mx-auto px-4 py-8">
        <div className="max-w-3xl mx-auto">
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-2xl font-bold text-foreground">Management Dashboard</h1>
              <p className="text-sm text-muted-foreground mt-1">Manage user access requests</p>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={fetchRequests}>
                <RefreshCw className="h-4 w-4 mr-1" /> Refresh
              </Button>
              <Button variant="ghost" size="sm" onClick={handleLogout}>
                <LogOut className="h-4 w-4 mr-1" /> Logout
              </Button>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-4 mb-8">
            <div className="bg-card/60 backdrop-blur-lg border border-amber-500/20 rounded-xl p-4 text-center">
              <Clock className="h-5 w-5 text-amber-500 mx-auto mb-1" />
              <p className="text-2xl font-bold text-foreground">{pending.length}</p>
              <p className="text-xs text-muted-foreground">Pending</p>
            </div>
            <div className="bg-card/60 backdrop-blur-lg border border-green-500/20 rounded-xl p-4 text-center">
              <CheckCircle className="h-5 w-5 text-green-500 mx-auto mb-1" />
              <p className="text-2xl font-bold text-foreground">{approved.length}</p>
              <p className="text-xs text-muted-foreground">Approved</p>
            </div>
            <div className="bg-card/60 backdrop-blur-lg border border-red-500/20 rounded-xl p-4 text-center">
              <XCircle className="h-5 w-5 text-red-500 mx-auto mb-1" />
              <p className="text-2xl font-bold text-foreground">{denied.length}</p>
              <p className="text-xs text-muted-foreground">Denied</p>
            </div>
          </div>

          {loading ? (
            <div className="text-center py-12 text-muted-foreground">Loading requests…</div>
          ) : requests.length === 0 ? (
            <div className="text-center py-12">
              <Users className="h-12 w-12 text-muted-foreground/30 mx-auto mb-3" />
              <p className="text-muted-foreground">No access requests yet</p>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Pending */}
              {pending.length > 0 && (
                <div>
                  <h2 className="text-sm font-semibold text-amber-500 uppercase tracking-wider mb-3 flex items-center gap-2">
                    <Clock className="h-4 w-4" /> Pending Requests
                  </h2>
                  <div className="space-y-2">
                    {pending.map((req) => (
                      <RequestCard key={req.id} request={req} onAction={handleAction} actionLoading={actionLoading} />
                    ))}
                  </div>
                </div>
              )}

              {/* Approved */}
              {approved.length > 0 && (
                <div>
                  <h2 className="text-sm font-semibold text-green-500 uppercase tracking-wider mb-3 flex items-center gap-2">
                    <CheckCircle className="h-4 w-4" /> Approved
                  </h2>
                  <div className="space-y-2">
                    {approved.map((req) => (
                      <RequestCard key={req.id} request={req} onAction={handleAction} actionLoading={actionLoading} />
                    ))}
                  </div>
                </div>
              )}

              {/* Denied */}
              {denied.length > 0 && (
                <div>
                  <h2 className="text-sm font-semibold text-red-500 uppercase tracking-wider mb-3 flex items-center gap-2">
                    <XCircle className="h-4 w-4" /> Denied
                  </h2>
                  <div className="space-y-2">
                    {denied.map((req) => (
                      <RequestCard key={req.id} request={req} onAction={handleAction} actionLoading={actionLoading} />
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const RequestCard = ({
  request,
  onAction,
  actionLoading,
}: {
  request: AccessRequest;
  onAction: (id: string, status: 'approved' | 'denied') => void;
  actionLoading: string | null;
}) => {
  const timeAgo = new Date(request.created_at).toLocaleString();
  const isLoading = actionLoading === request.id;

  return (
    <div className={cn(
      'flex items-center justify-between gap-4 p-4 rounded-xl',
      'bg-card/60 backdrop-blur-lg border border-border/30',
      'transition-all duration-300'
    )}>
      <div className="min-w-0">
        <p className="font-medium text-foreground truncate">{request.name}</p>
        <p className="text-xs text-muted-foreground">{timeAgo}</p>
      </div>
      <div className="flex items-center gap-2 flex-shrink-0">
        {request.status === 'pending' ? (
          <>
            <Button
              size="sm"
              onClick={() => onAction(request.id, 'approved')}
              disabled={isLoading}
              className="bg-green-600 hover:bg-green-700 text-white rounded-lg text-xs h-8 px-3"
            >
              <CheckCircle className="h-3 w-3 mr-1" /> Approve
            </Button>
            <Button
              size="sm"
              variant="destructive"
              onClick={() => onAction(request.id, 'denied')}
              disabled={isLoading}
              className="rounded-lg text-xs h-8 px-3"
            >
              <XCircle className="h-3 w-3 mr-1" /> Deny
            </Button>
          </>
        ) : (
          <div className="flex items-center gap-2">
            <span className={cn(
              'text-xs font-medium px-2 py-1 rounded-full',
              request.status === 'approved' ? 'bg-green-500/10 text-green-500' : 'bg-red-500/10 text-red-500'
            )}>
              {request.status === 'approved' ? 'Approved' : 'Denied'}
            </span>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => onAction(request.id, request.status === 'approved' ? 'denied' : 'approved')}
              disabled={isLoading}
              className="text-xs h-8"
            >
              Revoke
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

export default ManagementDashboard;
