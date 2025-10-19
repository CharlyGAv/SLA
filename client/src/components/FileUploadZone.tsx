import { useCallback, useState } from "react";
import { Upload, FileSpreadsheet, X } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";

interface FileUploadZoneProps {
  onFileSelect: (file: File) => void;
  isLoading?: boolean;
}

export function FileUploadZone({ onFileSelect, isLoading = false }: FileUploadZoneProps) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const { toast } = useToast();

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const validateFile = (file: File): boolean => {
    const validTypes = [
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'application/vnd.ms-excel',
    ];
    
    if (!validTypes.includes(file.type) && !file.name.endsWith('.xlsx') && !file.name.endsWith('.xls')) {
      toast({
        title: "Archivo inválido",
        description: "Por favor selecciona un archivo Excel (.xlsx o .xls)",
        variant: "destructive",
      });
      return false;
    }

    if (file.size > 10 * 1024 * 1024) { // 10MB
      toast({
        title: "Archivo muy grande",
        description: "El archivo no debe exceder 10MB",
        variant: "destructive",
      });
      return false;
    }

    return true;
  };

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);

    const file = e.dataTransfer.files[0];
    if (file && validateFile(file)) {
      setSelectedFile(file);
      onFileSelect(file);
    }
  }, [onFileSelect, toast]);

  const handleFileInput = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && validateFile(file)) {
      setSelectedFile(file);
      onFileSelect(file);
    }
  }, [onFileSelect, toast]);

  const handleClearFile = useCallback(() => {
    setSelectedFile(null);
  }, []);

  return (
    <Card className={`border-dashed border-2 transition-colors ${isDragging ? 'border-primary bg-primary/5' : 'border-border'}`}>
      <CardContent className="p-8">
        {!selectedFile ? (
          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            className="flex flex-col items-center justify-center text-center"
          >
            <div className="p-4 rounded-full bg-primary/10 mb-4">
              <Upload className="h-8 w-8 text-primary" />
            </div>
            <h3 className="text-lg font-semibold mb-2">Cargar archivo Excel</h3>
            <p className="text-sm text-muted-foreground mb-6 max-w-sm">
              Arrastra y suelta tu archivo de incidentes aquí, o haz clic para seleccionar
            </p>
            <label htmlFor="file-upload">
              <Button 
                variant="default" 
                disabled={isLoading}
                data-testid="button-select-file"
                asChild
              >
                <span className="cursor-pointer">
                  {isLoading ? 'Procesando...' : 'Seleccionar archivo'}
                </span>
              </Button>
            </label>
            <input
              id="file-upload"
              type="file"
              accept=".xlsx,.xls"
              onChange={handleFileInput}
              className="hidden"
              disabled={isLoading}
              data-testid="input-file-upload"
            />
            <p className="text-xs text-muted-foreground mt-4">
              Formatos soportados: .xlsx, .xls (máx. 10MB)
            </p>
          </div>
        ) : (
          <div className="flex items-center justify-between" data-testid="file-selected">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded bg-chart-1/10">
                <FileSpreadsheet className="h-6 w-6 text-chart-1" />
              </div>
              <div>
                <p className="text-sm font-medium" data-testid="text-filename">{selectedFile.name}</p>
                <p className="text-xs text-muted-foreground">
                  {(selectedFile.size / 1024).toFixed(2)} KB
                </p>
              </div>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={handleClearFile}
              disabled={isLoading}
              data-testid="button-clear-file"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
