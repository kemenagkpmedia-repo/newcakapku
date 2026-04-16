import React, { useMemo, useRef, useState } from 'react';
import { Upload, Loader2, FileText as FileIcon, Plus, Sparkles, Trash2, PencilLine, FileSearch } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { toast } from 'sonner';
import { api } from '@/src/lib/api';

type RhkItem = {
  id: string;
  title: string;
  type: 'SK' | 'IKSK';
  parentId?: string;
  code?: string;
};

const createItemId = (prefix: 'sk' | 'iksk') =>
  `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

export function SKPManager() {
  const [file, setFile] = useState<File | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [rhk, setRhk] = useState<RhkItem[]>([]);
  const [isSaving, setIsSaving] = useState(false);
  const [isManualOpen, setIsManualOpen] = useState(false);
  const [manualSkTitle, setManualSkTitle] = useState('');
  const [manualSkCode, setManualSkCode] = useState('');
  const [manualIkskTitle, setManualIkskTitle] = useState('');
  const [manualIkskCode, setManualIkskCode] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
      if (selectedFile.type !== 'application/pdf') {
        toast.error("Harap unggah file dalam format PDF.");
        return;
      }
      setFile(selectedFile);
    }
  };

  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => {
        const base64String = reader.result as string;
        // Remove the data:application/pdf;base64, prefix
        resolve(base64String.split(',')[1]);
      };
      reader.onerror = error => reject(error);
    });
  };

  const handleAnalyze = async () => {
    if (!file) {
      toast.error("Silakan unggah file SKP (PDF) Anda terlebih dahulu.");
      return;
    }
    setIsAnalyzing(true);
    try {
      const base64Data = await fileToBase64(file);
      const result: RhkItem[] = await api.analyzeSkp(base64Data, file.type);
      setRhk(result);
      if (result.length > 0) {
        toast.success(`${result.length} item SKP berhasil dianalisis.`);
      } else {
        toast.error("Tidak ada data SK/IKSK yang ditemukan dalam dokumen.");
      }
    } catch (error) {
      console.error(error);
      toast.error("Gagal menganalisis SKP. Coba lagi.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const resetManualForm = () => {
    setManualSkTitle('');
    setManualSkCode('');
    setManualIkskTitle('');
    setManualIkskCode('');
  };

  const handleAddManual = () => {
    if (!manualSkTitle.trim() || !manualIkskTitle.trim()) {
      toast.error("Isi Sasaran Kinerja dan Indikator terlebih dahulu.");
      return;
    }

    const skId = createItemId('sk');
    const newItems: RhkItem[] = [
      {
        id: skId,
        title: manualSkTitle.trim(),
        type: 'SK',
        code: manualSkCode.trim() || undefined,
      },
      {
        id: createItemId('iksk'),
        title: manualIkskTitle.trim(),
        type: 'IKSK',
        parentId: skId,
        code: manualIkskCode.trim() || undefined,
      },
    ];

    setRhk((prev) => [...prev, ...newItems]);
    resetManualForm();
    setIsManualOpen(false);
    toast.success("SKP manual berhasil ditambahkan.");
  };

  const handleRemoveGroup = (skId: string) => {
    setRhk((prev) => prev.filter((item) => item.id !== skId && item.parentId !== skId));
  };

  const handleSave = async () => {
    if (rhk.length === 0) return;
    setIsSaving(true);
    try {
      await api.createSkp(new Date().getFullYear(), rhk);
      toast.success("SKP berhasil diajukan untuk persetujuan!");
      setRhk([]);
      setFile(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
    } catch (error) {
      console.error(error);
      toast.error("Gagal menyimpan SKP.");
    } finally {
      setIsSaving(false);
    }
  };

  const groupedRhk = useMemo(() => {
    const skItems = rhk.filter((item) => item.type === 'SK');
    return skItems.map((sk) => ({
      sk,
      iksks: rhk.filter((item) => item.type === 'IKSK' && item.parentId === sk.id),
    }));
  }, [rhk]);

  return (
    <div className="space-y-6">
      <div className="grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
        <Card className="overflow-hidden border-0 bg-[linear-gradient(135deg,#f6fff8_0%,#f2f8ff_45%,#ffffff_100%)] shadow-[0_24px_80px_-32px_rgba(15,23,42,0.35)]">
          <CardHeader className="border-b border-emerald-100/70 bg-white/70 backdrop-blur">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
              <div className="space-y-2">
                <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-white/90 px-3 py-1 text-xs font-semibold text-emerald-700">
                  <Sparkles className="h-3.5 w-3.5" />
                  Manajemen SKP yang lebih rapi
                </div>
                <CardTitle className="text-2xl text-slate-900">Upload PDF atau tambah manual</CardTitle>
                <CardDescription className="max-w-2xl text-sm leading-6 text-slate-600">
                  Sistem akan membaca tabel <span className="font-semibold text-slate-800">RENCANA HASIL KERJA PIMPINAN YANG DIINTERVENSI</span> dan memisahkan SK serta IKSK secara otomatis. Jika perlu, Anda juga bisa menambahkan pasangan SK dan IKSK secara manual lewat popup.
                </CardDescription>
              </div>

              <Button
                onClick={() => setIsManualOpen(true)}
                className="h-11 rounded-xl bg-slate-900 px-5 text-white hover:bg-slate-800"
              >
                <PencilLine className="mr-2 h-4 w-4" />
                Tambah Manual
              </Button>
            </div>
          </CardHeader>

          <CardContent className="space-y-5 p-6">
            <div
              className="relative overflow-hidden rounded-[28px] border border-emerald-200/80 bg-white/85 p-8 text-center shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg"
              onClick={() => fileInputRef.current?.click()}
            >
              <div className="pointer-events-none absolute inset-x-10 top-0 h-24 rounded-full bg-emerald-100/70 blur-3xl" />
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                accept=".pdf"
                className="hidden"
              />

              {file ? (
                <div className="relative flex flex-col items-center gap-3 text-emerald-700">
                  <div className="rounded-2xl bg-emerald-100 p-4 text-emerald-700">
                    <FileIcon className="h-9 w-9" />
                  </div>
                  <div className="space-y-1">
                    <p className="font-semibold text-slate-900">{file.name}</p>
                    <p className="text-xs text-slate-500">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                  </div>
                  <Badge variant="outline" className="border-emerald-200 bg-emerald-50 text-emerald-700">
                    Siap dianalisis
                  </Badge>
                </div>
              ) : (
                <div className="relative flex flex-col items-center gap-3 text-slate-500">
                  <div className="rounded-2xl bg-emerald-100 p-4 text-emerald-700">
                    <Upload className="h-9 w-9" />
                  </div>
                  <div className="space-y-1">
                    <p className="font-semibold text-slate-900">Klik untuk memilih file PDF SKP</p>
                    <p className="text-sm text-slate-500">Format PDF, maksimal 10MB, dianalisis langsung dari isi tabel SKP.</p>
                  </div>
                </div>
              )}
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl border border-slate-200 bg-white/90 p-4">
                <p className="text-sm font-semibold text-slate-900">Yang dibaca otomatis</p>
                <p className="mt-1 text-sm leading-6 text-slate-600">
                  Teks sebelum <span className="font-medium text-slate-800">(SK.x)</span> menjadi judul SK, dan teks setelah label indikator sampai <span className="font-medium text-slate-800">(IKSK.x)</span> menjadi judul IKSK.
                </p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white/90 p-4">
                <p className="text-sm font-semibold text-slate-900">Tambah manual</p>
                <p className="mt-1 text-sm leading-6 text-slate-600">
                  Gunakan popup jika ingin menambahkan pasangan SK dan IKSK secara cepat tanpa upload file.
                </p>
              </div>
            </div>

            <Button
              onClick={handleAnalyze}
              disabled={isAnalyzing || !file}
              className="h-12 w-full rounded-xl bg-emerald-600 text-base hover:bg-emerald-700"
            >
              {isAnalyzing ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : <FileSearch className="mr-2 h-5 w-5" />}
              Analisis PDF SKP
            </Button>
          </CardContent>
        </Card>

        <Card className="border-slate-200 bg-white/95 shadow-[0_24px_70px_-36px_rgba(15,23,42,0.35)]">
          <CardHeader>
            <div className="flex items-center justify-between gap-3">
              <div>
                <CardTitle className="text-xl text-slate-900">Preview SKP</CardTitle>
                <CardDescription>Periksa hasil analisis atau item manual sebelum diajukan.</CardDescription>
              </div>
              <Badge variant="outline" className="rounded-full px-3 py-1 text-xs">
                {groupedRhk.length} pasangan
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {groupedRhk.length > 0 ? (
              <>
                <ScrollArea className="h-[480px] pr-3">
                  <div className="space-y-4">
                    {groupedRhk.map(({ sk, iksks }) => (
                      <div key={sk.id} className="rounded-3xl border border-slate-200 bg-[linear-gradient(180deg,#ffffff_0%,#f8fafc_100%)] p-5 shadow-sm">
                        <div className="flex items-start justify-between gap-3">
                          <div className="space-y-3">
                            <div className="flex flex-wrap items-center gap-2">
                              <Badge className="bg-sky-100 text-sky-700 hover:bg-sky-100">SK</Badge>
                              {sk.code && (
                                <Badge variant="outline" className="border-sky-200 text-sky-700">
                                  {sk.code}
                                </Badge>
                              )}
                            </div>
                            <p className="text-sm font-semibold leading-6 text-slate-900">{sk.title}</p>

                            {iksks.map((iksk) => (
                              <div key={iksk.id} className="rounded-2xl border border-emerald-100 bg-emerald-50/60 p-4">
                                <div className="mb-2 flex flex-wrap items-center gap-2">
                                  <Badge className="bg-emerald-100 text-emerald-700 hover:bg-emerald-100">IKSK</Badge>
                                  {iksk.code && (
                                    <Badge variant="outline" className="border-emerald-200 text-emerald-700">
                                      {iksk.code}
                                    </Badge>
                                  )}
                                </div>
                                <p className="text-sm leading-6 text-slate-700">{iksk.title}</p>
                              </div>
                            ))}
                          </div>

                          <Button
                            type="button"
                            variant="ghost"
                            size="icon-sm"
                            className="shrink-0 text-slate-500 hover:bg-rose-50 hover:text-rose-600"
                            onClick={() => handleRemoveGroup(sk.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </ScrollArea>

                <Button onClick={handleSave} disabled={isSaving} className="h-12 w-full rounded-xl bg-emerald-600 hover:bg-emerald-700">
                  {isSaving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Upload className="mr-2 h-4 w-4" />}
                  Simpan & Ajukan SKP
                </Button>
              </>
            ) : (
              <div className="rounded-3xl border border-dashed border-slate-200 bg-slate-50/80 p-8 text-center">
                <div className="mx-auto mb-4 w-fit rounded-2xl bg-white p-4 shadow-sm">
                  <FileIcon className="h-8 w-8 text-slate-400" />
                </div>
                <p className="text-sm font-semibold text-slate-900">Belum ada data SKP</p>
                <p className="mt-2 text-sm leading-6 text-slate-500">
                  Upload PDF untuk analisis otomatis atau gunakan tombol <span className="font-medium text-slate-700">Tambah Manual</span> untuk memasukkan data SKP sendiri.
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Dialog open={isManualOpen} onOpenChange={setIsManualOpen}>
        <DialogContent className="max-w-2xl overflow-hidden rounded-[32px] border-0 bg-[linear-gradient(180deg,#ffffff_0%,#f8fbff_100%)] p-0 shadow-[0_30px_90px_-35px_rgba(15,23,42,0.45)]">
          <DialogHeader className="border-b border-slate-100 bg-[linear-gradient(135deg,#0f172a_0%,#1e293b_100%)] px-7 py-6 text-white">
            <DialogTitle className="text-2xl text-white">Tambah SKP Manual</DialogTitle>
            <DialogDescription className="text-slate-200">
              Masukkan 1 pasangan SK dan IKSK. Setelah disimpan, data langsung masuk ke preview dan siap diajukan.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-6 px-7 py-6">
            <div className="grid gap-6 md:grid-cols-2">
              <div className="space-y-3">
                <Label htmlFor="manual-sk-code">Kode SK</Label>
                <Input
                  id="manual-sk-code"
                  value={manualSkCode}
                  onChange={(e) => setManualSkCode(e.target.value)}
                  placeholder="Contoh: SK.1"
                  className="h-11 rounded-xl"
                />
              </div>
              <div className="space-y-3">
                <Label htmlFor="manual-iksk-code">Kode IKSK</Label>
                <Input
                  id="manual-iksk-code"
                  value={manualIkskCode}
                  onChange={(e) => setManualIkskCode(e.target.value)}
                  placeholder="Contoh: IKSK.3"
                  className="h-11 rounded-xl"
                />
              </div>
            </div>

            <div className="space-y-3">
              <Label htmlFor="manual-sk-title">Sasaran Kinerja</Label>
              <Textarea
                id="manual-sk-title"
                value={manualSkTitle}
                onChange={(e) => setManualSkTitle(e.target.value)}
                placeholder="Contoh: Meningkatnya jaminan beragama, toleransi, dan cinta kemanusiaan umat beragama"
                className="min-h-28 rounded-2xl"
              />
            </div>

            <div className="space-y-3">
              <Label htmlFor="manual-iksk-title">Indikator Kinerja Sasaran Kinerja</Label>
              <Textarea
                id="manual-iksk-title"
                value={manualIkskTitle}
                onChange={(e) => setManualIkskTitle(e.target.value)}
                placeholder="Contoh: Persentase peningkatan audiens MTQ/PESPARAWI/PESPERANI/UTSAWA DHARMA GITA/SWAYAMVARA TRIPITAKA GATHA"
                className="min-h-32 rounded-2xl"
              />
            </div>

            <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <Button
                type="button"
                variant="outline"
                className="h-11 rounded-xl"
                onClick={() => {
                  resetManualForm();
                  setIsManualOpen(false);
                }}
              >
                Batal
              </Button>
              <Button type="button" className="h-11 rounded-xl bg-emerald-600 hover:bg-emerald-700" onClick={handleAddManual}>
                <Plus className="mr-2 h-4 w-4" />
                Tambahkan ke Preview
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
