import { useState } from 'react';
import { Car, LogIn, LogOut, Search, Printer, CheckCircle } from 'lucide-react';
import { useParking } from '@/contexts/ParkingContext';
import { MainLayout } from '@/components/layout/MainLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { Vehicle, VehicleType } from '@/types/parking';

const vehicleTypes: { value: VehicleType; label: string }[] = [
  { value: 'moto', label: 'Moto' },
  { value: 'carro', label: 'Carro' },
  { value: 'suv', label: 'SUV' },
  { value: 'caminhonete', label: 'Caminhonete' },
  { value: 'van', label: 'Van' },
];

export default function EntradaSaida() {
  const { activeVehicles, addVehicle, exitVehicle, getAvailableSlots, config } = useParking();
  
  const [plate, setPlate] = useState('');
  const [model, setModel] = useState('');
  const [color, setColor] = useState('');
  const [vehicleType, setVehicleType] = useState<VehicleType>('carro');
  const [driverName, setDriverName] = useState('');
  
  const [searchPlate, setSearchPlate] = useState('');
  const [exitVehicleData, setExitVehicleData] = useState<Vehicle | null>(null);
  const [showReceipt, setShowReceipt] = useState(false);
  const [receiptData, setReceiptData] = useState<Vehicle | null>(null);

  const availableSlots = getAvailableSlots().length;

  const handleEntry = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (availableSlots === 0) {
      toast.error('Estacionamento lotado!');
      return;
    }

    const existingVehicle = activeVehicles.find(
      (v) => v.plate.toUpperCase() === plate.toUpperCase()
    );

    if (existingVehicle) {
      toast.error('Este veículo já está estacionado!');
      return;
    }

    try {
      const vehicle = await addVehicle({
        plate: plate.toUpperCase(),
        model,
        color,
        type: vehicleType,
        driverName: driverName || undefined,
      });

      toast.success(`Veículo ${vehicle.plate} registrado com sucesso!`);
      
      setPlate('');
      setModel('');
      setColor('');
      setVehicleType('carro');
      setDriverName('');
    } catch (error) {
      console.error('Erro ao registrar entrada:', error);
      toast.error('Erro ao registrar entrada do veículo');
    }
  };

  const handleSearchExit = () => {
    const vehicle = activeVehicles.find(
      (v) => v.plate.toUpperCase() === searchPlate.toUpperCase()
    );

    if (vehicle) {
      setExitVehicleData(vehicle);
    } else {
      toast.error('Veículo não encontrado no estacionamento');
      setExitVehicleData(null);
    }
  };

  const handleExit = async () => {
    if (!exitVehicleData) return;

    try {
      const exitedVehicle = await exitVehicle(exitVehicleData.id);
      
      if (exitedVehicle) {
        setReceiptData(exitedVehicle);
        setShowReceipt(true);
        setExitVehicleData(null);
        setSearchPlate('');
        toast.success('Saída registrada com sucesso!');
      }
    } catch (error) {
      console.error('Erro ao registrar saída:', error);
      toast.error('Erro ao registrar saída do veículo');
    }
  };

  const formatDuration = (entryTime: string, exitTime: string) => {
    const entry = new Date(entryTime);
    const exit = new Date(exitTime);
    const diffMs = exit.getTime() - entry.getTime();
    const hours = Math.floor(diffMs / (1000 * 60 * 60));
    const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
    return `${hours}h ${minutes}min`;
  };

  const printReceipt = () => {
    window.print();
  };

  return (
    <MainLayout>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Entrada/Saída</h1>
            <p className="text-muted-foreground">
              Registre a entrada e saída de veículos
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant={availableSlots > 0 ? 'default' : 'destructive'} className="px-3 py-1.5">
              {availableSlots} vagas livres
            </Badge>
          </div>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="entrada" className="space-y-6">
          <TabsList className="grid w-full max-w-md grid-cols-2">
            <TabsTrigger value="entrada" className="flex items-center gap-2">
              <LogIn className="h-4 w-4" />
              Entrada
            </TabsTrigger>
            <TabsTrigger value="saida" className="flex items-center gap-2">
              <LogOut className="h-4 w-4" />
              Saída
            </TabsTrigger>
          </TabsList>

          {/* Entry Tab */}
          <TabsContent value="entrada">
            <Card>
              <CardHeader>
                <CardTitle>Registrar Entrada</CardTitle>
                <CardDescription>
                  Preencha os dados do veículo para registrar a entrada
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleEntry} className="space-y-6">
                  <div className="grid gap-6 md:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="plate">Placa *</Label>
                      <Input
                        id="plate"
                        value={plate}
                        onChange={(e) => setPlate(e.target.value.toUpperCase())}
                        placeholder="ABC-1234"
                        className="plate-input"
                        maxLength={8}
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="vehicleType">Tipo de Veículo *</Label>
                      <Select
                        value={vehicleType}
                        onValueChange={(v) => setVehicleType(v as VehicleType)}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {vehicleTypes.map((type) => (
                            <SelectItem key={type.value} value={type.value}>
                              {type.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="model">Modelo *</Label>
                      <Input
                        id="model"
                        value={model}
                        onChange={(e) => setModel(e.target.value)}
                        placeholder="Ex: Civic, Gol, CG 160"
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="color">Cor *</Label>
                      <Input
                        id="color"
                        value={color}
                        onChange={(e) => setColor(e.target.value)}
                        placeholder="Ex: Prata, Preto, Branco"
                        required
                      />
                    </div>

                    <div className="space-y-2 md:col-span-2">
                      <Label htmlFor="driverName">Nome do Condutor (opcional)</Label>
                      <Input
                        id="driverName"
                        value={driverName}
                        onChange={(e) => setDriverName(e.target.value)}
                        placeholder="Nome do condutor"
                      />
                    </div>
                  </div>

                  <Button type="submit" size="lg" className="w-full md:w-auto" disabled={availableSlots === 0}>
                    <LogIn className="mr-2 h-4 w-4" />
                    Registrar Entrada
                  </Button>
                </form>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Exit Tab */}
          <TabsContent value="saida">
            <div className="grid gap-6 lg:grid-cols-2">
              {/* Search */}
              <Card>
                <CardHeader>
                  <CardTitle>Buscar Veículo</CardTitle>
                  <CardDescription>
                    Digite a placa para localizar o veículo
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex gap-2">
                    <Input
                      value={searchPlate}
                      onChange={(e) => setSearchPlate(e.target.value.toUpperCase())}
                      placeholder="Digite a placa"
                      className="plate-input flex-1"
                      maxLength={8}
                      onKeyDown={(e) => e.key === 'Enter' && handleSearchExit()}
                    />
                    <Button onClick={handleSearchExit}>
                      <Search className="h-4 w-4" />
                    </Button>
                  </div>

                  {exitVehicleData && (
                    <div className="rounded-lg border border-border p-4 space-y-4 animate-fade-in">
                      <div className="flex items-center gap-3">
                        <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                          <Car className="h-6 w-6 text-primary" />
                        </div>
                        <div>
                          <p className="font-mono text-xl font-bold">{exitVehicleData.plate}</p>
                          <p className="text-sm text-muted-foreground">
                            {exitVehicleData.model} • {exitVehicleData.color}
                          </p>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <p className="text-muted-foreground">Entrada</p>
                          <p className="font-medium">
                            {format(new Date(exitVehicleData.entryTime), "dd/MM/yyyy HH:mm", { locale: ptBR })}
                          </p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Tipo</p>
                          <p className="font-medium capitalize">{exitVehicleData.type}</p>
                        </div>
                        {exitVehicleData.driverName && (
                          <div className="col-span-2">
                            <p className="text-muted-foreground">Condutor</p>
                            <p className="font-medium">{exitVehicleData.driverName}</p>
                          </div>
                        )}
                      </div>

                      <Button onClick={handleExit} className="w-full" size="lg">
                        <LogOut className="mr-2 h-4 w-4" />
                        Registrar Saída
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Active Vehicles List */}
              <Card>
                <CardHeader>
                  <CardTitle>Veículos no Estacionamento</CardTitle>
                  <CardDescription>
                    {activeVehicles.length} veículos ativos
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2 max-h-[400px] overflow-y-auto scrollbar-thin">
                    {activeVehicles.map((vehicle) => (
                      <button
                        key={vehicle.id}
                        onClick={() => {
                          setSearchPlate(vehicle.plate);
                          setExitVehicleData(vehicle);
                        }}
                        className="w-full flex items-center justify-between rounded-lg border border-border p-3 hover:bg-muted/50 transition-colors text-left"
                      >
                        <div className="flex items-center gap-3">
                          <div className="flex h-8 w-8 items-center justify-center rounded bg-primary/10">
                            <Car className="h-4 w-4 text-primary" />
                          </div>
                          <div>
                            <p className="font-mono font-semibold text-sm">{vehicle.plate}</p>
                            <p className="text-xs text-muted-foreground">
                              {vehicle.model}
                            </p>
                          </div>
                        </div>
                        <span className="text-xs text-muted-foreground">
                          {format(new Date(vehicle.entryTime), 'HH:mm')}
                        </span>
                      </button>
                    ))}
                    {activeVehicles.length === 0 && (
                      <p className="text-center text-muted-foreground py-8">
                        Nenhum veículo estacionado
                      </p>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>

        {/* Receipt Dialog */}
        <Dialog open={showReceipt} onOpenChange={setShowReceipt}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <CheckCircle className="h-5 w-5 text-success" />
                Comprovante de Saída
              </DialogTitle>
              <DialogDescription>
                Saída registrada com sucesso
              </DialogDescription>
            </DialogHeader>

            {receiptData && (
              <div className="space-y-4 print:text-black" id="receipt">
                <div className="text-center border-b border-border pb-4">
                  <h3 className="text-lg font-bold">ParkSystem</h3>
                  <p className="text-sm text-muted-foreground">
                    Comprovante de Estacionamento
                  </p>
                </div>

                <div className="space-y-3 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Placa:</span>
                    <span className="font-mono font-bold">{receiptData.plate}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Veículo:</span>
                    <span>{receiptData.model} - {receiptData.color}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Entrada:</span>
                    <span>
                      {format(new Date(receiptData.entryTime), "dd/MM/yyyy HH:mm", { locale: ptBR })}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Saída:</span>
                    <span>
                      {format(new Date(receiptData.exitTime!), "dd/MM/yyyy HH:mm", { locale: ptBR })}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Permanência:</span>
                    <span>
                      {formatDuration(receiptData.entryTime, receiptData.exitTime!)}
                    </span>
                  </div>
                </div>

                <div className="border-t border-border pt-4">
                  <div className="flex justify-between items-center">
                    <span className="text-lg font-semibold">Total:</span>
                    <span className="text-2xl font-bold text-primary">
                      R$ {receiptData.totalAmount?.toFixed(2)}
                    </span>
                  </div>
                </div>

                <Button onClick={printReceipt} className="w-full print:hidden">
                  <Printer className="mr-2 h-4 w-4" />
                  Imprimir Comprovante
                </Button>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </MainLayout>
  );
}
