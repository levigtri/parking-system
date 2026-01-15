import { useState, useEffect } from 'react';
import { Car, DollarSign, ParkingSquare, Clock, TrendingUp } from 'lucide-react';
import { useParking } from '@/contexts/ParkingContext';
import { MainLayout } from '@/components/layout/MainLayout';
import { StatCard } from '@/components/ui/stat-card';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { format, subDays, startOfDay, endOfDay } from 'date-fns';
import { ptBR } from 'date-fns/locale';

export default function Dashboard() {
  const { vehicles, activeVehicles, config, getAvailableSlots, getOccupiedSlots, getTodayStats } = useParking();
  const [stats, setStats] = useState({ entries: 0, exits: 0, revenue: 0, occupancy: 0 });
  
  const availableSlots = getAvailableSlots().length;
  const occupiedSlots = getOccupiedSlots().length;

  useEffect(() => {
    getTodayStats().then(setStats);
  }, [getTodayStats]);

  const last7DaysData = Array.from({ length: 7 }, (_, i) => {
    const date = subDays(new Date(), 6 - i);
    const dayStart = startOfDay(date);
    const dayEnd = endOfDay(date);
    
    const dayVehicles = vehicles.filter((v) => {
      const entryDate = new Date(v.entryTime);
      return entryDate >= dayStart && entryDate <= dayEnd && v.exitTime && v.totalAmount;
    });

    const revenue = dayVehicles.reduce((sum, v) => sum + (v.totalAmount || 0), 0);
    
    return {
      date: format(date, 'EEE', { locale: ptBR }),
      revenue,
    };
  });

  const occupancyData = [
    { name: 'Ocupadas', value: occupiedSlots, color: 'hsl(var(--primary))' },
    { name: 'Livres', value: availableSlots, color: 'hsl(var(--success))' },
  ];

  const vehicleTypeCount = activeVehicles.reduce((acc, v) => {
    acc[v.type] = (acc[v.type] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const vehicleTypeLabels: Record<string, string> = {
    moto: 'Motos',
    carro: 'Carros',
    suv: 'SUVs',
    caminhonete: 'Caminhonetes',
    van: 'Vans',
  };

  return (
    <MainLayout>
      <div className="space-y-8">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground">
            Visão geral do estacionamento em tempo real
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <StatCard
            title="Veículos Estacionados"
            value={activeVehicles.length}
            subtitle={`de ${config.totalSlots} vagas`}
            icon={Car}
            variant="primary"
          />
          <StatCard
            title="Vagas Disponíveis"
            value={availableSlots}
            subtitle={`${Math.round((availableSlots / config.totalSlots) * 100)}% livre`}
            icon={ParkingSquare}
            variant="success"
          />
          <StatCard
            title="Faturamento Hoje"
            value={`R$ ${stats.revenue.toFixed(2)}`}
            subtitle={`${stats.exits} saídas`}
            icon={DollarSign}
            variant="warning"
          />
          <StatCard
            title="Entradas Hoje"
            value={stats.entries}
            subtitle="veículos"
            icon={TrendingUp}
          />
        </div>

        {/* Charts Row */}
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Revenue Chart */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>Faturamento Semanal</CardTitle>
              <CardDescription>Últimos 7 dias</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={last7DaysData}>
                    <defs>
                      <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                    <XAxis 
                      dataKey="date" 
                      className="text-xs fill-muted-foreground"
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis 
                      className="text-xs fill-muted-foreground"
                      axisLine={false}
                      tickLine={false}
                      tickFormatter={(value) => `R$${value}`}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'hsl(var(--card))',
                        border: '1px solid hsl(var(--border))',
                        borderRadius: '8px',
                      }}
                      formatter={(value: number) => [`R$ ${value.toFixed(2)}`, 'Faturamento']}
                    />
                    <Area
                      type="monotone"
                      dataKey="revenue"
                      stroke="hsl(var(--primary))"
                      strokeWidth={2}
                      fillOpacity={1}
                      fill="url(#colorRevenue)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          {/* Occupancy Chart */}
          <Card>
            <CardHeader>
              <CardTitle>Ocupação</CardTitle>
              <CardDescription>Distribuição de vagas</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-[200px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={occupancyData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {occupancyData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'hsl(var(--card))',
                        border: '1px solid hsl(var(--border))',
                        borderRadius: '8px',
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="flex justify-center gap-4 mt-4">
                {occupancyData.map((item) => (
                  <div key={item.name} className="flex items-center gap-2">
                    <div
                      className="h-3 w-3 rounded-full"
                      style={{ backgroundColor: item.color }}
                    />
                    <span className="text-sm text-muted-foreground">
                      {item.name}: {item.value}
                    </span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Bottom Row */}
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Recent Vehicles */}
          <Card>
            <CardHeader>
              <CardTitle>Veículos Ativos</CardTitle>
              <CardDescription>Veículos atualmente no estacionamento</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {activeVehicles.slice(0, 5).map((vehicle) => (
                  <div
                    key={vehicle.id}
                    className="flex items-center justify-between rounded-lg border border-border p-3"
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                        <Car className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <p className="font-mono font-semibold">{vehicle.plate}</p>
                        <p className="text-sm text-muted-foreground">
                          {vehicle.model} • {vehicle.color}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-muted-foreground">
                        {format(new Date(vehicle.entryTime), 'HH:mm')}
                      </p>
                      <Badge variant="secondary" className="text-xs">
                        {vehicleTypeLabels[vehicle.type] || vehicle.type}
                      </Badge>
                    </div>
                  </div>
                ))}
                {activeVehicles.length === 0 && (
                  <p className="text-center text-muted-foreground py-8">
                    Nenhum veículo estacionado
                  </p>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Vehicle Type Distribution */}
          <Card>
            <CardHeader>
              <CardTitle>Tipos de Veículos</CardTitle>
              <CardDescription>Distribuição por categoria</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {Object.entries(vehicleTypeCount).map(([type, count]) => {
                  const percentage = (count / activeVehicles.length) * 100;
                  return (
                    <div key={type} className="space-y-2">
                      <div className="flex items-center justify-between text-sm">
                        <span className="font-medium">
                          {vehicleTypeLabels[type] || type}
                        </span>
                        <span className="text-muted-foreground">
                          {count} ({percentage.toFixed(0)}%)
                        </span>
                      </div>
                      <div className="h-2 rounded-full bg-muted overflow-hidden">
                        <div
                          className="h-full rounded-full bg-primary transition-all duration-500"
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
                {Object.keys(vehicleTypeCount).length === 0 && (
                  <p className="text-center text-muted-foreground py-8">
                    Nenhum veículo para exibir
                  </p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </MainLayout>
  );
}
