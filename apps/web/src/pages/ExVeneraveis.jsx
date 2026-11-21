import React from 'react';
import { Helmet } from 'react-helmet';
import { motion } from 'framer-motion';
import { History, Medal } from 'lucide-react';

const ExVeneraveis = () => {
  const pastMasters = [
    { name: 'Thiago da Silva Asnar', period: '2025/2027' },
    { name: 'David Mereu Moreno', period: '2023/2025' },
    { name: 'Fernando José Boscolo Bertho', period: '2021/2023' },
    { name: 'Fábio Dias Guimarães', period: '2019/2021' },
    { name: 'Herbert Braz Medeiros Andreghetto', period: '2017/2019' },
    { name: 'Marcos Roberto Fernandes', period: '2015/2017' },
    { name: 'Fernando Pinheiro Passos', period: '2013/2015' },
    { name: 'José Garcia Júnior', period: '2011/2013' },
    { name: 'José Carlos Sernaglia Conceição Júnior', period: '2009/2011' },
    { name: 'Dijalma Ferreira de Lima', period: '2007/2009' },
    { name: 'Ivan Celso Cassiano', period: '2005/2007' },
    { name: 'Carlos Alberto González', period: '2003/2005' },
    { name: 'Irineu Teixeira Amorim', period: '2001/2003' },
    { name: 'Wladimir Fagioli', period: '1999 a 2001' },
    { name: 'Antonio Henrique Magalhães', period: '1993 a 1999' }
  ];

  return (
    <>
      <Helmet>
        <title>Galeria de Veneráveis Mestres - A∴R∴L∴S∴ "CAVALEIROS DO TEMPLO"</title>
        <meta name="description" content="Homenagem aos Irmãos que conduziram os trabalhos da nossa oficina ao longo de sua história." />
      </Helmet>

      <div className="bg-gray-50 min-h-screen">
        <header className="bg-primary text-white py-16 md:py-24 relative overflow-hidden">
          <div className="absolute inset-0 bg-black/10"></div>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 mb-6 shadow-xl">
                <History className="w-10 h-10" />
              </div>
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6">Galeria de Veneráveis Mestres</h1>
              <p className="text-lg md:text-xl text-primary-foreground/90 max-w-3xl mx-auto font-medium leading-relaxed">
                Mestres instalados que, com sabedoria, dedicação e amor fraternal, guiaram os destinos de nossa Loja ao longo de sua história.
              </p>
            </motion.div>
          </div>
        </header>

        <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24">
          <div className="relative">
            {/* Vertical timeline line */}
            <div className="absolute left-8 md:left-1/2 top-0 bottom-0 w-1 bg-gradient-to-b from-primary/50 via-secondary/50 to-primary/10 transform -translate-x-1/2 rounded-full"></div>
            
            <div className="space-y-12">
              {pastMasters.map((master, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-100px" }}
                  transition={{ duration: 0.6, delay: index * 0.05 }}
                  className={`relative flex items-center ${index % 2 === 0 ? 'md:flex-row-reverse' : ''}`}
                >
                  {/* Timeline Node */}
                  <div className="absolute left-8 md:left-1/2 transform -translate-x-1/2 w-10 h-10 rounded-full bg-secondary border-4 border-white shadow-xl flex items-center justify-center z-10">
                    <Medal className="w-4 h-4 text-white" />
                  </div>

                  {/* Content Card */}
                  <div className={`w-full pl-20 md:pl-0 md:w-1/2 ${index % 2 === 0 ? 'md:pl-16 text-left' : 'md:pr-16 md:text-right'}`}>
                    <div className="bg-white p-8 rounded-xl shadow-lg border border-gray-100 hover:shadow-2xl hover:scale-105 hover:border-primary/20 transition-all duration-300 group">
                      <span className="inline-block px-3 py-1 bg-primary/10 text-primary font-bold text-sm tracking-wider rounded-full mb-3 group-hover:bg-primary group-hover:text-white transition-colors">
                        {master.period}
                      </span>
                      <h3 className="text-2xl font-bold text-gray-900 group-hover:text-primary transition-colors">{master.name}</h3>
                      <p className="text-gray-500 text-sm mt-2 font-medium uppercase tracking-wide">Venerável Mestre</p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      </div>
    </>
  );
};

export default ExVeneraveis;