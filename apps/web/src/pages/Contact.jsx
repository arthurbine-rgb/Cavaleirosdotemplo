import React, { useState } from 'react';
import { Helmet } from 'react-helmet';
import { motion } from 'framer-motion';
import { Mail, Phone, MapPin, Send } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import { supabase } from '@/lib/customSupabaseClient';

const Contact = () => {
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: ''
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    try {
      const { data, error } = await supabase.functions.invoke('send-contact-email', {
        body: formData
      });

      if (error) throw error;

      toast({
        title: "Mensagem Enviada!",
        description: "Sua mensagem foi encaminhada para nossa secretaria e comunicação. Retornaremos em breve.",
      });
      setFormData({ name: '', email: '', phone: '', subject: '', message: '' });
    } catch (error) {
      console.error('Erro ao enviar email:', error);
      toast({
        title: "Erro ao enviar",
        description: "Ocorreu um problema ao tentar enviar a mensagem. Tente novamente mais tarde.",
        variant: "destructive"
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const contactInfo = [
    {
      icon: MapPin,
      title: 'Localização',
      content: 'Rua Mário Scoqui, 694',
      subContent: 'Santo Antônio - São José do Rio Pardo/SP',
      link: '#'
    },
    {
      icon: Phone,
      title: 'Telefone',
      content: '(19) 3608-3148',
      subContent: 'Secretaria',
      link: 'tel:+551936083148'
    },
    {
      icon: Mail,
      title: 'Email',
      content: 'secretaria@cavaleirosdotemplo2776.com.br',
      subContent: 'Entre em contato conosco',
      link: 'mailto:secretaria@cavaleirosdotemplo2776.com.br'
    }
  ];

  return (
    <>
      <Helmet>
        <title>Contato - A.R.L.S. CAVALEIROS DO TEMPLO Nº 2776</title>
        <meta name="description" content="Entre em contato com a A.R.L.S. CAVALEIROS DO TEMPLO Nº 2776. Estamos à disposição para esclarecer dúvidas sobre a Maçonaria e nossa loja." />
      </Helmet>

      <div className="bg-white min-h-screen">
        <div className="bg-gradient-to-br from-primary/10 via-white to-secondary/10 py-16 border-b-2 border-primary/20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="text-center"
            >
              <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6">Fale conosco</h1>
              <p className="text-xl text-gray-700 max-w-2xl mx-auto">
                Estamos à disposição para esclarecer suas dúvidas sobre a 
                <span className="text-primary font-semibold"> A.R.L.S. CAVALEIROS DO TEMPLO Nº 2776</span>
              </p>
            </motion.div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-16">
            {contactInfo.map((info, index) => (
              <motion.a
                key={info.title}
                href={info.link}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                className="flex flex-col items-center p-8 rounded-2xl bg-white border-2 border-primary/20 hover:border-primary/40 hover:shadow-lg transition-all"
              >
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 text-primary mb-4">
                  <info.icon className="w-8 h-8" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2 text-center">
                  {info.title}
                </h3>
                <p className="text-gray-700 text-center font-medium">{info.content}</p>
                <p className="text-gray-600 text-sm text-center mt-1">{info.subContent}</p>
              </motion.a>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8 }}
              className="bg-gradient-to-br from-primary/5 to-secondary/5 p-8 rounded-2xl border-2 border-primary/20"
            >
              <h2 className="text-3xl font-bold text-gray-900 mb-6">Fale conosco</h2>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <label htmlFor="name" className="block text-sm font-semibold text-gray-900 mb-2">
                    Nome Completo
                  </label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                    className="w-full px-4 py-3 rounded-lg border-2 border-primary/20 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all text-gray-900 bg-white"
                    placeholder="Seu nome"
                  />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label htmlFor="email" className="block text-sm font-semibold text-gray-900 mb-2">
                      Email
                    </label>
                    <input
                      type="email"
                      id="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      required
                      className="w-full px-4 py-3 rounded-lg border-2 border-primary/20 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all text-gray-900 bg-white"
                      placeholder="seu@email.com"
                    />
                  </div>
                  <div>
                    <label htmlFor="phone" className="block text-sm font-semibold text-gray-900 mb-2">
                      Telefone
                    </label>
                    <input
                      type="tel"
                      id="phone"
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      className="w-full px-4 py-3 rounded-lg border-2 border-primary/20 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all text-gray-900 bg-white"
                      placeholder="(11) 99999-9999"
                    />
                  </div>
                </div>
                <div>
                  <label htmlFor="subject" className="block text-sm font-semibold text-gray-900 mb-2">
                    Assunto
                  </label>
                  <input
                    type="text"
                    id="subject"
                    name="subject"
                    value={formData.subject}
                    onChange={handleChange}
                    required
                    className="w-full px-4 py-3 rounded-lg border-2 border-primary/20 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all text-gray-900 bg-white"
                    placeholder="Sobre o que você gostaria de falar?"
                  />
                </div>
                <div>
                  <label htmlFor="message" className="block text-sm font-semibold text-gray-900 mb-2">
                    Mensagem
                  </label>
                  <textarea
                    id="message"
                    name="message"
                    value={formData.message}
                    onChange={handleChange}
                    required
                    rows={5}
                    className="w-full px-4 py-3 rounded-lg border-2 border-primary/20 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all resize-none text-gray-900 bg-white"
                    placeholder="Sua mensagem..."
                  />
                </div>
                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full bg-primary text-white hover:bg-primary/90 rounded-full py-6 text-base font-semibold shadow-lg"
                >
                  {isSubmitting ? 'Enviando...' : <><Send className="mr-2 w-5 h-5" /> Enviar Mensagem</>}
                </Button>
                <p className="text-xs text-gray-500 text-center mt-4">
                  Sua mensagem será enviada para a secretaria e comunicação da loja.
                </p>
              </form>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8 }}
              className="h-full"
            >
              <img
                className="w-full h-full object-cover rounded-2xl shadow-xl border-2 border-primary/20 min-h-[400px] lg:min-h-full"
                alt="Templo maçônico tradicional"
                src="https://horizons-cdn.hostinger.com/3d7cab82-23d3-475f-8c82-d5981bc6a660/polina-kuzovkova-abevonowqtg-unsplash-2QDVr.jpg"
              />
            </motion.div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Contact;