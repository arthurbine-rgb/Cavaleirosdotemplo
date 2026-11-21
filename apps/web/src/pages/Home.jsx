import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Calendar, Users, Info, Shield, Award, BookOpen } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { supabase } from '@/lib/customSupabaseClient';
const Home = () => {
  const [upcomingSessions, setUpcomingSessions] = useState([]);
  useEffect(() => {
    const fetchUpcomingSessions = async () => {
      try {
        const today = new Date().toISOString().split('T')[0];
        const {
          data,
          error
        } = await supabase.from('sessoes').select('*').gte('data', today).order('data', {
          ascending: true
        }).limit(3);
        if (data && !error) {
          setUpcomingSessions(data);
        }
      } catch (err) {
        console.error("Erro ao buscar sessões:", err);
      }
    };
    fetchUpcomingSessions();
  }, []);
  const formatSessaoDate = dateStr => {
    if (!dateStr) return '';
    const [y, m, d] = dateStr.split('-');
    return `${d}/${m}/${y}`;
  };
  return <>
      <Helmet>
        <title>A∴R∴L∴S∴ "CAVALEIROS DO TEMPLO" Nº 2776</title>
        <meta name="description" content="Site oficial da A∴R∴L∴S∴ &quot;CAVALEIROS DO TEMPLO&quot; Nº 2776, Oriente de São José do Rio Pardo/SP. Fraternidade, Caridade e Luz." />
      </Helmet>

      <div className="bg-white">
        {/* Hero Section */}
        <section className="relative min-h-[85vh] flex items-center pt-16 lg:pt-0 overflow-hidden">
          {/* Background Image with Overlay */}
          <div className="absolute inset-0 z-0">
            <img src="https://horizons-cdn.hostinger.com/3d7cab82-23d3-475f-8c82-d5981bc6a660/698e212378f46d71148cab37fac1ebda.jpg" alt="Masonic temple with blue walls, black and white checkered floor, golden columns, red chairs, and central altar" className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gray-900/85"></div>
          </div>

          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full relative z-10 text-center lg:text-left">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
              <motion.div initial={{
              opacity: 0,
              y: 20
            }} animate={{
              opacity: 1,
              y: 0
            }} transition={{
              duration: 0.8
            }}>
                {/* Font sizes reduced by ~30% */}
                <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold text-white mb-4 leading-tight drop-shadow-lg font-serif">
                  A∴R∴L∴S∴ "CAVALEIROS DO TEMPLO"
                </h1>
                <p className="text-lg md:text-xl text-secondary font-bold mb-4 tracking-wide drop-shadow-md">
                  Rito Escocês Antigo e Aceito | GOSP
                </p>
                <p className="text-base md:text-lg text-gray-200 mb-8 max-w-lg mx-auto lg:mx-0 font-medium leading-relaxed">
                  Por um mundo mais justo e perfeito, sob os princípios da Liberdade, Igualdade e Fraternidade no Oriente de São José do Rio Pardo/SP.
                </p>
                {/* Button sizes reduced by ~30% */}
                <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
                  <Link to="/historia">
                    <Button className="w-full sm:w-auto bg-primary text-white hover:bg-primary/90 rounded-full px-6 py-4 text-sm font-bold shadow-lg border-2 border-primary transition-all">
                      Conheça Nossa História
                    </Button>
                  </Link>
                  <Link to="/calendario-sessoes">
                    <Button variant="outline" className="w-full sm:w-auto border-2 border-white/50 text-white bg-white/10 hover:bg-white hover:text-gray-900 rounded-full px-6 py-4 text-sm font-bold transition-all backdrop-blur-sm">
                      Calendário de Sessões
                    </Button>
                  </Link>
                </div>
              </motion.div>

              <motion.div initial={{
              opacity: 0,
              scale: 0.9
            }} animate={{
              opacity: 1,
              scale: 1
            }} transition={{
              duration: 1,
              delay: 0.3
            }} className="hidden lg:flex justify-center items-center relative">
                 <div className="absolute inset-0 bg-primary/20 blur-3xl rounded-full max-w-md mx-auto aspect-square"></div>
                 <img src="https://horizons-cdn.hostinger.com/3d7cab82-23d3-475f-8c82-d5981bc6a660/ativo-2-4x-IzLL3.png" alt="Brasão Cavaleiros do Templo" className="w-3/4 max-w-md drop-shadow-[0_0_30px_rgba(255,255,255,0.15)] relative z-10" />
              </motion.div>
            </div>
          </div>
        </section>

        {/* Welcome Section */}
        <section className="py-24 bg-white relative">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-3xl mx-auto">
              <motion.div initial={{
              opacity: 0,
              y: 20
            }} whileInView={{
              opacity: 1,
              y: 0
            }} viewport={{
              once: true
            }} transition={{
              duration: 0.6
            }}>
                <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-primary/10 text-primary mb-6">
                  <Award className="w-10 h-10" />
                </div>
                <h2 className="text-4xl font-bold text-gray-900 mb-6 font-serif">Saudações Fraternais</h2>
                <div className="w-24 h-1 bg-secondary mx-auto mb-8 rounded-full"></div>
                <p className="text-xl text-gray-700 leading-relaxed font-medium">
                  Seja bem-vindo ao portal da A∴R∴L∴S∴ "CAVALEIROS DO TEMPLO" Nº 2776. 
                  Este é o nosso espaço digital para partilhar nossa história, nossas lideranças e nossas atividades com a comunidade maçônica e a sociedade em geral.
                </p>
              </motion.div>
            </div>
          </div>
        </section>

        {/* Values/Pillars Section */}
        <section className="py-20 bg-gray-50 border-y border-gray-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid md:grid-cols-3 gap-10">
              <motion.div initial={{
              opacity: 0,
              y: 20
            }} whileInView={{
              opacity: 1,
              y: 0
            }} viewport={{
              once: true
            }} transition={{
              duration: 0.5,
              delay: 0.1
            }} className="bg-white p-8 rounded-2xl shadow-md border border-gray-100 flex flex-col items-center text-center hover:shadow-xl transition-shadow">
                <div className="w-16 h-16 bg-blue-50 rounded-2xl flex items-center justify-center text-blue-600 mb-6 transform -rotate-6">
                  <BookOpen className="w-8 h-8" />
                </div>
                <h3 className="text-xl font-bold mb-3 text-gray-900">Sabedoria</h3>
                <p className="text-gray-600 font-medium leading-relaxed">
                  Buscamos o conhecimento incessante e a iluminação através do estudo das virtudes morais e intelectuais.
                </p>
              </motion.div>

              <motion.div initial={{
              opacity: 0,
              y: 20
            }} whileInView={{
              opacity: 1,
              y: 0
            }} viewport={{
              once: true
            }} transition={{
              duration: 0.5,
              delay: 0.2
            }} className="bg-white p-8 rounded-2xl shadow-md border border-gray-100 flex flex-col items-center text-center hover:shadow-xl transition-shadow">
                <div className="w-16 h-16 bg-red-50 rounded-2xl flex items-center justify-center text-red-600 mb-6 transform rotate-3">
                  <Shield className="w-8 h-8" />
                </div>
                <h3 className="text-xl font-bold mb-3 text-gray-900">Força</h3>
                <p className="text-gray-600 font-medium leading-relaxed">
                  A coragem e o vigor necessários para sustentar nossos propósitos e superar as adversidades diárias.
                </p>
              </motion.div>

              <motion.div initial={{
              opacity: 0,
              y: 20
            }} whileInView={{
              opacity: 1,
              y: 0
            }} viewport={{
              once: true
            }} transition={{
              duration: 0.5,
              delay: 0.3
            }} className="bg-white p-8 rounded-2xl shadow-md border border-gray-100 flex flex-col items-center text-center hover:shadow-xl transition-shadow">
                <div className="w-16 h-16 bg-yellow-50 rounded-2xl flex items-center justify-center text-yellow-600 mb-6 transform -rotate-3">
                  <Award className="w-8 h-8" />
                </div>
                <h3 className="text-xl font-bold mb-3 text-gray-900">Beleza</h3>
                <p className="text-gray-600 font-medium leading-relaxed">
                  A harmonia em nossas actions e o amor fraternal que adorna e embeleza a nossa união em Loja.
                </p>
              </motion.div>
            </div>
          </div>
        </section>

        {/* Quick Links / Info Cards */}
        <section className="py-24 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid md:grid-cols-3 gap-8 items-stretch">
              
              <motion.div whileHover={{
              y: -5
            }} className="bg-gray-50 p-8 rounded-2xl border border-gray-200 flex flex-col items-center text-center h-full">
                <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center text-primary mb-6">
                  <Users className="w-8 h-8" />
                </div>
                <h3 className="text-xl font-bold mb-3">Diretoria Atual</h3>
                <p className="text-gray-600 mb-6 font-medium flex-grow">Conheça os veneráveis irmãos que conduzem os trabalhos em nossa atual gestão administrativa.</p>
                <Link to="/diretoria">
                  <Button variant="outline" className="text-primary border-primary font-bold hover:bg-primary hover:text-white rounded-full">
                    Ver Quadro de Oficiais <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </Link>
              </motion.div>

              <motion.div whileHover={{
              y: -5
            }} className="bg-primary text-white p-8 rounded-2xl shadow-2xl flex flex-col items-center text-center transform md:-translate-y-8 relative overflow-hidden h-full">
                <div className="absolute top-0 right-0 opacity-10 transform translate-x-4 -translate-y-4">
                  <Calendar className="w-32 h-32" />
                </div>
                <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mb-6 relative z-10 backdrop-blur-sm">
                  <Calendar className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-2xl font-bold mb-6 relative z-10 font-serif">Próximas Sessões</h3>
                <ul className="w-full text-left space-y-4 mb-8 font-medium relative z-10 flex-grow">
                  {upcomingSessions.length > 0 ? upcomingSessions.map((session, i) => <li key={i} className="flex flex-col border-b border-white/20 pb-3">
                        <div className="flex justify-between items-center mb-1">
                          <span className="font-bold text-lg">{formatSessaoDate(session.data)} {session.hora ? `às ${session.hora.slice(0, 5)}` : ''}</span>
                          <span className="px-2 py-1 bg-white/10 rounded text-xs font-bold tracking-wider">{session.tipo || 'Sessão'}</span>
                        </div>
                        <span className="text-white/80 text-sm truncate" title={session.descricao || 'Sessão regular'}>{session.descricao || 'Sessão regular'}</span>
                      </li>) : <li className="text-center text-white/70 py-4">Nenhuma sessão agendada em breve.</li>}
                </ul>
                <Link to="/calendario-sessoes" className="w-full relative z-10">
                  <Button className="w-full bg-white text-primary hover:bg-gray-100 rounded-full font-bold shadow-lg">
                    Calendário Completo
                  </Button>
                </Link>
              </motion.div>

              <motion.div whileHover={{
              y: -5
            }} className="bg-gray-50 p-8 rounded-2xl border border-gray-200 flex flex-col items-center text-center h-full">
                <div className="w-16 h-16 bg-secondary/10 rounded-full flex items-center justify-center text-secondary mb-6">
                  <Info className="w-8 h-8" />
                </div>
                <h3 className="text-xl font-bold mb-3">Contato</h3>
                <p className="text-gray-600 mb-6 font-medium flex-grow">Dúvidas, intenção de nos visitar ou busca por mais informações? Entre em contato conosco.</p>
                <Link to="/contact">
                  <Button variant="outline" className="text-secondary border-secondary font-bold hover:bg-secondary hover:text-white rounded-full">
                    Fale Conosco <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </Link>
              </motion.div>
              
            </div>
          </div>
        </section>
      </div>
    </>;
};
export default Home;