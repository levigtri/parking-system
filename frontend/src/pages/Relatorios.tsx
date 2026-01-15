import { useState, useMemo } from 'react';
import { FileText, Download, Calendar, DollarSign, Clock, Car, Filter } from 'lucide-react';
import { useParking } from '@/contexts/ParkingContext';
import { MainLayout } from '@/components/layout/MainLayout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { StatCard } from '@/components/ui/stat-card';
import { format, startOfDay, endOfDay, startOfMonth, endOfMonth, subDays, parseISO } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

type ReportPeriod = 'today' | 'week' | 'month' | 'custom';

export default function Relatorios() {
  const { vehicles, getVehicleHistory } = useParking();
  const [period, setPeriod] = useState<ReportPeriod>('today');
  const [startDate, setStartDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [endDate, setEndDate] = useState(format(new Date(), 'yyyy-MM-dd'));

  const getDateRange = () => {
    const now = new Date();
    switch (period) {
      case 'today':
        return { start: startOfDay(now), end: endOfDay(now) };
      case 'week':
        return { start: startOfDay(subDays(now, 7)), end: endOfDay(now) };
      case 'month':
        return { start: startOfMonth(now), end: endOfMonth(now) };
      case 'custom':
        return { 
          start: startOfDay(parseISO(startDate)), 
          end: endOfDay(parseISO(endDate)) 
        };
      default:
        return { start: startOfDay(now), end: endOfDay(now) };
    }
  };

  const { start, end } = getDateRange();

  const filteredVehicles = useMemo(() => {
    return vehicles.filter((v) => {
      const entryDate = new Date(v.entryTime);
      return entryDate >= start && entryDate <= end;
    });
  }, [vehicles, start, end]);

  const completedVehicles = filteredVehicles.filter((v) => v.exitTime);

  const stats = useMemo(() => {
    const totalEntries = filteredVehicles.length;
    const totalExits = completedVehicles.length;
    const totalRevenue = completedVehicles.reduce((sum, v) => sum + (v.totalAmount || 0), 0);
    
    const totalMinutes = completedVehicles.reduce((sum, v) => {
      if (!v.exitTime) return sum;
      const diffMs = new Date(v.exitTime).getTime() - new Date(v.entryTime).getTime();
      return sum + diffMs / (1000 * 60);
    }, 0);
    
    const avgStayMinutes = totalExits > 0 ? totalMinutes / totalExits : 0;
    const avgStayHours = Math.floor(avgStayMinutes / 60);
    const avgStayMins = Math.round(avgStayMinutes % 60);

    return {
      totalEntries,
      totalExits,
      totalRevenue,
      avgStay: `${avgStayHours}h ${avgStayMins}min`,
    };
  }, [filteredVehicles, completedVehicles]);

  const dailyData = useMemo(() => {
    const days: Record<string, number> = {};
    
    completedVehicles.forEach((v) => {
      if (v.exitTime && v.totalAmount) {
        const day = format(new Date(v.exitTime), 'dd/MM');
        days[day] = (days[day] || 0) + v.totalAmount;
      }
    });

    return Object.entries(days).map(([date, revenue]) => ({
      date,
      revenue,
    }));
  }, [completedVehicles]);

  const exportToCSV = () => {
    const headers = ['Placa', 'Modelo', 'Cor', 'Tipo', 'Entrada', 'Saída', 'Valor'];
    const rows = filteredVehicles.map((v) => [
      v.plate,
      v.model,
      v.color,
      v.type,
      format(new Date(v.entryTime), 'dd/MM/yyyy HH:mm'),
      v.exitTime ? format(new Date(v.exitTime), 'dd/MM/yyyy HH:mm') : '-',
      v.totalAmount ? `R$ ${v.totalAmount.toFixed(2)}` : '-',
    ]);

    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `relatorio-${format(new Date(), 'yyyy-MM-dd')}.csv`;
    link.click();
  };

  const generatePDF = () => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    const html = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>Relatório - ParkSystem</title>
          <style>
            body { font-family: Arial, sans-serif; padding: 20px; }
            h1 { color: #333; }
            table { width: 100%; border-collapse: collapse; margin-top: 20px; }
            th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
            th { background-color: #f4f4f4; }
            .stats { display: flex; gap: 20px; margin: 20px 0; }
            .stat { background: #f9f9f9; padding: 15px; border-radius: 8px; }
            .stat-value { font-size: 24px; font-weight: bold; }
            .stat-label { color: #666; font-size: 14px; }
          </style>
        </head>
        <body>
          <h1>Relatório de Estacionamento</h1>
          <p>Período: ${format(start, 'dd/MM/yyyy')} - ${format(end, 'dd/MM/yyyy')}</p>
          
          <div class="stats">
            <div class="stat">
              <div class="stat-value">${stats.totalEntries}</div>
              <div class="stat-label">Entradas</div>
            </div>
            <div class="stat">
              <div class="stat-value">${stats.totalExits}</div>
              <div class="stat-label">Saídas</div>
            </div>
            <div class="stat">
              <div class="stat-value">R$ ${stats.totalRevenue.toFixed(2)}</div>
              <div class="stat-label">Faturamento</div>
            </div>
            <div class="stat">
              <div class="stat-value">${stats.avgStay}</div>
              <div class="stat-label">Tempo Médio</div>
            </div>
          </div>

          <table>
            <thead>
              <tr>
                <th>Placa</th>
                <th>Modelo</th>
                <th>Tipo</th>
                <th>Entrada</th>
                <th>Saída</th>
                <th>Valor</th>
              </tr>
            </thead>
            <tbody>
              ${filteredVehicles.map((v) => `
                <tr>
                  <td>${v.plate}</td>
                  <td>${v.model}</td>
                  <td>${v.type}</td>
                  <td>${format(new Date(v.entryTime), 'dd/MM/yyyy HH:mm')}</td>
                  <td>${v.exitTime ? format(new Date(v.exitTime), 'dd/MM/yyyy HH:mm') : '-'}</td>
                  <td>${v.totalAmount ? `R$ ${v.totalAmount.toFixed(2)}` : '-'}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>

          <p style="margin-top: 30px; color: #666; font-size: 12px;">
            Gerado em ${format(new Date(), "dd/MM/yyyy 'às' HH:mm", { locale: ptBR })}
          </p>
        </body>
      </html>
    `;

    printWindow.document.write(html);
    printWindow.document.close();
    printWindow.print();
  };

  return (
    <MainLayout>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Relatórios</h1>
            <p className="text-muted-foreground">
              Análise de movimentação e faturamento
            </p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={exportToCSV}>
              <Download className="mr-2 h-4 w-4" />
              CSV
            </Button>
            <Button onClick={generatePDF}>
              <FileText className="mr-2 h-4 w-4" />
              PDF
            </Button>
          </div>
        </div>

        {/* Filters */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Filter className="h-5 w-5" />
              Filtros
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-4 items-end">
              <div className="space-y-2">
                <Label>Período</Label>
                <Select value={period} onValueChange={(v) => setPeriod(v as ReportPeriod)}>
                  <SelectTrigger className="w-40">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="today">Hoje</SelectItem>
                    <SelectItem value="week">Última Semana</SelectItem>
                    <SelectItem value="month">Este Mês</SelectItem>
                    <SelectItem value="custom">Personalizado</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {period === 'custom' && (
                <>
                  <div className="space-y-2">
                    <Label>Data Inicial</Label>
                    <Input
                      type="date"
                      value={startDate}
                      onChange={(e) => setStartDate(e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Data Final</Label>
                    <Input
                      type="date"
                      value={endDate}
                      onChange={(e) => setEndDate(e.target.value)}
                    />
                  </div>
                </>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Stats */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <StatCard
            title="Total de Entradas"
            value={stats.totalEntries}
            subtitle="veículos"
            icon={Car}
            variant="primary"
          />
          <StatCard
            title="Total de Saídas"
            value={stats.totalExits}
            subtitle="veículos"
            icon={Car}
          />
          <StatCard
            title="Faturamento"
            value={`R$ ${stats.totalRevenue.toFixed(2)}`}
            icon={DollarSign}
            variant="success"
          />
          <StatCard
            title="Tempo Médio"
            value={stats.avgStay}
            subtitle="permanência"
            icon={Clock}
            variant="warning"
          />
        </div>

        {/* Revenue Chart */}
        {dailyData.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Faturamento por Dia</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={dailyData}>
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
                    <Bar 
                      dataKey="revenue" 
                      fill="hsl(var(--primary))" 
                      radius={[4, 4, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Vehicle Table */}
        <Card>
          <CardHeader>
            <CardTitle>Registro de Veículos</CardTitle>
            <CardDescription>
              {filteredVehicles.length} registros encontrados
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Placa</TableHead>
                    <TableHead>Modelo</TableHead>
                    <TableHead>Tipo</TableHead>
                    <TableHead>Entrada</TableHead>
                    <TableHead>Saída</TableHead>
                    <TableHead>Valor</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredVehicles.map((vehicle) => (
                    <TableRow key={vehicle.id}>
                      <TableCell className="font-mono font-semibold">
                        {vehicle.plate}
                      </TableCell>
                      <TableCell>{vehicle.model}</TableCell>
                      <TableCell className="capitalize">{vehicle.type}</TableCell>
                      <TableCell>
                        {format(new Date(vehicle.entryTime), 'dd/MM/yyyy HH:mm')}
                      </TableCell>
                      <TableCell>
                        {vehicle.exitTime
                          ? format(new Date(vehicle.exitTime), 'dd/MM/yyyy HH:mm')
                          : '-'}
                      </TableCell>
                      <TableCell>
                        {vehicle.totalAmount
                          ? `R$ ${vehicle.totalAmount.toFixed(2)}`
                          : '-'}
                      </TableCell>
                      <TableCell>
                        <Badge variant={vehicle.exitTime ? 'secondary' : 'default'}>
                          {vehicle.exitTime ? 'Finalizado' : 'Ativo'}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                  {filteredVehicles.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                        Nenhum registro encontrado para o período selecionado
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>
    </MainLayout>
  );
}
