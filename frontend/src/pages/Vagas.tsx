import { useState } from 'react';
import { Car, Bike, Truck, AlertTriangle } from 'lucide-react';
import { useParking } from '@/contexts/ParkingContext';
import { MainLayout } from '@/components/layout/MainLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { cn } from '@/lib/utils';
import { Vehicle } from '@/types/parking';

export default function Vagas() {
  const { slots, vehicles, config, getAvailableSlots, getOccupiedSlots } = useParking();
  const [selectedVehicle, setSelectedVehicle] = useState<Vehicle | null>(null);

  const availableCount = getAvailableSlots().length;
  const occupiedCount = getOccupiedSlots().length;
  const totalSlots = slots.length;
  const occupancyPercentage = totalSlots > 0 ? (occupiedCount / totalSlots) * 100 : 0;

  const getVehicleForSlot = (vehicleId?: string): Vehicle | undefined => {
    if (!vehicleId) return undefined;
    return vehicles.find((v) => v.id === vehicleId);
  };

  const getSlotIcon = (type: string) => {
    switch (type) {
      case 'moto':
        return Bike;
      case 'large':
        return Truck;
      default:
        return Car;
    }
  };

  const getSlotLabel = (type: string) => {
    switch (type) {
      case 'moto':
        return 'Moto';
      case 'large':
        return 'Grande';
      default:
        return 'Regular';
    }
  };

  const motoSlots = slots.filter((s) => s.type === 'moto');
  const regularSlots = slots.filter((s) => s.type === 'regular');
  const largeSlots = slots.filter((s) => s.type === 'large');

  const isNearCapacity = occupancyPercentage >= 90;

  return (
    <MainLayout>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Controle de Vagas</h1>
            <p className="text-muted-foreground">
              Visualize a ocupação do estacionamento em tempo real
            </p>
          </div>
        </div>

        {/* Capacity Alert */}
        {isNearCapacity && (
          <div className="flex items-center gap-3 rounded-lg border border-warning/50 bg-warning/10 p-4 animate-fade-in">
            <AlertTriangle className="h-5 w-5 text-warning" />
            <div>
              <p className="font-medium text-warning">Estacionamento quase lotado!</p>
              <p className="text-sm text-muted-foreground">
                Apenas {availableCount} vagas disponíveis
              </p>
            </div>
          </div>
        )}

        {/* Stats Cards */}
        <div className="grid gap-4 md:grid-cols-4">
          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <p className="text-4xl font-bold text-primary">{availableCount}</p>
                <p className="text-sm text-muted-foreground">Vagas Livres</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <p className="text-4xl font-bold text-destructive">{occupiedCount}</p>
                <p className="text-sm text-muted-foreground">Vagas Ocupadas</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <p className="text-4xl font-bold">{totalSlots}</p>
                <p className="text-sm text-muted-foreground">Total de Vagas</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <p className="text-4xl font-bold">{occupancyPercentage.toFixed(0)}%</p>
                <p className="text-sm text-muted-foreground">Ocupação</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Occupancy Progress */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Taxa de Ocupação</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <Progress 
                value={occupancyPercentage} 
                className={cn(
                  "h-4",
                  occupancyPercentage >= 90 && "[&>div]:bg-destructive",
                  occupancyPercentage >= 70 && occupancyPercentage < 90 && "[&>div]:bg-warning"
                )}
              />
              <div className="flex justify-between text-sm text-muted-foreground">
                <span>{occupiedCount} ocupadas</span>
                <span>{availableCount} livres</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Slots Grid */}
        <div className="space-y-6">
          {/* Moto Slots */}
          {motoSlots.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Bike className="h-5 w-5" />
                  Vagas para Motos
                </CardTitle>
                <CardDescription>
                  {motoSlots.filter((s) => !s.vehicleId).length} de {motoSlots.length} disponíveis
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-5 sm:grid-cols-8 md:grid-cols-10 gap-2">
                  {motoSlots.map((slot) => {
                    const vehicle = getVehicleForSlot(slot.vehicleId);
                    const isOccupied = !!slot.vehicleId;

                    return (
                      <Tooltip key={slot.id}>
                        <TooltipTrigger asChild>
                          <button
                            onClick={() => vehicle && setSelectedVehicle(vehicle)}
                            className={cn(
                              "parking-slot aspect-square",
                              isOccupied ? "occupied cursor-pointer" : "available cursor-default"
                            )}
                          >
                            <div className="text-center">
                              <Bike className={cn(
                                "h-4 w-4 mx-auto",
                                isOccupied ? "text-destructive" : "text-success"
                              )} />
                              <span className="text-xs font-mono">{slot.number}</span>
                            </div>
                          </button>
                        </TooltipTrigger>
                        <TooltipContent>
                          {vehicle ? (
                            <div className="text-sm">
                              <p className="font-mono font-bold">{vehicle.plate}</p>
                              <p className="text-muted-foreground">{vehicle.model}</p>
                            </div>
                          ) : (
                            <p>Vaga {slot.number} - Disponível</p>
                          )}
                        </TooltipContent>
                      </Tooltip>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Regular Slots */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Car className="h-5 w-5" />
                Vagas Regulares
              </CardTitle>
              <CardDescription>
                {regularSlots.filter((s) => !s.vehicleId).length} de {regularSlots.length} disponíveis
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-5 sm:grid-cols-8 md:grid-cols-10 gap-2">
                {regularSlots.map((slot) => {
                  const vehicle = getVehicleForSlot(slot.vehicleId);
                  const isOccupied = !!slot.vehicleId;

                  return (
                    <Tooltip key={slot.id}>
                      <TooltipTrigger asChild>
                        <button
                          onClick={() => vehicle && setSelectedVehicle(vehicle)}
                          className={cn(
                            "parking-slot aspect-square",
                            isOccupied ? "occupied cursor-pointer" : "available cursor-default"
                          )}
                        >
                          <div className="text-center">
                            <Car className={cn(
                              "h-4 w-4 mx-auto",
                              isOccupied ? "text-destructive" : "text-success"
                            )} />
                            <span className="text-xs font-mono">{slot.number}</span>
                          </div>
                        </button>
                      </TooltipTrigger>
                      <TooltipContent>
                        {vehicle ? (
                          <div className="text-sm">
                            <p className="font-mono font-bold">{vehicle.plate}</p>
                            <p className="text-muted-foreground">{vehicle.model}</p>
                          </div>
                        ) : (
                          <p>Vaga {slot.number} - Disponível</p>
                        )}
                      </TooltipContent>
                    </Tooltip>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          {/* Large Slots */}
          {largeSlots.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Truck className="h-5 w-5" />
                  Vagas Grandes
                </CardTitle>
                <CardDescription>
                  {largeSlots.filter((s) => !s.vehicleId).length} de {largeSlots.length} disponíveis
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-5 sm:grid-cols-8 md:grid-cols-10 gap-2">
                  {largeSlots.map((slot) => {
                    const vehicle = getVehicleForSlot(slot.vehicleId);
                    const isOccupied = !!slot.vehicleId;

                    return (
                      <Tooltip key={slot.id}>
                        <TooltipTrigger asChild>
                          <button
                            onClick={() => vehicle && setSelectedVehicle(vehicle)}
                            className={cn(
                              "parking-slot aspect-square",
                              isOccupied ? "occupied cursor-pointer" : "available cursor-default"
                            )}
                          >
                            <div className="text-center">
                              <Truck className={cn(
                                "h-4 w-4 mx-auto",
                                isOccupied ? "text-destructive" : "text-success"
                              )} />
                              <span className="text-xs font-mono">{slot.number}</span>
                            </div>
                          </button>
                        </TooltipTrigger>
                        <TooltipContent>
                          {vehicle ? (
                            <div className="text-sm">
                              <p className="font-mono font-bold">{vehicle.plate}</p>
                              <p className="text-muted-foreground">{vehicle.model}</p>
                            </div>
                          ) : (
                            <p>Vaga {slot.number} - Disponível</p>
                          )}
                        </TooltipContent>
                      </Tooltip>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Legend */}
        <Card>
          <CardContent className="pt-6">
            <div className="flex flex-wrap justify-center gap-6">
              <div className="flex items-center gap-2">
                <div className="parking-slot available h-8 w-8">
                  <Car className="h-4 w-4 text-success" />
                </div>
                <span className="text-sm text-muted-foreground">Disponível</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="parking-slot occupied h-8 w-8">
                  <Car className="h-4 w-4 text-destructive" />
                </div>
                <span className="text-sm text-muted-foreground">Ocupada</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Vehicle Detail Dialog */}
        <Dialog open={!!selectedVehicle} onOpenChange={() => setSelectedVehicle(null)}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Detalhes do Veículo</DialogTitle>
              <DialogDescription>
                Informações do veículo estacionado
              </DialogDescription>
            </DialogHeader>

            {selectedVehicle && (
              <div className="space-y-4">
                <div className="flex items-center gap-4">
                  <div className="flex h-16 w-16 items-center justify-center rounded-xl bg-primary/10">
                    <Car className="h-8 w-8 text-primary" />
                  </div>
                  <div>
                    <p className="font-mono text-2xl font-bold">{selectedVehicle.plate}</p>
                    <Badge variant="secondary" className="capitalize">
                      {selectedVehicle.type}
                    </Badge>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 rounded-lg bg-muted/50 p-4">
                  <div>
                    <p className="text-sm text-muted-foreground">Modelo</p>
                    <p className="font-medium">{selectedVehicle.model}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Cor</p>
                    <p className="font-medium">{selectedVehicle.color}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Entrada</p>
                    <p className="font-medium">
                      {format(new Date(selectedVehicle.entryTime), "dd/MM/yyyy HH:mm", { locale: ptBR })}
                    </p>
                  </div>
                  {selectedVehicle.driverName && (
                    <div>
                      <p className="text-sm text-muted-foreground">Condutor</p>
                      <p className="font-medium">{selectedVehicle.driverName}</p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </MainLayout>
  );
}
