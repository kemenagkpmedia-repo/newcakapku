import React, { useState, useEffect } from 'react';
import { api } from '@/src/lib/api';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogDescription,
  DialogFooter
} from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';
import { Check, X, Eye, Loader2 } from 'lucide-react';

export function ApprovalManager() {
  const [skps, setSkps] = useState<any[]>([]);
  const [selectedSkp, setSelectedSkp] = useState<any>(null);
  const [reviewNote, setReviewNote] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSkps();
  }, []);

  const fetchSkps = async () => {
    setLoading(true);
    try {
      const data = await api.getSkps();
      setSkps(data.filter((s: any) => s.status === 'pending'));
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleReview = async (status: 'approved' | 'rejected') => {
    if (!selectedSkp) return;
    setIsSubmitting(true);
    try {
      await api.updateSkp(selectedSkp.id, status, reviewNote);
      toast.success(`SKP berhasil ${status === 'approved' ? 'disetujui' : 'ditolak'}`);
      setSelectedSkp(null);
      setReviewNote('');
      fetchSkps();
    } catch (error) {
      console.error(error);
      toast.error("Gagal memproses review.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) return <div className="flex justify-center p-8"><Loader2 className="animate-spin" /></div>;

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Persetujuan SKP</CardTitle>
          <CardDescription>Daftar SKP pegawai yang menunggu verifikasi Anda.</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nama Pegawai</TableHead>
                <TableHead>Tahun</TableHead>
                <TableHead>Jumlah RHK</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {skps.map((skp) => (
                <TableRow key={skp.id}>
                  <TableCell className="font-medium">{skp.user_name || 'Pegawai'}</TableCell>
                  <TableCell>{skp.year}</TableCell>
                  <TableCell>{skp.rhk?.length || 0} Poin</TableCell>
                  <TableCell>
                    <Badge variant="secondary">Pending</Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button variant="outline" size="sm" onClick={() => setSelectedSkp(skp)}>
                      <Eye className="mr-2 h-4 w-4" /> Review
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
              {skps.length === 0 && (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-8 text-slate-400">
                    Tidak ada SKP yang menunggu persetujuan.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={!!selectedSkp} onOpenChange={(open) => !open && setSelectedSkp(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Review SKP: {selectedSkp?.user_name}</DialogTitle>
            <DialogDescription>Tinjau rincian Indikator Kinerja dan Sasaran Kinerja.</DialogDescription>
          </DialogHeader>
          
          <div className="max-h-[400px] overflow-y-auto space-y-4 my-4">
            <div className="border rounded-lg divide-y">
              {selectedSkp?.rhk?.map((item: any, i: number) => (
                <div key={i} className="p-3 flex items-center gap-3">
                  <Badge variant={item.type === 'IK' ? 'default' : 'outline'}>{item.type}</Badge>
                  <span className={item.type === 'SK' ? 'ml-4 text-slate-600' : 'font-semibold'}>
                    {item.title}
                  </span>
                </div>
              ))}
            </div>
            
            <div className="space-y-2">
              <label className="text-sm font-medium">Catatan Review (Opsional)</label>
              <Textarea 
                placeholder="Masukkan alasan jika ditolak atau catatan tambahan..." 
                value={reviewNote}
                onChange={(e) => setReviewNote(e.target.value)}
              />
            </div>
          </div>

          <DialogFooter className="gap-2">
            <Button 
              variant="destructive" 
              onClick={() => handleReview('rejected')} 
              disabled={isSubmitting}
            >
              <X className="mr-2 h-4 w-4" /> Tolak
            </Button>
            <Button 
              className="bg-emerald-600 hover:bg-emerald-700" 
              onClick={() => handleReview('approved')} 
              disabled={isSubmitting}
            >
              <Check className="mr-2 h-4 w-4" /> Setujui
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
