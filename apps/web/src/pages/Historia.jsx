import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, Users, BookOpen, Shield, Feather, ChevronLeft, ChevronRight } from 'lucide-react';

const Historia = () => {
  const [currentImage, setCurrentImage] = useState(0);

  const carouselImages = [
    {
      url: "https://horizons-cdn.hostinger.com/3d7cab82-23d3-475f-8c82-d5981bc6a660/361fecbfaaa72f04bf3f395cffec185a.jpg",
      alt: "Modern Masonic temple with blue walls, black and white checkered floor, golden columns, red chairs"
    },
    {
      url: "https://horizons-cdn.hostinger.com/3d7cab82-23d3-475f-8c82-d5981bc6a660/a7ab5d3361437db4a405d52b2ff6c412.jpg",
      alt: "Old temple interior with wooden furniture, masonic triangles, checkered floor"
    },
    {
      url: "https://horizons-cdn.hostinger.com/3d7cab82-23d3-475f-8c82-d5981bc6a660/fc307e2d9852509233f8688833b36c74.jpg",
      alt: "Small temple with wooden columns, wooden chairs, central altar"
    },
    {
      url: "https://horizons-cdn.hostinger.com/3d7cab82-23d3-475f-8c82-d5981bc6a660/9f6e6b6f6f7bf536fb91cc7cc36b187f.jpg",
      alt: "Masonic ceremony with members in formal attire"
    },
    {
      url: "https://horizons-cdn.hostinger.com/3d7cab82-23d3-475f-8c82-d5981bc6a660/978748b695e5f98bcbf01491e0f690a4.jpg",
      alt: "Old temple interior with wooden furniture and decorations"
    },
    {
      url: "https://horizons-cdn.hostinger.com/3d7cab82-23d3-475f-8c82-d5981bc6a660/c8e891826908c11dd856f5fd8977aff9.jpg",
      alt: "BODY'S BAR sign on wall"
    },
    {
      url: "https://horizons-cdn.hostinger.com/3d7cab82-23d3-475f-8c82-d5981bc6a660/af605180252fdbd8abd4c6282070e217.jpg",
      alt: "Masonic ceremony with members in formal attire and decorations"
    },
    {
      url: "https://horizons-cdn.hostinger.com/3d7cab82-23d3-475f-8c82-d5981bc6a660/0294bd0ee0a511788ca34e6e04e66bf1.jpg",
      alt: "Temple with wooden floor, red chairs, central altar"
    },
    {
      url: "https://horizons-cdn.hostinger.com/3d7cab82-23d3-475f-8c82-d5981bc6a660/e674f3f7943993477ca6fce1e365e01f.jpg",
      alt: "Temple with white walls, red chairs, masonic decorations"
    },
    {
      url: "https://horizons-cdn.hostinger.com/3d7cab82-23d3-475f-8c82-d5981bc6a660/a511cc393ab1f507c210d2c0b6175c4e.jpg",
      alt: "Temple with wooden floor, red chairs, central altar with decorations"
    }
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentImage((prev) => (prev + 1) % carouselImages.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [carouselImages.length]);

  const nextImage = () => setCurrentImage((prev) => (prev + 1) % carouselImages.length);
  const prevImage = () => setCurrentImage((prev) => (prev - 1 + carouselImages.length) % carouselImages.length);

  const values = [
    {
      icon: Feather,
      title: 'Liberdade',
      description: 'Defesa da liberdade individual e coletiva, de expressão e consciência, sem dogmas.'
    },
    {
      icon: Users,
      title: 'Igualdade',
      description: 'Reconhecimento da igualdade de direitos e obrigações, promovendo a justiça social.'
    },
    {
      icon: Heart,
      title: 'Fraternidade',
      description: 'Prática do amor fraternal, união, solidariedade e respeito mútuo entre os membros e a humanidade.'
    }
  ];

  return (
    <>
      <Helmet>
        <title>História da A∴R∴L∴S∴ "CAVALEIROS DO TEMPLO" Nº 2776</title>
        <meta name="description" content="Conheça a história, fundação e valores da A∴R∴L∴S∴ &quot;CAVALEIROS DO TEMPLO&quot; Nº 2776, uma Loja Maçônica dedicada aos princípios de Fraternidade, Caridade e Luz." />
      </Helmet>

      <div className="bg-white min-h-screen">
        {/* Carousel Header */}
        <section className="relative w-full h-[60vh] md:h-[70vh] overflow-hidden bg-gray-900">
          <AnimatePresence mode="wait">
            <motion.img
              key={currentImage}
              src={carouselImages[currentImage].url}
              alt={carouselImages[currentImage].alt}
              initial={{ opacity: 0, scale: 1.05 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.8 }}
              className="absolute inset-0 w-full h-full object-cover opacity-60"
            />
          </AnimatePresence>
          
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent flex items-center justify-center">
            <div className="text-center px-4 max-w-4xl mx-auto z-10">
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5 }}
                className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-white shadow-lg border-2 border-primary mb-6"
              >
                <BookOpen className="w-10 h-10 text-primary" />
              </motion.div>
              <motion.h1
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
                className="text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-6 drop-shadow-lg"
              >
                Nossa história
              </motion.h1>
              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.2 }}
                className="mt-4 text-lg md:text-xl text-gray-200 max-w-3xl mx-auto font-medium leading-relaxed drop-shadow-md"
              >
                A <span className="text-primary font-bold">A∴R∴L∴S∴ "CAVALEIROS DO TEMPLO" Nº 2776</span> é uma oficina maçônica 
                fundada sob os auspícios da tradição e dedicada ao aperfeiçoamento humano no Oriente de São José do Rio Pardo/SP.
              </motion.p>
            </div>
          </div>

          <button 
            onClick={prevImage}
            className="absolute left-4 top-1/2 -translate-y-1/2 p-3 bg-black/30 hover:bg-black/50 text-white rounded-full backdrop-blur-sm transition-colors z-20"
            aria-label="Imagem anterior"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
          <button 
            onClick={nextImage}
            className="absolute right-4 top-1/2 -translate-y-1/2 p-3 bg-black/30 hover:bg-black/50 text-white rounded-full backdrop-blur-sm transition-colors z-20"
            aria-label="Próxima imagem"
          >
            <ChevronRight className="w-6 h-6" />
          </button>

          <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex space-x-2 z-20 flex-wrap justify-center px-4 max-w-full">
            {carouselImages.map((_, index) => (
              <button
                key={index}
                onClick={() => setCurrentImage(index)}
                className={`w-3 h-3 rounded-full transition-colors m-1 ${index === currentImage ? 'bg-white' : 'bg-white/40'}`}
                aria-label={`Ir para imagem ${index + 1}`}
              />
            ))}
          </div>
        </section>

        <section className="py-24">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-4xl mx-auto space-y-8 text-gray-700 text-lg leading-relaxed">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8 }}
              >
                <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-8 flex items-center justify-center gap-3 text-center border-b-2 border-primary/20 pb-6">
                  <Shield className="text-secondary w-8 h-8" />
                  Cavaleiros do Templo: Sua origem
                </h2>
                
                <p>
                  A história da Augustíssima e Respeitável Loja Simbólica Cavaleiros do Templo nº 2776 tem seu marco inicial na década de 1990, quando um grupo de valorosos Irmãos, impulsionados pela necessidade de um espaço de estudos filosóficos mais aprofundados e pela busca incessante da verdade, reuniu-se com o nobre propósito de fundar uma nova Loja no Oriente de São José do Rio Pardo, Estado de São Paulo.
                </p>
                
                <p>
                  Estes Obreiros, verdadeiros pioneiros em sua essência, compreendiam que a construção do templo interior exige um ambiente de egrégora fortalecida, onde a sabedoria pudesse ser transmitida e lapidada sem amarras. A fundação oficial ocorreu em 1991, sob a luz de ideais que priorizam o trabalho justo, a caridade silenciosa e a evolução intelectual e espiritual de seus membros.
                </p>

                <p>
                  Os primeiros anos foram marcados por desafios inerentes a qualquer grande obra. Sem um templo próprio, as reuniões ocorriam em espaços cedidos fraternalmente por outras oficinas coirmãs. No entanto, o ardor maçônico e a união indissolúvel dos Irmãos fundadores mantiveram viva a chama da esperança e do progresso. Em cada sessão, reforçava-se o compromisso com a Ordem e com a comunidade local, estruturando uma Loja pautada pela estrita observância das leis e pelo respeito absoluto à família e ao Grande Arquiteto do Universo.
                </p>

                <p>
                  O apogeu material dessa jornada de dedicação e esforço ininterrupto consolidou-se em 2002, ano em que a Loja celebrou a sagração e inauguração do seu próprio Templo. Uma edificação não apenas de pedra e cal, mas erguida com o suor, as lágrimas e a perseverança de Irmãos abnegados. O novo Templo tornou-se um marco referencial para a maçonaria regional, oferecendo as condições ideais para o aprimoramento dos ritos e a acolhida de novos buscadores da luz.
                </p>

                <p>
                  Desde então, a Cavaleiros do Templo nº 2776 tem sido um farol de retidão. Suas colunas são sustentadas por Irmãos que, geração após geração, honram o legado daqueles que lançaram suas primeiras pedras. Mantemos vivas as tradições milenares da Ordem, trabalhando ativamente pelo bem-estar social, defendendo os pilares da Liberdade, Igualdade e Fraternidade, e orgulhando-nos de nossa história ininterrupta de trabalho em prol de uma humanidade mais justa e perfeita.
                </p>
              </motion.div>
            </div>
          </div>
        </section>

        <section className="bg-gradient-to-br from-primary/5 to-secondary/5 py-24 border-y-2 border-primary/20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <span className="text-secondary font-bold tracking-widest uppercase text-sm mb-2 block">Princípios</span>
              <h2 className="text-4xl font-bold text-gray-900 mb-4">Nossos valores</h2>
              <p className="text-lg text-gray-700 max-w-2xl mx-auto">
                Os pilares inabaláveis que sustentam nossa ordem e guiam nossas ações dentro e fora do Templo.
              </p>
            </div>
            <div className="grid gap-8 md:grid-cols-3 max-w-5xl mx-auto">
              {values.map((value, index) => (
                <motion.div
                  key={value.title}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6, delay: index * 0.1 }}
                  className="bg-white p-8 rounded-xl shadow-lg border border-gray-100 hover:shadow-2xl hover:-translate-y-2 transition-all duration-300 group flex flex-col items-center text-center"
                >
                  <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-primary/10 text-primary mb-6 group-hover:scale-110 group-hover:bg-primary group-hover:text-white transition-all duration-300">
                    <value.icon className="w-10 h-10" />
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-4">{value.title}</h3>
                  <p className="text-gray-600 leading-relaxed text-lg">{value.description}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      </div>
    </>
  );
};

export default Historia;