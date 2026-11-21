/**
 * WARNING: This is a frontend-only environment.
 * Direct SMTP integration (like nodemailer) cannot run in the browser.
 * This service simulates the email sending process by resolving a Promise and
 * managing the virtual queue in localStorage.
 * 
 * In a real production application with a backend, this function would send a 
 * POST request to your API endpoint, which would then use nodemailer/SendGrid/etc.
 */

export const emailConfig = {
  // Simulated configuration that would typically reside in .env
  host: import.meta.env.VITE_SMTP_HOST || 'smtp.example.com',
  port: import.meta.env.VITE_SMTP_PORT || 587,
  user: import.meta.env.VITE_SMTP_USER || 'contato@cavaleirosdotemplo.com.br',
  provider: 'mock-frontend' 
};

export const sendEmail = async (to, subject, htmlBody) => {
  // Basic validation
  if (!to || !to.includes('@')) {
    return { success: false, error: 'Endereço de e-mail inválido.' };
  }

  // Simulate network latency
  await new Promise(resolve => setTimeout(resolve, 800));

  console.log(`[EMAIL MOCK] Enviando para: ${to}`);
  console.log(`[EMAIL MOCK] Assunto: ${subject}`);
  
  // Simulate a 95% success rate for realism
  const isSuccess = Math.random() > 0.05;

  if (isSuccess) {
    return { success: true, messageId: `mock-id-${Date.now()}` };
  } else {
    return { success: false, error: 'Falha simulada na conexão SMTP (Timeout).' };
  }
};