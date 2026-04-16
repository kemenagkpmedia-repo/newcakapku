import React, { useState, useEffect } from 'react';
import { api } from '@/src/lib/api';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { Plus, Loader2, Calendar as CalendarIcon, FileText } from 'lucide-react';
import { format } from 'date-fns';

export function ActivityLog() {
  const [activities, setActivities] = useState<any[]>([]);
  const [skps, setSkps] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form state
  const [date, setDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [selectedSkpId, setSelectedSkpId] = useState('');
  const [selectedSkId, setSelectedSkId] = useState('');
  const [selectedIkskId, setSelectedIkskId] = useState('');
  const [description, setDescription] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [actData, skpData] = await Promise.all([
        api.getActivities(),
        api.getSkps()
      ]);
      setActivities(actData);
      const approvedSkps = skpData.filter((s: any) => s.status === 'approved');
      setSkps(approvedSkps);
      if (approvedSkps.length > 0) setSelectedSkpId(approvedSkps[0].id.toString());
    } catch (error) {
      console.error(error);
      toast.error("Gagal mengambil data.");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSkpId || !selectedSkId || !selectedIkskId || !description) {
      toast.error("Silakan lengkapi semua field.");
      return;
    }

    setIsSubmitting(true);
    try {
      await api.createActivity({
        date: new Date(date).toISOString(),
        skp_id: parseInt(selectedSkpId),
        ik_id: selectedSkId, // Using ik_id field in DB to store SK
        sk_id: selectedIkskId, // Using sk_id field in DB to store IKSK
        description
      });
      toast.success("Aktivitas berhasil dicatat!");
      setDescription('');
      fetchData();
    } catch (error) {
      console.error(error);
      toast.error("Gagal mencatat aktivitas.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const currentSkp = skps.find(s => s.id.toString() === selectedSkpId);
  const skOptions = currentSkp?.rhk?.filter((r: any) => r.type === 'SK') || [];
  const ikskOptions = currentSkp?.rhk?.filter((r: any) => r.type === 'IKSK' && r.parentId === selectedSkId) || [];

  if (loading) {
    return <div className="flex items-center justify-center h-64"><Loader2 className="animate-spin h-8 w-8 text-emerald-600" /></div>;
  }

  return (
    <div className="grid gap-6 md:grid-cols-12">
      <div className="md:col-span-4 space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Catat Aktivitas Baru</CardTitle>
            <CardDescription>Input pekerjaan harian Anda berdasarkan SKP.</CardDescription>
          </CardHeader>
          <CardContent>
            {skps.length === 0 ? (
              <div className="text-center p-4 bg-amber-50 rounded-lg border border-amber-200">
                <p className="text-sm text-amber-800">Anda belum memiliki SKP yang disetujui. Silakan ajukan SKP terlebih dahulu.</p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Tanggal</label>
                  <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
                </div>
                
                <div className="space-y-2">
                  <label className="text-sm font-medium">Pilih SK (Sasaran Kinerja)</label>
                  <Select value={selectedSkId} onValueChange={setSelectedSkId}>
                    <SelectTrigger>
                      <SelectValue placeholder="Pilih Sasaran Kinerja" />
                    </SelectTrigger>
                    <SelectContent>
                      {skOptions.map((sk: any) => (
                        <SelectItem key={sk.id} value={sk.id}>{sk.title}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Pilih IKSK (Indikator)</label>
                  <Select value={selectedIkskId} onValueChange={setSelectedIkskId} disabled={!selectedSkId}>
                    <SelectTrigger>
                      <SelectValue placeholder="Pilih Indikator Kinerja" />
                    </SelectTrigger>
                    <SelectContent>
                      {ikskOptions.map((iksk: any) => (
                        <SelectItem key={iksk.id} value={iksk.id}>{iksk.title}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Deskripsi Pekerjaan</label>
                  <Textarea 
                    placeholder="Apa yang Anda kerjakan hari ini?" 
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                  />
                </div>

                <Button type="submit" className="w-full bg-emerald-600 hover:bg-emerald-700" disabled={isSubmitting}>
                  {isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Plus className="mr-2 h-4 w-4" />}
                  Simpan Aktivitas
                </Button>
              </form>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="md:col-span-8">
        <Card>
          <CardHeader>
            <CardTitle>Riwayat Aktivitas</CardTitle>
            <CardDescription>Daftar pekerjaan yang telah Anda catat.</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Tanggal</TableHead>
                  <TableHead>Pekerjaan</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {activities.map((act) => (
                  <TableRow key={act.id}>
                    <TableCell className="whitespace-nowrap font-medium">
                      {format(new Date(act.date), 'dd MMM yyyy')}
                    </TableCell>
                    <TableCell>
                      <p className="text-sm font-medium">{act.description}</p>
                      <p className="text-[10px] text-slate-500 uppercase mt-1">IKSK: {act.sk_id}</p>
                    </TableCell>
                    <TableCell>
                      <Badge variant={act.status === 'approved' ? 'default' : 'secondary'}>
                        {act.status}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
                {activities.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={3} className="text-center py-8 text-slate-400">
                      Belum ada aktivitas yang dicatat.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
