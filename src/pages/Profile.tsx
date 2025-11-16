import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { Layout } from '@/components/Layout';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { User, Mail, Shield, Upload, FileText, CheckCircle, Clock } from 'lucide-react';

export default function Profile() {
  const { user, role } = useAuth();
  const [profile, setProfile] = useState<any>(null);
  const [myMaterials, setMyMaterials] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadProfile();
    loadMyMaterials();
  }, [user]);

  const loadProfile = async () => {
    if (!user) return;

    const { data } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single();

    if (data) {
      setProfile(data);
    }

    setLoading(false);
  };

  const loadMyMaterials = async () => {
    if (!user) return;

    const { data } = await supabase
      .from('materials')
      .select(`
        *,
        departments (name, code)
      `)
      .eq('uploader_id', user.id)
      .order('created_at', { ascending: false });

    if (data) {
      setMyMaterials(data);
    }
  };

  if (loading) {
    return (
      <Layout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        </div>
      </Layout>
    );
  }

  return (
    <ProtectedRoute>
      <Layout>
        <div className="space-y-8 max-w-4xl mx-auto">
          <div>
            <h1 className="text-4xl font-bold mb-2">My Profile</h1>
            <p className="text-muted-foreground">View your account information and uploads</p>
          </div>

          {/* Profile Info */}
          <Card>
            <CardHeader>
              <CardTitle>Account Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-gradient-primary flex items-center justify-center">
                  <User className="w-6 h-6 text-primary-foreground" />
                </div>
                <div>
                  <p className="font-semibold text-lg">{profile?.full_name}</p>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Mail className="w-4 h-4" />
                    {profile?.email}
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t">
                <div className="flex items-center gap-2">
                  <Shield className="w-4 h-4 text-primary" />
                  <span className="text-sm text-muted-foreground">Role:</span>
                  <Badge variant="secondary" className="capitalize">
                    {role === 'cr' ? 'Class Representative' : role}
                  </Badge>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* My Uploads (for CR role) */}
          {role === 'cr' && (
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>My Uploads</CardTitle>
                    <CardDescription>Materials you've uploaded</CardDescription>
                  </div>
                  <Button asChild>
                    <a href="/upload">
                      <Upload className="w-4 h-4 mr-2" />
                      Upload New
                    </a>
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {myMaterials.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    <FileText className="w-12 h-12 mx-auto mb-4 opacity-50" />
                    <p>You haven't uploaded any materials yet</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {myMaterials.map((material) => (
                      <div
                        key={material.id}
                        className="flex items-center justify-between p-4 rounded-lg border"
                      >
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <h4 className="font-semibold">{material.title}</h4>
                            <Badge variant="outline" className="text-xs">
                              {material.departments?.code}
                            </Badge>
                          </div>
                          <p className="text-sm text-muted-foreground">
                            {material.subject} • {material.material_type}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          {material.verified ? (
                            <Badge variant="default" className="gap-1">
                              <CheckCircle className="w-3 h-3" />
                              Verified
                            </Badge>
                          ) : (
                            <Badge variant="secondary" className="gap-1">
                              <Clock className="w-3 h-3" />
                              Pending
                            </Badge>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </div>
      </Layout>
    </ProtectedRoute>
  );
}
