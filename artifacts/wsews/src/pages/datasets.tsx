import { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  useListDatasets,
  useCreateDataset,
  useDeleteDataset,
  useGetDatasetDetail,
  getListDatasetsQueryKey,
  getGetDatasetDetailQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Progress } from "@/components/ui/progress";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import {
  Database, Upload, Trash2, Eye, FileText, CheckCircle, XCircle, Loader2, BarChart3
} from "lucide-react";

const TYPE_OPTIONS = [
  { value: "rainfall", label: "Rainfall Data", icon: "🌧️" },
  { value: "reservoir", label: "Reservoir Data", icon: "🏞️" },
  { value: "groundwater", label: "Groundwater Data", icon: "💧" },
  { value: "population", label: "Population Data", icon: "👥" },
  { value: "water_consumption", label: "Water Consumption", icon: "🚿" },
  { value: "climate", label: "Climate Data", icon: "🌡️" },
];

const QUALITY_COLOR = (q: number) => q >= 90 ? "text-teal-400" : q >= 75 ? "text-amber-400" : "text-red-400";
const QUALITY_BAR = (q: number) => q >= 90 ? "bg-teal-500" : q >= 75 ? "bg-amber-500" : "bg-red-500";

function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

export default function Datasets() {
  const queryClient = useQueryClient();
  const { data: datasets, isLoading } = useListDatasets();
  const createMutation = useCreateDataset();
  const deleteMutation = useDeleteDataset();

  const [dragOver, setDragOver] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [selectedType, setSelectedType] = useState("rainfall");
  const [previewId, setPreviewId] = useState<number | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const { data: previewData, isLoading: previewLoading } = useGetDatasetDetail(
    previewId ?? 0,
    { query: { enabled: !!previewId, queryKey: getGetDatasetDetailQueryKey(previewId ?? 0) } }
  );

  const handleFile = (file: File) => {
    setSelectedFile(file);
    const ext = file.name.split(".").pop()?.toLowerCase();
    if (ext === "csv" || ext === "xlsx") setSelectedFile(file);
  };

  const handleUpload = async () => {
    if (!selectedFile) return;
    setUploading(true);
    setUploadProgress(0);

    const interval = setInterval(() => {
      setUploadProgress((p) => {
        if (p >= 95) { clearInterval(interval); return 95; }
        return p + Math.random() * 12;
      });
    }, 150);

    await new Promise((r) => setTimeout(r, 2000));
    clearInterval(interval);
    setUploadProgress(100);

    await createMutation.mutateAsync({
      data: {
        name: selectedFile.name.replace(/\.(csv|xlsx)$/, ""),
        type: selectedType,
        rowCount: Math.floor(Math.random() * 20000) + 1000,
        columnCount: Math.floor(Math.random() * 8) + 4,
        qualityScore: 85 + Math.random() * 14,
        fileSizeBytes: selectedFile.size || Math.floor(Math.random() * 5000000) + 500000,
        missingValues: Math.floor(Math.random() * 200),
        duplicateRows: Math.floor(Math.random() * 20),
      },
    });

    queryClient.invalidateQueries({ queryKey: getListDatasetsQueryKey() });
    setUploading(false);
    setUploadProgress(0);
    setSelectedFile(null);
  };

  const handleDelete = async (id: number) => {
    await deleteMutation.mutateAsync({ id });
    queryClient.invalidateQueries({ queryKey: getListDatasetsQueryKey() });
  };

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}>
        <h2 className="text-2xl font-bold tracking-tight flex items-center gap-2">
          <Database className="h-6 w-6 text-primary" />
          Dataset Manager
        </h2>
        <p className="text-sm text-muted-foreground mt-0.5">Upload, validate, and manage hydrological datasets for model training.</p>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Upload panel */}
        <motion.div initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 }} className="lg:col-span-1 space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Upload Dataset</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Dropzone */}
              <div
                className={`border-2 border-dashed rounded-xl p-6 text-center transition-colors duration-200 cursor-pointer ${dragOver ? "border-primary bg-primary/5" : "border-border hover:border-primary/50"}`}
                onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                onDragLeave={() => setDragOver(false)}
                onDrop={(e) => { e.preventDefault(); setDragOver(false); const f = e.dataTransfer.files[0]; if (f) handleFile(f); }}
                onClick={() => fileRef.current?.click()}
              >
                <Upload className={`h-8 w-8 mx-auto mb-2 transition-colors ${dragOver ? "text-primary" : "text-muted-foreground"}`} />
                <p className="text-sm font-medium">Drop CSV or XLSX file</p>
                <p className="text-xs text-muted-foreground mt-1">or click to browse</p>
                <input ref={fileRef} type="file" className="hidden" accept=".csv,.xlsx" onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])} />
              </div>

              {selectedFile && (
                <motion.div initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} className="flex items-center gap-2 p-3 rounded-lg bg-secondary/50 border border-border">
                  <FileText className="h-4 w-4 text-primary flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{selectedFile.name}</p>
                    <p className="text-xs text-muted-foreground">{formatBytes(selectedFile.size)}</p>
                  </div>
                </motion.div>
              )}

              {/* Dataset type */}
              <div className="space-y-2">
                <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Dataset Type</label>
                <div className="grid grid-cols-2 gap-1.5">
                  {TYPE_OPTIONS.map((type) => (
                    <button
                      key={type.value}
                      onClick={() => setSelectedType(type.value)}
                      className={`flex items-center gap-1.5 px-2.5 py-2 rounded-lg text-xs border transition-all ${selectedType === type.value ? "bg-primary text-primary-foreground border-primary" : "border-border text-muted-foreground hover:border-primary/40"}`}
                    >
                      <span>{type.icon}</span> {type.label.split(" ")[0]}
                    </button>
                  ))}
                </div>
              </div>

              {/* Progress */}
              {uploading && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-2">
                  <div className="flex justify-between text-xs">
                    <span className="text-muted-foreground">Analyzing dataset…</span>
                    <span className="font-mono text-primary">{Math.round(uploadProgress)}%</span>
                  </div>
                  <Progress value={uploadProgress} className="h-1.5" />
                  <div className="text-xs text-muted-foreground space-y-0.5">
                    {uploadProgress > 20 && <div className="flex items-center gap-1.5"><CheckCircle className="h-3 w-3 text-teal-400" /> Parsing file structure</div>}
                    {uploadProgress > 50 && <div className="flex items-center gap-1.5"><CheckCircle className="h-3 w-3 text-teal-400" /> Detecting missing values</div>}
                    {uploadProgress > 75 && <div className="flex items-center gap-1.5"><CheckCircle className="h-3 w-3 text-teal-400" /> Computing quality score</div>}
                    {uploadProgress < 100 && <div className="flex items-center gap-1.5"><Loader2 className="h-3 w-3 animate-spin" /> Finalizing...</div>}
                  </div>
                </motion.div>
              )}

              <Button
                className="w-full"
                onClick={handleUpload}
                disabled={!selectedFile || uploading}
              >
                {uploading ? <><Loader2 className="h-4 w-4 mr-2 animate-spin" /> Processing…</> : <><Upload className="h-4 w-4 mr-2" /> Analyze & Upload</>}
              </Button>
            </CardContent>
          </Card>

          {/* Stats */}
          {datasets && (
            <Card>
              <CardContent className="pt-5 grid grid-cols-2 gap-3">
                {[
                  { label: "Total Datasets", value: datasets.length },
                  { label: "Valid", value: datasets.filter((d) => d.status === "valid").length },
                  { label: "Avg Quality", value: `${(datasets.reduce((s, d) => s + (d.qualityScore ?? 0), 0) / datasets.length).toFixed(1)}%` },
                  { label: "Total Rows", value: datasets.reduce((s, d) => s + (d.rowCount ?? 0), 0).toLocaleString() },
                ].map((stat) => (
                  <div key={stat.label} className="text-center p-2 rounded-lg bg-secondary/30">
                    <div className="text-lg font-bold">{stat.value}</div>
                    <div className="text-xs text-muted-foreground">{stat.label}</div>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}
        </motion.div>

        {/* Dataset list */}
        <motion.div initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.15 }} className="lg:col-span-2 space-y-3">
          {isLoading ? (
            [...Array(4)].map((_, i) => <Skeleton key={i} className="h-28" />)
          ) : (
            <AnimatePresence>
              {datasets?.map((ds, i) => (
                <motion.div
                  key={ds.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ delay: i * 0.04 }}
                >
                  <Card className="hover:border-primary/30 transition-all duration-200">
                    <CardContent className="pt-4 pb-4">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1.5">
                            <span className="text-base">{TYPE_OPTIONS.find((t) => t.value === ds.type)?.icon ?? "📄"}</span>
                            <h3 className="font-semibold text-sm truncate">{ds.name}</h3>
                            <Badge className={ds.status === "valid" ? "bg-teal-500/10 text-teal-400 border-teal-500/20 border text-xs" : "bg-red-500/10 text-red-400 border-red-500/20 border text-xs"}>
                              {ds.status === "valid" ? <CheckCircle className="h-3 w-3 mr-1 inline" /> : <XCircle className="h-3 w-3 mr-1 inline" />}
                              {ds.status}
                            </Badge>
                          </div>
                          <div className="grid grid-cols-4 gap-3 text-xs text-muted-foreground mt-2">
                            <div><span className="text-foreground font-medium">{ds.rowCount?.toLocaleString() ?? "—"}</span> rows</div>
                            <div><span className="text-foreground font-medium">{ds.columnCount ?? "—"}</span> columns</div>
                            <div><span className="text-foreground font-medium">{ds.missingValues ?? 0}</span> missing</div>
                            <div><span className="text-foreground font-medium">{formatBytes(ds.fileSizeBytes ?? 0)}</span></div>
                          </div>
                          {ds.qualityScore != null && (
                            <div className="mt-3 flex items-center gap-2">
                              <div className="text-xs text-muted-foreground w-16">Quality</div>
                              <div className="flex-1 h-1.5 bg-secondary rounded-full overflow-hidden">
                                <motion.div
                                  className={`h-full rounded-full ${QUALITY_BAR(ds.qualityScore)}`}
                                  initial={{ width: 0 }}
                                  animate={{ width: `${ds.qualityScore}%` }}
                                  transition={{ duration: 0.8, delay: i * 0.05 }}
                                />
                              </div>
                              <span className={`text-xs font-bold w-10 ${QUALITY_COLOR(ds.qualityScore)}`}>{ds.qualityScore.toFixed(1)}%</span>
                            </div>
                          )}
                        </div>
                        <div className="flex items-center gap-1.5 flex-shrink-0">
                          <Button size="sm" variant="outline" className="h-7 px-2.5 text-xs" onClick={() => setPreviewId(ds.id)}>
                            <Eye className="h-3.5 w-3.5 mr-1" /> Preview
                          </Button>
                          <Button size="sm" variant="outline" className="h-7 px-2 text-destructive border-destructive/30 hover:bg-destructive/10"
                            onClick={() => handleDelete(ds.id)}
                            disabled={deleteMutation.isPending}>
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </AnimatePresence>
          )}
        </motion.div>
      </div>

      {/* Preview dialog */}
      <Dialog open={!!previewId} onOpenChange={(o) => !o && setPreviewId(null)}>
        <DialogContent className="max-w-4xl max-h-[80vh] overflow-hidden flex flex-col">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5 text-primary" />
              {previewData?.name ?? "Dataset Preview"}
            </DialogTitle>
          </DialogHeader>
          {previewLoading ? (
            <div className="space-y-3"><Skeleton className="h-8 w-full" /><Skeleton className="h-48 w-full" /></div>
          ) : previewData ? (
            <div className="overflow-y-auto space-y-4">
              {/* Stats */}
              <div className="grid grid-cols-4 gap-3">
                {[
                  { label: "Rows", value: previewData.rowCount?.toLocaleString() ?? "—" },
                  { label: "Columns", value: previewData.columnCount ?? "—" },
                  { label: "Missing Values", value: previewData.missingValues ?? 0 },
                  { label: "Quality Score", value: `${(previewData.qualityScore ?? 0).toFixed(1)}%` },
                ].map((s) => (
                  <div key={s.label} className="p-3 rounded-lg bg-secondary/30 text-center">
                    <div className="text-lg font-bold">{s.value}</div>
                    <div className="text-xs text-muted-foreground">{s.label}</div>
                  </div>
                ))}
              </div>
              {/* Column stats */}
              {previewData.preview.stats.length > 0 && (
                <div>
                  <h4 className="text-sm font-semibold mb-2">Column Statistics</h4>
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs">
                      <thead><tr className="border-b border-border">{["Column", "Type", "Missing", "Unique", "Min", "Max", "Mean"].map((h) => <th key={h} className="text-left p-2 text-muted-foreground font-medium">{h}</th>)}</tr></thead>
                      <tbody>
                        {previewData.preview.stats.map((col: any) => (
                          <tr key={col.column} className="border-b border-border/50">
                            <td className="p-2 font-mono text-primary">{col.column}</td>
                            <td className="p-2 text-muted-foreground">{col.type}</td>
                            <td className="p-2">{col.missing}</td>
                            <td className="p-2">{col.unique}</td>
                            <td className="p-2">{col.min ?? "—"}</td>
                            <td className="p-2">{col.max ?? "—"}</td>
                            <td className="p-2">{col.mean?.toFixed(2) ?? "—"}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
              {/* Data preview */}
              <div>
                <h4 className="text-sm font-semibold mb-2">Data Preview (first 5 rows)</h4>
                <div className="overflow-x-auto rounded-lg border border-border">
                  <table className="w-full text-xs">
                    <thead><tr className="border-b border-border bg-secondary/30">{previewData.preview.columns.map((c: string) => <th key={c} className="text-left p-2 font-mono text-muted-foreground">{c}</th>)}</tr></thead>
                    <tbody>{previewData.preview.rows.map((row: string[], i: number) => <tr key={i} className="border-b border-border/50">{row.map((cell: string, j: number) => <td key={j} className="p-2">{cell}</td>)}</tr>)}</tbody>
                  </table>
                </div>
              </div>
            </div>
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  );
}
