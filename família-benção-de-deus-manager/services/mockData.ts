import { Member, Visitor, ChurchEvent, Attendance, Role } from '../types';

export const INITIAL_MEMBERS: Member[] = [
  {
    id: '1',
    name: 'Carlos Silva',
    phone: '11999999999',
    address: 'Rua das Flores, 123',
    birthDate: '1980-05-15',
    membershipDate: '2015-01-10',
    photoUrl: 'https://picsum.photos/200/200?random=1',
    role: Role.PASTOR,
    status: 'Ativo',
    familyId: 'fam_1',
    maritalStatus: 'Casado(a)',
    spouseId: '2'
  },
  {
    id: '2',
    name: 'Ana Silva',
    phone: '11988888888',
    address: 'Rua das Flores, 123',
    birthDate: '1982-08-20',
    membershipDate: '2015-01-10',
    photoUrl: 'https://picsum.photos/200/200?random=2',
    role: Role.MIN_LOUVOR,
    status: 'Ativo',
    familyId: 'fam_1',
    maritalStatus: 'Casado(a)',
    spouseId: '1'
  },
  {
    id: '3',
    name: 'João Santos',
    phone: '11977777777',
    address: 'Av. Paulista, 1000',
    birthDate: '1995-12-10',
    membershipDate: '2020-03-15',
    photoUrl: 'https://picsum.photos/200/200?random=3',
    role: Role.MIDIAS,
    status: 'Ativo',
    maritalStatus: 'Solteiro(a)'
  },
  {
    id: '4',
    name: 'Maria Oliveira',
    phone: '11966666666',
    address: 'Rua Augusta, 500',
    birthDate: '1990-02-28',
    membershipDate: '2019-06-01',
    photoUrl: 'https://picsum.photos/200/200?random=4',
    role: Role.MEMBRO,
    status: 'Ativo',
    maritalStatus: 'Solteiro(a)'
  }
];

export const INITIAL_VISITORS: Visitor[] = [
  {
    id: 'v1',
    name: 'Roberto Pereira',
    phone: '11955554444',
    visitDate: '2023-10-01',
    assignedMemberId: '1',
    invitedByMemberId: '3',
    eventId: 'e1',
    photoUrl: 'https://picsum.photos/200/200?random=5',
    notes: 'Interessado no grupo de jovens.'
  }
];

// Generate some recent and future events
const today = new Date();
const formatDate = (date: Date) => date.toISOString().split('T')[0];

export const INITIAL_EVENTS: ChurchEvent[] = [
  {
    id: 'e1',
    title: 'Culto da Família',
    date: formatDate(new Date(today.getFullYear(), today.getMonth(), today.getDate() - 7)), // 7 days ago
    time: '19:00',
    description: 'Culto de celebração',
    type: 'Culto'
  },
  {
    id: 'e2',
    title: 'Escola Bíblica',
    date: formatDate(new Date(today.getFullYear(), today.getMonth(), today.getDate() - 3)), // 3 days ago
    time: '20:00',
    description: 'Estudo de Romanos',
    type: 'Ensino'
  },
  {
    id: 'e3',
    title: 'Culto de Jovens',
    date: formatDate(today), // Today
    time: '19:30',
    description: 'Sábado à noite',
    type: 'Culto'
  },
  {
    id: 'e4',
    title: 'Santa Ceia',
    date: formatDate(new Date(today.getFullYear(), today.getMonth(), today.getDate() + 7)), // Next week
    time: '09:00',
    description: 'Primeiro domingo do mês',
    type: 'Santa Ceia'
  }
];

export const INITIAL_ATTENDANCE: Attendance[] = [
  { eventId: 'e1', memberId: '1', status: 'present' },
  { eventId: 'e1', memberId: '2', status: 'present' },
  { eventId: 'e1', memberId: '3', status: 'present' },
  { eventId: 'e2', memberId: '1', status: 'present' },
  { eventId: 'e2', memberId: '2', status: 'absent' }, // Simulating absence
];