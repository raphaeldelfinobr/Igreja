export enum Role {
  PASTOR = 'Pastor',
  DIACONO = 'Diácono',
  PRESBITERO = 'Presbítero',
  MESTRE = 'Mestre',
  EVANGELISTA = 'Evangelista',
  MIN_LOUVOR = 'Min. Louvor',
  MIN_INFANTIL = 'Min. Infantil',
  TESOUREIRO = 'Tesoureiro',
  MIDIAS = 'Mídias',
  MEMBRO = 'Membro',
}

export interface Member {
  id: string;
  name: string;
  phone: string;
  address: string;
  birthDate: string; // ISO Date YYYY-MM-DD
  membershipDate: string; // ISO Date YYYY-MM-DD
  photoUrl: string;
  role: Role;
  status: 'Ativo' | 'Desligado';
  inactiveDate?: string; // Date when member was deactivated
  familyId?: string; // Links members of the same family
  maritalStatus: 'Solteiro(a)' | 'Casado(a)' | 'Viúvo(a)' | 'Divorciado(a)';
  spouseId?: string; // ID of the spouse if married
}

export interface Visitor {
  id: string;
  name: string;
  phone: string;
  visitDate: string;
  assignedMemberId?: string; // Member responsible for follow-up
  invitedByMemberId?: string; // Member who invited
  eventId?: string; // Event attended
  photoUrl?: string;
  notes?: string;
}

export interface ChurchEvent {
  id: string;
  title: string;
  date: string; // ISO Date YYYY-MM-DD
  time: string; // HH:mm
  description: string;
  type: 'Culto' | 'Ensino' | 'Evangelismo' | 'Visitas' | 'Missões' | 'Santa Ceia' | 'Reunião' | 'Oração' | 'Batismo' | 'Casamento' | 'Confraternização';
  imageUrl?: string;
}

export interface Attendance {
  eventId: string;
  memberId: string;
  status: 'present' | 'absent';
}

export interface AppState {
  members: Member[];
  visitors: Visitor[];
  events: ChurchEvent[];
  attendance: Attendance[];
}