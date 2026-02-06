import React, { useState } from 'react';
import { useChurch } from '../context/ChurchContext';
import { Visitor, Member, Role } from '../types';
import { UserPlus, User, Phone, Calendar, HeartHandshake, Camera, Edit2, UserCheck, MessageCircle, Search, Heart, Link as LinkIcon, Sparkles } from 'lucide-react';
import { AISearchModal } from '../components/AISearchModal';

export const Visitors: React.FC = () => {
  const { visitors, members, events, addVisitor, updateVisitor, addMember, deleteVisitor } = useChurch();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isAISearchOpen, setIsAISearchOpen] = useState(false);
  const [editingVisitor, setEditingVisitor] = useState<Visitor | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  
  // State to track if we are converting a visitor to a member
  const [isConvertingToMember, setIsConvertingToMember] = useState(false);

  // Extended form data to support Member conversion
  const [formData, setFormData] = useState<Partial<Visitor & Member>>({
    name: '',
    phone: '',
    visitDate: new Date().toISOString().split('T')[0],
    assignedMemberId: '',
    invitedByMemberId: '',
    eventId: '',
    photoUrl: 'https://picsum.photos/200/200?random=v',
    notes: '',
    // Member fields
    address: '',
    role: Role.MEMBRO,
    status: 'Ativo',
    birthDate: '',
    membershipDate: new Date().toISOString().split('T')[0],
    familyId: '',
    maritalStatus: 'Solteiro(a)',
    spouseId: ''
  });

  // Phone Mask Helper
  const formatPhone = (value: string) => {
    const numbers = value.replace(/\D/g, '');
    if (numbers.length > 11) return numbers.replace(/(\d{2})(\d{5})(\d{4}).*/, '($1) $2-$3');
    if (numbers.length > 10) return numbers.replace(/(\d{2})(\d{5})(\d{4})/, '($1) $2-$3');
    if (numbers.length > 6) return numbers.replace(/(\d{2})(\d{4})(\d{0,4})/, '($1) $2-$3');
    if (numbers.length > 2) return numbers.replace(/(\d{2})/, '($1) ');
    return numbers;
  };

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, phone: formatPhone(e.target.value) });
  };

  const handleOpenModal = (visitor?: Visitor) => {
    setIsConvertingToMember(false);
    if (visitor) {
        setEditingVisitor(visitor);
        setFormData({
            ...visitor,
            // Initialize member fields empty or default
            address: '',
            role: Role.MEMBRO,
            status: 'Ativo',
            birthDate: '',
            membershipDate: new Date().toISOString().split('T')[0],
            familyId: '',
            maritalStatus: 'Solteiro(a)',
            spouseId: ''
        });
    } else {
        setEditingVisitor(null);
        setFormData({
            name: '',
            phone: '',
            visitDate: new Date().toISOString().split('T')[0],
            assignedMemberId: '',
            invitedByMemberId: '',
            eventId: '',
            photoUrl: `https://picsum.photos/200/200?random=${Date.now()}`,
            notes: '',
            address: '',
            role: Role.MEMBRO,
            status: 'Ativo',
            birthDate: '',
            membershipDate: new Date().toISOString().split('T')[0],
            familyId: '',
            maritalStatus: 'Solteiro(a)',
            spouseId: ''
        });
    }
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (isConvertingToMember) {
        // Create Member
        const newMember: Member = {
            id: Date.now().toString(),
            name: formData.name || '',
            phone: formData.phone || '',
            address: formData.address || '',
            birthDate: formData.birthDate || '',
            membershipDate: formData.membershipDate || '',
            photoUrl: formData.photoUrl || '',
            role: formData.role || Role.MEMBRO,
            status: 'Ativo',
            familyId: formData.familyId,
            maritalStatus: formData.maritalStatus || 'Solteiro(a)',
            spouseId: formData.spouseId
        };
        
        addMember(newMember);
        
        // Remove Visitor
        if (editingVisitor) {
            deleteVisitor(editingVisitor.id);
        }
        
        alert(`${formData.name} foi registrado como membro com sucesso!`);
    } else {
        // Save Visitor
        if (editingVisitor) {
            updateVisitor({ 
                id: editingVisitor.id,
                name: formData.name!,
                phone: formData.phone!,
                visitDate: formData.visitDate!,
                assignedMemberId: formData.assignedMemberId,
                invitedByMemberId: formData.invitedByMemberId,
                eventId: formData.eventId,
                photoUrl: formData.photoUrl,
                notes: formData.notes
            });
        } else {
            addVisitor({ 
                id: `vis_${Date.now()}`,
                name: formData.name!,
                phone: formData.phone!,
                visitDate: formData.visitDate!,
                assignedMemberId: formData.assignedMemberId,
                invitedByMemberId: formData.invitedByMemberId,
                eventId: formData.eventId,
                photoUrl: formData.photoUrl,
                notes: formData.notes
            });
        }
    }
    setIsModalOpen(false);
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

  // Filter events that match the visit date
  const eventsOnVisitDate = events.filter(e => e.date === formData.visitDate);

  const filteredVisitors = visitors.filter(v => 
    v.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h2 className="text-2xl font-bold text-slate-800">Visitantes</h2>
        <div className="flex gap-2">
            <button 
                onClick={() => setIsAISearchOpen(true)}
                className="bg-white border border-slate-200 text-indigo-600 hover:bg-indigo-50 px-4 py-2 rounded-lg flex items-center gap-2 transition-colors shadow-sm"
            >
                <Sparkles size={18} className="text-indigo-500" />
                Pesquisa IA
            </button>
            <button 
            onClick={() => handleOpenModal()}
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors"
            >
            <UserPlus size={20} />
            Registrar Visitante
            </button>
        </div>
      </div>

       {/* Search Bar */}
       <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-100">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
          <input 
            type="text" 
            placeholder="Buscar visitante por nome..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>
      </div>

      {/* AI Search Modal */}
      <AISearchModal 
        isOpen={isAISearchOpen} 
        onClose={() => setIsAISearchOpen(false)} 
        contextTitle="Visitantes"
      />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredVisitors.map(visitor => {
          const responsible = members.find(m => m.id === visitor.assignedMemberId);
          const inviter = members.find(m => m.id === visitor.invitedByMemberId);
          const event = events.find(e => e.id === visitor.eventId);
          
          return (
            <div key={visitor.id} className="bg-white rounded-xl shadow-sm border border-slate-100 p-6 hover:shadow-md transition-all relative group">
               <button 
                 onClick={() => handleOpenModal(visitor)}
                 className="absolute top-4 right-4 text-slate-400 hover:text-indigo-600 opacity-0 group-hover:opacity-100 transition-opacity"
               >
                 <Edit2 size={16} />
               </button>

               <div className="flex items-start justify-between mb-4">
                 <div className="flex items-center gap-3">
                   <img 
                     src={visitor.photoUrl || "https://picsum.photos/200/200?gray"} 
                     alt={visitor.name}
                     className="w-12 h-12 rounded-full object-cover border border-slate-100" 
                   />
                   <div>
                     <h3 className="font-bold text-slate-800 leading-tight">{visitor.name}</h3>
                     <p className="text-xs text-slate-500">{new Date(visitor.visitDate).toLocaleDateString('pt-BR')}</p>
                   </div>
                 </div>
               </div>

               <div className="space-y-3 mb-4">
                 <div className="flex items-center gap-2 text-sm text-slate-600">
                    <span className="text-slate-700">{visitor.phone}</span>
                    <div className="flex gap-1 ml-auto">
                         <a 
                             href={`tel:${visitor.phone.replace(/\D/g, '')}`} 
                             className="p-1 text-slate-400 hover:text-green-600 hover:bg-green-50 rounded"
                             title="Ligar"
                         >
                             <Phone size={14} />
                         </a>
                         <a 
                             href={`https://wa.me/55${visitor.phone.replace(/\D/g, '')}`} 
                             target="_blank"
                             rel="noreferrer"
                             className="p-1 text-slate-400 hover:text-green-600 hover:bg-green-50 rounded"
                             title="WhatsApp"
                         >
                             <MessageCircle size={14} />
                         </a>
                     </div>
                 </div>
                 {event && (
                    <div className="flex items-center gap-2 text-sm text-slate-600">
                        <Calendar size={14} className="text-slate-400" />
                        <span className="truncate">{event.title}</span>
                    </div>
                 )}
                 {inviter && (
                     <div className="flex items-center gap-2 text-sm text-slate-600">
                        <HeartHandshake size={14} className="text-slate-400" />
                        <span className="text-xs">Convidado por: <span className="font-medium text-slate-700">{inviter.name}</span></span>
                     </div>
                 )}
                 {visitor.notes && (
                   <div className="text-sm text-slate-500 bg-slate-50 p-2 rounded italic mt-2">
                     "{visitor.notes}"
                   </div>
                 )}
               </div>

               <div className="pt-4 border-t border-slate-100">
                 <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Responsável pelo contato</p>
                 {responsible ? (
                   <div className="flex items-center gap-2 text-sm text-slate-700">
                     <img src={responsible.photoUrl} className="w-6 h-6 rounded-full object-cover" alt="" />
                     <span>{responsible.name}</span>
                   </div>
                 ) : (
                   <span className="text-sm text-red-400">Não atribuído</span>
                 )}
               </div>
            </div>
          );
        })}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
             <div className="p-6 border-b border-slate-100 flex justify-between items-center">
              <h3 className="text-xl font-bold text-slate-800">
                {isConvertingToMember 
                    ? 'Registrar Visitante como Membro' 
                    : (editingVisitor ? 'Editar Visitante' : 'Novo Visitante')
                }
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-red-500">
                <span className="text-2xl">&times;</span>
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
               
               {/* Converting Banner */}
               {editingVisitor && !isConvertingToMember && (
                   <div className="bg-indigo-50 border border-indigo-100 p-4 rounded-lg flex items-center justify-between mb-4">
                       <div className="text-sm text-indigo-700">
                           Este visitante decidiu fazer parte da igreja?
                       </div>
                       <button 
                         type="button"
                         onClick={() => setIsConvertingToMember(true)}
                         className="text-xs font-bold bg-indigo-600 text-white px-3 py-1.5 rounded-lg hover:bg-indigo-700 flex items-center gap-1"
                        >
                           <UserCheck size={14} /> Tornar Membro
                       </button>
                   </div>
               )}

               {/* Photo Upload */}
               <div className="flex justify-center mb-4">
                <div className="relative group cursor-pointer">
                  <img 
                    src={formData.photoUrl} 
                    alt="Preview" 
                    className="w-24 h-24 rounded-full object-cover border-4 border-slate-100 group-hover:border-indigo-100 transition-colors" 
                  />
                  <div className="absolute inset-0 flex items-center justify-center bg-black/30 rounded-full opacity-0 group-hover:opacity-100 transition-opacity">
                    <Camera className="text-white" size={24} />
                  </div>
                  <input 
                    type="file" 
                    accept="image/*"
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    onChange={handlePhotoUpload}
                  />
                </div>
              </div>

               <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Nome do Visitante</label>
                  <input required type="text" className="w-full p-2 border rounded-lg" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Telefone / Whatsapp</label>
                  <div className="flex gap-2">
                    <input 
                        required 
                        type="tel" 
                        placeholder="(11) 99999-9999"
                        className="w-full p-2 border rounded-lg" 
                        value={formData.phone} 
                        onChange={handlePhoneChange} 
                    />
                    {formData.phone && (
                          <div className="flex items-center gap-1">
                             <a 
                                href={`tel:${formData.phone?.replace(/\D/g, '')}`} 
                                className="p-2 bg-slate-100 text-slate-600 rounded-lg hover:bg-green-100 hover:text-green-700"
                                title="Ligar agora"
                             >
                                <Phone size={20} />
                             </a>
                             <a 
                                href={`https://wa.me/55${formData.phone?.replace(/\D/g, '')}`} 
                                target="_blank"
                                rel="noreferrer"
                                className="p-2 bg-slate-100 text-slate-600 rounded-lg hover:bg-green-100 hover:text-green-700"
                                title="Enviar WhatsApp"
                             >
                                <MessageCircle size={20} />
                             </a>
                          </div>
                      )}
                  </div>
                </div>

                {/* FIELDS VISIBLE ONLY WHEN CONVERTING TO MEMBER */}
                {isConvertingToMember && (
                    <div className="space-y-4 border-t border-indigo-100 pt-4 bg-indigo-50/30 p-4 rounded-lg">
                        <h4 className="font-bold text-indigo-700 text-sm flex items-center gap-2">
                             <UserCheck size={16} /> Dados de Membresia
                        </h4>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Endereço</label>
                            <input required type="text" className="w-full p-2 border rounded-lg" value={formData.address} onChange={e => setFormData({...formData, address: e.target.value})} />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Data Nascimento</label>
                                <input required type="date" className="w-full p-2 border rounded-lg" value={formData.birthDate} onChange={e => setFormData({...formData, birthDate: e.target.value})} />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Início Membresia</label>
                                <input required type="date" className="w-full p-2 border rounded-lg" value={formData.membershipDate} onChange={e => setFormData({...formData, membershipDate: e.target.value})} />
                            </div>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Cargo</label>
                            <select className="w-full p-2 border rounded-lg" value={formData.role} onChange={e => setFormData({...formData, role: e.target.value as Role})}>
                                {Object.values(Role).map(role => (
                                <option key={role} value={role}>{role}</option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Estado Civil</label>
                            <select 
                                className="w-full p-2 border border-slate-200 rounded-lg"
                                value={formData.maritalStatus}
                                onChange={e => setFormData({...formData, maritalStatus: e.target.value as any})}
                            >
                                <option value="Solteiro(a)">Solteiro(a)</option>
                                <option value="Casado(a)">Casado(a)</option>
                                <option value="Divorciado(a)">Divorciado(a)</option>
                                <option value="Viúvo(a)">Viúvo(a)</option>
                            </select>
                        </div>
                    </div>
                )}

                {/* VISITOR FIELDS (Only show if NOT converting, or keep showing to preserve info?) 
                    Ideally when converting, we might hide some visitor specific stuff like 'Assigned Member' 
                    as it's less relevant for the new member profile, but let's keep it simple.
                */}
                {!isConvertingToMember && (
                <>
                    <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Data da Visita</label>
                    <input 
                        required 
                        type="date" 
                        className="w-full p-2 border rounded-lg" 
                        value={formData.visitDate} 
                        onChange={e => {
                            setFormData({...formData, visitDate: e.target.value, eventId: ''}); // Reset event if date changes
                        }} 
                    />
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Evento Visitado</label>
                            <select 
                                className="w-full p-2 border rounded-lg" 
                                value={formData.eventId} 
                                onChange={e => setFormData({...formData, eventId: e.target.value})}
                            >
                                <option value="">Selecione o evento...</option>
                                {eventsOnVisitDate.length > 0 ? (
                                    eventsOnVisitDate.map(e => (
                                        <option key={e.id} value={e.id}>{e.title} ({e.time})</option>
                                    ))
                                ) : (
                                    <option value="" disabled>Nenhum evento nesta data</option>
                                )}
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Convidado por</label>
                            <select 
                                className="w-full p-2 border rounded-lg" 
                                value={formData.invitedByMemberId} 
                                onChange={e => setFormData({...formData, invitedByMemberId: e.target.value})}
                            >
                                <option value="">Selecione quem convidou...</option>
                                {members.map(m => (
                                <option key={m.id} value={m.id}>{m.name}</option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Membro Responsável (Follow-up)</label>
                    <select 
                        className="w-full p-2 border rounded-lg" 
                        value={formData.assignedMemberId} 
                        onChange={e => setFormData({...formData, assignedMemberId: e.target.value})}
                    >
                        <option value="">Selecione um membro...</option>
                        {members.map(m => (
                        <option key={m.id} value={m.id}>{m.name}</option>
                        ))}
                    </select>
                    </div>
                    <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Observações</label>
                    <textarea className="w-full p-2 border rounded-lg" rows={3} value={formData.notes} onChange={e => setFormData({...formData, notes: e.target.value})} />
                    </div>
                </>
                )}

                <button type="submit" className={`w-full py-2 text-white rounded-lg hover:opacity-90 transition-colors ${isConvertingToMember ? 'bg-indigo-600 font-bold shadow-md' : 'bg-indigo-600'}`}>
                    {isConvertingToMember ? 'Confirmar como Membro' : 'Salvar Visitante'}
                </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};