import React from 'react';
import { Button } from '@/components/ui/button';
import { Calendar as CalendarIcon, Download, Mail } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

const CalendarioIntegracoes = ({ session }) => {
  const { toast } = useToast();

  const formatGoogleDate = (dateStr, timeStr) => {
    const d = new Date(`${dateStr}T${timeStr || '20:00'}:00`);
    const pad = (n) => String(n).padStart(2, '0');
    return `${d.getUTCFullYear()}${pad(d.getUTCMonth()+1)}${pad(d.getUTCDate())}T${pad(d.getUTCHours())}${pad(d.getUTCMinutes())}${pad(d.getUTCSeconds())}Z`;
  };

  const generateGoogleLink = () => {
    const startDate = formatGoogleDate(session.data_sessao, session.hora_sessao);
    const dEnd = new Date(`${session.data_sessao}T${session.hora_sessao || '20:00'}:00`);
    dEnd.setHours(dEnd.getHours() + 2); // default 2 hour duration
    
    const pad = (n) => String(n).padStart(2, '0');
    const endDate = `${dEnd.getUTCFullYear()}${pad(dEnd.getUTCMonth()+1)}${pad(dEnd.getUTCDate())}T${pad(dEnd.getUTCHours())}${pad(dEnd.getUTCMinutes())}${pad(dEnd.getUTCSeconds())}Z`;

    const title = encodeURIComponent(session.descricao || session.tipo);
    const details = encodeURIComponent(session.observacoes || '');
    const location = encodeURIComponent(session.local || '');

    return `https://calendar.google.com/calendar/u/0/r/eventedit?dates=${startDate}/${endDate}&text=${title}&details=${details}&location=${location}`;
  };

  const generateOutlookLink = () => {
    const startDate = formatGoogleDate(session.data_sessao, session.hora_sessao);
    const title = encodeURIComponent(session.descricao || session.tipo);
    const details = encodeURIComponent(session.observacoes || '');
    const location = encodeURIComponent(session.local || '');
    
    return `https://outlook.live.com/calendar/0/deeplink/compose?path=/calendar/action/compose&rru=addevent&subject=${title}&body=${details}&location=${location}&startdt=${startDate}`;
  };

  const downloadICS = () => {
    const startDate = formatGoogleDate(session.data_sessao, session.hora_sessao);
    const dEnd = new Date(`${session.data_sessao}T${session.hora_sessao || '20:00'}:00`);
    dEnd.setHours(dEnd.getHours() + 2);
    
    const pad = (n) => String(n).padStart(2, '0');
    const endDate = `${dEnd.getUTCFullYear()}${pad(dEnd.getUTCMonth()+1)}${pad(dEnd.getUTCDate())}T${pad(dEnd.getUTCHours())}${pad(dEnd.getUTCMinutes())}${pad(dEnd.getUTCSeconds())}Z`;

    const icsContent = `BEGIN:VCALENDAR
VERSION:2.0
PRODID:-//Cavaleiros do Templo//Calendar//PT
BEGIN:VEVENT
UID:${session.id}@cavaleirosdotemplo.com
DTSTAMP:${startDate}
DTSTART:${startDate}
DTEND:${endDate}
SUMMARY:${session.descricao || session.tipo}
DESCRIPTION:${session.observacoes || ''}
LOCATION:${session.local || ''}
END:VEVENT
END:VCALENDAR`;

    const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
    const link = document.createElement('a');
    link.href = window.URL.createObjectURL(blob);
    link.setAttribute('download', `sessao-${session.data_sessao}.ics`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    toast({
      title: "Download Iniciado",
      description: "O arquivo de calendário (.ics) foi baixado.",
    });
  };

  return (
    <div className="flex flex-wrap gap-2 mt-4 pt-4 border-t border-gray-100">
      <Button 
        variant="outline" 
        size="sm" 
        className="flex-1 min-w-[120px] bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-100 hover:text-blue-800"
        onClick={() => window.open(generateGoogleLink(), '_blank')}
      >
        <CalendarIcon className="w-4 h-4 mr-2" /> Google
      </Button>
      <Button 
        variant="outline" 
        size="sm" 
        className="flex-1 min-w-[120px] bg-sky-50 text-sky-700 border-sky-200 hover:bg-sky-100 hover:text-sky-800"
        onClick={() => window.open(generateOutlookLink(), '_blank')}
      >
        <Mail className="w-4 h-4 mr-2" /> Outlook
      </Button>
      <Button 
        variant="outline" 
        size="sm" 
        className="flex-1 min-w-[120px] bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100 hover:text-gray-800"
        onClick={downloadICS}
      >
        <Download className="w-4 h-4 mr-2" /> .iCal
      </Button>
    </div>
  );
};

export default CalendarioIntegracoes;