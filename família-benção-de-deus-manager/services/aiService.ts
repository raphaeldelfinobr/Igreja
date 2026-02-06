import { GoogleGenAI } from "@google/genai";
import { AppState } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const askChurchAI = async (question: string, data: AppState): Promise<string> => {
  try {
    // Prepare a summarized context to avoid excessive token usage, though for small datasets full JSON is fine.
    const context = JSON.stringify({
      members: data.members.map(m => ({ 
        name: m.name, 
        role: m.role, 
        status: m.status, 
        familyId: m.familyId,
        birthDate: m.birthDate,
        membershipDate: m.membershipDate,
        phone: m.phone
      })),
      visitors: data.visitors.map(v => ({
        name: v.name,
        visitDate: v.visitDate,
        notes: v.notes,
        invitedBy: data.members.find(m => m.id === v.invitedByMemberId)?.name
      })),
      events: data.events.map(e => ({
        id: e.id,
        title: e.title,
        date: e.date,
        type: e.type
      })),
      attendanceSummary: data.events.map(e => {
        const count = data.attendance.filter(a => a.eventId === e.id && a.status === 'present').length;
        return { event: e.title, date: e.date, count };
      })
    });

    const prompt = `
      Você é um assistente administrativo inteligente para a Igreja Família Benção de Deus.
      Abaixo estão os dados atuais do sistema em formato JSON.
      
      DADOS:
      ${context}
      
      PERGUNTA DO USUÁRIO:
      "${question}"
      
      INSTRUÇÕES:
      1. Responda baseando-se APENAS nos dados fornecidos.
      2. Se a resposta envolver listar pessoas, use formatação de lista.
      3. Seja cordial e direto.
      4. Se não encontrar a informação, diga que não há registros correspondentes nos dados atuais.
      5. Formate a resposta de forma legível (pode usar Markdown simples).
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });

    return response.text || "Desculpe, não consegui processar sua solicitação.";
  } catch (error) {
    console.error("AI Error:", error);
    return "Ocorreu um erro ao consultar a Inteligência Artificial. Verifique sua conexão ou tente novamente mais tarde.";
  }
};