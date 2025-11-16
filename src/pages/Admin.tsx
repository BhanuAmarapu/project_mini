import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Layout } from '@/components/Layout';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { CheckCircle, XCircle, FileText, Download } from 'lucide-react';

export default function Admin() {
  const [materials, setMaterials] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    loadPendingMaterials();
  }, []);

  const loadPendingMaterials = async () => {
    const { data } = await supabase
      .from('materials')
      .select(`
        *,
        departments (name, code),
        profiles (full_name, email)
      `)
      .eq('verified', false)
      .order('created_at', { ascending: false });

    if (data) {
      setMaterials(data);
    }

    setLoading(false);
  };

  const handleVerify = async (materialId: string) => {
    const { error } = await supabase
      .from('materials')
      .update({ verified: true })
      .eq('id', materialId);

    if (error) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Failed to verify material',
      });
    } else {
      toast({
        title: 'Material Verified',
        description: 'Material is now visible to all users',
      });
      loadPendingMaterials();
    }
  };

  const handleReject = async (materialId: string) => {
    const { error } = await supabase
      .from('materials')
      .delete()
      .eq('id', materialId);

    if (error) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Failed to reject material',
      });
    } else {
      toast({
        title: 'Material Rejected',
        description: 'Material has been removed',
      });
      loadPendingMaterials();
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
    <ProtectedRoute allowedRoles={['admin']}>
      <Layout>
        <div className="space-y-8">
          <div>
            <h1 className="text-4xl font-bold mb-2">Admin Panel</h1>
            <p className="text-muted-foreground">Review and verify uploaded materials</p>
          </div>

          {materials.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center">
                <FileText className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">No materials pending verification</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-6">
              {materials.map((material) => (
                <Card key={material.id}>
                  <CardHeader>
                    <div className="flex items-center justify-between mb-2">
                      <Badge variant="secondary">
                        {material.departments?.code}
                      </Badge>
                      <Badge variant="outline">{material.material_type}</Badge>
                    </div>
                    <CardTitle>{material.title}</CardTitle>
                    <CardDescription>
                      {material.subject} {material.semester && `• ${material.semester}`}
                      {material.unit && ` • ${material.unit}`}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {material.description && (
                      <p className="text-sm text-muted-foreground">{material.description}</p>
                    )}
                    
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Uploaded by:</span>
                        <span>{material.profiles?.full_name} ({material.profiles?.email})</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">File:</span>
                        <span className="font-mono text-xs">{material.file_name}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Uploaded:</span>
                        <span>{new Date(material.created_at).toLocaleDateString()}</span>
                      </div>
                    </div>

                    <div className="flex gap-2 pt-4">
                      <Button
                        variant="outline"
                        size="sm"
                        asChild
                        className="flex-1"
                      >
                        <a href={material.file_url} target="_blank" rel="noopener noreferrer">
                          <Download className="w-4 h-4 mr-2" />
                          Preview File
                        </a>
                      </Button>
                      <Button
                        size="sm"
                        onClick={() => handleVerify(material.id)}
                        className="flex-1 gap-2"
                      >
                        <CheckCircle className="w-4 h-4" />
                        Verify
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => handleReject(material.id)}
                        className="flex-1 gap-2"
                      >
                        <XCircle className="w-4 h-4" />
                        Reject
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </Layout>
    </ProtectedRoute>
  );
}
