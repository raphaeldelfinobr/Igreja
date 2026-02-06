import React, { useState } from 'react';
import { useChurch } from '../context/ChurchContext';
import { Member, Role } from '../types';
import { Plus, Search, Edit2, Phone, Link as LinkIcon, Camera, Heart, Users, MessageCircle, Sparkles, Filter, ArrowLeft } from 'lucide-react';
import { AISearchModal } from '../components/AISearchModal';

export const Members: React.FC = () => {
  const { members, addMember, updateMember } = useChurch();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isAISearchOpen, setIsAISearchOpen] = useState(false);
  const [editingMember, setEditingMember] = useState<Member | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'Todos' | 'Ativo' | 'Desligado'>('Todos');
  
  // History stack to manage navigation between family members within the modal
  const [editHistory, setEditHistory] = useState<Member[]>([]);

  const [formData, setFormData] = useState<Partial<Member>>({
    name: '',
    phone: '',
    address: '',
    birthDate: '',
    membershipDate: '',
    photoUrl: 'https://picsum.photos/200/300',
    role: Role.MEMBRO,
    status: 'Ativo',
    inactiveDate: '',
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

  const handleOpenModal = (member?: Member) => {
    setEditHistory([]); // Clear history when opening fresh
    if (member) {
      setEditingMember(member);
      setFormData(member);
    } else {
      setEditingMember(null);
      setFormData({
        name: '',
        phone: '',
        address: '',
        birthDate: '',
        membershipDate: '',
        photoUrl: `https://picsum.photos/200/200?random=${Date.now()}`,
        role: Role.MEMBRO,
        status: 'Ativo',
        inactiveDate: '',
        familyId: '',
        maritalStatus: 'Solteiro(a)',
        spouseId: ''
      });
    }
    setIsModalOpen(true);
  };

  // Logic to navigate to a family member inside the modal
  const handleNavigateToFamilyMember = (familyMember: Member) => {
      // Push current state (with unsaved changes if any) to history
      // Note: We cast formData as Member to save it. If it's a new member (no ID), this might be tricky, 
      // but usually family members are linked to existing ones.
      if (formData.name) {
         setEditHistory(prev => [...prev, { ...formData, id: editingMember?.id || 'temp' } as Member]);
      }
      
      setEditingMember(familyMember);
      setFormData(familyMember);
  };

  const handleBackHistory = () => {
      if (editHistory.length === 0) return;
      
      const previousMember = editHistory[editHistory.length - 1];
      const newHistory = editHistory.slice(0, -1);
      
      setEditHistory(newHistory);
      setEditingMember(previousMember.id === 'temp' ? null : previousMember);
      setFormData(previousMember);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const dataToSave = { ...formData };
    
    // Clear inactive date if status is Active
    if (dataToSave.status === 'Ativo') {
        dataToSave.inactiveDate = undefined;
    }

    if (editingMember && editingMember.id !== 'temp') {
      updateMember({ ...dataToSave, id: editingMember.id } as Member);
    } else {
      addMember({ ...dataToSave, id: Date.now().toString() } as Member);
    }
    
    // If there is history, maybe we shouldn't close? 
    // For simplicity, let's close the modal on save.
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

  const filteredMembers = members.filter(m => {
    const matchesSearch = m.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          m.role.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === 'Todos' ? true : m.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  // Determine Family Members (excluding self)
  const familyMembers = formData.familyId 
    ? members.filter(m => m.familyId === formData.familyId && m.id !== editingMember?.id)
    : [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h2 className="text-2xl font-bold text-slate-800">Gestão de Membros</h2>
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
            <Plus size={20} />
            Novo Membro
            </button>
        </div>
      </div>

      {/* Search & Filter Bar */}
      <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-100 flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
          <input 
            type="text" 
            placeholder="Buscar por nome ou cargo..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>
        <div className="flex items-center gap-2 min-w-[200px]">
            <Filter size={20} className="text-slate-400" />
            <select 
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as any)}
                className="w-full p-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm text-slate-700"
            >
                <option value="Todos">Todos os Status</option>
                <option value="Ativo">Apenas Ativos</option>
                <option value="Desligado">Apenas Desligados</option>
            </select>
        </div>
      </div>

      {/* Members Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {filteredMembers.map(member => (
          <div key={member.id} className={`bg-white rounded-xl shadow-sm border overflow-hidden hover:shadow-md transition-shadow ${member.status === 'Desligado' ? 'border-red-100 opacity-75' : 'border-slate-100'}`}>
            <div className="p-6 flex items-start gap-4">
              <div className="relative">
                <img 
                    src={member.photoUrl} 
                    alt={member.name} 
                    className={`w-16 h-16 rounded-full object-cover border-2 ${member.status === 'Ativo' ? 'border-indigo-50' : 'border-red-50 grayscale'}`}
                />
              </div>
              
              <div className="flex-1">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-bold text-slate-800">{member.name}</h3>
                    <div className="flex gap-2 mt-1">
                        <span className="inline-block px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 text-xs font-medium">
                        {member.role}
                        </span>
                        {member.status === 'Desligado' && (
                            <span className="inline-block px-2 py-0.5 rounded-full bg-red-50 text-red-700 text-xs font-medium">
                            Desligado
                            </span>
                        )}
                    </div>
                  </div>
                  <button onClick={() => handleOpenModal(member)} className="text-slate-400 hover:text-indigo-600">
                    <Edit2 size={16} />
                  </button>
                </div>
                
                <div className="mt-4 space-y-2 text-sm text-slate-600">
                  <div className="flex items-center gap-2">
                     <span className="w-20 text-xs text-slate-400 uppercase font-bold tracking-wider">Família:</span>
                     {member.familyId ? (
                         <span className="flex items-center gap-1 text-slate-700 bg-slate-100 px-2 py-0.5 rounded text-xs">
                           <LinkIcon size={12}/> ID: {member.familyId}
                         </span>
                     ) : (
                       <span className="text-slate-400 italic text-xs">Sem vínculo</span>
                     )}
                  </div>
                   <div className="flex items-center gap-2">
                     <span className="w-20 text-xs text-slate-400 uppercase font-bold tracking-wider">Telefone:</span>
                     <div className="flex items-center gap-2">
                         <span className="text-slate-700">{member.phone}</span>
                         <div className="flex gap-1">
                            <a 
                                href={`tel:${member.phone.replace(/\D/g, '')}`} 
                                className="p-1 text-slate-400 hover:text-green-600 hover:bg-green-50 rounded"
                                title="Ligar"
                            >
                                <Phone size={14} />
                            </a>
                            <a 
                                href={`https://wa.me/55${member.phone.replace(/\D/g, '')}`} 
                                target="_blank"
                                rel="noreferrer"
                                className="p-1 text-slate-400 hover:text-green-600 hover:bg-green-50 rounded"
                                title="WhatsApp"
                            >
                                <MessageCircle size={14} />
                            </a>
                         </div>
                     </div>
                  </div>
                  <div className="flex items-center gap-2">
                     <span className="w-20 text-xs text-slate-400 uppercase font-bold tracking-wider">Membresia:</span>
                     <span>{new Date(member.membershipDate).toLocaleDateString('pt-BR')}</span>
                  </div>
                  {member.status === 'Desligado' && member.inactiveDate && (
                      <div className="flex items-center gap-2 text-red-600/70">
                        <span className="w-20 text-xs uppercase font-bold tracking-wider">Saída:</span>
                        <span>{new Date(member.inactiveDate).toLocaleDateString('pt-BR')}</span>
                     </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* AI Search Modal */}
      <AISearchModal 
        isOpen={isAISearchOpen} 
        onClose={() => setIsAISearchOpen(false)} 
        contextTitle="Membros"
      />

      {/* Modal Form */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center">
              <div className="flex items-center gap-3">
                  {editHistory.length > 0 && (
                      <button 
                        onClick={handleBackHistory}
                        className="p-1.5 rounded-full hover:bg-slate-100 text-slate-500"
                        title="Voltar para membro anterior"
                      >
                          <ArrowLeft size={20} />
                      </button>
                  )}
                  <h3 className="text-xl font-bold text-slate-800">
                    {editingMember && editingMember.id !== 'temp' ? 'Editar Membro' : 'Novo Membro'}
                  </h3>
              </div>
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
                  <div className="flex gap-2">
                      <input 
                        required
                        type="tel" 
                        placeholder="(11) 99999-9999"
                        className="w-full p-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500"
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
                
                {formData.status === 'Desligado' && (
                    <div className="animate-in fade-in slide-in-from-top-2">
                        <label className="block text-sm font-medium text-red-600 mb-1">Data de Desligamento</label>
                        <input 
                            required
                            type="date" 
                            className="w-full p-2 border border-red-200 rounded-lg focus:ring-2 focus:ring-red-500 bg-red-50"
                            value={formData.inactiveDate || ''}
                            onChange={e => setFormData({...formData, inactiveDate: e.target.value})}
                        />
                    </div>
                )}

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

                {familyMembers.length > 0 && (
                    <div className="md:col-span-2 border-t border-slate-100 pt-4 mt-2">
                        <h4 className="font-semibold text-slate-800 mb-3 flex items-center gap-2">
                            <Users size={18} className="text-indigo-500" /> Pessoas da mesma família
                        </h4>
                        <div className="bg-slate-50 rounded-lg p-3 space-y-2">
                            {familyMembers.map(fm => (
                                <div 
                                    key={fm.id} 
                                    className="flex items-center gap-3 p-2 hover:bg-white rounded-lg cursor-pointer transition-colors border border-transparent hover:border-slate-200"
                                    onClick={() => handleNavigateToFamilyMember(fm)}
                                    title="Clique para abrir cadastro"
                                >
                                    <img src={fm.photoUrl} alt="" className="w-8 h-8 rounded-full object-cover" />
                                    <div className="flex-1">
                                        <div className="flex justify-between items-center">
                                            <span className="text-sm text-slate-700 font-medium">{fm.name}</span>
                                            <span className="text-xs text-indigo-500 font-medium flex items-center gap-1">
                                                Abrir <Edit2 size={10} />
                                            </span>
                                        </div>
                                        <span className="text-xs bg-slate-200 text-slate-600 px-2 py-0.5 rounded-full">{fm.role}</span>
                                    </div>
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