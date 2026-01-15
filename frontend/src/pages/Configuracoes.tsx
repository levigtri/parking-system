import { useEffect, useState } from 'react';
import { Settings, DollarSign, ParkingSquare, Save, RotateCcw } from 'lucide-react';
import { useParking } from '@/contexts/ParkingContext';
import { useAuth } from '@/contexts/AuthContext';
import { MainLayout } from '@/components/layout/MainLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { toast } from 'sonner';
import { ParkingConfig } from '@/types/parking';

export default function Configuracoes() {
  const { config, updateConfig } = useParking();
  const { user } = useAuth();
  const [localConfig, setLocalConfig] = useState<ParkingConfig>(config);
  const [hasChanges, setHasChanges] = useState(false);

  const isAdmin = user?.role?.includes('ADMIN');

  const handleChange = (field: string, value: number) => {
    if (field.startsWith('pricing.')) {
      const pricingField = field.replace('pricing.', '');
      setLocalConfig((prev) => ({
        ...prev,
        pricing: {
          ...prev.pricing,
          [pricingField]: value,
        },
      }));
    } else {
      setLocalConfig((prev) => ({
        ...prev,
        [field]: value,
      }));
    }
    setHasChanges(true);
  };

  const handleSave = async () => {
    if (!isAdmin) {
      toast.error('Apenas administradores podem alterar as configurações.');
      return;
    }

    if (localConfig.motoSlots + localConfig.largeSlots > localConfig.totalSlots) {
      toast.error('A soma de vagas de moto e grandes não pode exceder o total');
      return;
    }

    try {
      await updateConfig(localConfig);
      setHasChanges(false);
      toast.success('Configurações salvas com sucesso!');
    } catch (error: any) {
      if (error?.response?.status === 403) {
        toast.error('Você não tem permissão para alterar as configurações.');
      } else {
        toast.error('Erro ao salvar configurações. Tente novamente.');
      }
      console.error('Failed to update config:', error);
    }
  };

  const handleReset = () => {
    setLocalConfig(config);
    setHasChanges(false);
  };

  useEffect(() => {
    setLocalConfig(config);
    setHasChanges(false);
  }, [config]);

  const backupData = () => {
    const data = {
      vehicles: localStorage.getItem('parking_vehicles'),
      config: localStorage.getItem('parking_config'),
      logs: localStorage.getItem('parking_logs'),
      slots: localStorage.getItem('parking_slots'),
      users: localStorage.getItem('parking_users'),
    };

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `backup-parksystem-${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    toast.success('Backup realizado com sucesso!');
  };

  const restoreBackup = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target?.result as string);

        if (data.vehicles) localStorage.setItem('parking_vehicles', data.vehicles);
        if (data.config) localStorage.setItem('parking_config', data.config);
        if (data.logs) localStorage.setItem('parking_logs', data.logs);
        if (data.slots) localStorage.setItem('parking_slots', data.slots);
        if (data.users) localStorage.setItem('parking_users', data.users);

        toast.success('Backup restaurado! Recarregue a página para ver as alterações.');
        setTimeout(() => window.location.reload(), 1500);
      } catch (error) {
        toast.error('Arquivo de backup inválido');
      }
    };
    reader.readAsText(file);
  };

  return (
    <MainLayout>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Configurações</h1>
            <p className="text-muted-foreground">
              Configure os parâmetros do estacionamento
            </p>
          </div>
          {hasChanges && (
            <div className="flex gap-2">
              <Button variant="outline" onClick={handleReset}>
                <RotateCcw className="mr-2 h-4 w-4" />
                Desfazer
              </Button>
              <Button onClick={handleSave}>
                <Save className="mr-2 h-4 w-4" />
                Salvar
              </Button>
            </div>
          )}
        </div>

        {!isAdmin && (
          <div className="rounded-lg border border-warning/50 bg-warning/10 p-4">
            <p className="text-sm text-warning">
              Apenas administradores podem alterar as configurações.
            </p>
          </div>
        )}

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Slots Configuration */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ParkingSquare className="h-5 w-5" />
                Vagas
              </CardTitle>
              <CardDescription>
                Configure a quantidade e tipos de vagas
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="totalSlots">Total de Vagas</Label>
                <Input
                  id="totalSlots"
                  type="number"
                  min={1}
                  value={localConfig.totalSlots}
                  onChange={(e) => handleChange('totalSlots', parseInt(e.target.value) || 0)}
                  disabled={!isAdmin}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="motoSlots">Vagas para Motos</Label>
                <Input
                  id="motoSlots"
                  type="number"
                  min={0}
                  value={localConfig.motoSlots}
                  onChange={(e) => handleChange('motoSlots', parseInt(e.target.value) || 0)}
                  disabled={!isAdmin}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="largeSlots">Vagas Grandes (SUV/Caminhonete)</Label>
                <Input
                  id="largeSlots"
                  type="number"
                  min={0}
                  value={localConfig.largeSlots}
                  onChange={(e) => handleChange('largeSlots', parseInt(e.target.value) || 0)}
                  disabled={!isAdmin}
                />
              </div>

              <div className="rounded-lg bg-muted/50 p-3 text-sm">
                <p className="text-muted-foreground">
                  Vagas regulares: {localConfig.totalSlots - localConfig.motoSlots - localConfig.largeSlots}
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Pricing Configuration */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <DollarSign className="h-5 w-5" />
                Tabela de Preços
              </CardTitle>
              <CardDescription>
                Configure os valores cobrados
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="hourlyRate">Valor por Hora (R$)</Label>
                  <Input
                    id="hourlyRate"
                    type="number"
                    min={0}
                    step={0.5}
                    value={localConfig.pricing.hourlyRate}
                    onChange={(e) => handleChange('pricing.hourlyRate', parseFloat(e.target.value) || 0)}
                    disabled={!isAdmin}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="fractionRate">Valor por Fração (R$)</Label>
                  <Input
                    id="fractionRate"
                    type="number"
                    min={0}
                    step={0.5}
                    value={localConfig.pricing.fractionRate}
                    onChange={(e) => handleChange('pricing.fractionRate', parseFloat(e.target.value) || 0)}
                    disabled={!isAdmin}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="fractionMinutes">Minutos por Fração</Label>
                <Input
                  id="fractionMinutes"
                  type="number"
                  min={1}
                  max={60}
                  value={localConfig.pricing.fractionMinutes}
                  onChange={(e) => handleChange('pricing.fractionMinutes', parseInt(e.target.value) || 15)}
                  disabled={!isAdmin}
                />
              </div>

              <Separator />

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="dailyRate">Diária (R$)</Label>
                  <Input
                    id="dailyRate"
                    type="number"
                    min={0}
                    step={1}
                    value={localConfig.pricing.dailyRate}
                    onChange={(e) => handleChange('pricing.dailyRate', parseFloat(e.target.value) || 0)}
                    disabled={!isAdmin}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="overnightRate">Pernoite (R$)</Label>
                  <Input
                    id="overnightRate"
                    type="number"
                    min={0}
                    step={1}
                    value={localConfig.pricing.overnightRate}
                    onChange={(e) => handleChange('pricing.overnightRate', parseFloat(e.target.value) || 0)}
                    disabled={!isAdmin}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="overnightStart">Pernoite Início (hora)</Label>
                  <Input
                    id="overnightStart"
                    type="number"
                    min={0}
                    max={23}
                    value={localConfig.pricing.overnightStartHour}
                    onChange={(e) => handleChange('pricing.overnightStartHour', parseInt(e.target.value) || 22)}
                    disabled={!isAdmin}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="overnightEnd">Pernoite Fim (hora)</Label>
                  <Input
                    id="overnightEnd"
                    type="number"
                    min={0}
                    max={23}
                    value={localConfig.pricing.overnightEndHour}
                    onChange={(e) => handleChange('pricing.overnightEndHour', parseInt(e.target.value) || 6)}
                    disabled={!isAdmin}
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Backup */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Settings className="h-5 w-5" />
                Backup e Restauração
              </CardTitle>
              <CardDescription>
                Faça backup dos dados ou restaure de um arquivo anterior
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-4">
                <Button onClick={backupData} variant="outline">
                  <Save className="mr-2 h-4 w-4" />
                  Fazer Backup
                </Button>

                <div>
                  <input
                    type="file"
                    accept=".json"
                    onChange={restoreBackup}
                    className="hidden"
                    id="restore-input"
                    disabled={!isAdmin}
                  />
                  <Button
                    variant="outline"
                    onClick={() => document.getElementById('restore-input')?.click()}
                    disabled={!isAdmin}
                  >
                    <RotateCcw className="mr-2 h-4 w-4" />
                    Restaurar Backup
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </MainLayout>
  );
}
