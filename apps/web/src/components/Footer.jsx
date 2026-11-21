import React from 'react';
import { Link } from 'react-router-dom';
import { Instagram, Mail, MapPin, Phone } from 'lucide-react';
const Footer = () => {
  return <footer className="bg-gradient-to-b from-primary/5 to-primary/10 border-t-2 border-primary/20 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-2">
            <div className="flex items-center gap-3 mb-4">
              <img src="https://horizons-cdn.hostinger.com/3d7cab82-23d3-475f-8c82-d5981bc6a660/ativo-3-4x-jqLtz.png" alt='A∴R∴L∴S∴ "CAVALEIROS DO TEMPLO" Logo' className="h-16 w-auto" />
            </div>
            <span className="text-lg font-bold text-primary block mb-1">
              A∴R∴L∴S∴ "CAVALEIROS DO TEMPLO" Nº 2776
            </span>
            <span className="text-sm text-secondary font-semibold block mb-4">Oriente de São José do Rio Pardo, São Paulo.</span>
            <p className="text-sm text-gray-700 max-w-md">Filiada ao Grande Oriente de São Paulo (GOSP). 
Rito Escocês Antigo e Aceito.</p>
          </div>

          <div>
            <span className="text-sm font-bold text-primary uppercase tracking-wider block mb-4">
              Links Úteis
            </span>
            <ul className="space-y-2">
              <li>
                <Link to="/" className="text-sm text-gray-700 hover:text-primary transition-colors font-medium">Início</Link>
              </li>
              <li>
                <Link to="/historia" className="text-sm text-gray-700 hover:text-primary transition-colors font-medium">História</Link>
              </li>
              <li>
                <Link to="/calendario-sessoes" className="text-sm text-gray-700 hover:text-primary transition-colors font-medium">Calendário de Sessões</Link>
              </li>
              <li>
                <Link to="/diretoria" className="text-sm text-gray-700 hover:text-primary transition-colors font-medium">Diretoria</Link>
              </li>
              <li>
                <Link to="/ex-veneraveis" className="text-sm text-gray-700 hover:text-primary transition-colors font-medium">Galeria de Veneráveis</Link>
              </li>
              <li>
                <Link to="/contact" className="text-sm text-gray-700 hover:text-primary transition-colors font-medium">Contato</Link>
              </li>
            </ul>
          </div>

          <div>
            <span className="text-sm font-bold text-primary uppercase tracking-wider block mb-4">
              Contato
            </span>
            <ul className="space-y-3">
              <li className="flex items-start gap-2 text-sm text-gray-700 font-medium">
                <MapPin className="w-4 h-4 text-secondary mt-0.5 flex-shrink-0" />
                <span>Rua Mário Scoqui, 694 - Santo Antônio<br />São José do Rio Pardo/SP</span>
              </li>
              <li className="flex items-start gap-2 text-sm text-gray-700 font-medium">
                <Phone className="w-4 h-4 text-secondary mt-0.5 flex-shrink-0" />
                <span>(19) 3608-3148</span>
              </li>
              <li className="flex items-start gap-2 text-sm text-gray-700 font-medium">
                <Mail className="w-4 h-4 text-secondary mt-0.5 flex-shrink-0" />
                <span>secretaria@cavaleirosdotemplo2776.com.br</span>
              </li>
            </ul>
            <div className="mt-6 flex space-x-3">
              <a href="https://www.instagram.com/cavaleirosdotemplo2776/" target="_blank" rel="noopener noreferrer" className="bg-white p-2 rounded-full text-primary hover:bg-primary hover:text-white transition-colors shadow-sm">
                <Instagram className="w-4 h-4" />
              </a>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-primary/20">
          <p className="text-sm font-medium text-gray-600 text-center">
            © 2026 A∴R∴L∴S∴ "CAVALEIROS DO TEMPLO" Nº 2776. Todos os direitos reservados.
          </p>
        </div>
      </div>
    </footer>;
};
export default Footer;