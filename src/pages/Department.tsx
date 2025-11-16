import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Layout } from '@/components/Layout';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { Search, Download, FileText, BookOpen, StickyNote } from 'lucide-react';

export default function Department() {
  const { id } = useParams();
  const [department, setDepartment] = useState<any>(null);
  const [materials, setMaterials] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, [id]);

  const loadData = async () => {
    // Load department info
    const { data: dept } = await supabase
      .from('departments')
      .select('*')
      .eq('id', id)
      .single();

    if (dept) {
      setDepartment(dept);
    }

    // Load materials for this department
    const { data: mats } = await supabase
      .from('materials')
      .select(`
        *,
        profiles (full_name)
      `)
      .eq('department_id', id)
      .eq('verified', true)
      .order('created_at', { ascending: false });

    if (mats) {
      setMaterials(mats);
    }

    setLoading(false);
  };

  const filteredMaterials = materials.filter(mat => {
    const matchesSearch = 
      mat.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      mat.subject.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = filterType === 'all' || mat.material_type === filterType;
    return matchesSearch && matchesType;
  });

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'syllabus': return <FileText className="w-4 h-4" />;
      case 'notes': return <StickyNote className="w-4 h-4" />;
      default: return <BookOpen className="w-4 h-4" />;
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

  if (!department) {
    return (
      <Layout>
        <div className="text-center py-12">
          <h2 className="text-2xl font-bold">Department not found</h2>
        </div>
      </Layout>
    );
  }

  return (
    <ProtectedRoute>
      <Layout>
        <div className="space-y-8">
          {/* Header */}
          <div>
            <h1 className="text-4xl font-bold mb-2">{department.name}</h1>
            <p className="text-muted-foreground">{department.description}</p>
          </div>

          {/* Filters */}
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <Input
                placeholder="Search materials..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={filterType} onValueChange={setFilterType}>
              <SelectTrigger className="w-full sm:w-[200px]">
                <SelectValue placeholder="Filter by type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="syllabus">Syllabus</SelectItem>
                <SelectItem value="notes">Notes</SelectItem>
                <SelectItem value="study_material">Study Material</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Materials Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredMaterials.map((material) => (
              <Card key={material.id} className="hover:shadow-elegant transition-all duration-300">
                <CardHeader>
                  <div className="flex items-center justify-between mb-2">
                    <Badge variant="secondary" className="gap-1">
                      {getTypeIcon(material.material_type)}
                      {material.material_type}
                    </Badge>
                    {material.semester && (
                      <span className="text-xs font-mono text-muted-foreground">
                        {material.semester}
                      </span>
                    )}
                  </div>
                  <CardTitle className="text-lg">{material.title}</CardTitle>
                  <CardDescription>{material.subject}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {material.description && (
                    <p className="text-sm text-muted-foreground line-clamp-2">
                      {material.description}
                    </p>
                  )}
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-muted-foreground">
                      By {material.profiles?.full_name}
                    </span>
                    <Button size="sm" asChild>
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

          {filteredMaterials.length === 0 && (
            <div className="text-center py-12">
              <p className="text-muted-foreground">No materials found</p>
            </div>
          )}
        </div>
      </Layout>
    </ProtectedRoute>
  );
}
