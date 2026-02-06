import React, { createContext, useContext, useState, useEffect } from 'react';
import { Member, Visitor, ChurchEvent, Attendance, AppState } from '../types';
import { INITIAL_ATTENDANCE, INITIAL_EVENTS, INITIAL_MEMBERS, INITIAL_VISITORS } from '../services/mockData';

interface ChurchContextType extends AppState {
  addMember: (member: Member) => void;
  updateMember: (member: Member) => void;
  addVisitor: (visitor: Visitor) => void;
  updateVisitor: (visitor: Visitor) => void;
  deleteVisitor: (id: string) => void;
  addEvent: (event: ChurchEvent) => void;
  updateEvent: (event: ChurchEvent) => void;
  toggleAttendance: (eventId: string, memberId: string) => void;
  getMemberAttendanceRate: (memberId: string, startDate?: string, endDate?: string) => number;
}

const ChurchContext = createContext<ChurchContextType | undefined>(undefined);

export const ChurchProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [members, setMembers] = useState<Member[]>(INITIAL_MEMBERS);
  const [visitors, setVisitors] = useState<Visitor[]>(INITIAL_VISITORS);
  const [events, setEvents] = useState<ChurchEvent[]>(INITIAL_EVENTS);
  const [attendance, setAttendance] = useState<Attendance[]>(INITIAL_ATTENDANCE);

  const addMember = (member: Member) => {
    setMembers(prev => [...prev, member]);
  };

  const updateMember = (updatedMember: Member) => {
    setMembers(prev => prev.map(m => m.id === updatedMember.id ? updatedMember : m));
  };

  const addVisitor = (visitor: Visitor) => {
    setVisitors(prev => [...prev, visitor]);
  };

  const updateVisitor = (updatedVisitor: Visitor) => {
    setVisitors(prev => prev.map(v => v.id === updatedVisitor.id ? updatedVisitor : v));
  };

  const deleteVisitor = (id: string) => {
    setVisitors(prev => prev.filter(v => v.id !== id));
  };

  const addEvent = (event: ChurchEvent) => {
    setEvents(prev => [...prev, event]);
  };

  const updateEvent = (updatedEvent: ChurchEvent) => {
    setEvents(prev => prev.map(e => e.id === updatedEvent.id ? updatedEvent : e));
  };

  const toggleAttendance = (eventId: string, memberId: string) => {
    setAttendance(prev => {
      const exists = prev.find(a => a.eventId === eventId && a.memberId === memberId);
      if (exists) {
        return prev.filter(a => !(a.eventId === eventId && a.memberId === memberId));
      } else {
        return [...prev, { eventId, memberId, status: 'present' }];
      }
    });
  };

  const getMemberAttendanceRate = (memberId: string, startDate?: string, endDate?: string) => {
    let pastEvents = events.filter(e => new Date(e.date) <= new Date());
    
    if (startDate) {
        pastEvents = pastEvents.filter(e => new Date(e.date) >= new Date(startDate));
    }
    if (endDate) {
        pastEvents = pastEvents.filter(e => new Date(e.date) <= new Date(endDate));
    }

    if (pastEvents.length === 0) return 0;
    
    const presentCount = attendance.filter(a => 
      a.memberId === memberId && 
      pastEvents.some(e => e.id === a.eventId) &&
      a.status === 'present'
    ).length;

    return Math.round((presentCount / pastEvents.length) * 100);
  };

  return (
    <ChurchContext.Provider value={{
      members,
      visitors,
      events,
      attendance,
      addMember,
      updateMember,
      addVisitor,
      updateVisitor,
      deleteVisitor,
      addEvent,
      updateEvent,
      toggleAttendance,
      getMemberAttendanceRate
    }}>
      {children}
    </ChurchContext.Provider>
  );
};

export const useChurch = () => {
  const context = useContext(ChurchContext);
  if (!context) {
    throw new Error('useChurch must be used within a ChurchProvider');
  }
  return context;
};