import React, { useState, useEffect } from 'react';
import { api } from '@/src/lib/api';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Printer, FileDown, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { format } from 'date-fns';

export function ReportGenerator() {
  const [activities, setActivities] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [month, setMonth] = useState(new Date().getMonth().toString());
  const [year, setYear] = useState(new Date().getFullYear().toString());

  const handleGenerate = async () => {
    setLoading(true);
    try {
      const data = await api.getActivities();
      // Filter by month and year
      const filtered = data.filter((a: any) => {
        const d = new Date(a.date);
        return d.getMonth().toString() === month && d.getFullYear().toString() === year;
      });
      setActivities(filtered);
      toast.success(`Berhasil memuat ${filtered.length} aktivitas.`);
    } catch (error) {
      console.error(error);
      toast.error("Gagal memuat data laporan.");
    } finally {
      setLoading(false);
    }
  };

  const months = [
    "Januari", "Februari", "Maret", "April", "Mei", "Juni",
    "Juli", "Agustus", "September", "Oktober", "November", "Desember"
  ];

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      <Card className="print:hidden">
        <CardHeader>
          <CardTitle>Generator Laporan Bulanan</CardTitle>
          <CardDescription>Pilih periode untuk mencetak rekapitulasi kinerja Anda.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-4 items-end">
          <div className="space-y-2">
            <label className="text-sm font-medium">Bulan</label>
            <Select value={month} onValueChange={setMonth}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Pilih Bulan" />
              </SelectTrigger>
              <SelectContent>
                {months.map((m, i) => (
                  <SelectItem key={i} value={i.toString()}>{m}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">Tahun</label>
            <Select value={year} onValueChange={setYear}>
              <SelectTrigger className="w-[120px]">
                <SelectValue placeholder="Pilih Tahun" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="2024">2024</SelectItem>
                <SelectItem value="2025">2025</SelectItem>
                <SelectItem value="2026">2026</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <Button onClick={handleGenerate} disabled={loading} className="bg-emerald-600 hover:bg-emerald-700">
            {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <FileDown className="mr-2 h-4 w-4" />}
            Tampilkan Laporan
          </Button>
          {activities.length > 0 && (
            <Button variant="outline" onClick={handlePrint}>
              <Printer className="mr-2 h-4 w-4" />
              Cetak
            </Button>
          )}
        </CardContent>
      </Card>

      {activities.length > 0 && (
        <Card className="print:shadow-none print:border-none">
          <CardContent className="p-8">
            {/* Header Laporan */}
            <div className="text-center mb-8 border-b-2 border-slate-900 pb-4">
              <h2 className="text-xl font-bold uppercase">Laporan Aktivitas Kinerja Bulanan</h2>
              <h3 className="text-lg font-semibold uppercase">Kementerian Agama Kabupaten Kulon Progo</h3>
              <p className="text-sm">Periode: {months[parseInt(month)]} {year}</p>
            </div>

            <Table className="border">
              <TableHeader>
                <TableRow className="bg-slate-100">
                  <TableHead className="w-[50px] border text-center">No</TableHead>
                  <TableHead className="w-[120px] border">Tanggal</TableHead>
                  <TableHead className="border">Deskripsi Aktivitas</TableHead>
                  <TableHead className="w-[100px] border text-center">Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {activities.map((act, i) => (
                  <TableRow key={act.id}>
                    <TableCell className="border text-center">{i + 1}</TableCell>
                    <TableCell className="border">{format(new Date(act.date), 'dd/MM/yyyy')}</TableCell>
                    <TableCell className="border">
                      <p className="font-medium">{act.description}</p>
                      <p className="text-[10px] text-slate-500 italic">SK: {act.sk_id}</p>
                    </TableCell>
                    <TableCell className="border text-center">
                      <Badge variant="outline" className="text-[10px] uppercase">{act.status}</Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>

            {/* Footer Tanda Tangan */}
            <div className="mt-12 grid grid-cols-2 gap-8 text-center">
              <div>
                <p className="text-sm mb-16">Mengetahui,<br />Kepala Satker</p>
                <p className="font-bold underline">( ........................................ )</p>
                <p className="text-xs">NIP. ........................................</p>
              </div>
              <div>
                <p className="text-sm mb-16">Kulon Progo, {format(new Date(), 'dd MMMM yyyy')}<br />Pegawai Yang Bersangkutan</p>
                <p className="font-bold underline">( ........................................ )</p>
                <p className="text-xs">NIP. ........................................</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
