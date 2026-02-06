import React, { useState } from 'react';
import { useChurch } from '../context/ChurchContext';
import { ChurchEvent } from '../types';
import { Plus, CheckCircle, Circle, Calendar as CalIcon, Repeat, Edit, Search, Image as ImageIcon, Share2, Send, Users, Copy } from 'lucide-react';

type RecurrenceType = 'none' | 'weekly' | 'biweekly' | 'monthly';

export const Events: React.FC = () => {
  const { events, members, attendance, addEvent, updateEvent, toggleAttendance } = useChurch();
  const [selectedEventId, setSelectedEventId] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isBroadcastModalOpen, setIsBroadcastModalOpen] = useState(false);
  const [eventToBroadcast, setEventToBroadcast] = useState<ChurchEvent | null>(null);
  const [editingEvent, setEditingEvent] = useState<ChurchEvent | null>(null);
  const [attendanceSearch, setAttendanceSearch] = useState('');
  
  // Event Form State
  const [formData, setFormData] = useState<Partial<ChurchEvent>>({
    title: '',
    date: new Date().toISOString().split('T')[0],
    time: '19:00',
    type: 'Culto',
    description: '',
    imageUrl: ''
  });
  
  // Recurrence State
  const [recurrence, setRecurrence] = useState<RecurrenceType>('none');
  const [recurrenceCount, setRecurrenceCount] = useState<number>(1);

  const sortedEvents = [...events].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const handleOpenModal = (event?: ChurchEvent) => {
    if (event) {
        setEditingEvent(event);
        setFormData(event);
    } else {
        setEditingEvent(null);
        setFormData({
            title: '',
            date: new Date().toISOString().split('T')[0],
            time: '19:00',
            type: 'Culto',
            description: '',
            imageUrl: ''
        });
    }
    setRecurrence('none');
    setRecurrenceCount(1);
    setIsModalOpen(true);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData(prev => ({ ...prev, imageUrl: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (editingEvent) {
        // Update existing event
        updateEvent({ ...formData, id: editingEvent.id } as ChurchEvent);
    } else {
        // Create new event(s)
        const baseDate = new Date(formData.date!);
        const count = recurrence === 'none' ? 1 : recurrenceCount;
        
        for (let i = 0; i < count; i++) {
            const nextDate = new Date(baseDate);
            
            if (i > 0) {
                if (recurrence === 'weekly') {
                    nextDate.setDate(baseDate.getDate() + (i * 7));
                } else if (recurrence === 'biweekly') {
                    nextDate.setDate(baseDate.getDate() + (i * 14));
                } else if (recurrence === 'monthly') {
                    nextDate.setMonth(baseDate.getMonth() + i);
                }
            }

            const formattedDate = nextDate.toISOString().split('T')[0];
            
            addEvent({ 
                ...formData, 
                date: formattedDate,
                id: `${Date.now()}-${i}` 
            } as ChurchEvent);
        }
    }

    setIsModalOpen(false);
  };

  const handleBroadcast = (event: ChurchEvent) => {
    setEventToBroadcast(event);
    setIsBroadcastModalOpen(true);
  };

  const constructMessage = (name: string, event: ChurchEvent) => {
    return `Olá ${name}! Convite especial da Igreja Família Benção de Deus:
*${event.title}*
📅 Data: ${new Date(event.date).toLocaleDateString('pt-BR')}
⏰ Horário: ${event.time}
${event.description}

Esperamos você!`;
  };

  const sendToMember = (phone: string, name: string) => {
    if (!eventToBroadcast) return;
    const message = constructMessage(name, eventToBroadcast);
    const encodedMessage = encodeURIComponent(message);
    window.open(`https://wa.me/55${phone.replace(/\D/g, '')}?text=${encodedMessage}`, '_blank');
  };

  const handleShareImageToGroup = async () => {
    if (!eventToBroadcast) return;

    if (!eventToBroadcast.imageUrl) {
        alert("Este evento não possui uma imagem anexada para compartilhar.");
        return;
    }

    try {
        // Fetch the image from the data URL
        const response = await fetch(eventToBroadcast.imageUrl);
        const blob = await response.blob();

        // Write to clipboard
        await navigator.clipboard.write([
            new ClipboardItem({
                [blob.type]: blob
            })
        ]);

        alert("A imagem do evento foi copiada para sua área de transferência!\n\nO WhatsApp Web será aberto em uma nova aba. Selecione o GRUPO desejado e pressione 'CTRL + V' (ou Colar) na caixa de mensagem para enviar a imagem.");

        // Open WhatsApp Web
        window.open('https://web.whatsapp.com/', '_blank');

    } catch (error) {
        console.error("Erro ao copiar imagem:", error);
        alert("Não foi possível copiar a imagem automaticamente. Verifique se o navegador tem permissão de acesso à área de transferência.");
    }
  };

  const isPresent = (eventId: string, memberId: string) => {
    return attendance.some(a => a.eventId === eventId && a.memberId === memberId && a.status === 'present');
  };

  const getAttendanceCount = (eventId: string) => {
    return attendance.filter(a => a.eventId === eventId && a.status === 'present').length;
  };

  const getEventTypeColor = (type: string) => {
    switch (type) {
      case 'Culto': return 'bg-purple-100 text-purple-700';
      case 'Santa Ceia': return 'bg-red-100 text-red-700';
      case 'Ensino': return 'bg-blue-100 text-blue-700';
      case 'Missões': return 'bg-green-100 text-green-700';
      case 'Evangelismo': return 'bg-orange-100 text-orange-700';
      case 'Reunião': return 'bg-slate-100 text-slate-700';
      case 'Batismo': return 'bg-cyan-100 text-cyan-700';
      case 'Casamento': return 'bg-pink-100 text-pink-700';
      case 'Confraternização': return 'bg-yellow-100 text-yellow-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  // Filter members for attendance list
  const filteredMembersForAttendance = members.filter(m => 
    m.name.toLowerCase().includes(attendanceSearch.toLowerCase())
  );

  return (
    <div className="space-y-6">
       <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-slate-800">Eventos e Cultos</h2>
        <button 
          onClick={() => handleOpenModal()}
          className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors"
        >
          <Plus size={20} />
          Agendar Evento
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[calc(100vh-200px)]">
        
        {/* Events List */}
        <div className="lg:col-span-1 bg-white rounded-xl shadow-sm border border-slate-100 flex flex-col overflow-hidden">
          <div className="p-4 border-b border-slate-100 bg-slate-50">
            <h3 className="font-semibold text-slate-700">Agenda</h3>
          </div>
          <div className="flex-1 overflow-y-auto p-2 space-y-2">
            {sortedEvents.map(event => {
                const isFuture = new Date(event.date) >= new Date(new Date().setHours(0,0,0,0));
                return (
                    <div 
                        key={event.id}
                        onClick={() => setSelectedEventId(event.id)}
                        className={`p-4 rounded-lg cursor-pointer transition-colors border group relative ${
                        selectedEventId === event.id 
                            ? 'bg-indigo-50 border-indigo-200 ring-1 ring-indigo-200' 
                            : 'bg-white border-slate-100 hover:border-slate-300'
                        }`}
                    >
                        <div className="flex justify-between items-start mb-1">
                        <h4 className={`font-bold ${selectedEventId === event.id ? 'text-indigo-700' : 'text-slate-800'}`}>
                            {event.title}
                        </h4>
                        <span className={`text-xs px-2 py-1 rounded-full ${getEventTypeColor(event.type)}`}>
                            {event.type}
                        </span>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-slate-500 mb-2">
                        <CalIcon size={14} />
                        <span>{new Date(event.date).toLocaleDateString('pt-BR')} às {event.time}</span>
                        </div>
                        <div className="text-xs text-slate-400 flex justify-between items-center h-6">
                            <span>{getAttendanceCount(event.id)} presentes</span>
                            
                            {isFuture && (
                                <div className="flex gap-1" onClick={(e) => e.stopPropagation()}>
                                    <button 
                                        onClick={() => handleBroadcast(event)}
                                        className="p-1 text-slate-400 hover:text-green-600 hover:bg-green-100 rounded"
                                        title="Divulgar"
                                    >
                                        <Share2 size={14} />
                                    </button>
                                    <button 
                                        onClick={() => handleOpenModal(event)}
                                        className="p-1 text-slate-400 hover:text-indigo-600 hover:bg-indigo-100 rounded"
                                        title="Editar evento"
                                    >
                                        <Edit size={14} />
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                );
            })}
          </div>
        </div>

        {/* Attendance Register Area / Event Details */}
        <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-slate-100 flex flex-col overflow-hidden">
          {selectedEventId ? (
             <>
               <div className="p-4 border-b border-slate-100 bg-slate-50">
                 <div className="flex justify-between items-center mb-4">
                    <div className="flex items-center gap-4">
                        {events.find(e => e.id === selectedEventId)?.imageUrl && (
                            <img 
                                src={events.find(e => e.id === selectedEventId)?.imageUrl} 
                                alt="Capa" 
                                className="w-16 h-16 object-cover rounded-lg border border-slate-200 cursor-pointer"
                                onClick={() => {
                                    const evt = events.find(e => e.id === selectedEventId);
                                    if(evt?.imageUrl) {
                                        const win = window.open();
                                        win?.document.write('<img src="' + evt.imageUrl + '" style="width:100%;"/>');
                                    }
                                }}
                            />
                        )}
                        <div>
                            <h3 className="font-semibold text-slate-700">Lista de Presença</h3>
                            <p className="text-xs text-slate-500">
                                {events.find(e => e.id === selectedEventId)?.title} - {new Date(events.find(e => e.id === selectedEventId)?.date || '').toLocaleDateString('pt-BR')}
                            </p>
                        </div>
                    </div>
                    <div className="text-sm font-medium text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full">
                        Total: {getAttendanceCount(selectedEventId)}
                    </div>
                 </div>
                 <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                    <input 
                        type="text" 
                        placeholder="Buscar membro para marcar presença..." 
                        className="w-full pl-9 pr-4 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        value={attendanceSearch}
                        onChange={(e) => setAttendanceSearch(e.target.value)}
                    />
                 </div>
               </div>
               
               <div className="flex-1 overflow-y-auto p-4">
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                   {filteredMembersForAttendance.filter(m => m.status === 'Ativo').map(member => {
                     const present = isPresent(selectedEventId, member.id);
                     return (
                       <div 
                         key={member.id}
                         onClick={() => toggleAttendance(selectedEventId, member.id)}
                         className={`flex items-center justify-between p-3 rounded-lg border cursor-pointer select-none transition-all ${
                           present 
                            ? 'bg-green-50 border-green-200' 
                            : 'bg-white border-slate-100 hover:bg-slate-50'
                         }`}
                       >
                         <div className="flex items-center gap-3">
                           <img src={member.photoUrl} alt="" className="w-8 h-8 rounded-full bg-slate-200 object-cover" />
                           <span className={`font-medium ${present ? 'text-green-800' : 'text-slate-600'}`}>
                             {member.name}
                           </span>
                         </div>
                         {present 
                           ? <CheckCircle className="text-green-500" size={20} />
                           : <Circle className="text-slate-300" size={20} />
                         }
                       </div>
                     );
                   })}
                 </div>
                 {filteredMembersForAttendance.some(m => m.status === 'Desligado') && (
                    <div className="mt-6 border-t border-slate-100 pt-4 opacity-60">
                         <p className="text-xs font-bold text-slate-400 mb-2">MEMBROS DESLIGADOS</p>
                         <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            {filteredMembersForAttendance.filter(m => m.status === 'Desligado').map(member => {
                                const present = isPresent(selectedEventId, member.id);
                                return (
                                <div 
                                    key={member.id}
                                    onClick={() => toggleAttendance(selectedEventId, member.id)}
                                    className={`flex items-center justify-between p-3 rounded-lg border cursor-pointer select-none transition-all ${
                                    present 
                                        ? 'bg-green-50 border-green-200' 
                                        : 'bg-slate-50 border-slate-200 hover:bg-slate-100'
                                    }`}
                                >
                                    <div className="flex items-center gap-3">
                                    <img src={member.photoUrl} alt="" className="w-8 h-8 rounded-full bg-slate-200 object-cover grayscale" />
                                    <span className={`font-medium ${present ? 'text-green-800' : 'text-slate-500'}`}>
                                        {member.name}
                                    </span>
                                    </div>
                                    {present 
                                    ? <CheckCircle className="text-green-500" size={20} />
                                    : <Circle className="text-slate-300" size={20} />
                                    }
                                </div>
                                );
                            })}
                         </div>
                    </div>
                 )}
               </div>
             </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-slate-400 p-8 text-center">
              <CalIcon size={48} className="mb-4 opacity-20" />
              <p>Selecione um evento ao lado para gerenciar a lista de presença.</p>
            </div>
          )}
        </div>
      </div>

       {/* Modal Create/Edit Event */}
       {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center">
              <h3 className="text-xl font-bold text-slate-800">
                {editingEvent ? 'Editar Evento' : 'Novo Evento'}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-red-500">
                <span className="text-2xl">&times;</span>
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              {/* Image Upload */}
              <div className="flex justify-center mb-4">
                <div className="relative w-full h-40 bg-slate-100 rounded-lg border-2 border-dashed border-slate-300 hover:border-indigo-400 flex flex-col items-center justify-center cursor-pointer overflow-hidden group">
                   {formData.imageUrl ? (
                       <img src={formData.imageUrl} className="w-full h-full object-cover" alt="Preview" />
                   ) : (
                       <div className="flex flex-col items-center text-slate-400">
                           <ImageIcon size={32} />
                           <span className="text-xs mt-2">Clique para adicionar imagem de capa</span>
                       </div>
                   )}
                   <input 
                    type="file" 
                    accept="image/*"
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    onChange={handleImageUpload}
                  />
                  {formData.imageUrl && (
                      <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                          <span className="text-white text-sm font-medium">Trocar Imagem</span>
                      </div>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Título</label>
                <input required type="text" className="w-full p-2 border rounded-lg" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                   <label className="block text-sm font-medium text-slate-700 mb-1">Data</label>
                   <input required type="date" className="w-full p-2 border rounded-lg" value={formData.date} onChange={e => setFormData({...formData, date: e.target.value})} />
                </div>
                <div>
                   <label className="block text-sm font-medium text-slate-700 mb-1">Horário</label>
                   <input required type="time" className="w-full p-2 border rounded-lg" value={formData.time} onChange={e => setFormData({...formData, time: e.target.value})} />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Tipo</label>
                <select className="w-full p-2 border rounded-lg" value={formData.type} onChange={e => setFormData({...formData, type: e.target.value as any})}>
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
                <label className="block text-sm font-medium text-slate-700 mb-1">Descrição</label>
                <textarea className="w-full p-2 border rounded-lg" rows={2} value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} />
              </div>

              {/* Recurrence Section - Only for new events */}
              {!editingEvent && (
                <div className="bg-slate-50 p-4 rounded-lg border border-slate-100">
                    <div className="flex items-center gap-2 text-indigo-700 font-medium mb-2">
                        <Repeat size={16} />
                        <span>Recorrência</span>
                    </div>
                    <div className="space-y-3">
                        <div>
                            <label className="block text-xs font-medium text-slate-500 mb-1">Repetir</label>
                            <select 
                                className="w-full p-2 border rounded-lg text-sm"
                                value={recurrence}
                                onChange={(e) => setRecurrence(e.target.value as RecurrenceType)}
                            >
                                <option value="none">Não repetir</option>
                                <option value="weekly">Semanalmente (A cada 7 dias)</option>
                                <option value="biweekly">Quinzenalmente (A cada 14 dias)</option>
                                <option value="monthly">Mensalmente (Mesmo dia)</option>
                            </select>
                        </div>
                        
                        {recurrence !== 'none' && (
                            <div>
                                <label className="block text-xs font-medium text-slate-500 mb-1">Quantidade de Ocorrências</label>
                                <div className="flex items-center gap-2">
                                    <input 
                                        type="number" 
                                        min="2" 
                                        max="52" 
                                        className="w-full p-2 border rounded-lg text-sm" 
                                        value={recurrenceCount}
                                        onChange={(e) => setRecurrenceCount(parseInt(e.target.value))}
                                    />
                                    <span className="text-xs text-slate-500 whitespace-nowrap">vezes</span>
                                </div>
                                <p className="text-xs text-slate-400 mt-1 italic">
                                    Serão criados {recurrenceCount} eventos.
                                </p>
                            </div>
                        )}
                    </div>
                </div>
              )}

              <button type="submit" className="w-full py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700">
                {editingEvent ? 'Salvar Alterações' : 'Criar Evento(s)'}
              </button>
            </form>
          </div>
        </div>
       )}

       {/* Modal Broadcast WhatsApp */}
       {isBroadcastModalOpen && eventToBroadcast && (
           <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
             <div className="bg-white rounded-xl shadow-xl w-full max-w-lg max-h-[80vh] flex flex-col">
                <div className="p-6 border-b border-slate-100 flex justify-between items-center">
                    <div>
                        <h3 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                            <Share2 className="text-green-600" size={24}/> Divulgar no WhatsApp
                        </h3>
                        <p className="text-xs text-slate-500 mt-1">Envie o convite individualmente ou compartilhe a imagem.</p>
                    </div>
                    <button onClick={() => setIsBroadcastModalOpen(false)} className="text-slate-400 hover:text-red-500">
                        <span className="text-2xl">&times;</span>
                    </button>
                </div>
                
                {/* Share Image To Group Button */}
                <div className="px-6 py-4 bg-slate-50 border-b border-slate-100">
                    <button 
                        onClick={handleShareImageToGroup}
                        className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white py-3 rounded-lg font-medium transition-colors shadow-sm"
                    >
                        <Users size={18} /> Compartilhar Imagem em Grupo
                    </button>
                    <p className="text-[10px] text-center text-slate-500 mt-2">
                        Copia a imagem e abre o WhatsApp Web para você colar (CTRL+V).
                    </p>
                </div>

                <div className="px-6 py-2">
                     <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Envio Individual</p>
                </div>

                <div className="flex-1 overflow-y-auto px-6 pb-6 space-y-2">
                    {members.filter(m => m.status === 'Ativo').map(member => (
                        <div key={member.id} className="flex justify-between items-center p-3 bg-slate-50 rounded-lg border border-slate-100">
                            <div className="flex items-center gap-3">
                                <img src={member.photoUrl} className="w-8 h-8 rounded-full bg-white object-cover" alt="" />
                                <div>
                                    <p className="font-medium text-slate-700">{member.name}</p>
                                    <p className="text-xs text-slate-400">{member.phone}</p>
                                </div>
                            </div>
                            <button 
                                onClick={() => sendToMember(member.phone, member.name)}
                                className="flex items-center gap-1 bg-green-500 hover:bg-green-600 text-white px-3 py-1.5 rounded-lg text-sm transition-colors"
                            >
                                <Send size={14} /> Enviar
                            </button>
                        </div>
                    ))}
                </div>
             </div>
           </div>
       )}
    </div>
  );
};