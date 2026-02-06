import React, { useState } from 'react';
import { useChurch } from '../context/ChurchContext';
import { 
  Users, 
  CalendarCheck, 
  AlertTriangle, 
  Cake, 
  TrendingUp,
  Filter 
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer
} from 'recharts';

export const Dashboard: React.FC = () => {
  const { members, events, attendance, getMemberAttendanceRate } = useChurch();

  // Initialize filter with current month
  const today = new Date();
  const firstDay = new Date(today.getFullYear(), today.getMonth(), 1).toISOString().split('T')[0];
  const lastDay = new Date(today.getFullYear(), today.getMonth() + 1, 0).toISOString().split('T')[0];

  const [startDate, setStartDate] = useState(firstDay);
  const [endDate, setEndDate] = useState(lastDay);

  // --- Filter Logic ---

  // 1. Filter Events
  const filteredEvents = events.filter(e => e.date >= startDate && e.date <= endDate)
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  // 2. Statistics based on filtered events
  const totalAttendance = filteredEvents.reduce((acc, event) => {
    return acc + attendance.filter(a => a.eventId === event.id && a.status === 'present').length;
  }, 0);
  
  const averageAttendance = filteredEvents.length > 0 
    ? Math.round(totalAttendance / filteredEvents.length) 
    : 0;

  // 3. Birthdays in Range
  const birthdaysInRange = members.filter(m => {
    const [y, month, day] = m.birthDate.split('-').map(Number);
    // Create birthday dates for the years covered by the range
    const startYear = new Date(startDate).getFullYear();
    const endYear = new Date(endDate).getFullYear();
    
    for (let year = startYear; year <= endYear; year++) {
        // Construct date string YYYY-MM-DD
        const bDayString = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
        if (bDayString >= startDate && bDayString <= endDate) return true;
    }
    return false;
  }).sort((a, b) => {
      const dateA = new Date(a.birthDate);
      const dateB = new Date(b.birthDate);
      if (dateA.getMonth() !== dateB.getMonth()) return dateA.getMonth() - dateB.getMonth();
      return dateA.getDate() - dateB.getDate();
  });

  // 4. At Risk Members (Low Attendance in Period)
  // Only calculate if there are events in the period, otherwise 0 risk
  const atRiskMembers = filteredEvents.length > 0 ? members.filter(m => {
      if (m.status !== 'Ativo') return false;
      const rate = getMemberAttendanceRate(m.id, startDate, endDate);
      return rate < 50; 
  }) : [];

  // 5. New Members in Period
  const newMembersCount = members.filter(m => m.membershipDate >= startDate && m.membershipDate <= endDate).length;

  // 6. Chart Data
  const chartData = filteredEvents.map(e => ({
    name: e.date.split('-').slice(1).reverse().join('/'),
    presentes: attendance.filter(a => a.eventId === e.id && a.status === 'present').length,
    titulo: e.title
  }));

  const typeStats = filteredEvents.reduce((acc, event) => {
    const count = attendance.filter(a => a.eventId === event.id && a.status === 'present').length;
    if (!acc[event.type]) acc[event.type] = { total: 0, count: 0 };
    acc[event.type].total += count;
    acc[event.type].count += 1;
    return acc;
  }, {} as Record<string, { total: number, count: number }>);

  const typeChartData = Object.keys(typeStats).map(type => ({
    name: type,
    media: Math.round(typeStats[type].total / typeStats[type].count)
  })).sort((a, b) => b.media - a.media);

  return (
    <div className="space-y-6">
      
      {/* Header & Filters */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-4 rounded-xl shadow-sm border border-slate-100">
        <div className="flex items-center gap-2 text-indigo-700">
            <CalendarCheck size={24} />
            <h2 className="text-xl font-bold text-slate-800">Painel de Controle</h2>
        </div>
        
        <div className="flex flex-col sm:flex-row items-center gap-3 w-full md:w-auto">
             <div className="flex items-center gap-2 text-sm text-slate-500">
                <Filter size={16} />
                <span className="font-medium">Período:</span>
             </div>
             <div className="flex items-center gap-2 w-full sm:w-auto">
                <input 
                    type="date" 
                    className="p-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 w-full sm:w-auto"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                />
                <span className="text-slate-400">até</span>
                <input 
                    type="date" 
                    className="p-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 w-full sm:w-auto"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                />
             </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex items-center gap-4">
          <div className="p-3 bg-indigo-100 rounded-lg text-indigo-600">
            <Users size={24} />
          </div>
          <div>
            <p className="text-sm text-slate-500 font-medium">Membros Ativos</p>
            <h3 className="text-2xl font-bold text-slate-800">{members.filter(m => m.status === 'Ativo').length}</h3>
            {newMembersCount > 0 && (
                <p className="text-xs text-green-600 font-medium">+{newMembersCount} novos no período</p>
            )}
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex items-center gap-4">
          <div className="p-3 bg-green-100 rounded-lg text-green-600">
            <TrendingUp size={24} />
          </div>
          <div>
            <p className="text-sm text-slate-500 font-medium">Média de Presença</p>
            <h3 className="text-2xl font-bold text-slate-800">{averageAttendance}</h3>
            <p className="text-xs text-slate-400">{filteredEvents.length} eventos no período</p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex items-center gap-4">
          <div className="p-3 bg-orange-100 rounded-lg text-orange-600">
            <Cake size={24} />
          </div>
          <div>
            <p className="text-sm text-slate-500 font-medium">Aniversariantes</p>
            <h3 className="text-2xl font-bold text-slate-800">{birthdaysInRange.length}</h3>
            <p className="text-xs text-slate-400">no período selecionado</p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex items-center gap-4">
          <div className="p-3 bg-red-100 rounded-lg text-red-600">
            <AlertTriangle size={24} />
          </div>
          <div>
            <p className="text-sm text-slate-500 font-medium">Baixa Frequência</p>
            <h3 className="text-2xl font-bold text-slate-800">{atRiskMembers.length}</h3>
            <p className="text-xs text-slate-400">{"<"} 50% de assiduidade</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Attendance Chart - Timeline */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
          <h3 className="text-lg font-bold text-slate-800 mb-4">Frequência no Período</h3>
          <div className="h-64">
            {chartData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="name" tick={{fontSize: 12}} />
                    <YAxis tick={{fontSize: 12}} />
                    <Tooltip 
                        cursor={{fill: 'transparent'}} 
                        contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} 
                        formatter={(value: any, name: any, props: any) => [value, props.payload.titulo]}
                    />
                    <Bar dataKey="presentes" name="Presentes" fill="#6366f1" radius={[4, 4, 0, 0]} barSize={40} />
                </BarChart>
                </ResponsiveContainer>
            ) : (
                <div className="flex items-center justify-center h-full text-slate-400 text-sm">
                    Nenhum evento encontrado no período.
                </div>
            )}
          </div>
        </div>

         {/* Attendance Chart - By Type */}
         <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
          <h3 className="text-lg font-bold text-slate-800 mb-4">Média por Tipo de Evento</h3>
          <div className="h-64">
             {typeChartData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                <BarChart data={typeChartData} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                    <XAxis type="number" tick={{fontSize: 12}} />
                    <YAxis dataKey="name" type="category" width={100} tick={{fontSize: 12}} />
                    <Tooltip cursor={{fill: 'transparent'}} contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                    <Bar dataKey="media" name="Média de Presentes" fill="#10b981" radius={[0, 4, 4, 0]} barSize={30} />
                </BarChart>
                </ResponsiveContainer>
             ) : (
                <div className="flex items-center justify-center h-full text-slate-400 text-sm">
                    Dados insuficientes no período.
                </div>
            )}
          </div>
        </div>
      </div>

      {/* Alerts & Birthdays */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 h-96 flex flex-col">
            <div className="flex items-center gap-2 mb-3">
              <Cake className="w-5 h-5 text-orange-500" />
              <h3 className="font-bold text-slate-800">Aniversariantes ({birthdaysInRange.length})</h3>
            </div>
            <div className="flex-1 overflow-y-auto space-y-3 pr-2">
              {birthdaysInRange.length > 0 ? (
                birthdaysInRange.map(m => (
                  <div key={m.id} className="flex items-center gap-3 p-2 rounded-lg bg-orange-50 hover:bg-orange-100 transition-colors">
                    <img src={m.photoUrl} alt={m.name} className="w-8 h-8 rounded-full object-cover" />
                    <div className="flex-1">
                      <p className="text-sm font-semibold text-slate-800">{m.name}</p>
                      <p className="text-xs text-slate-500">
                        Dia {new Date(m.birthDate).getDate()} de {new Date(m.birthDate).toLocaleDateString('pt-BR', {month: 'long'})}
                      </p>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-sm text-slate-400 italic text-center mt-10">Nenhum aniversariante no período selecionado.</p>
              )}
            </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 h-96 flex flex-col">
             <div className="flex items-center gap-2 mb-3">
              <AlertTriangle className="w-5 h-5 text-red-500" />
              <h3 className="font-bold text-slate-800">Alerta de Ausência</h3>
            </div>
            <div className="flex-1 overflow-y-auto space-y-3 pr-2">
               {atRiskMembers.length > 0 ? (
                atRiskMembers.sort((a,b) => getMemberAttendanceRate(a.id, startDate, endDate) - getMemberAttendanceRate(b.id, startDate, endDate)).map(m => (
                  <div key={m.id} className="flex items-center gap-3 p-2 rounded-lg bg-red-50 hover:bg-red-100 transition-colors">
                    <div className="w-8 h-8 rounded-full bg-red-200 flex items-center justify-center text-red-700 font-bold text-xs">
                      {getMemberAttendanceRate(m.id, startDate, endDate)}%
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-semibold text-slate-800">{m.name}</p>
                      <button 
                        onClick={() => window.open(`https://wa.me/55${m.phone.replace(/\D/g,'')}`, '_blank')}
                        className="text-xs text-indigo-600 hover:underline"
                      >
                        Enviar mensagem
                      </button>
                    </div>
                  </div>
                ))
               ) : (
                 <div className="text-sm text-slate-400 italic text-center mt-10">
                    {filteredEvents.length === 0 
                        ? "Nenhum evento registrado no período para calcular assiduidade." 
                        : "Todos os membros estão com boa frequência neste período."}
                 </div>
               )}
            </div>
        </div>
      </div>
    </div>
  );
};