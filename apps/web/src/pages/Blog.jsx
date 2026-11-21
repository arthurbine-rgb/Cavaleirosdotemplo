import React from 'react';
import { Helmet } from 'react-helmet';
import { motion } from 'framer-motion';
import { BookOpen, Calendar, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';

const Blog = () => {
  const posts = [
    {
      id: 1,
      title: 'Sessão Magna Pública em Homenagem ao Dia Internacional da Mulher',
      content: `🏛️ Sessão Magna Pública em Homenagem ao Dia Internacional da Mulher
Na última quinta-feira (05/03), nossa Loja realizou uma Sessão Magna Pública especial em celebração ao Dia Internacional da Mulher. Uma noite de união, conhecimento e fraternidade conduzida pelo Irmão Venerável Mestre Thiago Asnar.

🌟 Momento especial
Tivemos a honrada de receber a Dra. Andrea Baldassim Moreno, médica ginecologista, obstetra e mastologista — e cunhada da nossa Loja — para uma palestra exclusiva sobre saúde feminina: "Mulheres de peito aberto para cuidar da sua saúde". Um momento dedicado às cunhadas, sobrinhas e visitantes, com acolhimento e informação de qualidade.

✨ Presenças ilustres
Fomos agraciados com a presença de autoridades maçônicas que abrilhantaram a sessão:
• Poderoso Irmão Ivan Celso Cassiano – Grande Secretário Adjunto da 23ª RA
• Poderoso Irmão Carlos Alberto Gonzalez – Coordenador de História e Cultura do GOSP
• Poderoso Irmão Rubens Lobato Pinheiro Neto – Deputado e Secretário da Mesa Diretora da PALM
• Irmão Dijalma Lima - Oficial de Comunicação da 23ª Região Administrativa do GOSP

🤝 Ágape Fraternal
A noite foi encerrada com nosso tradicional Ágape Fraternal, selando momentos de amizade, respeito e celebração à força da mulher na sociedade e na família maçônica.

Créditos das imagens:
Dijalma Lima - Oficial de Comunicação da 23ª Região Administrativa do GOSP`,
      date: '05/03/2026',
      image: 'https://horizons-cdn.hostinger.com/3d7cab82-23d3-475f-8c82-d5981bc6a660/8c84c36ef326ad7c3d933cc8b954b7fb.jpg',
      imageAlt: 'Foto de grupo da Sessão Magna Pública em Homenagem ao Dia Internacional da Mulher, mostrando membros da loja e convidadas no templo maçônico'
    }
  ];

  return (
    <>
      <Helmet>
        <title>Blog - A∴R∴L∴S∴ "CAVALEIROS DO TEMPLO" Nº 2776</title>
        <meta name="description" content="Artigos, reflexões e notícias sobre a Maçonaria e as atividades de nossa Loja." />
      </Helmet>

      <div className="bg-white min-h-screen">
        <header className="bg-gradient-to-br from-primary/10 via-white to-secondary/10 py-20 border-b-2 border-primary/20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-white shadow-lg border-2 border-primary mb-6">
                <BookOpen className="w-10 h-10 text-primary" />
              </div>
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-gray-900 mb-6">Blog</h1>
              <p className="mt-4 text-lg md:text-xl text-gray-700 max-w-2xl mx-auto font-medium">
                Reflexões, artigos e notícias sobre a tradição maçônica e os eventos da Cavaleiros do Templo.
              </p>
            </motion.div>
          </div>
        </header>

        <section className="py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {posts.map((post, index) => (
                <motion.article
                  key={post.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden hover:shadow-xl hover:border-primary/30 transition-all flex flex-col group col-span-1 md:col-span-2 lg:col-span-3"
                >
                  <div className="overflow-hidden bg-gray-100 flex items-center justify-center">
                    <img 
                      src={post.image} 
                      alt={post.imageAlt} 
                      className="w-full max-h-[500px] object-cover object-center group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                  <div className="p-6 md:p-10 flex flex-col flex-grow">
                    <div className="flex items-center text-sm text-gray-500 mb-4">
                      <Calendar className="w-4 h-4 mr-2 text-primary" />
                      {post.date}
                    </div>
                    <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-6 group-hover:text-primary transition-colors">
                      {post.title}
                    </h2>
                    <p className="text-gray-700 mb-8 whitespace-pre-line text-lg leading-relaxed flex-grow">
                      {post.content}
                    </p>
                    <Link to="#" onClick={(e) => { e.preventDefault(); }} className="mt-auto inline-block w-fit">
                      <Button variant="outline" className="justify-between group-hover:bg-primary group-hover:text-white transition-colors">
                        Ler mais
                        <ChevronRight className="w-4 h-4 ml-2" />
                      </Button>
                    </Link>
                  </div>
                </motion.article>
              ))}
            </div>
          </div>
        </section>
      </div>
    </>
  );
};

export default Blog;