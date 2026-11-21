import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import { motion } from 'framer-motion';
import { Calendar as CalendarIcon, RefreshCw } from 'lucide-react';
import { supabase } from '@/lib/customSupabaseClient';
import { useSupabaseSync } from '@/utils/SupabaseDataSync';

import CalendarioFiltros from '@/components/CalendarioFiltros';
import CalendarioEventosManager from '@/components/CalendarioEventosManager';
import SessaoDetalhesModal from '@/components/SessaoDetalhesModal';
import CalendarioLegenda from '@/components/CalendarioLegenda';

const CalendarioPublico = () => {
  const [filters, setFilters] = useState({
    tipo: 'Todos',
    local: 'Todos',
    periodo: 'Todos',
    status: 'Todas'
  });
  
  const [eventos, setEventos] = useState([]);
  const [locations, setLocations] = useState([]);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchPublicEvents = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase.from('sessoes')
        .select('*')
        .order('data', { ascending: true });
        
      if (error) throw error;
      
      const validEvents = data || [];
      setEventos(validEvents);

      const uniqueLocations = [...new Set(validEvents.map(e => e.local).filter(Boolean))];
      setLocations(uniqueLocations);
    } catch(err) {
      console.error("Error fetching public calendar:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPublicEvents();
  }, []);

  useSupabaseSync('sessoes', fetchPublicEvents);

  const filteredEvents = eventos.filter(e => {
    if (filters.tipo !== 'Todos' && e.tipo !== filters.tipo) return false;
    if (filters.local !== 'Todos' && e.local !== filters.local) return false;
    return true;
  });

  return (
    <>
      <Helmet>
        <title>Calendário de Sessões - A∴R∴L∴S∴ Cavaleiros do Templo</title>
        <meta name="description" content="Calendário público de eventos e sessões maçônicas. Acompanhe feriados, recessos e reuniões." />
      </Helmet>

      <div className="min-h-screen bg-gray-50/50">
        <div className="relative pt-24 pb-16 md:pt-32 md:pb-24 overflow-hidden">
          <div className="absolute inset-0 z-0">
            <img 
              src="https://images.unsplash.com/photo-1703641853850-32f80b219f85" 
              alt="Templo Maçônico" 
              className="w-full h-full object-cover object-center"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#0a192f]/95 via-[#0a192f]/80 to-[#0a192f]/60 mix-blend-multiply"></div>
          </div>
          
          <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-[#ffd700]/20 text-[#ffd700] mb-6 backdrop-blur-sm border border-[#ffd700]/30 shadow-lg">
                <CalendarIcon className="w-8 h-8" />
              </div>
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold text-white mb-6 tracking-tight">
                Calendário de Sessões
              </h1>
              <p className="text-lg md:text-xl text-gray-200 max-w-2xl mx-auto font-medium">
                Acompanhe a programação oficial sincronizada (Supabase).
              </p>
            </motion.div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 -mt-10 relative z-20">
          <div className="mb-8">
            <CalendarioFiltros filters={filters} setFilters={setFilters} locations={locations} />
          </div>

          <motion.div 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }} 
            transition={{ duration: 0.5, delay: 0.2 }}
            className="bg-gray-50/50 rounded-2xl"
          >
            {loading ? (
               <div className="py-20 text-center flex flex-col items-center justify-center">
                 <RefreshCw className="w-10 h-10 animate-spin text-[#0a192f] mb-4" />
                 <p className="text-gray-600 font-medium">Carregando calendário...</p>
               </div>
            ) : (
              <CalendarioEventosManager 
                eventos={filteredEvents} 
                onEventClick={(evt) => setSelectedEvent(evt)} 
              />
            )}
          </motion.div>

          <CalendarioLegenda />
        </div>

        <SessaoDetalhesModal 
          isOpen={!!selectedEvent} 
          onClose={() => setSelectedEvent(null)} 
          session={selectedEvent} 
        />

      </div>
    </>
  );
};

export default CalendarioPublico;