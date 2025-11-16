import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  Laptop, 
  Radio, 
  Zap, 
  Cog, 
  Building, 
  Layers, 
  Database,
  Search,
  BookOpen,
  FileText,
  Download
} from 'lucide-react';
import { Layout } from '@/components/Layout';
import { ProtectedRoute } from '@/components/ProtectedRoute';

const iconMap: { [key: string]: any } = {
  Laptop,
  Radio,
  Zap,
  Cog,
  Building,
  Layers,
  Database,
};

export default function Index() {
  const [departments, setDepartments] = useState<any[]>([]);
  const [recentMaterials, setRecentMaterials] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    // Load departments
    const { data: depts } = await supabase
      .from('departments')
      .select('*')
      .order('name');

    if (depts) {
      setDepartments(depts);
    }

    // Load recent verified materials
    const { data: materials } = await supabase
      .from('materials')
      .select(`
        *,
        departments (name, code),
        profiles (full_name)
      `)
      .eq('verified', true)
      .order('created_at', { ascending: false })
      .limit(6);

    if (materials) {
      setRecentMaterials(materials);
    }

    setLoading(false);
  };

  const filteredDepartments = departments.filter(dept =>
    dept.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    dept.code.toLowerCase().includes(searchQuery.toLowerCase())
  );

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
        <div className="space-y-8">
          {/* Hero Section */}
          <div className="text-center space-y-4 py-12">
            <h1 className="text-5xl font-bold bg-gradient-primary bg-clip-text text-transparent">
              Academic Resource Center
            </h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Access syllabus, notes, and study materials for all departments
            </p>
          </div>

          {/* Search */}
          <div className="max-w-md mx-auto">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <Input
                placeholder="Search departments..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          {/* Departments Grid */}
          <div>
            <h2 className="text-2xl font-bold mb-6">Departments</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredDepartments.map((dept) => {
                const Icon = iconMap[dept.icon] || BookOpen;
                return (
                  <Card key={dept.id} className="hover:shadow-elegant transition-all duration-300 hover:-translate-y-1">
                    <CardHeader>
                      <div className="w-12 h-12 rounded-lg bg-gradient-primary flex items-center justify-center mb-4">
                        <Icon className="w-6 h-6 text-primary-foreground" />
                      </div>
                      <CardTitle>{dept.name}</CardTitle>
                      <CardDescription className="font-mono text-xs">{dept.code}</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm text-muted-foreground mb-4">{dept.description}</p>
                      <Button asChild className="w-full">
                        <Link to={`/department/${dept.id}`}>View Materials</Link>
                      </Button>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>

          {/* Recent Materials */}
          {recentMaterials.length > 0 && (
            <div>
              <h2 className="text-2xl font-bold mb-6">Recently Added Materials</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {recentMaterials.map((material) => (
                  <Card key={material.id}>
                    <CardHeader>
                      <div className="flex items-center gap-2 mb-2">
                        <FileText className="w-4 h-4 text-primary" />
                        <span className="text-xs font-mono text-muted-foreground">
                          {material.departments?.code}
                        </span>
                      </div>
                      <CardTitle className="text-lg">{material.title}</CardTitle>
                      <CardDescription>
                        {material.subject} {material.semester && `• ${material.semester}`}
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-muted-foreground">
                          By {material.profiles?.full_name}
                        </span>
                        <Button size="sm" variant="outline" asChild>
                          <a href={material.file_url} target="_blank" rel="noopener noreferrer">
                            <Download className="w-4 h-4 mr-2" />
                            Download
                          </a>
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}
        </div>
      </Layout>
    </ProtectedRoute>
  );
}
