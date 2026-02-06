import React, { useState } from 'react';
import { useChurch } from '../context/ChurchContext';
import { Printer, Filter, X, Share2, Camera, Heart, Users, Link as LinkIcon, Phone, Edit2, Calendar, Sparkles } from 'lucide-react';
import { Role, Member } from '../types';
import { AISearchModal } from '../components/AISearchModal';

type Tab = 'members' | 'events';

export const Reports: React.FC = () => {
  const { members, events, attendance, getMemberAttendanceRate, updateMember } = useChurch();
  const [activeTab, setActiveTab] = useState<Tab>('members');
  const [isAISearchOpen, setIsAISearchOpen] = useState(false);

  // --- Members Filter States ---
  const [roleFilter, setRoleFilter] = useState<string>('');
  const [familyFilter, setFamilyFilter] = useState('');
  const [dateStart, setDateStart] = useState('');
  const [dateEnd, setDateEnd] = useState('');
  const [attendanceStart, setAttendanceStart] = useState('');
  const [attendanceEnd, setAttendanceEnd] = useState('');

  // --- Events Filter States ---
  const [eventDateStart, setEventDateStart] = useState('');
  const [eventDateEnd, setEventDateEnd] = useState('');
  const [eventTypeFilter, setEventTypeFilter] = useState('');

  // Modal States for Editing Member
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingMember, setEditingMember] = useState<Member | null>(null);
  const [formData, setFormData] = useState<Partial<Member>>({
    name: '',
    phone: '',
    address: '',
    birthDate: '',
    membershipDate: '',
    photoUrl: 'https://picsum.photos/200/300',
    role: Role.MEMBRO,
    status: 'Ativo',
    familyId: '',
    maritalStatus: 'Solteiro(a)',
    spouseId: ''
  });

  const uniqueFamilies = Array.from(new Set(members.map(m => m.familyId).filter(Boolean)));

  const handlePrint = () => {
    window.print();
  };

  // --- Logic for Member Report ---
  const filteredMembers = members.filter(member => {
    const matchesRole = roleFilter ? member.role === roleFilter : true;
    let matchesFamily = true;
    if (familyFilter === 'SOLO') {
        matchesFamily = !member.familyId;
    } else if (familyFilter) {
        matchesFamily = member.familyId === familyFilter;
    }
    let matchesDate = true;
    if (dateStart || dateEnd) {
      const memDate = new Date(member.membershipDate);
      if (dateStart) {
        matchesDate = matchesDate && memDate >= new Date(dateStart);
      }
      if (dateEnd) {
        matchesDate = matchesDate && memDate <= new Date(dateEnd);
      }
    }
    return matchesRole && matchesDate && matchesFamily;
  }).sort((a, b) => a.name.localeCompare(b.name));

  const handleShareWhatsAppMembers = () => {
    if (filteredMembers.length === 0) return;
    let message = `*Relatório de Membros - Família Benção de Deus*\n`;
    if (attendanceStart) message += `Período Assiduidade: ${new Date(attendanceStart).toLocaleDateString()} a ${attendanceEnd ? new Date(attendanceEnd).toLocaleDateString() : 'Hoje'}\n`;
    message += `Total Listado: ${filteredMembers.length}\n\n`;
    filteredMembers.forEach(m => {
        const rate = attendanceStart ? ` - Freq: ${getMemberAttendanceRate(m.id, attendanceStart, attendanceEnd)}%` : '';
        message += `👤 ${m.name} (${m.role})${rate}\n`;
    });
    message += `\nGerado pelo App de Gestão.`;
    window.open(`https://wa.me/?text=${encodeURIComponent(message)}`, '_blank');
  };

  // --- Logic for Events Report ---
  const filteredEvents = events.filter(event => {
    let matchesDate = true;
    if (eventDateStart || eventDateEnd) {
        if (eventDateStart) matchesDate = matchesDate && event.date >= eventDateStart;
        if (eventDateEnd) matchesDate = matchesDate && event.date <= eventDateEnd;
    }
    const matchesType = eventTypeFilter ? event.type === eventTypeFilter : true;
    return matchesDate && matchesType;
  }).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const getEventAttendanceCount = (eventId: string) => {
    return attendance.filter(a => a.eventId === eventId && a.status === 'present').length;
  };

  const handleShareWhatsAppEvents = () => {
     if (filteredEvents.length === 0) return;
     let message = `*Relatório de Eventos - Família Benção de Deus*\n`;
     if (eventDateStart) message += `Período: ${new Date(eventDateStart).toLocaleDateString()} a ${eventDateEnd ? new Date(eventDateEnd).toLocaleDateString() : 'Hoje'}\n\n`;
     
     filteredEvents.forEach(e => {
         const count = getEventAttendanceCount(e.id);
         message += `📅 ${new Date(e.date).toLocaleDateString()} - ${e.title} (${e.type})\n👥 Presentes: ${count}\n\n`;
     });
     message += `Total de Eventos: ${filteredEvents.length}`;
     window.open(`https://wa.me/?text=${encodeURIComponent(message)}`, '_blank');
  };

  const clearMemberFilters = () => {
    setRoleFilter('');
    setFamilyFilter('');
    setDateStart('');
    setDateEnd('');
    setAttendanceStart('');
    setAttendanceEnd('');
  };

  const clearEventFilters = () => {
      setEventDateStart('');
      setEventDateEnd('');
      setEventTypeFilter('');
  };

  // --- Modal Functions ---
  const handleOpenModal = (member: Member) => {
    setEditingMember(member);
    setFormData(member);
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingMember) {
      updateMember({ ...formData, id: editingMember.id } as Member);
      setIsModalOpen(false);
    }
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData(prev => ({ ...prev, photoUrl: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const familyMembersInModal = formData.familyId 
    ? members.filter(m => m.familyId === formData.familyId && m.id !== editingMember?.id)
    : [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 print:hidden">
        <h2 className="text-2xl font-bold text-slate-800">Relatórios</h2>
        <div className="flex flex-wrap gap-2">
            <button 
                onClick={() => setIsAISearchOpen(true)}
                className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors shadow-sm"
            >
                <Sparkles size={20} className="text-yellow-300" />
                Pesquisa IA
            </button>
            <button 
            onClick={activeTab === 'members' ? handleShareWhatsAppMembers : handleShareWhatsAppEvents}
            className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors"
            >
            <Share2 size={20} />
            Enviar WhatsApp
            </button>
            <button 
            onClick={handlePrint}
            className="bg-slate-800 hover:bg-slate-900 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors"
            >
            <Printer size={20} />
            Imprimir Relatório
            </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200 print:hidden">
        <button
            onClick={() => setActiveTab('members')}
            className={`px-6 py-3 text-sm font-medium flex items-center gap-2 transition-colors border-b-2 ${activeTab === 'members' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
        >
            <Users size={16} /> Listagem de Membros
        </button>
        <button
            onClick={() => setActiveTab('events')}
            className={`px-6 py-3 text-sm font-medium flex items-center gap-2 transition-colors border-b-2 ${activeTab === 'events' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
        >
            <Calendar size={16} /> Relatório de Eventos
        </button>
      </div>

      {/* --- MEMBERS TAB CONTENT --- */}
      {activeTab === 'members' && (
        <>
            <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-100 print:hidden space-y-4">
                <div className="flex items-center gap-2 text-slate-700 font-medium">
                <Filter size={18} />
                <span>Filtros de Membros</span>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div>
                    <label className="block text-xs font-medium text-slate-500 mb-1">Cargo Ministerial</label>
                    <select 
                    className="w-full p-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500"
                    value={roleFilter}
                    onChange={(e) => setRoleFilter(e.target.value)}
                    >
                    <option value="">Todos</option>
                    {Object.values(Role).map(role => (
                        <option key={role} value={role}>{role}</option>
                    ))}
                    </select>
                </div>
                <div>
                    <label className="block text-xs font-medium text-slate-500 mb-1">Família</label>
                    <select 
                    className="w-full p-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500"
                    value={familyFilter}
                    onChange={(e) => setFamilyFilter(e.target.value)}
                    >
                        <option value="">Todas</option>
                        <option value="SOLO">Solo (Sem vínculo)</option>
                        {uniqueFamilies.map(famId => (
                            <option key={famId} value={famId as string}>{famId}</option>
                        ))}
                    </select>
                </div>
                <div>
                    <label className="block text-xs font-medium text-slate-500 mb-1">Membresia (Início)</label>
                    <input 
                    type="date" 
                    className="w-full p-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500"
                    value={dateStart}
                    onChange={(e) => setDateStart(e.target.value)}
                    />
                </div>
                <div>
                    <label className="block text-xs font-medium text-slate-500 mb-1">Membresia (Fim)</label>
                    <input 
                    type="date" 
                    className="w-full p-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500"
                    value={dateEnd}
                    onChange={(e) => setDateEnd(e.target.value)}
                    />
                </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 border-t border-slate-100 pt-4">
                    <div className="md:col-span-2">
                        <p className="text-xs font-bold text-slate-400 mb-2 uppercase">Cálculo de Assiduidade</p>
                        <div className="flex gap-2">
                            <div className="flex-1">
                                <label className="block text-xs font-medium text-slate-500 mb-1">De:</label>
                                <input 
                                    type="date" 
                                    className="w-full p-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500"
                                    value={attendanceStart}
                                    onChange={(e) => setAttendanceStart(e.target.value)}
                                />
                            </div>
                            <div className="flex-1">
                                <label className="block text-xs font-medium text-slate-500 mb-1">Até:</label>
                                <input 
                                    type="date" 
                                    className="w-full p-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500"
                                    value={attendanceEnd}
                                    onChange={(e) => setAttendanceEnd(e.target.value)}
                                />
                            </div>
                        </div>
                    </div>
                    <div className="md:col-start-4 flex items-end">
                        <button 
                        onClick={clearMemberFilters}
                        className="w-full p-2 border border-slate-200 text-slate-600 rounded-lg text-sm hover:bg-slate-50 flex items-center justify-center gap-2"
                        >
                        <X size={16} /> Limpar Filtros
                        </button>
                    </div>
                </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden print:shadow-none print:border-none">
                <div className="p-6 border-b border-slate-100 bg-slate-50 print:bg-white print:border-black">
                <h3 className="font-bold text-lg text-slate-800">Listagem de Membros</h3>
                <p className="text-sm text-slate-500">Igreja Família Benção de Deus</p>
                {(roleFilter || dateStart || dateEnd || familyFilter || attendanceStart) && (
                    <div className="mt-2 text-xs text-slate-500 print:block hidden">
                    Filtros: 
                    {roleFilter && ` Cargo: ${roleFilter} |`}
                    {familyFilter && ` Família: ${familyFilter === 'SOLO' ? 'Sem Vínculo' : familyFilter} |`}
                    {dateStart && ` Membresia De: ${new Date(dateStart).toLocaleDateString()} |`}
                    {attendanceStart && ` Assiduidade De: ${new Date(attendanceStart).toLocaleDateString()} Até: ${attendanceEnd ? new Date(attendanceEnd).toLocaleDateString() : 'Hoje'}`}
                    </div>
                )}
                </div>
                <div className="overflow-x-auto">
                {filteredMembers.length > 0 ? (
                    <table className="w-full text-left text-sm text-slate-600">
                    <thead className="bg-slate-50 text-slate-800 font-semibold print:border-b print:border-black">
                        <tr>
                        <th className="p-4">Nome</th>
                        <th className="p-4">Cargo</th>
                        <th className="p-4">Família</th>
                        <th className="p-4">Status</th>
                        <th className="p-4">Telefone</th>
                        <th className="p-4 text-center">Assiduidade {attendanceStart && '*'}</th>
                        <th className="p-4">Aniversário</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {filteredMembers.map(member => {
                        const rate = getMemberAttendanceRate(member.id, attendanceStart, attendanceEnd);
                        let rateColor = 'text-green-600';
                        if (rate < 70) rateColor = 'text-yellow-600';
                        if (rate < 50) rateColor = 'text-red-600';

                        return (
                            <tr key={member.id} className="hover:bg-slate-50 group cursor-pointer" onClick={() => handleOpenModal(member)} title="Clique para editar">
                            <td className="p-4 font-medium text-slate-800 group-hover:text-indigo-600 transition-colors flex items-center gap-2">
                                {member.name}
                                <Edit2 size={12} className="opacity-0 group-hover:opacity-100 text-slate-400" />
                            </td>
                            <td className="p-4">{member.role}</td>
                            <td className="p-4">{member.familyId || 'Solo'}</td>
                            <td className="p-4">
                                <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium ${member.status === 'Ativo' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                                    {member.status}
                                </span>
                            </td>
                            <td className="p-4">{member.phone}</td>
                            <td className={`p-4 text-center font-bold ${rateColor}`}>
                                {rate}%
                            </td>
                            <td className="p-4">
                                {new Date(member.birthDate).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })}
                            </td>
                            </tr>
                        );
                        })}
                    </tbody>
                    </table>
                ) : (
                    <div className="p-8 text-center text-slate-400">
                    Nenhum membro encontrado com os filtros selecionados.
                    </div>
                )}
                </div>
                {attendanceStart && (
                    <p className="p-4 text-xs text-slate-400 italic bg-slate-50">
                        * Cálculo de assiduidade baseado no período: {new Date(attendanceStart).toLocaleDateString()} até {attendanceEnd ? new Date(attendanceEnd).toLocaleDateString() : 'Hoje'}.
                    </p>
                )}
            </div>
        </>
      )}

      {/* --- EVENTS TAB CONTENT --- */}
      {activeTab === 'events' && (
        <>
            <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-100 print:hidden space-y-4">
                <div className="flex items-center gap-2 text-slate-700 font-medium">
                <Filter size={18} />
                <span>Filtros de Eventos</span>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                   <div>
                        <label className="block text-xs font-medium text-slate-500 mb-1">Tipo de Evento</label>
                        <select 
                        className="w-full p-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500"
                        value={eventTypeFilter}
                        onChange={(e) => setEventTypeFilter(e.target.value)}
                        >
                            <option value="">Todos</option>
                            <option value="Culto">Culto</option>
                            <option value="Ensino">Ensino</option>
                            <option value="Evangelismo">Evangelismo</option>
                            <option value="Visitas">Visitas</option>
                            <option value="Missões">Missões</option>
                            <option value="Santa Ceia">Santa Ceia</option>
                            <option value="Reunião">Reunião</option>
                            <option value="Oração">Oração</option>
                            <option value="Batismo">Batismo</option>
                            <option value="Casamento">Casamento</option>
                            <option value="Confraternização">Confraternização</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-xs font-medium text-slate-500 mb-1">Data Início</label>
                        <input 
                            type="date" 
                            className="w-full p-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500"
                            value={eventDateStart}
                            onChange={(e) => setEventDateStart(e.target.value)}
                        />
                    </div>
                    <div>
                        <label className="block text-xs font-medium text-slate-500 mb-1">Data Fim</label>
                        <input 
                            type="date" 
                            className="w-full p-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500"
                            value={eventDateEnd}
                            onChange={(e) => setEventDateEnd(e.target.value)}
                        />
                    </div>
                    <div className="flex items-end">
                        <button 
                            onClick={clearEventFilters}
                            className="w-full p-2 border border-slate-200 text-slate-600 rounded-lg text-sm hover:bg-slate-50 flex items-center justify-center gap-2"
                        >
                            <X size={16} /> Limpar
                        </button>
                    </div>
                </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden print:shadow-none print:border-none">
                <div className="p-6 border-b border-slate-100 bg-slate-50 print:bg-white print:border-black">
                    <h3 className="font-bold text-lg text-slate-800">Histórico de Eventos e Assiduidade</h3>
                    <p className="text-sm text-slate-500">Igreja Família Benção de Deus</p>
                </div>
                <div className="overflow-x-auto">
                    {filteredEvents.length > 0 ? (
                        <table className="w-full text-left text-sm text-slate-600">
                            <thead className="bg-slate-50 text-slate-800 font-semibold print:border-b print:border-black">
                                <tr>
                                    <th className="p-4">Data</th>
                                    <th className="p-4">Horário</th>
                                    <th className="p-4">Título</th>
                                    <th className="p-4">Tipo</th>
                                    <th className="p-4 text-center">Membros Presentes</th>
                                    <th className="p-4 text-center">% Participação*</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {filteredEvents.map(event => {
                                    const count = getEventAttendanceCount(event.id);
                                    const activeMembersCount = members.filter(m => m.status === 'Ativo').length;
                                    const percentage = activeMembersCount > 0 ? Math.round((count / activeMembersCount) * 100) : 0;
                                    
                                    return (
                                        <tr key={event.id} className="hover:bg-slate-50">
                                            <td className="p-4">{new Date(event.date).toLocaleDateString('pt-BR')}</td>
                                            <td className="p-4">{event.time}</td>
                                            <td className="p-4 font-medium text-slate-800">{event.title}</td>
                                            <td className="p-4">
                                                <span className="bg-slate-100 px-2 py-1 rounded text-xs">{event.type}</span>
                                            </td>
                                            <td className="p-4 text-center font-bold text-indigo-600">{count}</td>
                                            <td className="p-4 text-center text-slate-500">{percentage}%</td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                            <tfoot className="bg-slate-50 font-semibold text-slate-800 border-t border-slate-200">
                                <tr>
                                    <td colSpan={4} className="p-4 text-right">Média de Presença:</td>
                                    <td className="p-4 text-center">
                                        {Math.round(filteredEvents.reduce((acc, e) => acc + getEventAttendanceCount(e.id), 0) / filteredEvents.length) || 0}
                                    </td>
                                    <td></td>
                                </tr>
                            </tfoot>
                        </table>
                    ) : (
                        <div className="p-8 text-center text-slate-400">
                            Nenhum evento encontrado no período selecionado.
                        </div>
                    )}
                </div>
                 <p className="p-4 text-xs text-slate-400 italic bg-slate-50">
                    * % Participação baseada no total de membros ativos atualmente ({members.filter(m => m.status === 'Ativo').length}).
                </p>
            </div>
        </>
      )}

      {/* AI Search Modal */}
      <AISearchModal 
        isOpen={isAISearchOpen} 
        onClose={() => setIsAISearchOpen(false)} 
        contextTitle="Relatórios e Dados Gerais"
      />

       {/* Edit Member Modal (Embedded for Report Page access) */}
       {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 print:hidden">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center">
              <h3 className="text-xl font-bold text-slate-800">
                Editar Membro
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-red-500">
                <span className="text-2xl">&times;</span>
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="flex justify-center mb-6">
                <div className="relative group cursor-pointer">
                  <img 
                    src={formData.photoUrl} 
                    alt="Preview" 
                    className="w-32 h-32 rounded-full object-cover border-4 border-slate-100 group-hover:border-indigo-100 transition-colors" 
                  />
                  <div className="absolute inset-0 flex items-center justify-center bg-black/30 rounded-full opacity-0 group-hover:opacity-100 transition-opacity">
                    <Camera className="text-white" size={32} />
                  </div>
                  <input 
                    type="file" 
                    accept="image/*"
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    onChange={handlePhotoUpload}
                  />
                  <p className="text-center text-xs text-slate-500 mt-2">Clique para alterar foto</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-slate-700 mb-1">Nome Completo</label>
                  <input 
                    required
                    type="text" 
                    className="w-full p-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500"
                    value={formData.name}
                    onChange={e => setFormData({...formData, name: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Telefone (Whatsapp)</label>
                  <input 
                    required
                    type="tel" 
                    placeholder="11999999999"
                    className="w-full p-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500"
                    value={formData.phone}
                    onChange={e => setFormData({...formData, phone: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Data Nascimento</label>
                  <input 
                    required
                    type="date" 
                    className="w-full p-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500"
                    value={formData.birthDate}
                    onChange={e => setFormData({...formData, birthDate: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Início Membresia</label>
                  <input 
                    required
                    type="date" 
                    className="w-full p-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500"
                    value={formData.membershipDate}
                    onChange={e => setFormData({...formData, membershipDate: e.target.value})}
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-slate-700 mb-1">Endereço</label>
                  <input 
                    required
                    type="text" 
                    className="w-full p-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500"
                    value={formData.address}
                    onChange={e => setFormData({...formData, address: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Cargo Ministerial</label>
                  <select 
                    className="w-full p-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500"
                    value={formData.role}
                    onChange={e => setFormData({...formData, role: e.target.value as Role})}
                  >
                    {Object.values(Role).map(role => (
                      <option key={role} value={role}>{role}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Status</label>
                  <select 
                    className="w-full p-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500"
                    value={formData.status}
                    onChange={e => setFormData({...formData, status: e.target.value as 'Ativo' | 'Desligado'})}
                  >
                    <option value="Ativo">Ativo</option>
                    <option value="Desligado">Desligado</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">ID Família (Opcional)</label>
                  <input 
                    type="text" 
                    placeholder="ex: FAM-SILVA"
                    className="w-full p-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500"
                    value={formData.familyId}
                    onChange={e => setFormData({...formData, familyId: e.target.value})}
                  />
                  <p className="text-xs text-slate-500 mt-1">Use o mesmo ID para vincular pessoas da mesma casa.</p>
                </div>

                <div className="md:col-span-2 border-t border-slate-100 pt-4 mt-2">
                    <h4 className="font-semibold text-slate-800 mb-3 flex items-center gap-2">
                        <Heart size={18} className="text-red-500" /> Estado Civil & Cônjuge
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Estado Civil</label>
                            <select 
                                className="w-full p-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500"
                                value={formData.maritalStatus}
                                onChange={e => setFormData({...formData, maritalStatus: e.target.value as any})}
                            >
                                <option value="Solteiro(a)">Solteiro(a)</option>
                                <option value="Casado(a)">Casado(a)</option>
                                <option value="Divorciado(a)">Divorciado(a)</option>
                                <option value="Viúvo(a)">Viúvo(a)</option>
                            </select>
                        </div>
                        {formData.maritalStatus === 'Casado(a)' && (
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Nome do Cônjuge (Se membro)</label>
                                <select 
                                    className="w-full p-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500"
                                    value={formData.spouseId || ''}
                                    onChange={e => setFormData({...formData, spouseId: e.target.value})}
                                >
                                    <option value="">Selecione...</option>
                                    {members
                                        .filter(m => m.id !== editingMember?.id) // Can't marry yourself
                                        .map(m => (
                                        <option key={m.id} value={m.id}>{m.name}</option>
                                    ))}
                                </select>
                            </div>
                        )}
                    </div>
                </div>

                {familyMembersInModal.length > 0 && (
                    <div className="md:col-span-2 border-t border-slate-100 pt-4 mt-2">
                        <h4 className="font-semibold text-slate-800 mb-3 flex items-center gap-2">
                            <Users size={18} className="text-indigo-500" /> Pessoas da mesma família
                        </h4>
                        <div className="bg-slate-50 rounded-lg p-3 space-y-2">
                            {familyMembersInModal.map(fm => (
                                <div key={fm.id} className="flex items-center gap-3">
                                    <img src={fm.photoUrl} alt="" className="w-8 h-8 rounded-full object-cover" />
                                    <span className="text-sm text-slate-700 font-medium">{fm.name}</span>
                                    <span className="text-xs bg-slate-200 text-slate-600 px-2 py-0.5 rounded-full">{fm.role}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

              </div>

              <div className="pt-4 flex justify-end gap-3">
                <button 
                  type="button" 
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg font-medium"
                >
                  Cancelar
                </button>
                <button 
                  type="submit" 
                  className="px-4 py-2 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700"
                >
                  Salvar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};